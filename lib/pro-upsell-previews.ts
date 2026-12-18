import { normalizeReferralHandle } from "./invite-referrals";
import { computePlanAnnualSavings } from "./plan-fit-estimator";
import {
  FREE_LINK_LIMIT,
  PLAN_CATALOG,
  formatPlanDisplayName,
  formatPlanPriceSummary,
  type PaidPlanKey,
  type PlanTier,
} from "./plans";

export const PRO_PREVIEW_TYPES = ["bookings", "analytics"] as const;
export type ProPreviewType = (typeof PRO_PREVIEW_TYPES)[number];

export const PRO_PREVIEW_SURFACES = ["dashboard", "profile"] as const;
export type ProPreviewSurface = (typeof PRO_PREVIEW_SURFACES)[number];

export const PRO_PREVIEW_INTERACTED_EVENT = "pro_preview_interacted" as const;

export const PRO_PREVIEW_LABEL = "Example Pro preview" as const;

export const BOOKING_PREVIEW_FALLBACK_PATH = "getat.me/yourhandle" as const;

export type BookingPreviewDayId = "tue" | "wed" | "thu";

export interface BookingPreviewDay {
  readonly id: BookingPreviewDayId;
  readonly shortLabel: string;
  readonly fullLabel: string;
  readonly slots: readonly string[];
}

/**
 * Static illustrative weekday booking schedule matching shipped Pro Bookings:
 * fixed 30-minute slots on the default Mon–Fri, 9:00 AM–5:00 PM schedule,
 * visitor booking request form (Name, Email, optional Phone/Message), and
 * owner `.ics` calendar export with email reschedule/cancel controls.
 */
export const BOOKING_PREVIEW_DAYS: readonly BookingPreviewDay[] = [
  {
    id: "tue",
    shortLabel: "Tue",
    fullLabel: "Tuesday",
    slots: ["10:00 AM", "1:30 PM", "3:00 PM"],
  },
  {
    id: "wed",
    shortLabel: "Wed",
    fullLabel: "Wednesday",
    slots: ["9:30 AM", "11:00 AM", "2:30 PM"],
  },
  {
    id: "thu",
    shortLabel: "Thu",
    fullLabel: "Thursday",
    slots: ["10:30 AM", "1:00 PM", "4:00 PM"],
  },
] as const;

export type AnalyticsPreviewViewId = "views" | "engagement";

export interface AnalyticsPreviewMetric {
  readonly label: string;
  readonly value: string;
}

export interface AnalyticsPreviewView {
  readonly id: AnalyticsPreviewViewId;
  readonly label: string;
  readonly bars: readonly number[];
  readonly metrics: readonly [
    AnalyticsPreviewMetric,
    AnalyticsPreviewMetric,
    AnalyticsPreviewMetric,
  ];
  readonly srSummary: string;
}

/**
 * Static illustrative 14-day analytics series matching shipped Pro Analytics:
 * 30-day totals (`pageViews`, `linkClicks`, `bookingRequests`, `messages`),
 * 14-day sparklines, week-over-week trends, and the daily activity breakdown table.
 */
export const ANALYTICS_PREVIEW_VIEWS: readonly AnalyticsPreviewView[] = [
  {
    id: "views",
    label: "Views & Clicks",
    bars: [18, 24, 21, 30, 27, 36, 42, 39, 48, 52, 46, 58, 61, 67],
    metrics: [
      { label: "14-day views", value: "569" },
      { label: "Link clicks", value: "184" },
      { label: "vs last week", value: "+32%" },
    ],
    srSummary:
      "Illustrative 14-day Views and Clicks sample chart trending from 18 to 67 daily views with 569 total views, 184 link clicks, and plus 32 percent week over week.",
  },
  {
    id: "engagement",
    label: "Bookings & Messages",
    bars: [1, 2, 1, 2, 3, 2, 4, 3, 4, 5, 4, 6, 5, 7],
    metrics: [
      { label: "14-day bookings", value: "16" },
      { label: "Messages", value: "33" },
      { label: "vs last week", value: "+41%" },
    ],
    srSummary:
      "Illustrative 14-day Bookings and Messages sample chart trending from 1 to 7 daily inquiries with 16 booking requests, 33 visitor messages, and plus 41 percent week over week.",
  },
] as const;

export function getBookingPreviewDay(dayId: BookingPreviewDayId): BookingPreviewDay {
  return BOOKING_PREVIEW_DAYS.find((day) => day.id === dayId) ?? BOOKING_PREVIEW_DAYS[0]!;
}

export function getAnalyticsPreviewView(viewId: AnalyticsPreviewViewId): AnalyticsPreviewView {
  return ANALYTICS_PREVIEW_VIEWS.find((view) => view.id === viewId) ?? ANALYTICS_PREVIEW_VIEWS[0]!;
}

/**
 * Normalizes a profile handle into plain display text (`getat.me/<handle>`), rejecting
 * reserved route segments, invalid characters, and non-string inputs cleanly.
 */
export function formatPreviewProfilePath(handle?: string | null): string {
  const safeHandle = normalizeReferralHandle(handle);
  if (!safeHandle) return BOOKING_PREVIEW_FALLBACK_PATH;
  return `getat.me/${safeHandle}`;
}

export interface ProPreviewValueStrip {
  readonly currentTierLabel: string;
  readonly currentSummary: string;
  readonly proLabel: string;
  readonly proSummary: string;
  readonly priceSummary: string | null;
  readonly savingsLabel: string | null;
}

/**
 * Builds a concise, tier-accurate comparison strip strictly from `PLAN_CATALOG` & `FREE_LINK_LIMIT`.
 * - Suppresses ALL price strings (`priceSummary: null`, `savingsLabel: null`) when `isLegacyPlan`
 *   is true and NEVER mislabels active legacy Stripe or Premium accounts as "Free".
 * - Frames Clerk Premium owners accurately as Premium -> Pro (acknowledging unlimited links).
 */
export function buildProPreviewValueStrip(params: {
  currentPlan: PlanTier;
  isLegacyPlan: boolean;
  legacyPlan?: PaidPlanKey | null;
}): ProPreviewValueStrip {
  const proPlanName = PLAN_CATALOG.pro.name;

  if (params.isLegacyPlan) {
    const currentTierLabel = params.legacyPlan
      ? `${formatPlanDisplayName(params.legacyPlan)} (Legacy)`
      : "Current plan";
    const currentSummary =
      params.legacyPlan === "premium"
        ? "Unlimited links & 30-day totals"
        : "Your active legacy subscription";

    return {
      currentTierLabel,
      currentSummary,
      proLabel: `${proPlanName} includes`,
      proSummary:
        "30-min booking form (.ics export), 14-day trends & daily table, live chat & custom domain setup",
      priceSummary: null,
      savingsLabel: null,
    };
  }

  const proSavings = computePlanAnnualSavings("pro");
  const priceSummary = formatPlanPriceSummary("pro");
  const savingsLabel =
    proSavings.annualSavingsCents > 0
      ? `Save ${proSavings.annualSavingsDisplay}/yr (${proSavings.savingsPercent}% off) billed annually`
      : null;

  if (params.currentPlan === "premium") {
    return {
      currentTierLabel: formatPlanDisplayName("premium"),
      currentSummary: "Unlimited links & 30-day totals",
      proLabel: `${proPlanName} adds`,
      proSummary:
        "30-min booking form (.ics export), 14-day trends & daily table, live chat, reviews & custom domain setup",
      priceSummary,
      savingsLabel,
    };
  }

  if (params.currentPlan === "pro" || params.currentPlan === "promax") {
    return {
      currentTierLabel: formatPlanDisplayName(params.currentPlan),
      currentSummary: "Bookings & 30-day analytics included",
      proLabel: `${proPlanName} includes`,
      proSummary:
        "Unlimited links, 30-min booking form (.ics export), 14-day trends, daily breakdown & custom domain setup",
      priceSummary,
      savingsLabel,
    };
  }

  return {
    currentTierLabel: formatPlanDisplayName("free"),
    currentSummary: `Up to ${FREE_LINK_LIMIT} base links & 30-day totals`,
    proLabel: proPlanName,
    proSummary:
      "Unlimited links, 30-min booking form (.ics export), 14-day trends, daily breakdown & custom domain setup",
    priceSummary,
    savingsLabel,
  };
}
