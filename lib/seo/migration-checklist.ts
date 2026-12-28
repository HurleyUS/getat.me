import { MAX_REFERRAL_BONUS_LINKS } from "../invite-referrals";
import { LINK_TEMPLATES, LINK_TEMPLATE_CATEGORIES } from "../link-templates";
import { computePlanAnnualSavings } from "../plan-fit-estimator";
import {
  FREE_LINK_LIMIT,
  PLAN_CATALOG,
  PLAN_RANK,
  formatPlanDisplayName,
  type PaidPlanKey,
  type PlanTier,
} from "../plans";
import { BUILT_IN_THEMES } from "../themes";

export const MIGRATION_CHECKLIST_INTERACTION_ACTIONS = ["step_toggled", "feature_toggled"] as const;
export type MigrationChecklistInteractionAction =
  (typeof MIGRATION_CHECKLIST_INTERACTION_ACTIONS)[number];

export const MIGRATION_CHECKLIST_CTA_ACTIONS = ["cta_register", "cta_pricing"] as const;
export type MigrationChecklistCtaAction = (typeof MIGRATION_CHECKLIST_CTA_ACTIONS)[number];

export const MIGRATION_CHECKLIST_INTERACTED_EVENT = "migration_checklist_interacted" as const;
export const MIGRATION_CHECKLIST_CTA_CLICKED_EVENT = "migration_checklist_cta_clicked" as const;

export const MIGRATION_CAPABILITY_IDS = [
  "core_links",
  "unlimited_links",
  "bookings_and_ics",
  "reviews_and_chat",
  "analytics_and_domain",
  "promax_suite",
] as const;

export type MigrationCapabilityId = (typeof MIGRATION_CAPABILITY_IDS)[number];

export interface MigrationCapabilityItem {
  readonly id: MigrationCapabilityId;
  readonly label: string;
  readonly detail: string;
  readonly requiredTier: PlanTier;
  readonly tierLabel: string;
}

const FREE_MAX_LINKS = FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS;
const LINK_TEMPLATE_COUNT = LINK_TEMPLATES.length;
const LINK_CATEGORY_SUMMARY = LINK_TEMPLATE_CATEGORIES.join(", ");
const THEME_COUNT = BUILT_IN_THEMES.length;

export const MIGRATION_CAPABILITY_ITEMS: readonly MigrationCapabilityItem[] = [
  {
    id: "core_links",
    label: `Core links, ${THEME_COUNT} dark themes & ${LINK_TEMPLATE_COUNT} templates`,
    detail: `Up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites, ${FREE_MAX_LINKS} max) across ${LINK_CATEGORY_SUMMARY} plus QR sharing.`,
    requiredTier: "free",
    tierLabel: formatPlanDisplayName("free"),
  },
  {
    id: "unlimited_links",
    label: `More than ${FREE_MAX_LINKS} links & unlimited sections`,
    detail:
      "Bring over every social, portfolio, music, and payment URL with drag-and-drop ordering and collapsible sections.",
    requiredTier: "premium",
    tierLabel: PLAN_CATALOG.premium.name,
  },
  {
    id: "bookings_and_ics",
    label: "Native 30-min booking form & .ics export",
    detail:
      "Capture appointment requests directly on your profile (default Mon–Fri 9–5) with one-click owner .ics calendar export.",
    requiredTier: "pro",
    tierLabel: PLAN_CATALOG.pro.name,
  },
  {
    id: "reviews_and_chat",
    label: "Client ratings, referrals & live chat",
    detail:
      "Display verified testimonials, cross-refer trusted partners, and message visitors directly on your page.",
    requiredTier: "pro",
    tierLabel: PLAN_CATALOG.pro.name,
  },
  {
    id: "analytics_and_domain",
    label: "30-day daily analytics & custom domain",
    detail:
      "Track daily views and clicks over 30 days and connect your own domain via hands-on concierge DNS setup.",
    requiredTier: "pro",
    tierLabel: PLAN_CATALOG.pro.name,
  },
  {
    id: "promax_suite",
    label: "Custom schedules, payment settings & rich posts",
    detail:
      "Configure custom weekly booking hours, appointment payment settings, rich media posts, and Verified & Vetted badge applications.",
    requiredTier: "promax",
    tierLabel: PLAN_CATALOG.promax.name,
  },
] as const;

export const DEFAULT_MIGRATION_CAPABILITY_IDS: readonly MigrationCapabilityId[] = ["core_links"];

export interface MigrationChecklistStepItem {
  readonly id: string;
  readonly index: number;
  readonly title: string;
  readonly description: string;
  readonly badgeLabel: string;
}

const STEP_TIER_HINTS = ["Step 1 · Free", "Step 2 · Templates", "Step 3 · Launch & Pro"] as const;

/**
 * Maps a comparison page's existing `migrationSteps` into checkable readiness rows while
 * preserving truthful step copy and Bento.me post-shutdown context.
 */
export function buildMigrationStepItems(
  steps: readonly { readonly title: string; readonly description: string }[],
): readonly MigrationChecklistStepItem[] {
  return steps.map((step, index) => ({
    id: `step-${index + 1}`,
    index,
    title: step.title,
    description: step.description,
    badgeLabel: STEP_TIER_HINTS[index] ?? `Step ${index + 1}`,
  }));
}

export interface MigrationReadinessEvaluation {
  readonly completedSteps: number;
  readonly totalSteps: number;
  readonly progressPercent: number;
  readonly recommendedTier: PlanTier;
  readonly planName: string;
  readonly priceHeadline: string;
  readonly priceSubline: string;
  readonly savingsNote: string;
  readonly selectedCapabilityCount: number;
  readonly isAllStepsComplete: boolean;
}

function getPaidCatalogEntry(tier: PaidPlanKey) {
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
 * Evaluates checked migration steps and selected feature capabilities strictly against
 * `PLAN_CATALOG` and `PLAN_RANK`. Emits `"Free forever"` for Free and verbatim catalog prices
 * for paid tiers (zero non-catalog dollar strings in SEO HTML).
 */
export function evaluateMigrationReadiness(params: {
  readonly completedStepIndices: readonly number[];
  readonly totalSteps: number;
  readonly selectedCapabilities: readonly MigrationCapabilityId[];
}): MigrationReadinessEvaluation {
  const safeTotal = Math.max(1, Math.floor(params.totalSteps));
  const uniqueValidSteps = new Set<number>();
  for (const idx of params.completedStepIndices) {
    if (Number.isInteger(idx) && idx >= 0 && idx < safeTotal) {
      uniqueValidSteps.add(idx);
    }
  }
  const completedSteps = uniqueValidSteps.size;
  const progressPercent = Math.round((completedSteps / safeTotal) * 100);

  const selectedSet = new Set<MigrationCapabilityId>(params.selectedCapabilities);
  let recommendedTier: PlanTier = "free";
  let selectedCapabilityCount = 0;

  for (const item of MIGRATION_CAPABILITY_ITEMS) {
    if (selectedSet.has(item.id)) {
      selectedCapabilityCount += 1;
      if (PLAN_RANK[item.requiredTier] > PLAN_RANK[recommendedTier]) {
        recommendedTier = item.requiredTier;
      }
    }
  }

  if (recommendedTier === "free") {
    const proSavings = computePlanAnnualSavings("pro");
    const proSavingsText =
      proSavings.annualSavingsCents > 0
        ? ` (${proSavings.savingsPercent}% off monthly when billed annually)`
        : "";
    return {
      completedSteps,
      totalSteps: safeTotal,
      progressPercent,
      recommendedTier: "free",
      planName: formatPlanDisplayName("free"),
      priceHeadline: "Free forever",
      priceSubline: `No credit card required · Includes ${FREE_LINK_LIMIT} base links (up to ${FREE_MAX_LINKS} via invites), ${THEME_COUNT} dark themes & ${LINK_TEMPLATE_COUNT} templates.`,
      savingsNote: `Need bookings, reviews, or a custom domain later? ${PLAN_CATALOG.pro.name} is ${PLAN_CATALOG.pro.price.annual} annual / ${PLAN_CATALOG.pro.price.month} monthly${proSavingsText}.`,
      selectedCapabilityCount,
      isAllStepsComplete: completedSteps >= safeTotal,
    };
  }

  const paidEntry = getPaidCatalogEntry(recommendedTier);
  const savings = computePlanAnnualSavings(recommendedTier);
  const savingsNote =
    savings.annualSavingsCents > 0
      ? `Annual billing saves ${savings.savingsPercent}% compared to monthly — start Free forever and upgrade anytime.`
      : "Start Free forever and upgrade anytime with prorated billing.";

  return {
    completedSteps,
    totalSteps: safeTotal,
    progressPercent,
    recommendedTier,
    planName: paidEntry.name,
    priceHeadline: `${paidEntry.price.annual} annual`,
    priceSubline: `${paidEntry.price.month} billed monthly · ${paidEntry.tagline}`,
    savingsNote,
    selectedCapabilityCount,
    isAllStepsComplete: completedSteps >= safeTotal,
  };
}

const ANALYTICS_SOURCE_REGEX = /^[a-z0-9_-]{1,64}$/i;

/**
 * Builds the canonical `/pricing?source=<pageSource>#plan-fit-estimator` destination using
 * the hosting comparison page's allowlisted source slug.
 */
export function buildMigrationPricingHref(source: string): string {
  if (typeof source !== "string") {
    return "/pricing#plan-fit-estimator";
  }
  const trimmed = source.trim().toLowerCase();
  if (!ANALYTICS_SOURCE_REGEX.test(trimmed)) {
    return "/pricing#plan-fit-estimator";
  }
  return `/pricing?source=${encodeURIComponent(trimmed)}#plan-fit-estimator`;
}
