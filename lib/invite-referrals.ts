import { getHandleError } from "./handles";
import { FREE_LINK_LIMIT } from "./plans";
import { SEO_SECTIONS } from "./seo/sections";

/** Maximum bonus free link slots a user can unlock via friend invites (3 base -> 6 max). */
export const MAX_REFERRAL_BONUS_LINKS = 3;

/** Referral attribution window in milliseconds (14 days). */
export const REFERRAL_TTL_MS = 14 * 24 * 60 * 60 * 1000;

/** Canonical site origin used when generating invite links without an override. */
export const DEFAULT_INVITE_ORIGIN = "https://getat.me";

/** Allowed referral share methods for PostHog telemetry and UI actions. */
export type InviteShareMethod = "copy" | "web_share" | "x" | "linkedin" | "whatsapp";

export const INVITE_SHARE_METHODS: readonly InviteShareMethod[] = [
  "copy",
  "web_share",
  "x",
  "linkedin",
  "whatsapp",
] as const;

/**
 * Normalize and strictly validate a referral handle.
 * Trims whitespace, strips a single optional leading `@`, lowercases, and enforces
 * `getHandleError` (3-32 chars, `/^[a-z0-9_-]+$/`, non-reserved).
 */
export function normalizeReferralHandle(raw?: string | null): string | null {
  if (typeof raw !== "string") return null;
  let candidate = raw.trim();
  if (!candidate) return null;
  if (candidate.startsWith("@")) {
    candidate = candidate.slice(1);
  }
  const normalized = candidate.toLowerCase();
  if (getHandleError(normalized) !== null) {
    return null;
  }
  return normalized;
}

/** Clamp a raw bonus link slot count safely into `[0, MAX_REFERRAL_BONUS_LINKS]`. */
export function clampBonusLinkSlots(raw?: number | null): number {
  if (typeof raw !== "number" || !Number.isFinite(raw)) return 0;
  return Math.min(MAX_REFERRAL_BONUS_LINKS, Math.max(0, Math.floor(raw)));
}

/**
 * Compute earned bonus link slots from awarded outgoing invites plus whether the
 * user signed up via a valid invite link. Clamped strictly to `[0, MAX_REFERRAL_BONUS_LINKS]`.
 */
export function computeBonusLinkSlots(params: {
  awardedReferralsSentCount: number;
  receivedAwardedReferral: boolean;
}): number {
  const sent =
    typeof params.awardedReferralsSentCount === "number" &&
    Number.isFinite(params.awardedReferralsSentCount)
      ? Math.max(0, Math.floor(params.awardedReferralsSentCount))
      : 0;
  const received = params.receivedAwardedReferral ? 1 : 0;
  return clampBonusLinkSlots(sent + received);
}

/** Effective Free-tier link limit including referral bonus slots (strictly in `[3, 6]`). */
export function getEffectiveFreeLinkLimit(bonusLinkSlots?: number | null): number {
  return FREE_LINK_LIMIT + clampBonusLinkSlots(bonusLinkSlots);
}

/** Remaining bonus link slots a Free user can still unlock via friend invites. */
export function getRemainingBonusLinkSlots(bonusLinkSlots?: number | null): number {
  return MAX_REFERRAL_BONUS_LINKS - clampBonusLinkSlots(bonusLinkSlots);
}

function resolveSafeInviteOrigin(rawOrigin?: string): string {
  if (!rawOrigin) return DEFAULT_INVITE_ORIGIN;
  try {
    const parsed = new URL(rawOrigin);
    if (parsed.protocol === "https:") {
      return parsed.origin;
    }
    if (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    ) {
      return parsed.origin;
    }
  } catch {
    // Fall back to canonical production origin
  }
  return DEFAULT_INVITE_ORIGIN;
}

/** Build the canonical `https://getat.me/?ref=<handle>` invite URL (no `@`). */
export function buildInviteUrl(handle: string, origin?: string): string {
  const normalized = normalizeReferralHandle(handle);
  if (!normalized) {
    throw new Error("Cannot build invite URL for an invalid handle");
  }
  const safeOrigin = resolveSafeInviteOrigin(origin);
  return `${safeOrigin}/?ref=${encodeURIComponent(normalized)}`;
}

/** Build a hardcoded HTTPS social share intent URL for a user-clicked share link. */
export function buildInviteShareUrl(
  platform: "x" | "linkedin" | "whatsapp",
  inviteUrl: string,
  bothUnlock = true,
): string {
  const shareText = bothUnlock
    ? "Build your free link-in-bio page on GetAt.Me with my invite link and we both unlock +1 bonus link slot:"
    : "Build your free link-in-bio page on GetAt.Me with my invite link and start with +1 bonus link slot:";
  const encodedUrl = encodeURIComponent(inviteUrl);
  const encodedText = encodeURIComponent(shareText);

  switch (platform) {
    case "x":
      return `https://x.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`;
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
    case "whatsapp":
      return `https://wa.me/?text=${encodedText}%20${encodedUrl}`;
  }
}

/** Extract and normalize a `?ref=` query param from Next.js Server Component `searchParams`. */
export async function resolveRefFromSearchParams(
  searchParams?: Promise<{ ref?: string | string[] }>,
): Promise<string | null> {
  const resolved = searchParams ? await searchParams : undefined;
  const raw = Array.isArray(resolved?.ref) ? resolved.ref[0] : resolved?.ref;
  return normalizeReferralHandle(raw);
}

const STATIC_REFERRAL_SURFACES: readonly (readonly [string, string])[] = [
  ["/register", "register"],
  ["/pricing", "pricing"],
  ["/onboarding", "onboarding"],
  ["/features", "features"],
  ["/blog", "blog"],
  ["/faq", "faq"],
  ["/contact", "contact"],
  ...SEO_SECTIONS.map((section) => [section.path, section.referralSurface] as const),
];

/** Map a Next.js pathname to a bounded, PII-free PostHog analytics surface name. */
export function resolveReferralLandingSurface(pathname?: string | null): string {
  if (!pathname) return "other";
  const clean = pathname.split(/[?#]/)[0]?.trim().toLowerCase() ?? "";
  if (clean === "" || clean === "/") return "home";

  for (const [prefix, surface] of STATIC_REFERRAL_SURFACES) {
    if (clean === prefix || clean.startsWith(`${prefix}/`)) {
      return surface;
    }
  }
  if (/^\/[a-z0-9_-]{3,32}$/.test(clean) && getHandleError(clean.slice(1)) === null) {
    return "profile";
  }
  return "other";
}
