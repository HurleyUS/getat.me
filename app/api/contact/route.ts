import { auth } from "@clerk/nextjs/server";
import { fetchQuery } from "convex/nextjs";
import { Resend } from "resend";
import { api } from "@/convex/_generated/api";
import {
  buildContactEmail,
  contactRequestSchema,
  createRateLimiter,
  getClientIp,
  isAllowedOrigin,
} from "@/lib/contact";
import { hasPlanAccess, normalizePlanTier, resolveClerkPlan } from "@/lib/plans";

const MAX_BODY_BYTES = 16 * 1024;
const contactLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 5,
  maxBuckets: 1000,
});

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request.headers)) {
    return Response.json({ error: "Forbidden origin" }, { status: 403 });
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

  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = contactRequestSchema.safeParse(json);
  if (!parsed.success) {
    return Response.json(
      { error: "Please check your form fields and try again." },
      { status: 400 },
    );
  }

  // Silently accept honeypot-populated submissions to avoid tipping off bots.
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return Response.json({ ok: true });
  }

  let verifiedUserId: string | undefined;
  let verifiedHandle: string | undefined;

  if (parsed.data.topic === "custom-domain") {
    const { userId, has, getToken } = await auth();
    if (!userId) {
      return Response.json(
        { error: "Please sign in to submit a custom domain setup request." },
        { status: 401 },
      );
    }

    verifiedUserId = userId;
    let isProEligible = hasPlanAccess(resolveClerkPlan(has), "pro");

    const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL?.trim();
    if (convexUrl) {
      try {
        const token = await getToken({ template: "convex" });
        if (token) {
          const profile = await fetchQuery(
            api.users.getCurrentUserProfile,
            {},
            { token, url: convexUrl },
          );
          if (profile?.handle) {
            verifiedHandle = profile.handle;
          }
          if (
            !isProEligible &&
            profile?.activeLegacyPlan &&
            hasPlanAccess(normalizePlanTier(profile.activeLegacyPlan), "pro")
          ) {
            isProEligible = true;
          }
        }
      } catch (err) {
        console.error("[/api/contact] Failed to verify Convex profile:", err);
      }
    }

    if (!isProEligible) {
      return Response.json(
        { error: "A Pro or ProMax subscription is required for custom domain setup." },
        { status: 403 },
      );
    }
  }

  const ip = getClientIp(request.headers);
  if (contactLimiter.isLimited(ip)) {
    return Response.json(
      { error: "Too many messages sent. Please wait a few minutes before trying again." },
      { status: 429 },
    );
  }

  const resend = getResendClient();
  if (!resend) {
    return Response.json({ error: "Email service is not configured" }, { status: 503 });
  }

  const emailPayload = buildContactEmail(
    parsed.data,
    verifiedUserId ? { userId: verifiedUserId, handle: verifiedHandle ?? null } : undefined,
  );

  try {
    const { error } = await resend.emails.send({
      from: "Get At Me <notify@uncap.us>",
      to: emailPayload.to,
      replyTo: emailPayload.replyTo,
      subject: emailPayload.subject,
      html: emailPayload.html,
    });

    if (error) {
      console.error("[/api/contact] Resend error:", error);
      return Response.json({ error: "Failed to send message" }, { status: 500 });
    }

    return Response.json({ ok: true });
  } catch (err) {
    console.error("[/api/contact] Unexpected send error:", err);
    return Response.json({ error: "Failed to send message" }, { status: 500 });
  }
}
