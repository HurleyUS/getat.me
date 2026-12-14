import { isFreeActivationEligible } from "./activation";
import { LIMIT_UPSELL_SOURCES } from "./limit-upsell";
import type { PlanTier } from "./plans";

export const FIRST_VIEW_MILESTONE_EVENTS = {
  viewed: "first_view_milestone_viewed",
  clicked: "first_view_milestone_clicked",
} as const;

export const FIRST_VIEW_MILESTONE_TARGETS = ["bookings", "analytics"] as const;
export type FirstViewMilestoneTarget = (typeof FIRST_VIEW_MILESTONE_TARGETS)[number];

export const FIRST_VIEW_MILESTONE_SURFACE = "dashboard_first_view_milestone";

export const FIRST_VIEW_MILESTONE_UPSELL_SOURCE_BY_TARGET: Readonly<
  Record<FirstViewMilestoneTarget, string>
> = {
  bookings: LIMIT_UPSELL_SOURCES.dashboardBooking,
  analytics: LIMIT_UPSELL_SOURCES.dashboardAnalytics,
};

interface MilestoneStorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

const DISMISSED_STORAGE_PREFIX = "getatme_first_view_milestone_dismissed_v1:";
const memoryDismissedUsers = new Set<string>();

export interface FirstViewMilestoneInput {
  isOwner: boolean;
  isSignedIn: boolean;
  userId?: string | null;
  effectivePlan: PlanTier;
  isPlanLoaded: boolean;
  isLegacyPlanChecked: boolean;
  activeLegacyPlan?: string | null;
  hasUnlimitedLinks?: boolean;
  bypassGates?: boolean;
  proGateState: { readonly kind: string };
  shareNudgeActive?: boolean;
  pageViews?: number | null;
  linkClicks?: number | null;
  linkCount?: number | null;
  isStorageHydrated: boolean;
  isDismissed: boolean;
}

export type FirstViewMilestoneState =
  | { readonly kind: "hidden" }
  | {
      readonly kind: "active";
      readonly pageViews: number;
      readonly linkClicks: number;
      readonly linkCount: number;
      readonly isExactFirstView: boolean;
    };

function readWindowStorage(kind: "localStorage" | "sessionStorage"): MilestoneStorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window[kind];
  } catch {
    return null;
  }
}

function getStorageCascade(
  primary?: MilestoneStorageLike | null,
  secondary?: MilestoneStorageLike | null,
): MilestoneStorageLike[] {
  const list =
    primary !== undefined || secondary !== undefined
      ? [primary, secondary]
      : [readWindowStorage("localStorage"), readWindowStorage("sessionStorage")];
  const unique: MilestoneStorageLike[] = [];
  for (const item of list) {
    if (item && !unique.includes(item)) {
      unique.push(item);
    }
  }
  return unique;
}

function normalizeNonNegativeInt(raw: unknown): number | null {
  return typeof raw === "number" && Number.isInteger(raw) && raw >= 0 ? raw : null;
}

/**
 * Reads whether a specific `userId` has dismissed the dashboard first-view milestone callout
 * across the 3-tier persistence cascade (`localStorage` -> `sessionStorage` -> in-memory `Set`).
 * Fails closed (`false`) on empty/whitespace `userId`.
 */
export function readFirstViewMilestoneDismissed(
  userId?: string | null,
  storage?: MilestoneStorageLike | null,
  fallbackStorage?: MilestoneStorageLike | null,
): boolean {
  const normalizedUserId = userId?.trim();
  if (!normalizedUserId) return false;
  if (memoryDismissedUsers.has(normalizedUserId)) return true;

  const key = `${DISMISSED_STORAGE_PREFIX}${normalizedUserId}`;
  for (const tier of getStorageCascade(storage, fallbackStorage)) {
    try {
      if (tier.getItem(key) !== null) {
        memoryDismissedUsers.add(normalizedUserId);
        return true;
      }
    } catch {
      // Fall through to the next storage tier.
    }
  }
  return false;
}

/**
 * Persists dismissal of the dashboard first-view milestone callout for a specific `userId`
 * across memory and the first writable browser storage tier.
 */
export function markFirstViewMilestoneDismissed(
  userId?: string | null,
  storage?: MilestoneStorageLike | null,
  fallbackStorage?: MilestoneStorageLike | null,
): void {
  const normalizedUserId = userId?.trim();
  if (!normalizedUserId) return;

  memoryDismissedUsers.add(normalizedUserId);
  const key = `${DISMISSED_STORAGE_PREFIX}${normalizedUserId}`;
  for (const tier of getStorageCascade(storage, fallbackStorage)) {
    try {
      tier.setItem(key, "1");
      return;
    } catch {
      // Fall through when localStorage throws QuotaExceededError / SecurityError.
    }
  }
}

export function resetFirstViewMilestoneStateForTesting(): void {
  memoryDismissedUsers.clear();
}

/**
 * Resolves whether the dashboard first-view milestone callout should render.
 * Strictly fail-closed on non-owners, `bypassGates`, Pro/ProMax/Premium/`unlimited_links`,
 * active legacy Stripe accounts, unloaded/unchecked billing, unhydrated storage, dismissal,
 * active post-activation share nudge (no simultaneous celebratory banners), and `pageViews < 1`.
 */
export function resolveFirstViewMilestoneState(
  params: FirstViewMilestoneInput,
): FirstViewMilestoneState {
  if (
    !params.isOwner ||
    params.bypassGates ||
    !isFreeActivationEligible(params) ||
    params.proGateState.kind !== "upsell" ||
    params.shareNudgeActive ||
    !params.isStorageHydrated ||
    params.isDismissed
  ) {
    return { kind: "hidden" };
  }

  const pageViews = normalizeNonNegativeInt(params.pageViews);
  if (pageViews === null || pageViews < 1) {
    return { kind: "hidden" };
  }

  const linkClicks = normalizeNonNegativeInt(params.linkClicks) ?? 0;
  const linkCount = normalizeNonNegativeInt(params.linkCount) ?? 0;

  return {
    kind: "active",
    pageViews,
    linkClicks,
    linkCount,
    isExactFirstView: pageViews === 1,
  };
}
