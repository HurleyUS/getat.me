import { normalizeReferralHandle } from "./invite-referrals";
import { computePlanAnnualSavings } from "./plan-fit-estimator";
import {
  FREE_LINK_LIMIT,
  PLAN_CATALOG,
  formatPlanDisplayName,
  formatPlanPriceSummary,
  hasActiveLegacySubscription,
  type PaidPlanKey,
  type PlanPeriod,
  type PlanTier,
} from "./plans";

export const PRO_PREVIEW_TYPES = [
  "bookings",
  "analytics",
  "custom_domain",
  "messaging",
  "social_proof",
] as const;
export type ProPreviewType = (typeof PRO_PREVIEW_TYPES)[number];

export const PRO_PREVIEW_SURFACES = ["dashboard", "profile"] as const;
export type ProPreviewSurface = (typeof PRO_PREVIEW_SURFACES)[number];

export const PRO_PREVIEW_INTERACTED_EVENT = "pro_preview_interacted" as const;

export const PRO_SUMMARY_BILLING_TOGGLED_EVENT = "pro_summary_billing_toggled" as const;

export const PRO_SUMMARY_BILLING_PLANS = ["free", "premium"] as const;
export type ProSummaryBillingPlan = (typeof PRO_SUMMARY_BILLING_PLANS)[number];

export const PRO_SUMMARY_BILLING_SURFACES = ["dashboard"] as const;
export type ProSummaryBillingSurface = (typeof PRO_SUMMARY_BILLING_SURFACES)[number];

export const PRO_PREVIEW_LABEL = "Example Pro preview" as const;

export const BOOKING_PREVIEW_FALLBACK_PATH = "getat.me/yourhandle" as const;

export const CUSTOM_DOMAIN_PREVIEW_HOST = "studio.example.com" as const;

export const DASHBOARD_PRO_SUMMARY_SOURCE = "dashboard_pro_summary" as const;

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

export type CustomDomainPreviewStateId = "dns" | "ssl";

export interface CustomDomainPreviewRecord {
  readonly label: string;
  readonly value: string;
}

export interface CustomDomainPreviewState {
  readonly id: CustomDomainPreviewStateId;
  readonly label: string;
  readonly statusBadge: string;
  readonly headline: string;
  readonly disclaimer: string;
  readonly records: readonly [
    CustomDomainPreviewRecord,
    CustomDomainPreviewRecord,
    CustomDomainPreviewRecord,
  ];
  readonly srSummary: string;
}

/**
 * Static illustrative Custom Domain preview states matching shipped Pro concierge DNS setup.
 * Strictly illustrative — never implies automated DNS checks, real DNS records, or live SSL status.
 */
export const CUSTOM_DOMAIN_PREVIEW_STATES: readonly CustomDomainPreviewState[] = [
  {
    id: "dns",
    label: "1. CNAME Setup",
    statusBadge: "Sample CNAME preview",
    headline: `Map ${CUSTOM_DOMAIN_PREVIEW_HOST} to your GetAt.Me page`,
    disclaimer:
      "Illustrative setup preview — not live DNS records. Concierge DNS setup is included with Pro.",
    records: [
      { label: "Record type", value: "CNAME (sample)" },
      { label: "Sample host", value: CUSTOM_DOMAIN_PREVIEW_HOST },
      { label: "DNS target", value: "Provided by concierge team" },
    ],
    srSummary: `Illustrative Custom Domain CNAME setup preview showing sample host ${CUSTOM_DOMAIN_PREVIEW_HOST} configured through Pro concierge DNS setup. Not live DNS records.`,
  },
  {
    id: "ssl",
    label: "2. HTTPS Active",
    statusBadge: "SSL Active (sample)",
    headline: `https://${CUSTOM_DOMAIN_PREVIEW_HOST} live with HTTPS`,
    disclaimer:
      "Illustrative state only — not live SSL status. Our team verifies DNS and HTTPS after upgrade.",
    records: [
      { label: "Sample URL", value: `https://${CUSTOM_DOMAIN_PREVIEW_HOST}` },
      { label: "Certificate", value: "HTTPS / SSL active (sample)" },
      { label: "Setup method", value: "Guided concierge verification" },
    ],
    srSummary: `Illustrative Custom Domain HTTPS Active preview showing sample URL https://${CUSTOM_DOMAIN_PREVIEW_HOST} with sample SSL active badge. Not live SSL status.`,
  },
] as const;

export function getCustomDomainPreviewState(
  stateId: CustomDomainPreviewStateId,
): CustomDomainPreviewState {
  return (
    CUSTOM_DOMAIN_PREVIEW_STATES.find((state) => state.id === stateId) ??
    CUSTOM_DOMAIN_PREVIEW_STATES[0]!
  );
}

export type MessagingPreviewViewId = "visitor_chat" | "owner_inbox";

export interface MessagingPreviewMessage {
  readonly sender: "visitor" | "owner";
  readonly authorLabel: string;
  readonly text: string;
  readonly timeLabel: string;
}

export interface MessagingPreviewThread {
  readonly handleLabel: string;
  readonly snippet: string;
  readonly statusLabel: string;
}

export interface MessagingPreviewView {
  readonly id: MessagingPreviewViewId;
  readonly label: string;
  readonly disclaimer: string;
  readonly caption: string;
  readonly messages?: readonly MessagingPreviewMessage[];
  readonly threads?: readonly MessagingPreviewThread[];
  readonly srSummary: string;
}

/**
 * Static illustrative Live Messaging views matching shipped Pro Live Chat & Message Threads.
 * Strictly static sample data — never displays real visitor messages or Convex records.
 */
export const MESSAGING_PREVIEW_VIEWS: readonly MessagingPreviewView[] = [
  {
    id: "visitor_chat",
    label: "Visitor Chat Widget",
    disclaimer: "Sample conversation — not real visitor messages.",
    caption: "Signed-in visitors start a direct chat from your profile",
    messages: [
      {
        sender: "visitor",
        authorLabel: "Sample visitor",
        text: "Hi! Do you have any consultation openings next week?",
        timeLabel: "2:14 PM",
      },
      {
        sender: "owner",
        authorLabel: "Your reply",
        text: "Yes — happy to help! Pick any 30-min slot on my page or reply right here.",
        timeLabel: "2:15 PM",
      },
    ],
    srSummary:
      "Illustrative Visitor Chat Widget preview showing a two-message sample inquiry and reply. Not real visitor messages.",
  },
  {
    id: "owner_inbox",
    label: "Owner Inbox",
    disclaimer: "Sample inbox view — not your live conversations.",
    caption: "Manage every visitor thread in one real-time inbox",
    threads: [
      {
        handleLabel: "@sample_client",
        snippet: "Looking forward to our Thursday consultation!",
        statusLabel: "1 unread (sample)",
      },
      {
        handleLabel: "@studio_lead",
        snippet: "Thanks for sending the portfolio link over.",
        statusLabel: "Replied (sample)",
      },
    ],
    srSummary:
      "Illustrative Owner Inbox preview showing two sample visitor conversation threads with unread and replied indicators. Not your live conversations.",
  },
] as const;

export function getMessagingPreviewView(viewId: MessagingPreviewViewId): MessagingPreviewView {
  return MESSAGING_PREVIEW_VIEWS.find((view) => view.id === viewId) ?? MESSAGING_PREVIEW_VIEWS[0]!;
}

export type SocialProofPreviewViewId = "summary" | "review";

export interface SocialProofPreviewView {
  readonly id: SocialProofPreviewViewId;
  readonly label: string;
  readonly disclaimer: string;
  readonly ratingLabel: string;
  readonly reviewCountLabel: string;
  readonly reviewQuote: string;
  readonly reviewAuthor: string;
  readonly srSummary: string;
}

/**
 * Static illustrative Social Proof views matching shipped Pro Recommendations (average rating,
 * total review count, and 5-star visitor review cards).
 */
export const SOCIAL_PROOF_PREVIEW_VIEWS: readonly SocialProofPreviewView[] = [
  {
    id: "summary",
    label: "Rating Summary",
    disclaimer: "Sample data — not real reviews.",
    ratingLabel: "4.9 / 5.0",
    reviewCountLabel: "18 sample reviews",
    reviewQuote: "Visitors see your average rating and total recommendations in one trust block.",
    reviewAuthor: "Sample summary",
    srSummary:
      "Illustrative Social Proof Rating Summary preview showing a sample 4.9 out of 5.0 rating across 18 sample reviews. Not real reviews.",
  },
  {
    id: "review",
    label: "Sample Review",
    disclaimer: "Sample review — not a real customer.",
    ratingLabel: "5.0 / 5.0",
    reviewCountLabel: "5 out of 5 stars",
    reviewQuote: "Fast communication and an effortless booking flow from start to finish.",
    reviewAuthor: "Sample Client · Sample date",
    srSummary:
      "Illustrative 5 out of 5 star sample customer review card preview. Not a real customer review.",
  },
] as const;

export function getSocialProofPreviewView(
  viewId: SocialProofPreviewViewId,
): SocialProofPreviewView {
  return (
    SOCIAL_PROOF_PREVIEW_VIEWS.find((view) => view.id === viewId) ?? SOCIAL_PROOF_PREVIEW_VIEWS[0]!
  );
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
        params.legacyPlan === "premium"
          ? "30-min bookings (.ics export), 14-day analytics & daily table, concierge custom domain, live chat & reviews"
          : "Unlimited links, 30-min bookings (.ics export), 14-day analytics & daily table, concierge custom domain, live chat & reviews",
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
        "30-min bookings (.ics export), 14-day analytics & daily table, concierge custom domain, live chat & reviews",
      priceSummary,
      savingsLabel,
    };
  }

  if (params.currentPlan === "pro" || params.currentPlan === "promax") {
    return {
      currentTierLabel: formatPlanDisplayName(params.currentPlan),
      currentSummary: "Bookings, analytics, custom domain, live chat & reviews included",
      proLabel: `${proPlanName} includes`,
      proSummary:
        "Unlimited links, 30-min bookings (.ics export), 14-day analytics & daily table, concierge custom domain, live chat & reviews",
      priceSummary,
      savingsLabel,
    };
  }

  return {
    currentTierLabel: formatPlanDisplayName("free"),
    currentSummary: `Up to ${FREE_LINK_LIMIT} base links & 30-day totals`,
    proLabel: proPlanName,
    proSummary:
      "Unlimited links, 30-min bookings (.ics export), 14-day analytics & daily table, concierge custom domain, live chat & reviews",
    priceSummary,
    savingsLabel,
  };
}

interface SummaryStorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

const DASHBOARD_PRO_SUMMARY_DISMISSED_PREFIX = "getatme_dashboard_pro_summary_dismissed_v1:";
const memoryDismissedSummaryUsers = new Set<string>();

function readBrowserSummaryStorage(
  kind: "localStorage" | "sessionStorage",
): SummaryStorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window[kind];
  } catch {
    return null;
  }
}

function getSummaryStorageCascade(
  primary?: SummaryStorageLike | null,
  secondary?: SummaryStorageLike | null,
): SummaryStorageLike[] {
  const list =
    primary !== undefined || secondary !== undefined
      ? [primary, secondary]
      : [readBrowserSummaryStorage("localStorage"), readBrowserSummaryStorage("sessionStorage")];
  const unique: SummaryStorageLike[] = [];
  for (const tier of list) {
    if (tier && !unique.includes(tier)) {
      unique.push(tier);
    }
  }
  return unique;
}

export function readDashboardProSummaryDismissed(
  userId?: string | null,
  storage?: SummaryStorageLike | null,
  fallbackStorage?: SummaryStorageLike | null,
): boolean {
  const normalizedUserId = userId?.trim();
  if (!normalizedUserId) return false;
  if (memoryDismissedSummaryUsers.has(normalizedUserId)) return true;

  const key = `${DASHBOARD_PRO_SUMMARY_DISMISSED_PREFIX}${normalizedUserId}`;
  for (const tier of getSummaryStorageCascade(storage, fallbackStorage)) {
    try {
      if (tier.getItem(key) !== null) {
        memoryDismissedSummaryUsers.add(normalizedUserId);
        return true;
      }
    } catch {
      // Fall through to the next storage tier.
    }
  }
  return false;
}

export function markDashboardProSummaryDismissed(
  userId?: string | null,
  storage?: SummaryStorageLike | null,
  fallbackStorage?: SummaryStorageLike | null,
): void {
  const normalizedUserId = userId?.trim();
  if (!normalizedUserId) return;

  memoryDismissedSummaryUsers.add(normalizedUserId);
  const key = `${DASHBOARD_PRO_SUMMARY_DISMISSED_PREFIX}${normalizedUserId}`;
  for (const tier of getSummaryStorageCascade(storage, fallbackStorage)) {
    try {
      tier.setItem(key, "1");
      return;
    } catch {
      // Fall through when localStorage throws QuotaExceededError / SecurityError.
    }
  }
}

export function resetDashboardProSummaryStateForTesting(): void {
  memoryDismissedSummaryUsers.clear();
}

export interface ProSummaryBillingView {
  readonly period: PlanPeriod;
  readonly toggleLabel: string;
  readonly priceDisplay: string;
  readonly detailText: string;
  readonly srAnnouncement: string;
}

/**
 * Builds Monthly and Annual Pro summary readout views strictly from `PLAN_CATALOG.pro`
 * and `computePlanAnnualSavings("pro")` with zero hardcoded prices.
 */
export function buildProSummaryBillingViews(): Readonly<Record<PlanPeriod, ProSummaryBillingView>> {
  const proName = PLAN_CATALOG.pro.name;
  const annualPrice = PLAN_CATALOG.pro.price.annual;
  const monthlyPrice = PLAN_CATALOG.pro.price.month;
  const proSavings = computePlanAnnualSavings("pro");
  const hasSavings = proSavings.annualSavingsCents > 0;

  return {
    annual: {
      period: "annual",
      toggleLabel: hasSavings ? `Annual · Save ${proSavings.savingsPercent}%` : "Annual",
      priceDisplay: annualPrice,
      detailText: hasSavings
        ? `billed annually (${proSavings.annualBilledTotalDisplay}/yr) — save ${proSavings.annualSavingsDisplay}/yr (${proSavings.savingsPercent}% off)`
        : `billed annually (${proSavings.annualBilledTotalDisplay}/yr)`,
      srAnnouncement: hasSavings
        ? `${proName} billed annually: ${annualPrice} (${proSavings.annualBilledTotalDisplay} per year). Save ${proSavings.annualSavingsDisplay} per year, ${proSavings.savingsPercent}% off monthly.`
        : `${proName} billed annually: ${annualPrice} (${proSavings.annualBilledTotalDisplay} per year).`,
    },
    month: {
      period: "month",
      toggleLabel: "Monthly",
      priceDisplay: monthlyPrice,
      detailText: hasSavings
        ? `billed monthly (${proSavings.monthlyYearTotalDisplay}/yr) — save ${proSavings.annualSavingsDisplay}/yr (${proSavings.savingsPercent}%) on annual`
        : `billed monthly (${proSavings.monthlyYearTotalDisplay}/yr)`,
      srAnnouncement: hasSavings
        ? `${proName} billed monthly: ${monthlyPrice} (${proSavings.monthlyYearTotalDisplay} per year). Switch to annual to save ${proSavings.annualSavingsDisplay} per year, ${proSavings.savingsPercent}% off.`
        : `${proName} billed monthly: ${monthlyPrice} (${proSavings.monthlyYearTotalDisplay} per year).`,
    },
  };
}

export function resolveProSummaryBillingView(
  period?: PlanPeriod | string | null,
): ProSummaryBillingView {
  const views = buildProSummaryBillingViews();
  return period === "month" ? views.month : views.annual;
}

export interface InviteFriendsProNote {
  readonly leadText: string;
  readonly linkLabel: string;
  readonly savingsSuffix: string;
  readonly href: string;
}

/**
 * Resolves the concise non-Pro companion upsell note on `InviteFriendsCard` strictly from
 * `PLAN_CATALOG.pro` and `computePlanAnnualSavings("pro")`. Never used on `legacy_plan`.
 */
export function resolveInviteFriendsProNote(params: {
  hasUnlimitedLinks: boolean;
}): InviteFriendsProNote {
  const proName = PLAN_CATALOG.pro.name;
  const annualPrice = PLAN_CATALOG.pro.price.annual;
  const monthlyPrice = PLAN_CATALOG.pro.price.month;
  const proSavings = computePlanAnnualSavings("pro");

  return {
    leadText: params.hasUnlimitedLinks
      ? "Ready for bookings, 30-day analytics & custom domain? "
      : "Need unlimited links right now plus bookings, 30-day analytics & custom domain? ",
    linkLabel: `Upgrade to ${proName} (${annualPrice} billed annually)`,
    savingsSuffix:
      proSavings.annualSavingsCents > 0
        ? ` — save ${proSavings.savingsPercent}% (${proSavings.annualSavingsDisplay}/yr) vs ${monthlyPrice} monthly.`
        : ".",
    href: "/pricing?source=referral_invite_card",
  };
}

export interface DashboardProUnlockSummaryInput {
  isOwner: boolean;
  isSignedIn: boolean;
  userId?: string | null;
  effectivePlan: PlanTier;
  isPlanLoaded: boolean;
  isLegacyPlanChecked: boolean;
  activeLegacyPlan?: string | null;
  bypassGates?: boolean;
  proGateState: { readonly kind: string };
  hasActivePrimaryNudge: boolean;
  isStorageHydrated: boolean;
  isDismissed: boolean;
}

export type DashboardProUnlockSummaryState =
  | { readonly kind: "hidden" }
  | {
      readonly kind: "active";
      readonly currentPlan: "free" | "premium";
      readonly badgeLabel: string;
      readonly heading: string;
      readonly body: string;
      readonly priceSummary: string;
      readonly savingsLabel: string | null;
      readonly billingViews: Readonly<Record<PlanPeriod, ProSummaryBillingView>>;
      readonly pricingHref: string;
    };

/**
 * Resolves the compact, dismissible dashboard Free/Premium -> Pro unlock summary card.
 * Strictly `upsell`-only: fails closed on non-owners, signed-out, blank userId, `bypassGates`,
 * unloaded/unchecked billing, active legacy Stripe subscriptions (mapped or unmapped), Pro/ProMax,
 * active primary nudges (activation, share nudge, first-view milestone), unhydrated storage, or dismissal.
 */
export function resolveDashboardProUnlockSummaryState(
  params: DashboardProUnlockSummaryInput,
): DashboardProUnlockSummaryState {
  const normalizedUserId = params.userId?.trim();
  if (
    !params.isOwner ||
    !params.isSignedIn ||
    !normalizedUserId ||
    params.bypassGates ||
    !params.isPlanLoaded ||
    !params.isLegacyPlanChecked ||
    hasActiveLegacySubscription(params.activeLegacyPlan) ||
    params.proGateState.kind !== "upsell" ||
    params.hasActivePrimaryNudge ||
    !params.isStorageHydrated ||
    params.isDismissed
  ) {
    return { kind: "hidden" };
  }

  if (params.effectivePlan !== "free" && params.effectivePlan !== "premium") {
    return { kind: "hidden" };
  }

  const proName = PLAN_CATALOG.pro.name;
  const priceSummary = formatPlanPriceSummary("pro");
  const proSavings = computePlanAnnualSavings("pro");
  const savingsLabel =
    proSavings.annualSavingsCents > 0
      ? `Save ${proSavings.annualSavingsDisplay}/yr (${proSavings.savingsPercent}% off) billed annually`
      : null;
  const billingViews = buildProSummaryBillingViews();
  const pricingHref = `/pricing?source=${DASHBOARD_PRO_SUMMARY_SOURCE}`;

  if (params.effectivePlan === "premium") {
    return {
      kind: "active",
      currentPlan: "premium",
      badgeLabel: `${formatPlanDisplayName("premium")} -> ${proName}`,
      heading: `See what ${proName} adds beyond unlimited links`,
      body: `Your ${formatPlanDisplayName("premium")} plan already includes unlimited links. Preview 30-min bookings, concierge custom domain setup, and 14-day analytics below — plus live chat and reviews on your profile.`,
      priceSummary,
      savingsLabel,
      billingViews,
      pricingHref,
    };
  }

  return {
    kind: "active",
    currentPlan: "free",
    badgeLabel: `${formatPlanDisplayName("free")} -> ${proName}`,
    heading: `Explore what ${proName} unlocks for your page`,
    body: `Preview interactive examples of 30-min bookings, concierge custom domain setup, and 14-day analytics below — plus unlimited links, live chat, and reviews.`,
    priceSummary,
    savingsLabel,
    billingViews,
    pricingHref,
  };
}
