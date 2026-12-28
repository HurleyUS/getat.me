import { getHandleError } from "../handles";
import { MAX_REFERRAL_BONUS_LINKS } from "../invite-referrals";
import { normalizePendingHandle, sanitizeHandleDraftInput } from "../pending-handle";
import { computePlanAnnualSavings } from "../plan-fit-estimator";
import { FREE_LINK_LIMIT, PLAN_CATALOG, formatPlanDisplayName } from "../plans";
import { BUILT_IN_THEMES } from "../themes";

export const THEME_PREVIEWER_SURFACES = ["templates_hub", "template_detail"] as const;
export type ThemePreviewerSurface = (typeof THEME_PREVIEWER_SURFACES)[number];

export const THEME_PREVIEWER_INTERACTION_ACTIONS = [
  "template_selected",
  "theme_selected",
  "module_toggled",
] as const;
export type ThemePreviewerInteractionAction = (typeof THEME_PREVIEWER_INTERACTION_ACTIONS)[number];

export const THEME_PREVIEWER_CTA_ACTIONS = ["cta_register", "cta_pricing"] as const;
export type ThemePreviewerCtaAction = (typeof THEME_PREVIEWER_CTA_ACTIONS)[number];

export const THEME_PREVIEWER_MODULES = ["booking", "ratings", "custom_domain"] as const;
export type ThemePreviewerModule = (typeof THEME_PREVIEWER_MODULES)[number];

export const THEME_PREVIEWER_RECOMMENDED_TIERS = ["free", "pro"] as const;
export type ThemePreviewerRecommendedTier = (typeof THEME_PREVIEWER_RECOMMENDED_TIERS)[number];

export const THEME_PREVIEWER_INTERACTED_EVENT = "theme_previewer_interacted" as const;
export const THEME_PREVIEWER_CTA_CLICKED_EVENT = "theme_previewer_cta_clicked" as const;

export interface PreviewerModulesState {
  readonly booking: boolean;
  readonly ratings: boolean;
  readonly custom_domain: boolean;
}

export const DEFAULT_PREVIEWER_MODULES: PreviewerModulesState = {
  booking: false,
  ratings: false,
  custom_domain: false,
};

export interface PreviewerProModuleDefinition {
  readonly id: ThemePreviewerModule;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly sampleBadge: string;
  readonly tierLabel: string;
}

export const PREVIEWER_PRO_MODULES: readonly PreviewerProModuleDefinition[] = [
  {
    id: "booking",
    label: "Native 30-Min Booking Form",
    shortLabel: "Booking Form",
    description:
      "Illustrative Mon–Fri 9–5 discovery-call slot preview with owner .ics calendar export.",
    sampleBadge: "Sample preview",
    tierLabel: PLAN_CATALOG.pro.name,
  },
  {
    id: "ratings",
    label: "Client Ratings & Testimonials",
    shortLabel: "Client Reviews",
    description:
      "Illustrative client star rating and quote strip displayed right beside your links.",
    sampleBadge: "Sample preview",
    tierLabel: PLAN_CATALOG.pro.name,
  },
  {
    id: "custom_domain",
    label: "Concierge Custom Domain Header",
    shortLabel: "Custom Domain",
    description: "Illustrative branded domain header powered by hands-on Pro concierge DNS setup.",
    sampleBadge: "Sample preview",
    tierLabel: PLAN_CATALOG.pro.name,
  },
] as const;

export const PREVIEW_BOOKING_SLOTS = ["Tue · 10:00 AM", "Wed · 1:30 PM", "Thu · 3:00 PM"] as const;

export const PREVIEW_TESTIMONIAL_SAMPLE = {
  ratingLabel: "5.0 / 5",
  quote: "Booked our intro session in under a minute — zero back-and-forth.",
  attribution: "Sample client review",
} as const;

const ANALYTICS_SOURCE_REGEX = /^[a-z0-9_-]{1,64}$/i;

/**
 * Strips the trailing `" Blueprint"` suffix so 2-column mobile tab controls stay concise.
 */
export function getBlueprintShortTabLabel(shortName: string): string {
  return shortName.replace(/\s+Blueprint$/i, "").trim() || shortName;
}

/**
 * Normalizes a raw handle or blueprint mockHandle (including leading `@` and underscores) into
 * an RFC 1123/2606-compliant `.example` preview hostname that passes `validateCustomDomain()`.
 */
export function formatPreviewCustomDomain(rawHandle: string): string {
  const withoutAt = rawHandle.trim().replace(/^@+/, "").toLowerCase();
  const label = withoutAt
    .replace(/_/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63)
    .replace(/-+$/g, "");
  const safeLabel = label.length >= 2 ? label : "yourbrand";
  return `${safeLabel}.example`;
}

/**
 * Resolves the display handle inside the live preview phone frame.
 * Prefers the user's sanitized draft when present, otherwise falls back to the blueprint's mock handle.
 */
export function resolvePreviewDisplayHandle(draftHandle: string, mockHandle: string): string {
  const cleanedDraft = sanitizeHandleDraftInput(draftHandle);
  if (cleanedDraft) return cleanedDraft;
  const cleanedMock = sanitizeHandleDraftInput(mockHandle);
  return cleanedMock || "yourname";
}

/**
 * Validates the user's optional handle draft strictly client-side (zero Convex queries).
 */
export function evaluatePreviewHandleDraft(draftHandle: string): {
  readonly normalizedValidHandle: string | null;
  readonly validationError: string | null;
} {
  const cleaned = sanitizeHandleDraftInput(draftHandle);
  if (!cleaned) {
    return { normalizedValidHandle: null, validationError: null };
  }
  const normalizedValidHandle = normalizePendingHandle(cleaned);
  if (normalizedValidHandle) {
    return { normalizedValidHandle, validationError: null };
  }
  const rawError = getHandleError(cleaned);
  if (cleaned.length < 3 || cleaned.length > 32) {
    return {
      normalizedValidHandle: null,
      validationError: "Use 3–32 chars (a-z, 0-9, _ or -)",
    };
  }
  if (rawError?.toLowerCase().includes("reserved")) {
    return {
      normalizedValidHandle: null,
      validationError: "That handle is reserved — try another",
    };
  }
  return {
    normalizedValidHandle: null,
    validationError: "Letters, numbers, _ and - only",
  };
}

/**
 * Formats the primary signed-out Register CTA button label, truncating long handles so
 * mobile buttons stay single-line and >= 44px without horizontal overflow.
 */
export function formatPreviewRegisterCtaLabel(validHandle: string | null): string {
  if (!validHandle) return "Claim Your Free Handle";
  const display = validHandle.length > 14 ? `${validHandle.slice(0, 12)}…` : validHandle;
  return `Claim getat.me/${display} Free`;
}

export interface PreviewerPlanSummary {
  readonly recommendedTier: ThemePreviewerRecommendedTier;
  readonly enabledProModuleCount: number;
  readonly planName: string;
  readonly priceHeadline: string;
  readonly priceDetail: string;
  readonly savingsNote: string;
}

/**
 * Derives Free vs Pro tier recommendation and live `PLAN_CATALOG` copy strictly from the
 * toggled Pro conversion modules. Never emits non-catalog dollar strings in SEO markup.
 */
export function evaluatePreviewerPlanSummary(modules: PreviewerModulesState): PreviewerPlanSummary {
  const enabledProModuleCount =
    (modules.booking ? 1 : 0) + (modules.ratings ? 1 : 0) + (modules.custom_domain ? 1 : 0);

  const proSavings = computePlanAnnualSavings("pro");
  const savingsSuffix =
    proSavings.annualSavingsCents > 0
      ? `Save ${proSavings.savingsPercent}% annually vs monthly`
      : "Billed annually or monthly";

  if (enabledProModuleCount === 0) {
    return {
      recommendedTier: "free",
      enabledProModuleCount: 0,
      planName: formatPlanDisplayName("free"),
      priceHeadline: "Free forever",
      priceDetail: `Includes all ${BUILT_IN_THEMES.length} dark themes, ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), and QR sharing.`,
      savingsNote: `Optional ${PLAN_CATALOG.pro.name} tools start at ${PLAN_CATALOG.pro.price.annual} annual (${PLAN_CATALOG.pro.price.month} monthly) — ${savingsSuffix.toLowerCase()}.`,
    };
  }

  return {
    recommendedTier: "pro",
    enabledProModuleCount,
    planName: PLAN_CATALOG.pro.name,
    priceHeadline: `${PLAN_CATALOG.pro.price.annual} annual`,
    priceDetail: `${PLAN_CATALOG.pro.price.month} billed monthly · Unlocks unlimited links, native bookings, client reviews, live messaging, 30-day analytics & concierge custom domain.`,
    savingsNote: `${savingsSuffix} · Start Free forever and upgrade to ${PLAN_CATALOG.pro.name} whenever you are ready.`,
  };
}

/**
 * Builds the canonical `/pricing?source=<pageSource>#plan-fit-estimator` destination using
 * the hosting SEO page's allowlisted source slug.
 */
export function buildPreviewerPricingHref(source: string): string {
  if (typeof source !== "string") {
    return "/pricing#plan-fit-estimator";
  }
  const trimmed = source.trim().toLowerCase();
  if (!ANALYTICS_SOURCE_REGEX.test(trimmed)) {
    return "/pricing#plan-fit-estimator";
  }
  return `/pricing?source=${encodeURIComponent(trimmed)}#plan-fit-estimator`;
}
