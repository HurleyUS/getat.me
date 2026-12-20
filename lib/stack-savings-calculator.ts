import { MAX_REFERRAL_BONUS_LINKS } from "./invite-referrals";
import {
  PLAN_ANCHOR_IDS,
  computePlanAnnualSavings,
  evaluatePlanFit,
  formatCentsUsd,
  resolvePlanAnchorId,
  type PlanAnnualSavingsSummary,
  type PlanFitNeeds,
  type PlanFitRecommendation,
} from "./plan-fit-estimator";
import { FREE_LINK_LIMIT, PLAN_CATALOG, type PlanPeriod, type PlanTier } from "./plans";

export const STACK_CALCULATOR_SURFACES = ["pricing", "compare_hub"] as const;
export type StackCalculatorSurface = (typeof STACK_CALCULATOR_SURFACES)[number];

export const STACK_PRESET_IDS = [
  "solo-creator",
  "consultant-coach",
  "local-business",
  "full-stack-promax",
] as const;
export type StackPresetId = (typeof STACK_PRESET_IDS)[number];

export const STACK_TELEMETRY_PRESETS = [...STACK_PRESET_IDS, "custom"] as const;
export type StackTelemetryPreset = (typeof STACK_TELEMETRY_PRESETS)[number];

export const STACK_COMPARISON_OUTCOMES = [
  "getatme_lower",
  "parity",
  "separate_tools_lower",
] as const;
export type StackComparisonOutcome = (typeof STACK_COMPARISON_OUTCOMES)[number];

export const STACK_CALCULATOR_ACTIONS = [
  "preset_selected",
  "capability_toggled",
  "billing_toggled",
  "budget_adjusted",
] as const;
export type StackCalculatorAction = (typeof STACK_CALCULATOR_ACTIONS)[number];

export const STACK_CALCULATOR_CTA_ACTIONS = [
  "cta_register",
  "cta_plan_tier",
  "cta_dashboard",
] as const;
export type StackCalculatorCtaAction = (typeof STACK_CALCULATOR_CTA_ACTIONS)[number];

export const STACK_SAVINGS_INTERACTED_EVENT = "stack_savings_calculator_interacted" as const;
export const STACK_SAVINGS_CTA_CLICKED_EVENT = "stack_savings_calculator_cta_clicked" as const;

export const MIN_SEPARATE_TOOL_BUDGET_USD = 0;
export const MAX_SEPARATE_TOOL_BUDGET_USD = 60;
export const SEPARATE_TOOL_BUDGET_STEP_USD = 1;

export type StackCapabilityKey = "unlimitedLinks" | "bookingForm" | "growthStack" | "proMaxSuite";

export type StackBudgetKey = "linkInBioMonthlyUsd" | "bookingMonthlyUsd" | "growthAddOnsMonthlyUsd";

export interface StackSavingsState {
  readonly preset: StackTelemetryPreset;
  readonly unlimitedLinks: boolean;
  readonly bookingForm: boolean;
  readonly growthStack: boolean;
  readonly proMaxSuite: boolean;
  readonly billingInterval: PlanPeriod;
  readonly linkInBioMonthlyUsd: number;
  readonly bookingMonthlyUsd: number;
  readonly growthAddOnsMonthlyUsd: number;
}

export interface StackPresetDefinition {
  readonly id: StackPresetId;
  readonly label: string;
  readonly summary: string;
  readonly capabilities: {
    readonly unlimitedLinks: boolean;
    readonly bookingForm: boolean;
    readonly growthStack: boolean;
    readonly proMaxSuite: boolean;
  };
  readonly illustrativeBudgetsUsd: {
    readonly linkInBioMonthlyUsd: number;
    readonly bookingMonthlyUsd: number;
    readonly growthAddOnsMonthlyUsd: number;
  };
}

export const STACK_PRESETS: readonly StackPresetDefinition[] = [
  {
    id: "solo-creator",
    label: "Solo Creator",
    summary: "Unlimited organized links and dark themes without extra tools.",
    capabilities: {
      unlimitedLinks: true,
      bookingForm: false,
      growthStack: false,
      proMaxSuite: false,
    },
    illustrativeBudgetsUsd: {
      linkInBioMonthlyUsd: 8,
      bookingMonthlyUsd: 0,
      growthAddOnsMonthlyUsd: 0,
    },
  },
  {
    id: "consultant-coach",
    label: "Consultant & Coach",
    summary: "Links, native discovery-call bookings, reviews, chat & custom domain.",
    capabilities: {
      unlimitedLinks: true,
      bookingForm: true,
      growthStack: true,
      proMaxSuite: false,
    },
    illustrativeBudgetsUsd: {
      linkInBioMonthlyUsd: 9,
      bookingMonthlyUsd: 12,
      growthAddOnsMonthlyUsd: 8,
    },
  },
  {
    id: "local-business",
    label: "Local Business",
    summary: "QR counter links, appointment requests, customer reviews & custom domain.",
    capabilities: {
      unlimitedLinks: true,
      bookingForm: true,
      growthStack: true,
      proMaxSuite: false,
    },
    illustrativeBudgetsUsd: {
      linkInBioMonthlyUsd: 6,
      bookingMonthlyUsd: 15,
      growthAddOnsMonthlyUsd: 7,
    },
  },
  {
    id: "full-stack-promax",
    label: "Full-Stack ProMax",
    summary: "Everything in Pro plus appointment payment settings, custom schedules & rich posts.",
    capabilities: {
      unlimitedLinks: true,
      bookingForm: true,
      growthStack: true,
      proMaxSuite: true,
    },
    illustrativeBudgetsUsd: {
      linkInBioMonthlyUsd: 10,
      bookingMonthlyUsd: 15,
      growthAddOnsMonthlyUsd: 20,
    },
  },
] as const;

export const STACK_PRESET_BY_ID: ReadonlyMap<StackPresetId, StackPresetDefinition> = new Map(
  STACK_PRESETS.map((preset) => [preset.id, preset]),
);

export interface StackCapabilityDefinition {
  readonly key: StackCapabilityKey;
  readonly label: string;
  readonly detail: string;
  readonly tierHint: string;
}

export const STACK_CAPABILITY_ITEMS: readonly StackCapabilityDefinition[] = [
  {
    key: "unlimitedLinks",
    label: "Unlimited links & sections",
    detail: `Move beyond ${FREE_LINK_LIMIT} Free base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via invites) with drag-and-drop sections.`,
    tierHint: PLAN_CATALOG.premium.name,
  },
  {
    key: "bookingForm",
    label: "Native 30-min booking form",
    detail: "Capture appointments directly on your page with one-click owner .ics calendar export.",
    tierHint: PLAN_CATALOG.pro.name,
  },
  {
    key: "growthStack",
    label: "Custom domain, 30-day analytics & live chat",
    detail: "Concierge DNS setup, daily traffic trends, client ratings, referrals & visitor chat.",
    tierHint: PLAN_CATALOG.pro.name,
  },
  {
    key: "proMaxSuite",
    label: "Appointment payment settings & rich posts",
    detail:
      "Custom weekly booking schedules, rich media posts & Verified/Vetted badge applications.",
    tierHint: PLAN_CATALOG.promax.name,
  },
] as const;

export interface StackBudgetRowDefinition {
  readonly key: StackBudgetKey;
  readonly label: string;
  readonly shortAriaName: string;
  readonly description: string;
}

export const STACK_BUDGET_ROWS: readonly StackBudgetRowDefinition[] = [
  {
    key: "linkInBioMonthlyUsd",
    label: "Link-in-bio / microsite tool",
    shortAriaName: "link-in-bio tool",
    description: "Illustrative monthly budget for a standalone bio-link tool.",
  },
  {
    key: "bookingMonthlyUsd",
    label: "Booking / scheduling tool",
    shortAriaName: "booking or scheduling tool",
    description: "Counted when Native 30-min booking form is enabled above.",
  },
  {
    key: "growthAddOnsMonthlyUsd",
    label: "Domain, analytics, chat & media add-ons",
    shortAriaName: "domain, analytics, chat, and media add-ons",
    description: "Counted when Pro growth tools or ProMax suite is enabled above.",
  },
] as const;

/**
 * Clamps a user-entered illustrative monthly USD budget safely to `[0, 60]` integer dollars.
 * Rejects `NaN`, `Infinity`, `-Infinity`, and normalizes `-0` to `0`.
 */
export function clampBudgetUsd(raw: number): number {
  if (typeof raw !== "number" || !Number.isFinite(raw)) {
    return MIN_SEPARATE_TOOL_BUDGET_USD;
  }
  const rounded = Math.round(raw);
  const clamped = Math.min(
    MAX_SEPARATE_TOOL_BUDGET_USD,
    Math.max(MIN_SEPARATE_TOOL_BUDGET_USD, rounded),
  );
  return clamped || 0;
}

export function buildStackStateForPreset(
  presetId: StackPresetId,
  billingInterval: PlanPeriod = "annual",
): StackSavingsState {
  const preset = STACK_PRESET_BY_ID.get(presetId) ?? STACK_PRESETS[1]!;
  return {
    preset: preset.id,
    unlimitedLinks: preset.capabilities.unlimitedLinks,
    bookingForm: preset.capabilities.bookingForm,
    growthStack: preset.capabilities.growthStack,
    proMaxSuite: preset.capabilities.proMaxSuite,
    billingInterval: billingInterval === "month" ? "month" : "annual",
    linkInBioMonthlyUsd: clampBudgetUsd(preset.illustrativeBudgetsUsd.linkInBioMonthlyUsd),
    bookingMonthlyUsd: clampBudgetUsd(preset.illustrativeBudgetsUsd.bookingMonthlyUsd),
    growthAddOnsMonthlyUsd: clampBudgetUsd(preset.illustrativeBudgetsUsd.growthAddOnsMonthlyUsd),
  };
}

export const DEFAULT_STACK_SAVINGS_STATE: StackSavingsState = buildStackStateForPreset(
  "consultant-coach",
  "annual",
);

/**
 * Maps stack-calculator capabilities 1:1 into `PlanFitNeeds` so `#stack-savings-calculator`
 * reuses `evaluatePlanFit()` directly and can never contradict `#plan-fit-estimator`.
 */
export function toPlanFitNeeds(state: StackSavingsState): PlanFitNeeds {
  return {
    linkVolume: state.unlimitedLinks ? "unlimited" : "up_to_free",
    customDomain: Boolean(state.growthStack),
    bookingForm: Boolean(state.bookingForm),
    liveMessagingReferrals: Boolean(state.growthStack),
    paymentSettingsMedia: Boolean(state.proMaxSuite),
    billingInterval: state.billingInterval === "month" ? "month" : "annual",
  };
}

/**
 * Updates a single budget slider/stepper value while preserving apples-to-apples honesty:
 * raising a gated tool budget above 0 automatically turns on its matching capability toggle.
 */
export function applyBudgetAdjustment(
  prev: StackSavingsState,
  key: StackBudgetKey,
  nextRawUsd: number,
): StackSavingsState {
  const nextUsd = clampBudgetUsd(nextRawUsd);
  const next: StackSavingsState = {
    ...prev,
    preset: "custom",
    [key]: nextUsd,
    bookingForm: key === "bookingMonthlyUsd" && nextUsd > 0 ? true : prev.bookingForm,
    growthStack:
      key === "growthAddOnsMonthlyUsd" && nextUsd > 0 && !prev.proMaxSuite
        ? true
        : prev.growthStack,
  };
  return next;
}

export interface StackSavingsEvaluation {
  readonly preset: StackTelemetryPreset;
  readonly billingInterval: PlanPeriod;
  readonly planFit: PlanFitRecommendation;
  readonly recommendedTier: PlanTier;
  readonly planName: string;
  readonly planPriceDisplay: string;
  readonly planAlternatePriceDisplay: string | null;
  readonly planAnchorId: string | null;
  readonly planAnnualSavings: PlanAnnualSavingsSummary;
  readonly proAnnualSavings: PlanAnnualSavingsSummary;
  readonly isLinkInBioBudgetIncluded: true;
  readonly isBookingBudgetIncluded: boolean;
  readonly isGrowthAddOnsBudgetIncluded: boolean;
  readonly activeToolCount: number;
  readonly effectiveLinkInBioMonthlyUsd: number;
  readonly effectiveBookingMonthlyUsd: number;
  readonly effectiveGrowthAddOnsMonthlyUsd: number;
  readonly separateMonthlyCents: number;
  readonly separateAnnualCents: number;
  readonly getAtMeMonthlyCents: number;
  readonly getAtMeAnnualCents: number;
  readonly monthlyDeltaCents: number;
  readonly annualDeltaCents: number;
  readonly comparisonOutcome: StackComparisonOutcome;
  readonly separateMonthlyDisplay: string;
  readonly separateAnnualDisplay: string;
  readonly getAtMeMonthlyDisplay: string;
  readonly getAtMeAnnualDisplay: string;
  readonly absMonthlyDeltaDisplay: string;
  readonly absAnnualDeltaDisplay: string;
  readonly verdictHeadline: string;
  readonly verdictBody: string;
  readonly planCadenceNote: string;
}

/**
 * Evaluates a creator's consolidated capabilities and illustrative separate-tool monthly
 * budgets strictly against `PLAN_CATALOG` via `evaluatePlanFit()`.
 */
export function evaluateStackSavings(state: StackSavingsState): StackSavingsEvaluation {
  const billingInterval: PlanPeriod = state.billingInterval === "month" ? "month" : "annual";
  const planFit = evaluatePlanFit(toPlanFitNeeds(state));
  const recommendedTier = planFit.recommendedTier;

  const isBookingBudgetIncluded = Boolean(state.bookingForm);
  const isGrowthAddOnsBudgetIncluded = Boolean(state.growthStack || state.proMaxSuite);

  const effectiveLinkInBioMonthlyUsd = clampBudgetUsd(state.linkInBioMonthlyUsd);
  const effectiveBookingMonthlyUsd = isBookingBudgetIncluded
    ? clampBudgetUsd(state.bookingMonthlyUsd)
    : 0;
  const effectiveGrowthAddOnsMonthlyUsd = isGrowthAddOnsBudgetIncluded
    ? clampBudgetUsd(state.growthAddOnsMonthlyUsd)
    : 0;

  const activeToolCount =
    (effectiveLinkInBioMonthlyUsd > 0 ? 1 : 0) +
    (effectiveBookingMonthlyUsd > 0 ? 1 : 0) +
    (effectiveGrowthAddOnsMonthlyUsd > 0 ? 1 : 0);

  const separateMonthlyCents =
    (effectiveLinkInBioMonthlyUsd + effectiveBookingMonthlyUsd + effectiveGrowthAddOnsMonthlyUsd) *
    100;
  const separateAnnualCents = separateMonthlyCents * 12;

  const getAtMeMonthlyCents =
    recommendedTier === "free"
      ? 0
      : billingInterval === "annual"
        ? planFit.savings.annualMonthlyCents
        : planFit.savings.monthlyCents;
  const getAtMeAnnualCents = getAtMeMonthlyCents * 12;

  const monthlyDeltaCents = separateMonthlyCents - getAtMeMonthlyCents;
  const annualDeltaCents = separateAnnualCents - getAtMeAnnualCents;

  const comparisonOutcome: StackComparisonOutcome =
    monthlyDeltaCents > 0
      ? "getatme_lower"
      : monthlyDeltaCents < 0
        ? "separate_tools_lower"
        : "parity";

  const separateMonthlyDisplay = `${formatCentsUsd(separateMonthlyCents)}/mo`;
  const separateAnnualDisplay = `${formatCentsUsd(separateAnnualCents)}/yr`;
  const getAtMeMonthlyDisplay = `${formatCentsUsd(getAtMeMonthlyCents)}/mo`;
  const getAtMeAnnualDisplay = `${formatCentsUsd(getAtMeAnnualCents)}/yr`;
  const absMonthlyDeltaDisplay = `${formatCentsUsd(Math.abs(monthlyDeltaCents))}/mo`;
  const absAnnualDeltaDisplay = `${formatCentsUsd(Math.abs(annualDeltaCents))}/yr`;

  let verdictHeadline: string;
  let verdictBody: string;

  if (comparisonOutcome === "getatme_lower") {
    verdictHeadline = `Estimated ${absAnnualDeltaDisplay} lower with GetAt.Me ${planFit.planName}`;
    verdictBody = `Consolidating into GetAt.Me ${planFit.planName} (${getAtMeMonthlyDisplay}) is ${absMonthlyDeltaDisplay} lower than your illustrative ${separateMonthlyDisplay} separate-tool budget.`;
  } else if (comparisonOutcome === "parity") {
    verdictHeadline = `Even with your illustrative estimate (${getAtMeMonthlyDisplay})`;
    verdictBody =
      recommendedTier === "free"
        ? `Both options sit at ${getAtMeMonthlyDisplay} — start Free forever with ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via invites) and 9 built-in dark themes.`
        : `Same estimated spend, with one unified login and page for your links and client workflow.`;
  } else {
    verdictHeadline = `Your entered estimate is ${absMonthlyDeltaDisplay} lower`;
    verdictBody = `Your illustrative separate-tool total (${separateMonthlyDisplay}) is ${absAnnualDeltaDisplay} lower than GetAt.Me ${planFit.planName}. Start Free forever (${formatCentsUsd(0)}/mo) and only upgrade when native tools save you time.`;
  }

  const proAnnualSavings = computePlanAnnualSavings("pro");
  const planCadenceNote =
    recommendedTier === "free"
      ? `Free forever — upgrade anytime and save ${proAnnualSavings.annualSavingsDisplay}/yr (${proAnnualSavings.savingsPercent}% off monthly) with ${PLAN_CATALOG.pro.name} annual billing.`
      : billingInterval === "annual"
        ? `Includes ${planFit.savings.annualSavingsDisplay}/yr (${planFit.savings.savingsPercent}% off monthly) annual billing discount on ${planFit.planName} (${planFit.savings.annualBilledTotalDisplay}/yr total).`
        : `Switch ${planFit.planName} to annual billing (${planFit.alternatePriceDisplay}) to save ${planFit.savings.annualSavingsDisplay}/yr (${planFit.savings.savingsPercent}% off monthly).`;

  return {
    preset: state.preset,
    billingInterval,
    planFit,
    recommendedTier,
    planName: planFit.planName,
    planPriceDisplay: planFit.priceDisplay,
    planAlternatePriceDisplay: planFit.alternatePriceDisplay,
    planAnchorId: resolvePlanAnchorId(recommendedTier),
    planAnnualSavings: planFit.savings,
    proAnnualSavings,
    isLinkInBioBudgetIncluded: true,
    isBookingBudgetIncluded,
    isGrowthAddOnsBudgetIncluded,
    activeToolCount,
    effectiveLinkInBioMonthlyUsd,
    effectiveBookingMonthlyUsd,
    effectiveGrowthAddOnsMonthlyUsd,
    separateMonthlyCents,
    separateAnnualCents,
    getAtMeMonthlyCents,
    getAtMeAnnualCents,
    monthlyDeltaCents,
    annualDeltaCents,
    comparisonOutcome,
    separateMonthlyDisplay,
    separateAnnualDisplay,
    getAtMeMonthlyDisplay,
    getAtMeAnnualDisplay,
    absMonthlyDeltaDisplay,
    absAnnualDeltaDisplay,
    verdictHeadline,
    verdictBody,
    planCadenceNote,
  };
}

/**
 * Resolves the safe anchor or `/pricing?source=compare_hub#<anchor>` destination for the
 * recommended tier. Never emits `#free-plan` (Clerk hides the Free card).
 */
export function buildStackSavingsTierHref(
  surface: StackCalculatorSurface,
  tier: PlanTier,
  hasLegacyPlan = false,
): string {
  if (surface === "pricing") {
    if (hasLegacyPlan) return "#legacy-plan-notice-heading";
    const anchor = resolvePlanAnchorId(tier) ?? PLAN_ANCHOR_IDS.pro;
    return `#${anchor}`;
  }
  const anchor = resolvePlanAnchorId(tier) ?? PLAN_ANCHOR_IDS.pro;
  return `/pricing?source=compare_hub#${anchor}`;
}
