import { MAX_REFERRAL_BONUS_LINKS } from "../invite-referrals";
import { LINK_TEMPLATES } from "../link-templates";
import {
  computePlanAnnualSavings,
  formatCentsUsd,
  type PlanAnnualSavingsSummary,
} from "../plan-fit-estimator";
import { FREE_LINK_LIMIT, PLAN_CATALOG, formatPlanDisplayName, type PlanPeriod } from "../plans";
import { BUILT_IN_THEMES } from "../themes";
import { formatShortPreviewStatusHandle } from "./pro-conversion-preview";
import {
  evaluatePreviewHandleDraft,
  formatPreviewRegisterCtaLabel,
  resolvePreviewDisplayHandle,
} from "./theme-previewer";

export {
  evaluatePreviewHandleDraft,
  formatPreviewRegisterCtaLabel,
  formatShortPreviewStatusHandle,
  resolvePreviewDisplayHandle,
};

export const FREE_VS_PRO_MATRIX_SURFACES = [
  "faq",
  "blog_index",
  "templates_hub",
  "contact",
  "terms",
  "compare_detail",
  "template_detail",
  "use_case_detail",
] as const;
export type FreeVsProMatrixSurface = (typeof FREE_VS_PRO_MATRIX_SURFACES)[number];

export const FREE_VS_PRO_MATRIX_FOCUSES = ["all", "free", "pro"] as const;
export type FreeVsProMatrixFocus = (typeof FREE_VS_PRO_MATRIX_FOCUSES)[number];

export const FREE_VS_PRO_MATRIX_ACTIONS = ["billing_toggled", "focus_selected"] as const;
export type FreeVsProMatrixAction = (typeof FREE_VS_PRO_MATRIX_ACTIONS)[number];

export const FREE_VS_PRO_MATRIX_CTA_ACTIONS = [
  "cta_register",
  "cta_pricing",
  "cta_plan_fit",
  "cta_dashboard",
] as const;
export type FreeVsProMatrixCtaAction = (typeof FREE_VS_PRO_MATRIX_CTA_ACTIONS)[number];

export const FREE_VS_PRO_MATRIX_INTERACTED_EVENT = "free_vs_pro_matrix_interacted" as const;
export const FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT = "free_vs_pro_matrix_cta_clicked" as const;

export interface FreeVsProMatrixRow {
  readonly id: "links" | "themes" | "bookings" | "reviews_chat" | "analytics" | "custom_domain";
  readonly feature: string;
  readonly freeValue: string;
  readonly proValue: string;
}

const FREE_MAX_LINKS = FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS;
const THEME_COUNT = BUILT_IN_THEMES.length;
const LINK_TEMPLATE_COUNT = LINK_TEMPLATES.length;

export const FREE_VS_PRO_MATRIX_ROWS: readonly FreeVsProMatrixRow[] = [
  {
    id: "links",
    feature: "Links & Sections",
    freeValue: `Up to ${FREE_LINK_LIMIT} base links (+${MAX_REFERRAL_BONUS_LINKS} via invites = ${FREE_MAX_LINKS} max), collapsible sections & scheduled links`,
    proValue: `Unlimited links, collapsible sections & scheduled links (unlimited links also on ${PLAN_CATALOG.premium.name} ${PLAN_CATALOG.premium.price.annual} annual)`,
  },
  {
    id: "themes",
    feature: "Themes & Branding",
    freeValue: `All ${THEME_COUNT} dark themes, ${LINK_TEMPLATE_COUNT} one-click templates, custom branding & QR sharing`,
    proValue: `All ${THEME_COUNT} dark themes, ${LINK_TEMPLATE_COUNT} templates, custom branding & QR sharing`,
  },
  {
    id: "bookings",
    feature: "Native Bookings",
    freeValue: "Outbound booking links only",
    proValue: "Native 30-min booking form (Mon–Fri 9–5) + owner .ics export",
  },
  {
    id: "reviews_chat",
    feature: "Reviews & Live Chat",
    freeValue: "Not included",
    proValue: "Client star ratings, testimonials, referral network & live chat",
  },
  {
    id: "analytics",
    feature: "Visitor Analytics",
    freeValue: "Basic view & click totals",
    proValue: "30-day trends & 14-day daily views, clicks & bookings",
  },
  {
    id: "custom_domain",
    feature: "Custom Domain",
    freeValue: "Personal getat.me/handle URL",
    proValue: "Concierge custom domain DNS setup included",
  },
] as const;

export const FREE_VS_PRO_MATRIX_FOCUS_OPTIONS: readonly {
  readonly id: FreeVsProMatrixFocus;
  readonly label: string;
}[] = [
  { id: "all", label: "All" },
  { id: "free", label: formatPlanDisplayName("free") },
  { id: "pro", label: PLAN_CATALOG.pro.name },
] as const;

export interface FreeVsProMatrixPreset {
  readonly surface: FreeVsProMatrixSurface;
  readonly anchorId:
    | "faq-pro-matrix"
    | "blog-index-pro-matrix"
    | "templates-hub-pro-matrix"
    | "contact-pro-matrix"
    | "terms-pro-matrix"
    | "compare-detail-pro-matrix"
    | "template-detail-pro-matrix"
    | "use-case-detail-pro-matrix";
  readonly layout:
    | "faq"
    | "blog_index"
    | "templates_hub"
    | "contact"
    | "terms"
    | "compare_detail"
    | "template_detail"
    | "use_case_detail";
  readonly eyebrow: string;
  readonly heading: string;
  readonly subheading: string;
  readonly defaultSampleHandle: string;
}

const FREE_VS_PRO_MATRIX_PRESETS: readonly FreeVsProMatrixPreset[] = [
  {
    surface: "faq",
    anchorId: "faq-pro-matrix",
    layout: "faq",
    eyebrow: `Interactive Plan Matrix · ${formatPlanDisplayName("free")} vs ${PLAN_CATALOG.pro.name}`,
    heading: `Compare ${formatPlanDisplayName("free")} vs ${PLAN_CATALOG.pro.name} Before You Claim`,
    subheading: `Toggle Annual vs Monthly live Clerk Billing rates, compare what is included on ${formatPlanDisplayName("free")} and ${PLAN_CATALOG.pro.name}, and carry your handle straight into free sign-up.`,
    defaultSampleHandle: "sample_creator",
  },
  {
    surface: "blog_index",
    anchorId: "blog-index-pro-matrix",
    layout: "blog_index",
    eyebrow: `Interactive Plan Matrix · ${formatPlanDisplayName("free")} vs ${PLAN_CATALOG.pro.name}`,
    heading: `See What ${formatPlanDisplayName("free")} & ${PLAN_CATALOG.pro.name} Include Side by Side`,
    subheading: `Compare live ${PLAN_CATALOG.pro.name} billing rates against ${formatPlanDisplayName("free")} forever and test your personal getat.me handle right here.`,
    defaultSampleHandle: "sample_creator",
  },
  {
    surface: "templates_hub",
    anchorId: "templates-hub-pro-matrix",
    layout: "templates_hub",
    eyebrow: `Interactive Plan Matrix · ${formatPlanDisplayName("free")} vs ${PLAN_CATALOG.pro.name}`,
    heading: `Compare ${formatPlanDisplayName("free")} Themes vs ${PLAN_CATALOG.pro.name} Conversion Tools`,
    subheading: `Every blueprint starts ${formatPlanDisplayName("free")} forever with all ${THEME_COUNT} dark themes and ${LINK_TEMPLATE_COUNT} templates — toggle Annual vs Monthly live Clerk Billing rates and carry your handle into free sign-up.`,
    defaultSampleHandle: "sample_creator",
  },
  {
    surface: "contact",
    anchorId: "contact-pro-matrix",
    layout: "contact",
    eyebrow: `Self-Serve Plan Matrix · ${formatPlanDisplayName("free")} vs ${PLAN_CATALOG.pro.name}`,
    heading: `Evaluating ${formatPlanDisplayName("free")} vs ${PLAN_CATALOG.pro.name}? Compare Plans Right Here`,
    subheading: `No need to wait for an email reply — toggle Annual vs Monthly live Clerk Billing rates, compare ${formatPlanDisplayName("free")} and ${PLAN_CATALOG.pro.name} features, and carry your handle straight into free sign-up.`,
    defaultSampleHandle: "sample_creator",
  },
  {
    surface: "terms",
    anchorId: "terms-pro-matrix",
    layout: "terms",
    eyebrow: `Plan Matrix · ${formatPlanDisplayName("free")} vs ${PLAN_CATALOG.pro.name} Terms`,
    heading: `Review ${formatPlanDisplayName("free")} Forever vs Cancel-Anytime ${PLAN_CATALOG.pro.name}`,
    subheading: `You retain ownership of your content on every tier — toggle Annual vs Monthly live Clerk Billing rates, compare ${formatPlanDisplayName("free")} and ${PLAN_CATALOG.pro.name} features, and carry your handle straight into free sign-up.`,
    defaultSampleHandle: "sample_creator",
  },
  {
    surface: "compare_detail",
    anchorId: "compare-detail-pro-matrix",
    layout: "compare_detail",
    eyebrow: `Switcher Plan Matrix · ${formatPlanDisplayName("free")} vs ${PLAN_CATALOG.pro.name}`,
    heading: `Compare ${formatPlanDisplayName("free")} vs ${PLAN_CATALOG.pro.name} Before You Switch`,
    subheading: `Toggle Annual vs Monthly live Clerk Billing rates, compare ${formatPlanDisplayName("free")} forever against ${PLAN_CATALOG.pro.name} conversion tools, and carry your handle into free sign-up.`,
    defaultSampleHandle: "sample_creator",
  },
  {
    surface: "template_detail",
    anchorId: "template-detail-pro-matrix",
    layout: "template_detail",
    eyebrow: `Blueprint Plan Matrix · ${formatPlanDisplayName("free")} vs ${PLAN_CATALOG.pro.name}`,
    heading: `Compare ${formatPlanDisplayName("free")} vs ${PLAN_CATALOG.pro.name} for This Blueprint`,
    subheading: `Launch this blueprint ${formatPlanDisplayName("free")} forever with all ${THEME_COUNT} dark themes and ${LINK_TEMPLATE_COUNT} templates — toggle Annual vs Monthly live Clerk Billing rates and carry your handle straight into free sign-up.`,
    defaultSampleHandle: "sample_creator",
  },
  {
    surface: "use_case_detail",
    anchorId: "use-case-detail-pro-matrix",
    layout: "use_case_detail",
    eyebrow: `Playbook Plan Matrix · ${formatPlanDisplayName("free")} vs ${PLAN_CATALOG.pro.name}`,
    heading: `Compare ${formatPlanDisplayName("free")} vs ${PLAN_CATALOG.pro.name} for This Workflow`,
    subheading: `Start this workflow ${formatPlanDisplayName("free")} forever and scale when ready — toggle Annual vs Monthly live Clerk Billing rates and carry your handle straight into free sign-up.`,
    defaultSampleHandle: "sample_creator",
  },
] as const;

const PRESET_BY_SURFACE: ReadonlyMap<string, FreeVsProMatrixPreset> = new Map(
  FREE_VS_PRO_MATRIX_PRESETS.map((preset) => [preset.surface, preset]),
);

const ALLOWED_SURFACES = new Set<string>(FREE_VS_PRO_MATRIX_SURFACES);
const ALLOWED_FOCUSES = new Set<string>(FREE_VS_PRO_MATRIX_FOCUSES);

export function getFreeVsProMatrixPreset(surface: FreeVsProMatrixSurface): FreeVsProMatrixPreset {
  return PRESET_BY_SURFACE.get(surface) ?? FREE_VS_PRO_MATRIX_PRESETS[0]!;
}

type FreeVsProMatrixPricingTarget = "pricing" | "plan-fit-estimator";

export function buildFreeVsProMatrixPricingHref(
  surface: string,
  target: FreeVsProMatrixPricingTarget,
): string {
  const suffix = target === "plan-fit-estimator" ? "#plan-fit-estimator" : "";
  if (typeof surface !== "string") {
    return `/pricing${suffix}`;
  }
  const normalized = surface.trim().toLowerCase();
  if (!ALLOWED_SURFACES.has(normalized)) {
    return `/pricing${suffix}`;
  }
  return `/pricing?source=${encodeURIComponent(normalized)}${suffix}`;
}

export interface FreeVsProMatrixEvaluation {
  readonly preset: FreeVsProMatrixPreset;
  readonly focus: FreeVsProMatrixFocus;
  readonly billingInterval: PlanPeriod;
  readonly freePlanName: string;
  readonly freePriceDisplay: string;
  readonly proPlanName: string;
  readonly activePriceDisplay: string;
  readonly proCadenceSubline: string;
  readonly annualToggleLabel: string;
  readonly cadenceDetailText: string;
  readonly focusSummaryText: string;
  readonly proMaxFootnote: string;
  readonly proSavings: PlanAnnualSavingsSummary;
  readonly rows: readonly FreeVsProMatrixRow[];
}

/**
 * Evaluates the compact Free vs. Pro feature matrix strictly against `PLAN_CATALOG`
 * and `computePlanAnnualSavings("pro")` with zero hardcoded dollar literals.
 */
export function evaluateFreeVsProMatrix(params: {
  readonly surface: FreeVsProMatrixSurface;
  readonly focus?: FreeVsProMatrixFocus;
  readonly billingInterval?: PlanPeriod;
}): FreeVsProMatrixEvaluation {
  const preset = getFreeVsProMatrixPreset(params.surface);
  const focus: FreeVsProMatrixFocus =
    typeof params.focus === "string" && ALLOWED_FOCUSES.has(params.focus) ? params.focus : "all";
  const billingInterval: PlanPeriod = params.billingInterval === "month" ? "month" : "annual";

  const freePlanName = formatPlanDisplayName("free");
  const freePriceDisplay = `${formatCentsUsd(0)}/mo`;
  const premiumEntry = PLAN_CATALOG.premium;
  const proEntry = PLAN_CATALOG.pro;
  const proMaxEntry = PLAN_CATALOG.promax;
  const proSavings = computePlanAnnualSavings("pro");

  const isAnnual = billingInterval === "annual";
  const activePriceDisplay = isAnnual ? proEntry.price.annual : proEntry.price.month;
  const proCadenceSubline = isAnnual ? "billed annually" : "billed monthly";
  const activeYearTotalDisplay = isAnnual
    ? proSavings.annualBilledTotalDisplay
    : proSavings.monthlyYearTotalDisplay;
  const hasSavings = proSavings.annualSavingsCents > 0;

  const annualToggleLabel = hasSavings ? `Annual (Save ${proSavings.savingsPercent}%)` : "Annual";

  const cadenceDetailText = isAnnual
    ? hasSavings
      ? `${proEntry.name} billed annually (${activeYearTotalDisplay}/yr) — save ${proSavings.annualSavingsDisplay}/yr (${proSavings.savingsPercent}% off).`
      : `${proEntry.name} billed annually (${activeYearTotalDisplay}/yr).`
    : hasSavings
      ? `${proEntry.name} billed monthly (${activeYearTotalDisplay}/yr) — annual saves ${proSavings.annualSavingsDisplay}/yr (${proSavings.savingsPercent}%).`
      : `${proEntry.name} billed monthly (${activeYearTotalDisplay}/yr).`;

  let focusSummaryText: string;
  if (focus === "free") {
    focusSummaryText = `${freePlanName} forever (${freePriceDisplay}): ${FREE_LINK_LIMIT} base links (+${MAX_REFERRAL_BONUS_LINKS} via invites), ${THEME_COUNT} dark themes, ${LINK_TEMPLATE_COUNT} templates, branding & QR sharing.`;
  } else if (focus === "pro") {
    focusSummaryText = `${proEntry.name} (${activePriceDisplay}): unlimited links, 30-min bookings, reviews, chat, 30-day analytics & concierge DNS. ${proMaxEntry.name} adds schedules & badges.`;
  } else {
    focusSummaryText = `Start ${freePlanName} forever (${freePriceDisplay}), unlock unlimited links on ${premiumEntry.name} (${premiumEntry.price.annual}), or get bookings & DNS on ${proEntry.name} (${proEntry.price.annual} annual).`;
  }

  const proMaxFootnote = `Need custom weekly booking hours, appointment payment settings, rich posts, or Verified & Vetted badge applications? ${proMaxEntry.name} is ${proMaxEntry.price.annual} annual (${proMaxEntry.price.month} monthly).`;

  return {
    preset,
    focus,
    billingInterval,
    freePlanName,
    freePriceDisplay,
    proPlanName: proEntry.name,
    activePriceDisplay,
    proCadenceSubline,
    annualToggleLabel,
    cadenceDetailText,
    focusSummaryText,
    proMaxFootnote,
    proSavings,
    rows: FREE_VS_PRO_MATRIX_ROWS,
  };
}
