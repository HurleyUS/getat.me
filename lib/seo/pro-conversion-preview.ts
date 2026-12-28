import { MAX_REFERRAL_BONUS_LINKS } from "../invite-referrals";
import { computePlanAnnualSavings, type PlanAnnualSavingsSummary } from "../plan-fit-estimator";
import { FREE_LINK_LIMIT, PLAN_CATALOG, type PlanPeriod } from "../plans";
import { BUILT_IN_THEMES } from "../themes";
import {
  evaluatePreviewHandleDraft,
  formatPreviewCustomDomain,
  formatPreviewRegisterCtaLabel,
  resolvePreviewDisplayHandle,
} from "./theme-previewer";

export {
  evaluatePreviewHandleDraft,
  formatPreviewCustomDomain,
  formatPreviewRegisterCtaLabel,
  resolvePreviewDisplayHandle,
};

export const PRO_CONVERSION_PREVIEW_SURFACES = [
  "features",
  "compare_hub",
  "use_cases_hub",
  "advertising",
  "privacy",
  "blog_alternatives_2026",
  "blog_linktree_vs_getatme",
  "blog_consultants",
] as const;

export type ProConversionPreviewSurface = (typeof PRO_CONVERSION_PREVIEW_SURFACES)[number];

export const PRO_CONVERSION_PREVIEW_CAPABILITIES = [
  "booking",
  "reviews",
  "analytics",
  "links_domain",
] as const;

export type ProConversionPreviewCapability = (typeof PRO_CONVERSION_PREVIEW_CAPABILITIES)[number];

export const PRO_CONVERSION_PREVIEW_ACTIONS = [
  "capability_selected",
  "billing_toggled",
  "slot_selected",
] as const;

export type ProConversionPreviewAction = (typeof PRO_CONVERSION_PREVIEW_ACTIONS)[number];

export const PRO_CONVERSION_PREVIEW_CTA_ACTIONS = [
  "cta_register",
  "cta_pricing",
  "cta_plan_fit",
  "cta_dashboard",
] as const;

export type ProConversionPreviewCtaAction = (typeof PRO_CONVERSION_PREVIEW_CTA_ACTIONS)[number];

export const PRO_CONVERSION_PREVIEW_INTERACTED_EVENT = "pro_conversion_preview_interacted" as const;
export const PRO_CONVERSION_PREVIEW_CTA_CLICKED_EVENT =
  "pro_conversion_preview_cta_clicked" as const;

export const PRO_CONVERSION_PREVIEW_SLOTS = [
  "Tue · 10:00 AM",
  "Wed · 1:30 PM",
  "Thu · 3:00 PM",
] as const;

interface ProConversionPreviewCapabilityTab {
  readonly id: ProConversionPreviewCapability;
  readonly label: string;
  readonly heading: string;
  readonly tierBadge: string;
  readonly summary: string;
}

export const PRO_CONVERSION_PREVIEW_CAPABILITY_TABS: readonly ProConversionPreviewCapabilityTab[] =
  [
    {
      id: "booking",
      label: "Booking",
      heading: "Native 30-Min Booking Form",
      tierBadge: `${PLAN_CATALOG.pro.name} · Included`,
      summary: `Default Mon–Fri 9:00 AM–5:00 PM slots with owner .ics calendar export. Custom weekly hours & appointment payment settings unlock on ${PLAN_CATALOG.promax.name}.`,
    },
    {
      id: "reviews",
      label: "Reviews",
      heading: "Client Ratings, Reviews & Live Chat",
      tierBadge: `${PLAN_CATALOG.pro.name} · Included`,
      summary:
        "Display client star ratings, written testimonials, your referral network, and real-time visitor messaging directly on your bio page.",
    },
    {
      id: "analytics",
      label: "Analytics",
      heading: "30-Day Trends & Daily Breakdown",
      tierBadge: `${PLAN_CATALOG.pro.name} · Included`,
      summary:
        "Basic view and click totals are included Free forever. Upgrade to Pro for 30-day trend lines and 14-day daily views, clicks, and bookings.",
    },
    {
      id: "links_domain",
      label: "Links & DNS",
      heading: "Unlimited Links & Concierge Custom Domain",
      tierBadge: `${PLAN_CATALOG.premium.name}+ / ${PLAN_CATALOG.pro.name}`,
      summary: `Unlimited links start on ${PLAN_CATALOG.premium.name} (${PLAN_CATALOG.premium.price.annual} annual), while collapsible sections and ${BUILT_IN_THEMES.length} dark themes are Free. Concierge custom domain DNS setup is included on ${PLAN_CATALOG.pro.name}.`,
    },
  ] as const;

const CAPABILITY_TAB_BY_ID: ReadonlyMap<string, ProConversionPreviewCapabilityTab> = new Map(
  PRO_CONVERSION_PREVIEW_CAPABILITY_TABS.map((tab) => [tab.id, tab]),
);

interface ProConversionPreviewPreset {
  readonly surface: ProConversionPreviewSurface;
  readonly anchorId:
    | "features-pro-preview"
    | "compare-hub-handle-preview"
    | "use-cases-hub-pro-preview"
    | "advertising-pro-preview"
    | "privacy-pro-preview"
    | "blog-pro-preview";
  readonly layout: "features" | "blog";
  readonly eyebrow: string;
  readonly heading: string;
  readonly subheading: string;
  readonly defaultCapability: ProConversionPreviewCapability;
  readonly defaultSampleHandle: string;
  readonly bookingHeading: string;
  readonly reviewQuote: string;
  readonly reviewAttribution: string;
  readonly sampleMetrics: readonly {
    readonly label: string;
    readonly value: string;
    readonly barPercent: number;
  }[];
  readonly sampleLinks: readonly string[];
}

const PRO_CONVERSION_PREVIEW_PRESETS: readonly ProConversionPreviewPreset[] = [
  {
    surface: "features",
    anchorId: "features-pro-preview",
    layout: "features",
    eyebrow: `Interactive ${PLAN_CATALOG.pro.name} Preview · Handle & Capabilities`,
    heading: "Preview Your Handle With Real Pro Conversion Tools",
    subheading: `Toggle shipped ${PLAN_CATALOG.pro.name} capabilities and test your getat.me handle right here — zero sign-up, zero network calls, zero sample client data stored.`,
    defaultCapability: "booking",
    defaultSampleHandle: "sample_creator",
    bookingHeading: "30-Min Discovery Call Request",
    reviewQuote:
      "Checked the work links, read verified client feedback, and booked a weekday slot in one minute.",
    reviewAttribution: "Sample Client · Illustrative review",
    sampleMetrics: [
      { label: "30-Day Views", value: "1,420", barPercent: 86 },
      { label: "Link Clicks", value: "518", barPercent: 68 },
      { label: "Booking Requests", value: "19", barPercent: 52 },
    ],
    sampleLinks: [
      "Book a 30-Min Intro Call",
      "Featured Portfolio & Offers",
      "Client Reviews & Referrals",
      "Newsletter & Social Channels",
    ],
  },
  {
    surface: "compare_hub",
    anchorId: "compare-hub-handle-preview",
    layout: "features",
    eyebrow: `Interactive ${PLAN_CATALOG.pro.name} Hub Preview · Switch & Test Your URL`,
    heading: "Preview Your Live Handle Before You Switch",
    subheading: `Test your getat.me handle and compare shipped ${PLAN_CATALOG.pro.name} capabilities — booking, client reviews, visitor analytics, and unlimited links — with zero sign-up required.`,
    defaultCapability: "booking",
    defaultSampleHandle: "sample_creator",
    bookingHeading: "30-Min Client & Intro Call",
    reviewQuote:
      "Switched our bio hub in minutes — visitors now read client reviews and book calls on one page.",
    reviewAttribution: "Sample Creator Client · Illustrative review",
    sampleMetrics: [
      { label: "30-Day Views", value: "1,540", barPercent: 88 },
      { label: "Link Clicks", value: "562", barPercent: 72 },
      { label: "Booking Requests", value: "21", barPercent: 56 },
    ],
    sampleLinks: [
      "Book a 30-Min Intro Call",
      "Featured Offers & Links",
      "Client Reviews & Live Chat",
      "Social Channels & Portfolio",
    ],
  },
  {
    surface: "use_cases_hub",
    anchorId: "use-cases-hub-pro-preview",
    layout: "features",
    eyebrow: `Interactive ${PLAN_CATALOG.pro.name} Hub Preview · Workflows & Handle`,
    heading: "Preview Your Workflow Handle With Pro Conversion Tools",
    subheading: `Test your getat.me handle and toggle shipped ${PLAN_CATALOG.pro.name} capabilities — booking, client reviews, visitor analytics, and unlimited links — across any role with zero sign-up.`,
    defaultCapability: "booking",
    defaultSampleHandle: "sample_studio",
    bookingHeading: "30-Min Client & Intro Call",
    reviewQuote:
      "Checked the services, read client reviews, and requested a booking slot in under a minute.",
    reviewAttribution: "Sample Service Client · Illustrative review",
    sampleMetrics: [
      { label: "30-Day Views", value: "1,490", barPercent: 87 },
      { label: "Link Clicks", value: "544", barPercent: 70 },
      { label: "Booking Requests", value: "20", barPercent: 54 },
    ],
    sampleLinks: [
      "Book a 30-Min Intro Call",
      "Core Services & Offers",
      "Client Reviews & Ratings",
      "Social Channels & Contact",
    ],
  },
  {
    surface: "advertising",
    anchorId: "advertising-pro-preview",
    layout: "features",
    eyebrow: `Interactive ${PLAN_CATALOG.pro.name} Preview · For Creators & Pros`,
    heading: "Building Your Own Audience? Preview GetAt.Me Pro",
    subheading: `Evaluating GetAt.Me for your creator brand or service business? Test your getat.me handle and toggle shipped ${PLAN_CATALOG.pro.name} bookings, client reviews, analytics & custom domains — zero sign-up required.`,
    defaultCapability: "booking",
    defaultSampleHandle: "sample_brand",
    bookingHeading: "30-Min Brand & Client Call",
    reviewQuote:
      "Explored the offers, read client reviews, and booked an intro call in under a minute.",
    reviewAttribution: "Sample Creator Partner · Illustrative review",
    sampleMetrics: [
      { label: "30-Day Views", value: "1,620", barPercent: 89 },
      { label: "Link Clicks", value: "594", barPercent: 73 },
      { label: "Intro Requests", value: "22", barPercent: 55 },
    ],
    sampleLinks: [
      "Book a 30-Min Intro Call",
      "Services & Partnership Deck",
      "Client Reviews & Live Chat",
      "Social Channels & Portfolio",
    ],
  },
  {
    surface: "privacy",
    anchorId: "privacy-pro-preview",
    layout: "features",
    eyebrow: `Interactive ${PLAN_CATALOG.pro.name} Preview · Try Your Handle`,
    heading: "Ready to Claim Your Handle? Preview GetAt.Me Pro",
    subheading: `No sign-up or live handle lookup while typing — explore shipped ${PLAN_CATALOG.pro.name} bookings, client reviews, analytics & custom domains; your typed handle stays in your browser unless you click Claim to carry it into sign-up.`,
    defaultCapability: "booking",
    defaultSampleHandle: "sample_owner",
    bookingHeading: "30-Min Client & Intro Call",
    reviewQuote:
      "Checked the portfolio, read client reviews, and booked a weekday intro slot in one minute.",
    reviewAttribution: "Sample Client · Illustrative review",
    sampleMetrics: [
      { label: "30-Day Views", value: "1,480", barPercent: 86 },
      { label: "Link Clicks", value: "532", barPercent: 69 },
      { label: "Booked Calls", value: "18", barPercent: 52 },
    ],
    sampleLinks: [
      "Book a 30-Min Intro Call",
      "Services & Portfolio Links",
      "Client Reviews & Live Chat",
      "Social Channels & Contact",
    ],
  },
  {
    surface: "blog_alternatives_2026",
    anchorId: "blog-pro-preview",
    layout: "blog",
    eyebrow: `Interactive ${PLAN_CATALOG.pro.name} Preview · All-in-One Bio Hub`,
    heading: "Preview Your GetAt.Me Handle & Pro Toolkit",
    subheading: `See how Free forever (${FREE_LINK_LIMIT} base links, ${BUILT_IN_THEMES.length} dark themes) expands into native bookings, reviews, 30-day analytics & custom domains on ${PLAN_CATALOG.pro.name}.`,
    defaultCapability: "links_domain",
    defaultSampleHandle: "sample_creator",
    bookingHeading: "30-Min Collab or Client Call",
    reviewQuote:
      "Moved our links, client reviews, and booking requests onto one clean custom-domain page.",
    reviewAttribution: "Sample Creator Partner · Illustrative review",
    sampleMetrics: [
      { label: "30-Day Views", value: "1,680", barPercent: 90 },
      { label: "Link Clicks", value: "612", barPercent: 74 },
      { label: "Inquiries", value: "24", barPercent: 58 },
    ],
    sampleLinks: [
      "Book a 30-Min Call",
      "Media Kit & Featured Offers",
      "Verified Client Reviews",
      "Latest Drop & Socials",
    ],
  },
  {
    surface: "blog_linktree_vs_getatme",
    anchorId: "blog-pro-preview",
    layout: "blog",
    eyebrow: `Interactive ${PLAN_CATALOG.pro.name} Preview · Beyond a Passive Link List`,
    heading: "Preview What Changes When Your Bio Page Converts",
    subheading: `Test your handle and explore native bookings, client reviews, 30-day analytics & concierge custom domains included in ${PLAN_CATALOG.pro.name}.`,
    defaultCapability: "booking",
    defaultSampleHandle: "sample_studio",
    bookingHeading: "30-Min Intro & Scoping Call",
    reviewQuote:
      "Visitors no longer bounce across four tools — they read reviews and request a slot on one page.",
    reviewAttribution: "Sample Service Client · Illustrative review",
    sampleMetrics: [
      { label: "30-Day Views", value: "1,290", barPercent: 82 },
      { label: "Link Clicks", value: "486", barPercent: 66 },
      { label: "Booked Calls", value: "16", barPercent: 48 },
    ],
    sampleLinks: [
      "Request a 30-Min Call",
      "Services & Case Studies",
      "Client Ratings & Live Chat",
      "Primary Social Links",
    ],
  },
  {
    surface: "blog_consultants",
    anchorId: "blog-pro-preview",
    layout: "blog",
    eyebrow: `Interactive ${PLAN_CATALOG.pro.name} Preview · Consultant Playbook`,
    heading: "Preview Your Consultant Discovery-Call Hub",
    subheading: `Test your personal handle and see how discovery-call booking, client testimonials, 30-day analytics & a custom domain work together on ${PLAN_CATALOG.pro.name}.`,
    defaultCapability: "booking",
    defaultSampleHandle: "sample_advisor",
    bookingHeading: "30-Min Discovery Call Request",
    reviewQuote:
      "Reviewed the advisory offers from LinkedIn and grabbed a Tuesday discovery slot in under a minute.",
    reviewAttribution: "Sample Operations Lead · Illustrative review",
    sampleMetrics: [
      { label: "30-Day Views", value: "940", barPercent: 78 },
      { label: "Offer Clicks", value: "364", barPercent: 64 },
      { label: "Discovery Calls", value: "14", barPercent: 54 },
    ],
    sampleLinks: [
      "Book a 30-Min Discovery Call",
      "Advisory Retainers & Scope",
      "Client Case Studies & Reviews",
      "LinkedIn & Weekly Brief",
    ],
  },
] as const;

const PRESET_BY_SURFACE: ReadonlyMap<string, ProConversionPreviewPreset> = new Map(
  PRO_CONVERSION_PREVIEW_PRESETS.map((preset) => [preset.surface, preset]),
);

const ALLOWED_SURFACES = new Set<string>(PRO_CONVERSION_PREVIEW_SURFACES);

/**
 * Resolves the preset for any allowlisted preview surface using a prototype-safe `ReadonlyMap`.
 */
export function getProConversionPreviewPreset(
  surface: ProConversionPreviewSurface,
): ProConversionPreviewPreset {
  return PRESET_BY_SURFACE.get(surface) ?? PRO_CONVERSION_PREVIEW_PRESETS[0]!;
}

/**
 * Clamps the sample weekday slot index into `[0, PRO_CONVERSION_PREVIEW_SLOTS.length - 1]`.
 */
export function clampProPreviewSlotIndex(rawIndex: number): number {
  if (typeof rawIndex !== "number" || !Number.isFinite(rawIndex)) {
    return 0;
  }
  const rounded = Math.round(rawIndex);
  if (rounded < 0) return 0;
  if (rounded >= PRO_CONVERSION_PREVIEW_SLOTS.length) {
    return PRO_CONVERSION_PREVIEW_SLOTS.length - 1;
  }
  return rounded;
}

/**
 * Truncates long valid handles inside the fixed-height status line so mobile and narrow sidebars
 * never wrap past 2 lines (`0.0px` vertical CLS).
 */
export function formatShortPreviewStatusHandle(handle: string): string {
  if (handle.length <= 16) return handle;
  return `${handle.slice(0, 14)}…`;
}

type ProConversionPreviewPricingTarget = "pricing" | "plan-fit-estimator";

/**
 * Builds a canonical `/pricing?source=<surface>` (or `#plan-fit-estimator`) cross-link strictly
 * against the closed allowlist of preview surfaces, failing closed on unsafe inputs.
 */
export function buildProConversionPreviewPricingHref(
  surface: string,
  target: ProConversionPreviewPricingTarget,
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

interface ProConversionPreviewEvaluation {
  readonly preset: ProConversionPreviewPreset;
  readonly capability: ProConversionPreviewCapability;
  readonly activeCapabilityTab: ProConversionPreviewCapabilityTab;
  readonly billingInterval: PlanPeriod;
  readonly selectedSlotIndex: number;
  readonly selectedSlotLabel: string;
  readonly proPlanName: string;
  readonly activePriceDisplay: string;
  readonly annualToggleLabel: string;
  readonly cadenceDetailText: string;
  readonly freeStarterSummary: string;
  readonly proMaxFootnote: string;
  readonly proSavings: PlanAnnualSavingsSummary;
}

/**
 * Evaluates the `/features` and `/blog/*` Pro conversion preview strictly against live
 * `PLAN_CATALOG` values and `computePlanAnnualSavings("pro")` with zero hardcoded price strings.
 */
export function evaluateProConversionPreview(params: {
  readonly surface: ProConversionPreviewSurface;
  readonly capability?: ProConversionPreviewCapability;
  readonly billingInterval?: PlanPeriod;
  readonly selectedSlotIndex?: number;
}): ProConversionPreviewEvaluation {
  const preset = getProConversionPreviewPreset(params.surface);
  const candidateCapability = params.capability ?? preset.defaultCapability;
  const activeCapabilityTab =
    CAPABILITY_TAB_BY_ID.get(candidateCapability) ?? PRO_CONVERSION_PREVIEW_CAPABILITY_TABS[0]!;
  const capability = activeCapabilityTab.id;
  const billingInterval: PlanPeriod = params.billingInterval === "month" ? "month" : "annual";
  const selectedSlotIndex = clampProPreviewSlotIndex(params.selectedSlotIndex ?? 0);
  const selectedSlotLabel =
    PRO_CONVERSION_PREVIEW_SLOTS[selectedSlotIndex] ?? PRO_CONVERSION_PREVIEW_SLOTS[0];

  const proEntry = PLAN_CATALOG.pro;
  const proSavings = computePlanAnnualSavings("pro");
  const isAnnual = billingInterval === "annual";
  const activePriceDisplay = isAnnual ? proEntry.price.annual : proEntry.price.month;
  const activeYearTotalDisplay = isAnnual
    ? proSavings.annualBilledTotalDisplay
    : proSavings.monthlyYearTotalDisplay;
  const hasSavings = proSavings.annualSavingsCents > 0;

  const annualToggleLabel = hasSavings ? `Annual (Save ${proSavings.savingsPercent}%)` : "Annual";

  const cadenceDetailText = isAnnual
    ? hasSavings
      ? `${proEntry.name} billed annually (${activeYearTotalDisplay}/yr) — saves ${proSavings.annualSavingsDisplay}/yr (${proSavings.savingsPercent}% off monthly).`
      : `${proEntry.name} billed annually (${activeYearTotalDisplay}/yr).`
    : hasSavings
      ? `${proEntry.name} billed monthly (${activeYearTotalDisplay}/yr) — switch to annual (${proEntry.price.annual}) to save ${proSavings.annualSavingsDisplay}/yr (${proSavings.savingsPercent}% off).`
      : `${proEntry.name} billed monthly (${activeYearTotalDisplay}/yr).`;

  const maxFreeLinks = FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS;
  const freeStarterSummary = `Start Free forever (${FREE_LINK_LIMIT} base links, up to ${maxFreeLinks} via invites, ${BUILT_IN_THEMES.length} dark themes) · ${PLAN_CATALOG.premium.name} ${PLAN_CATALOG.premium.price.annual} annual for unlimited links.`;
  const proMaxFootnote = `Need custom weekly booking schedules, appointment payment settings, rich posts, or badge applications? ${PLAN_CATALOG.promax.name} starts at ${PLAN_CATALOG.promax.price.annual} annual (${PLAN_CATALOG.promax.price.month} monthly).`;

  return {
    preset,
    capability,
    activeCapabilityTab,
    billingInterval,
    selectedSlotIndex,
    selectedSlotLabel,
    proPlanName: proEntry.name,
    activePriceDisplay,
    annualToggleLabel,
    cadenceDetailText,
    freeStarterSummary,
    proMaxFootnote,
    proSavings,
  };
}
