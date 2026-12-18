import { getHandleError } from "./handles";
import { normalizeReferralHandle } from "./invite-referrals";
import { buildRegisterHref, normalizePendingHandle } from "./pending-handle";
import { hasPlanAccess, normalizePlanTier } from "./plans";
import { normalizeMetadataHandle } from "./profile-metadata";

export const UNCLAIMED_HANDLE_SURFACES = [
  "unclaimed_handle",
  "unclaimed_handle_non_canonical",
] as const;
export type UnclaimedHandleSurface = (typeof UNCLAIMED_HANDLE_SURFACES)[number];

export const PROFILE_VIRAL_CLAIM_SURFACES = [
  "profile_viral_banner",
  "profile_viral_banner_direct",
] as const;
export type ProfileViralClaimSurface = (typeof PROFILE_VIRAL_CLAIM_SURFACES)[number];

const MAX_ROUTE_HANDLE_RAW_LENGTH = 128;
const NON_CANONICAL_CANDIDATE_REGEX = /^@?[a-zA-Z0-9_-]{3,32}$/;
const BIDI_AND_INVISIBLE_FORMAT_REGEX = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/;
const WHITESPACE_OR_DELIMITER_REGEX = /[\s/\\?#]/;

export type RouteHandleState =
  | { readonly kind: "canonical"; readonly handle: string }
  | { readonly kind: "non_canonical_candidate"; readonly handle: string }
  | { readonly kind: "invalid" };

function hasUnsafeRouteChars(value: string): boolean {
  if (WHITESPACE_OR_DELIMITER_REGEX.test(value) || BIDI_AND_INVISIBLE_FORMAT_REGEX.test(value)) {
    return true;
  }
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      return true;
    }
  }
  return false;
}

/**
 * Classifies a dynamic `/[handle]` route segment safely:
 * - Decodes at most once in `try/catch` and caps raw/decoded length at 128 chars.
 * - Rejects control chars, whitespace, path/query delimiters, BiDi overrides, and reserved routes.
 * - Distinguishes exact canonical lowercase handles (`"canonical"`) from mixed-case or
 *   `@`-prefixed valid candidates (`"non_canonical_candidate"`) so exact-case `getUserByHandle`
 *   misses never falsely claim an already-taken handle is available.
 */
export function resolveRouteHandleState(rawParam: unknown): RouteHandleState {
  if (typeof rawParam !== "string") {
    return { kind: "invalid" };
  }
  if (
    rawParam.length === 0 ||
    rawParam.length > MAX_ROUTE_HANDLE_RAW_LENGTH ||
    hasUnsafeRouteChars(rawParam)
  ) {
    return { kind: "invalid" };
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(rawParam);
  } catch {
    return { kind: "invalid" };
  }

  if (
    decoded.length === 0 ||
    decoded.length > MAX_ROUTE_HANDLE_RAW_LENGTH ||
    hasUnsafeRouteChars(decoded)
  ) {
    return { kind: "invalid" };
  }

  const canonical = normalizeMetadataHandle(decoded);
  if (canonical !== null) {
    return { kind: "canonical", handle: canonical };
  }

  if (!NON_CANONICAL_CANDIDATE_REGEX.test(decoded)) {
    return { kind: "invalid" };
  }

  const normalizedCandidate = normalizePendingHandle(decoded);
  if (normalizedCandidate === null) {
    return { kind: "invalid" };
  }

  return { kind: "non_canonical_candidate", handle: normalizedCandidate };
}

/** Builds a strictly canonical internal `/<handle>` path, or `null` if invalid/non-canonical. */
export function resolveSafeCanonicalProfilePath(rawHandle?: string | null): string | null {
  const canonical = normalizeMetadataHandle(rawHandle);
  return canonical ? `/${canonical}` : null;
}

/** Builds a safe internal `/` fallback link preserving a validated referral handle if present. */
export function resolveHomeFallbackHref(activeRef?: string | null): string {
  const safeRef = normalizeReferralHandle(activeRef);
  return safeRef ? `/?ref=${encodeURIComponent(safeRef)}` : "/";
}

export interface ProfileViralBannerConfig {
  readonly ownerHandle: string;
  readonly ownerIsPaid: boolean;
  readonly rewardLeadText: "and start with " | "and you both unlock ";
  readonly exploreHref: string;
  readonly directRegisterHref: string;
}

/**
 * Defensive trust gate for the signed-out public profile viral invite banner.
 * Rejects owners, signed-in visitors, unloaded auth, `demo_*` profiles, and invalid/reserved handles.
 */
export function resolveProfileViralBannerConfig(input: {
  readonly isOwner: boolean;
  readonly authLoaded: boolean;
  readonly isSignedIn: boolean;
  readonly userId?: string | null;
  readonly handle?: string | null;
  readonly subscriptionPlan?: string | null;
}): ProfileViralBannerConfig | null {
  if (input.isOwner || !input.authLoaded || input.isSignedIn) {
    return null;
  }
  const userId = typeof input.userId === "string" ? input.userId.trim() : "";
  if (!userId || userId.startsWith("demo_")) {
    return null;
  }

  const ownerHandle = normalizeReferralHandle(input.handle);
  if (!ownerHandle) {
    return null;
  }

  const ownerIsPaid = hasPlanAccess(normalizePlanTier(input.subscriptionPlan), "premium");

  return {
    ownerHandle,
    ownerIsPaid,
    rewardLeadText: ownerIsPaid ? "and start with " : "and you both unlock ",
    exploreHref: `/?ref=${encodeURIComponent(ownerHandle)}`,
    directRegisterHref: buildRegisterHref({ ref: ownerHandle }),
  };
}

export type ProfileViralClaimAction =
  | { readonly kind: "blocked" }
  | {
      readonly kind: "direct_signup";
      readonly ref: string;
      readonly href: string;
      readonly clearPending: true;
    }
  | {
      readonly kind: "invalid";
      readonly error: string;
    }
  | {
      readonly kind: "taken_owner";
      readonly error: string;
    }
  | {
      readonly kind: "claim_handle";
      readonly handle: string;
      readonly ref: string;
      readonly href: string;
    };

function getCompactProfileHandleError(rawDraft: string): string {
  const cleaned = rawDraft.trim().replace(/^@/, "").toLowerCase();
  const rawError = getHandleError(cleaned);
  if (!rawError) {
    return "Use 3–32 chars (a-z, 0-9, _ or -).";
  }
  if (cleaned.length < 3 || cleaned.length > 32) {
    return "Use 3–32 chars (a-z, 0-9, _ or -).";
  }
  if (rawError.toLowerCase().includes("reserved")) {
    return "That handle is reserved — try another.";
  }
  return "Letters, numbers, _ and - only.";
}

/**
 * Evaluates a signed-out visitor's submission from the public profile viral banner.
 * Never echoes raw untrusted input in error text and blocks self-claiming the profile owner's handle.
 */
export function resolveProfileViralClaimAction(input: {
  readonly draft: string;
  readonly ownerHandle?: string | null;
}): ProfileViralClaimAction {
  const safeOwner = normalizeReferralHandle(input.ownerHandle);
  if (!safeOwner) {
    return { kind: "blocked" };
  }

  const trimmed = input.draft.trim();
  if (!trimmed) {
    return {
      kind: "direct_signup",
      ref: safeOwner,
      href: buildRegisterHref({ ref: safeOwner }),
      clearPending: true,
    };
  }

  const normalized = normalizePendingHandle(trimmed);
  if (!normalized) {
    return {
      kind: "invalid",
      error: getCompactProfileHandleError(trimmed),
    };
  }

  if (normalized === safeOwner) {
    return {
      kind: "taken_owner",
      error: "That handle is already taken — try your own name.",
    };
  }

  return {
    kind: "claim_handle",
    handle: normalized,
    ref: safeOwner,
    href: buildRegisterHref({ handle: normalized, ref: safeOwner }),
  };
}
