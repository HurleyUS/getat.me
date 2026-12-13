import { getHandleError } from "./handles";
import {
  hasActiveLegacySubscription,
  hasPlanAccess,
  parsePaidPlanKey,
  type PaidPlanKey,
  type PlanTier,
} from "./plans";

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
