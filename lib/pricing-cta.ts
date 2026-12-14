import { getHandleError } from "./handles";
import { LIMIT_UPSELL_SOURCES } from "./limit-upsell";
import {
  hasActiveLegacySubscription,
  hasPlanAccess,
  parsePaidPlanKey,
  type PaidPlanKey,
  type PlanTier,
} from "./plans";

type ProAnchorPricingSource =
  | typeof LIMIT_UPSELL_SOURCES.dashboardBooking
  | typeof LIMIT_UPSELL_SOURCES.dashboardAnalytics
  | typeof LIMIT_UPSELL_SOURCES.profileBooking
  | typeof LIMIT_UPSELL_SOURCES.profileAnalytics;

interface PricingSourceContext {
  readonly source: ProAnchorPricingSource;
  readonly badge: string;
  readonly jumpLabel: string;
  readonly shouldAnchorPro: true;
}

const PRICING_SOURCE_CONTEXT_BY_SOURCE: Readonly<
  Record<ProAnchorPricingSource, PricingSourceContext>
> = {
  [LIMIT_UPSELL_SOURCES.dashboardBooking]: {
    source: LIMIT_UPSELL_SOURCES.dashboardBooking,
    badge: "Pro Bookings · Recommended",
    jumpLabel: "Jump to Pro for Bookings",
    shouldAnchorPro: true,
  },
  [LIMIT_UPSELL_SOURCES.dashboardAnalytics]: {
    source: LIMIT_UPSELL_SOURCES.dashboardAnalytics,
    badge: "Pro Analytics · Recommended",
    jumpLabel: "Jump to Pro for Analytics",
    shouldAnchorPro: true,
  },
  [LIMIT_UPSELL_SOURCES.profileBooking]: {
    source: LIMIT_UPSELL_SOURCES.profileBooking,
    badge: "Pro Bookings · Recommended",
    jumpLabel: "Jump to Pro for Bookings",
    shouldAnchorPro: true,
  },
  [LIMIT_UPSELL_SOURCES.profileAnalytics]: {
    source: LIMIT_UPSELL_SOURCES.profileAnalytics,
    badge: "Pro Analytics · Recommended",
    jumpLabel: "Jump to Pro for Analytics",
    shouldAnchorPro: true,
  },
};

function unwrapNormalizedSource(rawSource?: string | readonly string[] | null): string {
  const first = Array.isArray(rawSource) ? rawSource[0] : rawSource;
  return typeof first === "string" ? first.trim().toLowerCase() : "";
}

/**
 * Resolves closed-allowlist contextual hero copy & Pro-plan anchor intent for booking/analytics
 * upsell arrivals on `/pricing`. Strictly ignores untrusted query values so raw input is never
 * reflected into DOM or URLs.
 */
export function resolvePricingSourceContext(
  rawSource?: string | readonly string[] | null,
): PricingSourceContext | null {
  const normalized = unwrapNormalizedSource(rawSource);
  if (!normalized || !Object.hasOwn(PRICING_SOURCE_CONTEXT_BY_SOURCE, normalized)) {
    return null;
  }
  return PRICING_SOURCE_CONTEXT_BY_SOURCE[normalized as ProAnchorPricingSource];
}

/**
 * Returns true when `/pricing` should anchor/scroll directly to the Pro plan card on arrival
 * (currently `dashboard_booking`, `dashboard_analytics`, `profile_booking`, `profile_analytics`).
 */
export function shouldAutoScrollToProPlan(rawSource?: string | readonly string[] | null): boolean {
  return resolvePricingSourceContext(rawSource) !== null;
}

const CLERK_BASE64_CHARSET = /^[A-Za-z0-9+/=_-]+$/;
const PUBLIC_FQDN_REGEX = /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const IPV4_LITERAL_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/;
const RESERVED_PLACEHOLDER_SUFFIXES = [
  ".example",
  ".invalid",
  ".test",
  ".localhost",
  ".local",
  ".internal",
] as const;

function extractPublishableKeyPayload(publishableKey?: string | null): string | null {
  if (typeof publishableKey !== "string") return null;
  const trimmed = publishableKey.trim();
  const prefix = trimmed.startsWith("pk_live_")
    ? "pk_live_"
    : trimmed.startsWith("pk_test_")
      ? "pk_test_"
      : null;
  if (!prefix) return null;

  const encoded = trimmed.slice(prefix.length);
  if (!encoded || encoded.length > 512 || !CLERK_BASE64_CHARSET.test(encoded)) {
    return null;
  }
  return encoded;
}

function decodeBase64HostWithSentinel(encoded: string): string | null {
  if (typeof globalThis.atob !== "function") return null;
  const standardBase64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const remainder = standardBase64.length % 4;
  if (remainder === 1) return null;
  const padded = remainder === 0 ? standardBase64 : standardBase64 + "=".repeat(4 - remainder);

  try {
    const decoded = globalThis.atob(padded);
    return decoded.endsWith("$") ? decoded.slice(0, -1).toLowerCase() : null;
  } catch {
    return null;
  }
}

function isValidPublicClerkHost(host: string): boolean {
  if (!host || host.includes("$") || host.includes("://") || host.includes("/")) {
    return false;
  }
  if (IPV4_LITERAL_REGEX.test(host) || !PUBLIC_FQDN_REGEX.test(host) || host === "localhost") {
    return false;
  }
  return !RESERVED_PLACEHOLDER_SUFFIXES.some((suffix) => host.endsWith(suffix));
}

/**
 * Decodes a Clerk `pk_live_` / `pk_test_` publishable key into a validated `https://<fqdn>`
 * Frontend API origin for `<link rel="preconnect">`. Uses Web-standard `atob` (Edge/browser/Node
 * safe) and fails closed to `null` on `sk_*`, malformed base64, IP literals, or RFC 2606 / local
 * placeholder domains.
 */
export function resolveClerkFrontendOrigin(publishableKey?: string | null): string | null {
  const encoded = extractPublishableKeyPayload(publishableKey);
  if (!encoded) return null;

  const host = decodeBase64HostWithSentinel(encoded);
  if (!host || !isValidPublicClerkHost(host)) return null;

  try {
    const parsed = new URL(`https://${host}`);
    const expectedOrigin = `https://${host}`;
    return parsed.protocol === "https:" &&
      parsed.hostname === host &&
      parsed.port === "" &&
      parsed.origin === expectedOrigin
      ? parsed.origin
      : null;
  } catch {
    return null;
  }
}

interface PricingTableStateInput {
  authLoaded: boolean;
  isSignedIn?: boolean;
  userId?: string | null;
  isPlanLoaded: boolean;
  isLegacyPlanChecked: boolean;
  activeLegacyPlan?: string | null;
}

type PricingTableState =
  | { readonly kind: "table" }
  | { readonly kind: "loading" }
  | { readonly kind: "legacy_plan"; readonly legacyPlan: PaidPlanKey | null };

interface PricingBottomCtaStateInput extends PricingTableStateInput {
  effectivePlan: PlanTier;
  userHandle?: string | null;
}

type PricingBottomCtaState =
  | {
      readonly kind: "signed_out";
      readonly primaryHref: "/register";
      readonly primaryLabel: "Get Started Free";
    }
  | {
      readonly kind: "loading_plan";
    }
  | {
      readonly kind: "legacy_plan";
      readonly legacyPlan: PaidPlanKey | null;
      readonly primaryHref: "/contact";
      readonly primaryLabel: "Contact Billing Support";
      readonly secondaryHref: string;
      readonly secondaryLabel: "Go to Dashboard" | "Set Up Profile";
    }
  | {
      readonly kind: "pro";
      readonly primaryHref: string;
      readonly primaryLabel: "Go to Dashboard" | "Set Up Profile";
    }
  | {
      readonly kind: "upgrade";
      readonly currentPlan: "free" | "premium";
    };

function resolveDashboardDestination(userHandle?: string | null): {
  readonly href: string;
  readonly label: "Go to Dashboard" | "Set Up Profile";
} {
  const normalized = userHandle?.trim().toLowerCase() ?? "";
  if (normalized && getHandleError(normalized) === null) {
    return { href: `/${normalized}/dashboard`, label: "Go to Dashboard" };
  }
  return { href: "/onboarding", label: "Set Up Profile" };
}

/**
 * Resolves whether `PricingTableSection` renders Clerk's interactive `<PricingTable />`,
 * waits behind `<PricingTableSkeleton />` while a signed-in user's legacy Stripe status is
 * verified from Convex, or replaces Clerk checkout with a Legacy Subscription Status Card.
 * Signed-out visitors always see `<PricingTable />` immediately.
 */
export function resolvePricingTableState(params: PricingTableStateInput): PricingTableState {
  if (!params.authLoaded || !params.isSignedIn || !params.userId) {
    return { kind: "table" };
  }
  if (!params.isPlanLoaded || !params.isLegacyPlanChecked) {
    return { kind: "loading" };
  }
  if (hasActiveLegacySubscription(params.activeLegacyPlan)) {
    return {
      kind: "legacy_plan",
      legacyPlan: parsePaidPlanKey(params.activeLegacyPlan),
    };
  }
  return { kind: "table" };
}

/**
 * Resolves the auth- and entitlement-aware state for `PricingBottomCta` on `/pricing`.
 * Mirrors `SeoConversionCta`: signed-in accounts fail closed into `"loading_plan"` until
 * Convex verifies legacy Stripe status, and any active legacy subscription is guarded
 * before Pro/upgrade branches so legacy payers never get a Clerk double-subscribe path.
 */
export function resolvePricingBottomCtaState(
  params: PricingBottomCtaStateInput,
): PricingBottomCtaState {
  if (!params.authLoaded || !params.isSignedIn || !params.userId) {
    return {
      kind: "signed_out",
      primaryHref: "/register",
      primaryLabel: "Get Started Free",
    };
  }
  if (!params.isPlanLoaded || !params.isLegacyPlanChecked) {
    return { kind: "loading_plan" };
  }

  const dest = resolveDashboardDestination(params.userHandle);

  if (hasActiveLegacySubscription(params.activeLegacyPlan)) {
    return {
      kind: "legacy_plan",
      legacyPlan: parsePaidPlanKey(params.activeLegacyPlan),
      primaryHref: "/contact",
      primaryLabel: "Contact Billing Support",
      secondaryHref: dest.href,
      secondaryLabel: dest.label,
    };
  }

  if (hasPlanAccess(params.effectivePlan, "pro")) {
    return {
      kind: "pro",
      primaryHref: dest.href,
      primaryLabel: dest.label,
    };
  }

  return {
    kind: "upgrade",
    currentPlan: params.effectivePlan === "premium" ? "premium" : "free",
  };
}
