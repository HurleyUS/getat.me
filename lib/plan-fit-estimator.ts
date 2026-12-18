import { MAX_REFERRAL_BONUS_LINKS } from "./invite-referrals";
import {
  FREE_LINK_LIMIT,
  PLAN_CATALOG,
  PLAN_RANK,
  formatPlanDisplayName,
  type PaidPlanKey,
  type PlanPeriod,
  type PlanTier,
} from "./plans";

export const PLAN_FIT_TIERS = ["free", "premium", "pro", "promax"] as const;
export const PLAN_FIT_BILLING_INTERVALS = ["annual", "month"] as const;
export const PLAN_FIT_LINK_VOLUMES = ["up_to_free", "unlimited"] as const;

export type PlanFitLinkVolume = (typeof PLAN_FIT_LINK_VOLUMES)[number];

export const PLAN_ANCHOR_IDS: Readonly<Record<PaidPlanKey, string>> = {
  premium: "premium-plan",
  pro: "pro-plan",
  promax: "promax-plan",
};

export interface PlanFitNeeds {
  readonly linkVolume: PlanFitLinkVolume;
  readonly customDomain: boolean;
  readonly bookingForm: boolean;
  readonly liveMessagingReferrals: boolean;
  readonly paymentSettingsMedia: boolean;
  readonly billingInterval: PlanPeriod;
}

export const DEFAULT_PLAN_FIT_NEEDS: PlanFitNeeds = {
  linkVolume: "up_to_free",
  customDomain: false,
  bookingForm: false,
  liveMessagingReferrals: false,
  paymentSettingsMedia: false,
  billingInterval: "annual",
};

export interface PlanAnnualSavingsSummary {
  readonly monthlyCents: number;
  readonly annualMonthlyCents: number;
  readonly monthlyYearTotalCents: number;
  readonly annualBilledTotalCents: number;
  readonly annualSavingsCents: number;
  readonly savingsPercent: number;
  readonly annualSavingsDisplay: string;
  readonly annualBilledTotalDisplay: string;
  readonly monthlyYearTotalDisplay: string;
}

export interface PlanFitRecommendation {
  readonly recommendedTier: PlanTier;
  readonly planName: string;
  readonly tagline: string;
  readonly billingInterval: PlanPeriod;
  readonly priceDisplay: string;
  readonly alternatePriceDisplay: string | null;
  readonly anchorId: string | null;
  readonly savings: PlanAnnualSavingsSummary;
  readonly proSavings: PlanAnnualSavingsSummary;
  readonly matchedReasons: readonly string[];
}

function getPaidPlanEntry(tier: PaidPlanKey) {
  switch (tier) {
    case "premium":
      return PLAN_CATALOG.premium;
    case "pro":
      return PLAN_CATALOG.pro;
    case "promax":
      return PLAN_CATALOG.promax;
  }
}

/**
 * Formats integer cents as USD without floating-point drift (omits `.00` on whole dollars).
 */
export function formatCentsUsd(rawCents: number): string {
  const safeCents = Number.isFinite(rawCents) ? Math.max(0, Math.round(rawCents)) : 0;
  const dollars = Math.floor(safeCents / 100);
  const remainder = safeCents % 100;
  const currencyPrefix = "$";
  if (remainder === 0) {
    return `${currencyPrefix}${dollars}`;
  }
  return `${currencyPrefix}${dollars}.${String(remainder).padStart(2, "0")}`;
}

/**
 * Resolves the scroll anchor ID inside Clerk's PricingTable for a recommended tier.
 * Returns `null` for `"free"` so the estimator never targets Clerk's hidden free card.
 */
export function resolvePlanAnchorId(tier: PlanTier): string | null {
  switch (tier) {
    case "free":
      return null;
    case "premium":
      return PLAN_ANCHOR_IDS.premium;
    case "pro":
      return PLAN_ANCHOR_IDS.pro;
    case "promax":
      return PLAN_ANCHOR_IDS.promax;
  }
}

/**
 * Returns Clerk PricingTable card CSS selectors for a paid tier, prioritizing the live
 * `PLAN_CATALOG` slug (including Clerk's historical `"permium"` slug) with a tier-key fallback.
 */
export function getClerkCardSelectorsForTier(tier: PaidPlanKey): readonly string[] {
  const slug = getPaidPlanEntry(tier).slug;
  const primary = `.cl-pricingTableCard__${slug}`;
  const fallback = `.cl-pricingTableCard__${tier}`;
  return primary === fallback ? [primary] : [primary, fallback];
}

/**
 * Computes exact annual-vs-monthly billing totals and savings in integer cents strictly from
 * `PLAN_CATALOG`.
 */
export function computePlanAnnualSavings(tier: PlanTier): PlanAnnualSavingsSummary {
  if (tier === "free") {
    const zero = formatCentsUsd(0);
    return {
      monthlyCents: 0,
      annualMonthlyCents: 0,
      monthlyYearTotalCents: 0,
      annualBilledTotalCents: 0,
      annualSavingsCents: 0,
      savingsPercent: 0,
      annualSavingsDisplay: zero,
      annualBilledTotalDisplay: zero,
      monthlyYearTotalDisplay: zero,
    };
  }

  const plan = getPaidPlanEntry(tier);
  const monthlyCents = Math.round(plan.monthlyPrice * 100);
  const annualMonthlyCents = Math.round(plan.annualMonthlyPrice * 100);
  const monthlyYearTotalCents = monthlyCents * 12;
  const annualBilledTotalCents = annualMonthlyCents * 12;
  const annualSavingsCents = Math.max(0, monthlyYearTotalCents - annualBilledTotalCents);
  const savingsPercent =
    monthlyCents > 0
      ? Math.max(0, Math.round(((monthlyCents - annualMonthlyCents) / monthlyCents) * 100))
      : 0;

  return {
    monthlyCents,
    annualMonthlyCents,
    monthlyYearTotalCents,
    annualBilledTotalCents,
    annualSavingsCents,
    savingsPercent,
    annualSavingsDisplay: formatCentsUsd(annualSavingsCents),
    annualBilledTotalDisplay: formatCentsUsd(annualBilledTotalCents),
    monthlyYearTotalDisplay: formatCentsUsd(monthlyYearTotalCents),
  };
}

function maxTier(current: PlanTier, required: PlanTier): PlanTier {
  return PLAN_RANK[required] > PLAN_RANK[current] ? required : current;
}

/**
 * Evaluates a visitor's selected feature needs and billing interval against `PLAN_CATALOG`
 * and `FREE_LINK_LIMIT` to produce a deterministic tier recommendation and annual-savings summary.
 */
export function evaluatePlanFit(needs: PlanFitNeeds): PlanFitRecommendation {
  const billingInterval: PlanPeriod = needs.billingInterval === "month" ? "month" : "annual";
  const linkVolume: PlanFitLinkVolume =
    needs.linkVolume === "unlimited" ? "unlimited" : "up_to_free";

  let recommendedTier: PlanTier = "free";
  const matchedReasons: string[] = [];

  if (linkVolume === "unlimited") {
    recommendedTier = maxTier(recommendedTier, "premium");
    matchedReasons.push("Unlimited links with categories and ordering");
  } else {
    matchedReasons.push(
      `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} bonus via friend invites, ${FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS} max)`,
    );
  }

  if (needs.customDomain) {
    recommendedTier = maxTier(recommendedTier, "pro");
    matchedReasons.push("Concierge custom domain DNS setup");
  }

  if (needs.bookingForm) {
    recommendedTier = maxTier(recommendedTier, "pro");
    matchedReasons.push("Native booking form with owner .ics calendar export");
  }

  if (needs.liveMessagingReferrals) {
    recommendedTier = maxTier(recommendedTier, "pro");
    matchedReasons.push("Live messaging, client referrals, reviews & 30-day analytics");
  }

  if (needs.paymentSettingsMedia) {
    recommendedTier = maxTier(recommendedTier, "promax");
    matchedReasons.push(
      "Appointment payment settings, custom schedules, rich media posts & badge applications",
    );
  }

  const savings = computePlanAnnualSavings(recommendedTier);
  const proSavings = computePlanAnnualSavings("pro");

  if (recommendedTier === "free") {
    return {
      recommendedTier: "free",
      planName: formatPlanDisplayName("free"),
      tagline: `Start free forever with ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via invites) and 9 themes.`,
      billingInterval,
      priceDisplay: `${formatCentsUsd(0)}/mo`,
      alternatePriceDisplay: null,
      anchorId: null,
      savings,
      proSavings,
      matchedReasons,
    };
  }

  const plan = getPaidPlanEntry(recommendedTier);
  const alternateInterval: PlanPeriod = billingInterval === "annual" ? "month" : "annual";

  return {
    recommendedTier,
    planName: plan.name,
    tagline: plan.tagline,
    billingInterval,
    priceDisplay: plan.price[billingInterval],
    alternatePriceDisplay: plan.price[alternateInterval],
    anchorId: resolvePlanAnchorId(recommendedTier),
    savings,
    proSavings,
    matchedReasons,
  };
}
