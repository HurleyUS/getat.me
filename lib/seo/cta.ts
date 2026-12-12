import { hasPlanAccess, type PlanTier } from "@/lib/plans";
import { SITE_URL } from "@/lib/structured-data";

function hasAsciiControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}

export type SeoCtaAuthState = "signed_out" | "loading_plan" | "free" | "premium" | "pro" | "promax";

function isSafeRelativeHref(value: string): boolean {
  if (!value || hasAsciiControlChar(value) || !value.startsWith("/") || value.includes("\\")) {
    return false;
  }
  if (value.startsWith("//")) return false;
  try {
    const parsed = new URL(value, SITE_URL);
    return (
      parsed.origin === SITE_URL &&
      parsed.pathname.startsWith("/") &&
      !parsed.pathname.startsWith("//")
    );
  } catch {
    return false;
  }
}

/**
 * Validates that an internal navigation href is strictly same-origin relative,
 * blocking ASCII control-character WHATWG bypasses (`/\t/evil.com`), dot-segment
 * collapses (`/.//evil.com`, `/..//evil.com`, `/%2e//evil.com`), protocol-relative
 * URLs (`//evil.com`), backslashes (`/\evil.com`), and non-HTTP schemes (`javascript:`).
 */
export function sanitizeInternalHref(href: string, fallback = "/"): string {
  const safeFallback = isSafeRelativeHref(fallback.trim()) ? fallback.trim() : "/";
  if (typeof href !== "string") return safeFallback;
  const trimmed = href.trim();
  if (
    !trimmed ||
    hasAsciiControlChar(trimmed) ||
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\")
  ) {
    return safeFallback;
  }

  try {
    const parsed = new URL(trimmed, SITE_URL);
    if (
      parsed.origin !== SITE_URL ||
      !parsed.pathname.startsWith("/") ||
      parsed.pathname.startsWith("//")
    ) {
      return safeFallback;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return safeFallback;
  }
}

/**
 * Resolves the auth- and entitlement-aware rendering state for `SeoConversionCta`:
 * - Returns `"signed_out"` when Clerk auth is not yet loaded or the visitor is signed out.
 * - Returns `"loading_plan"` while a signed-in user's effective plan (including legacy Stripe
 *   entitlements from Convex) is still settling so we never flash a duplicate checkout button.
 * - Otherwise returns the resolved `effectivePlan` (`"free" | "premium" | "pro" | "promax"`).
 */
export function resolveSeoCtaState(params: {
  authLoaded: boolean;
  isSignedIn?: boolean;
  userId?: string | null;
  isPlanLoaded: boolean;
  effectivePlan: PlanTier;
}): SeoCtaAuthState {
  if (!params.authLoaded || !params.isSignedIn || !params.userId) {
    return "signed_out";
  }
  if (!params.isPlanLoaded) {
    return "loading_plan";
  }
  return params.effectivePlan;
}

/**
 * Emits `upsell_viewed` only on full-card Pro conversion blocks once entitlement
 * state has settled, never for users who already hold Pro/ProMax access or an active
 * legacy Stripe subscription (which cannot be prorated through Clerk checkout).
 */
export function shouldTrackSeoUpsellImpression(params: {
  variant: "hero" | "full";
  isPlanLoaded: boolean;
  effectivePlan: PlanTier;
  hasActiveLegacyPlan?: boolean;
}): boolean {
  return (
    params.variant === "full" &&
    params.isPlanLoaded &&
    !params.hasActiveLegacyPlan &&
    !hasPlanAccess(params.effectivePlan, "pro")
  );
}
