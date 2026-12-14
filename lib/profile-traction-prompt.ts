import { isFreeActivationEligible } from "./activation";
import { LIMIT_UPSELL_SOURCES } from "./limit-upsell";
import type { PlanTier } from "./plans";

export const PROFILE_TRACTION_MIN_PAGE_VIEWS = 5;
export const PROFILE_TRACTION_MIN_LINK_CLICKS = 1;

export const PROFILE_TRACTION_PROMPT_EVENTS = {
  viewed: "profile_traction_prompt_viewed",
  clicked: "profile_traction_prompt_clicked",
  dismissed: "profile_traction_prompt_dismissed",
} as const;

export const PROFILE_TRACTION_PROMPT_TARGETS = ["bookings", "analytics"] as const;
export type ProfileTractionPromptTarget = (typeof PROFILE_TRACTION_PROMPT_TARGETS)[number];

export type ProfileTractionTriggerReason = "page_views" | "link_clicks" | "views_and_clicks";

export const PROFILE_TRACTION_PROMPT_SURFACE = "profile_owner_traction_prompt";

export const PROFILE_TRACTION_PROMPT_UPSELL_SOURCE_BY_TARGET: Readonly<
  Record<ProfileTractionPromptTarget, string>
> = {
  bookings: LIMIT_UPSELL_SOURCES.profileBooking,
  analytics: LIMIT_UPSELL_SOURCES.profileAnalytics,
};

interface TractionPromptStorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

const DISMISSED_STORAGE_PREFIX = "getatme_profile_traction_prompt_dismissed_v1:";
const memoryDismissedUsers = new Set<string>();

export interface ProfileTractionPromptInput {
  isOwner: boolean;
  isWaitingForOwnerAuth?: boolean;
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
  isShareNudgeStorageHydrated?: boolean;
  pageViews?: number | null;
  linkClicks?: number | null;
  linkCount?: number | null;
  isStorageHydrated: boolean;
  isDismissed: boolean;
}

export type ProfileTractionPromptState =
  | { readonly kind: "hidden" }
  | {
      readonly kind: "active";
      readonly pageViews: number;
      readonly linkClicks: number;
      readonly linkCount: number;
      readonly triggerReason: ProfileTractionTriggerReason;
    };

function readWindowStorage(
  kind: "localStorage" | "sessionStorage",
): TractionPromptStorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window[kind];
  } catch {
    return null;
  }
}

function getStorageCascade(
  primary?: TractionPromptStorageLike | null,
  secondary?: TractionPromptStorageLike | null,
): TractionPromptStorageLike[] {
  const list =
    primary !== undefined || secondary !== undefined
      ? [primary, secondary]
      : [readWindowStorage("localStorage"), readWindowStorage("sessionStorage")];
  const unique: TractionPromptStorageLike[] = [];
  for (const item of list) {
    if (item && !unique.includes(item)) {
      unique.push(item);
    }
  }
  return unique;
}

function parseNonNegativeInt(raw: unknown): number | null {
  return typeof raw === "number" && Number.isInteger(raw) && raw >= 0 ? raw : null;
}

/**
 * Classifies which threshold triggered the owner traction prompt once both metrics have been
 * validated as non-negative integers. Returns `null` when below both thresholds.
 */
export function resolveProfileTractionTriggerReason(
  pageViews: number,
  linkClicks: number,
): ProfileTractionTriggerReason | null {
  const meetsViews = pageViews >= PROFILE_TRACTION_MIN_PAGE_VIEWS;
  const meetsClicks = linkClicks >= PROFILE_TRACTION_MIN_LINK_CLICKS;
  if (meetsViews && meetsClicks) return "views_and_clicks";
  if (meetsViews) return "page_views";
  if (meetsClicks) return "link_clicks";
  return null;
}

/**
 * Reads whether a specific `userId` has dismissed the `/[handle]` owner traction prompt
 * across the 3-tier persistence cascade (`localStorage` -> `sessionStorage` -> memory `Set`).
 * Fails closed (`false`) on empty/whitespace `userId`.
 */
export function readProfileTractionPromptDismissed(
  userId?: string | null,
  storage?: TractionPromptStorageLike | null,
  fallbackStorage?: TractionPromptStorageLike | null,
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
      // Fall through to next storage tier.
    }
  }
  return false;
}

/**
 * Persists dismissal of the `/[handle]` owner traction prompt for a specific `userId`
 * across memory and the first writable browser storage tier.
 */
export function markProfileTractionPromptDismissed(
  userId?: string | null,
  storage?: TractionPromptStorageLike | null,
  fallbackStorage?: TractionPromptStorageLike | null,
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

export function resetProfileTractionPromptStateForTesting(): void {
  memoryDismissedUsers.clear();
}

/**
 * Resolves whether the lightweight owner-only contextual traction prompt renders on `/[handle]`.
 * Strictly fail-closed on visitors/non-owners, pending owner auth, `bypassGates`, paid/unlimited/
 * active-legacy accounts, unloaded/unchecked billing, unhydrated storage (including share-nudge
 * hydration to prevent 1-frame overlap), dismissal, active post-activation share nudge, 0-link
 * empty profiles (`linkCount < 1`), invalid/partial metrics (BOTH `pageViews` and `linkClicks`
 * must be valid non-negative integers), and below-threshold traffic (`pageViews < 5 && linkClicks < 1`).
 */
export function resolveProfileTractionPromptState(
  params: ProfileTractionPromptInput,
): ProfileTractionPromptState {
  if (
    !params.isOwner ||
    params.isWaitingForOwnerAuth ||
    params.bypassGates ||
    !isFreeActivationEligible(params) ||
    params.proGateState.kind !== "upsell" ||
    params.shareNudgeActive ||
    params.isShareNudgeStorageHydrated === false ||
    !params.isStorageHydrated ||
    params.isDismissed
  ) {
    return { kind: "hidden" };
  }

  const linkCount = parseNonNegativeInt(params.linkCount);
  if (linkCount === null || linkCount < 1) {
    return { kind: "hidden" };
  }

  const pageViews = parseNonNegativeInt(params.pageViews);
  const linkClicks = parseNonNegativeInt(params.linkClicks);
  if (pageViews === null || linkClicks === null) {
    return { kind: "hidden" };
  }

  const triggerReason = resolveProfileTractionTriggerReason(pageViews, linkClicks);
  if (!triggerReason) {
    return { kind: "hidden" };
  }

  return {
    kind: "active",
    pageViews,
    linkClicks,
    linkCount,
    triggerReason,
  };
}
