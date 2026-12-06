import { z } from "zod";
import { getHandleError } from "./handles";
import { validateCustomDomain } from "./plans";
import { SITE_URL } from "./structured-data";

const CONTACT_INBOX_EMAIL = "contact@getatme.com";

export function getClientIp(headers: Pick<Headers, "get">): string {
  const vercelForwarded = headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const first = vercelForwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return "unknown";
}

export function isAllowedOrigin(
  headers: Pick<Headers, "get">,
  isProd = process.env.NODE_ENV === "production",
): boolean {
  if (!isProd) return true;

  const host = headers.get("host");
  const origin = headers.get("origin");
  const secFetchSite = headers.get("sec-fetch-site");

  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "same-site") {
    return false;
  }

  if (origin && host) {
    try {
      const originUrl = new URL(origin);
      return originUrl.protocol === "https:" && originUrl.host === host;
    } catch {
      return false;
    }
  }

  return Boolean(secFetchSite === "same-origin" || secFetchSite === "same-site");
}

export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  maxBuckets?: number;
}) {
  const buckets = new Map<string, number[]>();
  const maxBuckets = options.maxBuckets ?? 1000;

  return {
    isLimited(key: string, now = Date.now()): boolean {
      const windowStart = now - options.windowMs;
      const existing = buckets.get(key) ?? [];
      const recent = existing.filter((ts) => ts > windowStart);

      if (recent.length >= options.maxRequests) {
        buckets.set(key, recent);
        return true;
      }

      recent.push(now);
      // Refresh insertion order for oldest-key eviction
      buckets.delete(key);
      buckets.set(key, recent);

      if (buckets.size > maxBuckets) {
        for (const [bucketKey, timestamps] of buckets) {
          if (timestamps.every((ts) => ts <= windowStart)) {
            buckets.delete(bucketKey);
          }
        }
        while (buckets.size > maxBuckets) {
          const oldestKey = buckets.keys().next().value;
          if (oldestKey === undefined) break;
          buckets.delete(oldestKey);
        }
      }

      return false;
    },
    clear(): void {
      buckets.clear();
    },
  };
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sanitizeEmailSubject(value: string, maxLength = 140): string {
  return value
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, maxLength);
}

const emailSchema = z.string().trim().email().max(254);

const safeHandleSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .refine((val) => !/[\r\n<>/"']/.test(val), "Invalid handle");

function buildSafeProfileUrl(handle: string): string {
  const normalized = handle.trim().toLowerCase();
  if (!getHandleError(normalized)) {
    return `${SITE_URL}/${encodeURIComponent(normalized)}`;
  }
  return SITE_URL;
}

export const contactRequestSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: emailSchema,
  subject: z.string().trim().max(140).optional(),
  message: z.string().trim().min(1, "Message is required").max(4000),
  topic: z.enum(["general", "custom-domain"]).optional().default("general"),
  domain: z.string().trim().max(253).optional(),
  handle: z.string().trim().max(64).optional(),
  website: z.string().max(200).optional(), // Honeypot field
});

type ContactRequestPayload = z.infer<typeof contactRequestSchema>;

export function buildContactEmail(
  payload: ContactRequestPayload,
  verified?: { userId?: string | null; handle?: string | null },
): {
  to: string;
  subject: string;
  html: string;
  replyTo: string;
} {
  let domainLine = "";
  let subjectPrefix = payload.subject ? sanitizeEmailSubject(payload.subject) : "";

  if (payload.topic === "custom-domain") {
    const validatedDomain = payload.domain ? validateCustomDomain(payload.domain) : null;
    if (validatedDomain?.valid) {
      domainLine = `<p><strong>Requested Domain:</strong> ${escapeHtml(validatedDomain.normalized)}</p>`;
      if (!subjectPrefix) {
        subjectPrefix = `Custom Domain Setup Request: ${validatedDomain.normalized}`;
      }
    } else if (!subjectPrefix) {
      subjectPrefix = "Custom Domain Setup Request";
    }
  }

  const effectiveHandle = verified?.handle ?? payload.handle;
  const handleLine =
    effectiveHandle && !getHandleError(effectiveHandle.trim().toLowerCase())
      ? `<p><strong>Profile:</strong> ${escapeHtml(`${SITE_URL}/${effectiveHandle.trim().toLowerCase()}`)}</p>`
      : "";

  const verifiedUserLine = verified?.userId
    ? `<p><strong>Verified Account ID:</strong> ${escapeHtml(verified.userId)}</p>`
    : "";

  const subject = sanitizeEmailSubject(subjectPrefix || `New contact from ${payload.name}`);
  const escapedMessage = escapeHtml(payload.message).replace(/\r?\n/g, "<br/>");

  const html = [
    `<p><strong>Name:</strong> ${escapeHtml(payload.name)}</p>`,
    `<p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>`,
    verifiedUserLine,
    handleLine,
    domainLine,
    `<p>${escapedMessage}</p>`,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    to: CONTACT_INBOX_EMAIL,
    subject,
    html,
    replyTo: payload.email,
  };
}

export const resendTemplateSchema = z.discriminatedUnion("template", [
  z.object({
    template: z.literal("referral_referee"),
    to: emailSchema,
    firstName: z.string().trim().min(1).max(100),
    referrerHandle: safeHandleSchema,
    targetHandle: safeHandleSchema,
    message: z.string().trim().max(2000).optional(),
  }),
  z.object({
    template: z.literal("referral_owner"),
    to: emailSchema,
    targetHandle: safeHandleSchema,
    referrerHandle: safeHandleSchema,
    firstName: z.string().trim().min(1).max(100),
    refereeEmail: emailSchema,
    phone: z.string().trim().max(40).optional(),
    message: z.string().trim().max(2000).optional(),
  }),
  z.object({
    template: z.literal("appointment_rescheduled"),
    to: emailSchema,
    bookerName: z.string().trim().min(1).max(120),
    ownerHandle: safeHandleSchema,
    appointmentDateTime: z.string().trim().min(1).max(120),
  }),
  z.object({
    template: z.literal("appointment_cancelled"),
    to: emailSchema,
    bookerName: z.string().trim().min(1).max(120),
    appointmentDateTime: z.string().trim().min(1).max(120),
  }),
]);

type ResendTemplatePayload = z.infer<typeof resendTemplateSchema>;

export function renderResendTemplate(payload: ResendTemplatePayload): {
  to: string;
  subject: string;
  html: string;
} {
  switch (payload.template) {
    case "referral_referee": {
      const profileUrl = buildSafeProfileUrl(payload.targetHandle);
      const messageBlock = payload.message
        ? `<p>Message: ${escapeHtml(payload.message).replace(/\r?\n/g, "<br/>")}</p>`
        : "";
      return {
        to: payload.to,
        subject: sanitizeEmailSubject(
          `@${payload.referrerHandle} referred you to @${payload.targetHandle}`,
        ),
        html: [
          `<p>Hi ${escapeHtml(payload.firstName)},</p>`,
          `<p><strong>@${escapeHtml(payload.referrerHandle)}</strong> referred you to <strong>@${escapeHtml(payload.targetHandle)}</strong>.</p>`,
          messageBlock,
          `<p>Visit <a href="${escapeHtml(profileUrl)}">${escapeHtml(profileUrl)}</a> to learn more.</p>`,
          `<p>Thank you!</p>`,
        ]
          .filter(Boolean)
          .join("\n"),
      };
    }
    case "referral_owner": {
      const phoneBlock = payload.phone
        ? `<p><strong>Phone:</strong> ${escapeHtml(payload.phone)}</p>`
        : "";
      const messageBlock = payload.message
        ? `<p><strong>Message:</strong> ${escapeHtml(payload.message).replace(/\r?\n/g, "<br/>")}</p>`
        : "";
      return {
        to: payload.to,
        subject: sanitizeEmailSubject(
          `@${payload.referrerHandle} referred ${payload.firstName} to you`,
        ),
        html: [
          `<p>Hi @${escapeHtml(payload.targetHandle)},</p>`,
          `<p><strong>@${escapeHtml(payload.referrerHandle)}</strong> referred <strong>${escapeHtml(payload.firstName)}</strong> to you.</p>`,
          `<p><strong>Email:</strong> ${escapeHtml(payload.refereeEmail)}</p>`,
          phoneBlock,
          messageBlock,
          `<p>Thank you!</p>`,
        ]
          .filter(Boolean)
          .join("\n"),
      };
    }
    case "appointment_rescheduled": {
      const profileUrl = buildSafeProfileUrl(payload.ownerHandle);
      return {
        to: payload.to,
        subject: "Appointment Rescheduled - Please Select New Time",
        html: [
          `<p>Hi ${escapeHtml(payload.bookerName)},</p>`,
          `<p>Your appointment scheduled for ${escapeHtml(payload.appointmentDateTime)} has been rescheduled.</p>`,
          `<p>Please visit <a href="${escapeHtml(profileUrl)}">${escapeHtml(profileUrl)}</a> to select a new time that works for you.</p>`,
          `<p>Thank you!</p>`,
        ].join("\n"),
      };
    }
    case "appointment_cancelled": {
      return {
        to: payload.to,
        subject: "Appointment Cancelled",
        html: [
          `<p>Hi ${escapeHtml(payload.bookerName)},</p>`,
          `<p>Your appointment scheduled for ${escapeHtml(payload.appointmentDateTime)} has been cancelled.</p>`,
          `<p>We apologize for any inconvenience. If you'd like to schedule a new appointment, please visit our booking page.</p>`,
          `<p>Thank you!</p>`,
        ].join("\n"),
      };
    }
  }
}
