import {
  formatPlanDisplayName,
  hasActiveLegacySubscription,
  hasPlanAccess,
  parsePaidPlanKey,
  type PaidPlanKey,
  type PlanTier,
} from "./plans";

export const LIMIT_UPSELL_SOURCES = {
  limitBannerLinks: "limit_banner_links",
  profileLinksApproaching: "profile_links_approaching",
  dashboardLinkLimit: "dashboard_link_limit",
  dashboardAnalytics: "dashboard_analytics",
  profileAnalytics: "profile_analytics",
  dashboardCustomDomain: "dashboard_custom_domain",
  profileCustomDomain: "profile_custom_domain",
  dashboardBooking: "dashboard_booking",
  profileBooking: "profile_booking",
} as const;

export type UpsellActionRenderState =
  | { readonly kind: "upsell" }
  | { readonly kind: "legacy_plan"; readonly legacyPlan: PaidPlanKey | null };

type UpsellGateState =
  | { readonly kind: "unlocked" }
  | { readonly kind: "loading" }
  | UpsellActionRenderState;

type LinkLimitUpsellState =
  | { readonly kind: "hidden" }
  | { readonly kind: "loading" }
  | UpsellActionRenderState;

type LegacyUpgradeActionState = { readonly kind: "loading" } | UpsellActionRenderState;

interface UpsellGateStateInput {
  requiredPlan: PaidPlanKey;
  effectivePlan: PlanTier;
  isPlanLoaded: boolean;
  isLegacyPlanChecked: boolean;
  activeLegacyPlan?: string | null;
  bypassGates?: boolean;
}

interface LinkLimitUpsellStateInput {
  linkCount: number;
  threshold: number;
  maxExclusive?: number;
  hasUnlimitedLinks: boolean;
  isPlanLoaded: boolean;
  isLegacyPlanChecked: boolean;
  activeLegacyPlan?: string | null;
  bypassGates?: boolean;
}

interface LegacyUpgradeActionStateInput {
  isPlanLoaded: boolean;
  isLegacyPlanChecked: boolean;
  activeLegacyPlan?: string | null;
}

/**
 * Resolves a gated feature surface (`FeatureGate`, `CustomDomainCard`, dashboard Pro gates):
 * - Checks entitlement BEFORE legacy status so Legacy Pro/ProMax payers keep access to features
 *   included in their plan and Clerk Pro users aren't locked out on transient Convex lag.
 * - Fails closed into `"loading"` before rendering any Clerk Checkout button until Convex confirms
 *   whether an active legacy Stripe subscription exists.
 * - Routes non-entitled legacy payers into `"legacy_plan"` so they are never invited into a second
 *   Clerk subscription.
 */
export function resolveUpsellGateState(params: UpsellGateStateInput): UpsellGateState {
  if (params.bypassGates) {
    return { kind: "unlocked" };
  }
  if (!params.isPlanLoaded) {
    return { kind: "loading" };
  }
  if (hasPlanAccess(params.effectivePlan, params.requiredPlan)) {
    return { kind: "unlocked" };
  }
  if (!params.isLegacyPlanChecked) {
    return { kind: "loading" };
  }
  if (hasActiveLegacySubscription(params.activeLegacyPlan)) {
    return {
      kind: "legacy_plan",
      legacyPlan: parsePaidPlanKey(params.activeLegacyPlan),
    };
  }
  return { kind: "upsell" };
}

/**
 * Resolves a Free-tier link-limit banner (approaching N-1 nudge or hard N limit):
 * - Hides when unlimited links are active, below `threshold`, or at/above `maxExclusive`.
 * - Fails closed into `"loading"` until both `isPlanLoaded` and `isLegacyPlanChecked` resolve.
 * - Guards unmapped active legacy Stripe payers into `"legacy_plan"`.
 */
export function resolveLinkLimitUpsellState(
  params: LinkLimitUpsellStateInput,
): LinkLimitUpsellState {
  if (params.bypassGates || params.hasUnlimitedLinks || params.linkCount < params.threshold) {
    return { kind: "hidden" };
  }
  if (params.maxExclusive !== undefined && params.linkCount >= params.maxExclusive) {
    return { kind: "hidden" };
  }
  return resolveLegacyUpgradeActionState(params);
}

/**
 * Resolves upgrade-only actions (`PlanInfo`, `LimitBanner`, `AddLinkForm` race fallback,
 * `InviteFriendsCard`, dashboard plan card) with strict fail-closed legacy Stripe protection.
 */
export function resolveLegacyUpgradeActionState(
  params: LegacyUpgradeActionStateInput,
): LegacyUpgradeActionState {
  if (!params.isPlanLoaded || !params.isLegacyPlanChecked) {
    return { kind: "loading" };
  }
  if (hasActiveLegacySubscription(params.activeLegacyPlan)) {
    return {
      kind: "legacy_plan",
      legacyPlan: parsePaidPlanKey(params.activeLegacyPlan),
    };
  }
  return { kind: "upsell" };
}

/**
 * Emits `upsell_viewed` strictly when a confirmed non-legacy account sees an actionable upgrade CTA.
 */
export function shouldTrackUpsellImpression(state: { readonly kind: string }): boolean {
  return state.kind === "upsell";
}

/**
 * Formats an active legacy Stripe plan label without ever mislabeling an unmapped legacy
 * subscription as `"Free"`.
 */
export function formatLegacyPlanLabel(legacyPlan: PaidPlanKey | null, compact = false): string {
  if (legacyPlan) {
    return `${formatPlanDisplayName(legacyPlan)} (Legacy)`;
  }
  return compact ? "Legacy" : "Legacy Subscription";
}
