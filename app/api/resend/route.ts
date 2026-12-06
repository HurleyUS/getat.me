import { auth } from "@clerk/nextjs/server";
import { fetchQuery } from "convex/nextjs";
import { Resend } from "resend";
import { api } from "@/convex/_generated/api";
import {
  createRateLimiter,
  isAllowedOrigin,
  renderResendTemplate,
  resendTemplateSchema,
} from "@/lib/contact";

const MAX_BODY_BYTES = 16 * 1024;
const resendLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 10,
  maxBuckets: 1000,
});

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new Resend(apiKey);
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request.headers)) {
    return Response.json({ error: "Forbidden origin" }, { status: 403 });
  }

  // Require authentication to prevent abuse
  const { userId, getToken } = await auth();
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (resendLimiter.isLimited(userId)) {
    return Response.json(
      { error: "Too many email requests. Please try again later." },
      { status: 429 },
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return Response.json({ error: "Request body too large" }, { status: 413 });
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return Response.json({ error: "Request body too large" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = resendTemplateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid email template payload" }, { status: 400 });
  }

  let verifiedPayload = parsed.data;
  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL?.trim();

  if (convexUrl) {
    const token = await getToken({ template: "convex" });
    if (!token) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
      const callerProfile = await fetchQuery(
        api.users.getCurrentUserProfile,
        {},
        { token, url: convexUrl },
      );

      if (
        verifiedPayload.template === "appointment_rescheduled" ||
        verifiedPayload.template === "appointment_cancelled"
      ) {
        const appointments = await fetchQuery(
          api.booking.getAllAppointments,
          { userId },
          { token, url: convexUrl },
        );
        const normalizedTarget = verifiedPayload.to.toLowerCase();
        const ownsMatchingAppointment = appointments.some(
          (apt) => apt.email.trim().toLowerCase() === normalizedTarget,
        );
        if (!ownsMatchingAppointment) {
          return Response.json(
            { error: "Forbidden: no matching appointment found for recipient" },
            { status: 403 },
          );
        }
        if (verifiedPayload.template === "appointment_rescheduled" && callerProfile?.handle) {
          verifiedPayload = {
            ...verifiedPayload,
            ownerHandle: callerProfile.handle,
          };
        }
      } else if (
        verifiedPayload.template === "referral_owner" ||
        verifiedPayload.template === "referral_referee"
      ) {
        const targetProfile = await fetchQuery(
          api.users.getUserByHandle,
          { handle: verifiedPayload.targetHandle.toLowerCase() },
          { url: convexUrl },
        );
        if (!targetProfile) {
          return Response.json({ error: "Target profile not found" }, { status: 404 });
        }
        const safeReferrerHandle = callerProfile?.handle || verifiedPayload.referrerHandle;
        if (verifiedPayload.template === "referral_owner") {
          verifiedPayload = {
            ...verifiedPayload,
            to: targetProfile.email || "contact@getatme.com",
            referrerHandle: safeReferrerHandle,
            targetHandle: targetProfile.handle || verifiedPayload.targetHandle,
          };
        } else {
          verifiedPayload = {
            ...verifiedPayload,
            referrerHandle: safeReferrerHandle,
            targetHandle: targetProfile.handle || verifiedPayload.targetHandle,
          };
        }
      }
    } catch (err) {
      console.error("[/api/resend] Failed to verify Convex record:", err);
      return Response.json({ error: "Unable to verify email recipient" }, { status: 500 });
    }
  }

  const resend = getResendClient();
  if (!resend) {
    return Response.json({ error: "Email service is not configured" }, { status: 503 });
  }

  const rendered = renderResendTemplate(verifiedPayload);

  try {
    const { data, error } = await resend.emails.send({
      from: "Get At Me <notify@uncap.us>",
      to: rendered.to,
      subject: rendered.subject,
      html: rendered.html,
    });

    if (error) {
      console.error("[/api/resend] Resend error:", error);
      return Response.json({ error: "Failed to send email" }, { status: 500 });
    }

    return Response.json({ id: data?.id ?? null });
  } catch (err) {
    console.error("[/api/resend] Unexpected send error:", err);
    return Response.json({ error: "Failed to send email" }, { status: 500 });
  }
}
