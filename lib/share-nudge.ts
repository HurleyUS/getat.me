import { ACTIVATION_TARGET_LINK_COUNT, isFreeActivationEligible } from "./activation";
import { DEFAULT_INVITE_ORIGIN, normalizeReferralHandle } from "./invite-referrals";
import type { PlanTier } from "./plans";

export const PROFILE_SHARED_EVENT = "profile_shared";

export const PROFILE_SHARE_CHANNELS = [
  "copy_link",
  "native_share",
  "qr_download",
  "x",
  "facebook",
  "linkedin",
  "whatsapp",
  "telegram",
] as const;

export type ProfileShareChannel = (typeof PROFILE_SHARE_CHANNELS)[number];

export const POST_ACTIVATION_SHARE_NUDGE_SURFACES = {
  profile: "profile_share_nudge",
  dashboard: "dashboard_share_nudge",
} as const;

type PostActivationShareNudgeSurface = "profile" | "dashboard";

interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem?: (key: string) => void;
}

const SHARE_NUDGE_DISMISSED_PREFIX = "getatme_share_nudge_dismissed_v1:";
const SHARE_NUDGE_SHARED_PREFIX = "getatme_share_nudge_shared_v1:";

const memoryDismissedUsers = new Set<string>();
const memorySharedUsers = new Set<string>();

export interface PostActivationShareNudgeInput {
  surface: PostActivationShareNudgeSurface;
  isOwner: boolean;
  isSignedIn: boolean;
  userId?: string | null;
  effectivePlan: PlanTier;
  isPlanLoaded: boolean;
  isLegacyPlanChecked: boolean;
  activeLegacyPlan?: string | null;
  hasUnlimitedLinks?: boolean;
  bypassGates?: boolean;
  handle?: string | null;
  linkCount: number;
  pageViews?: number | null;
  linkClicks?: number | null;
  triggeredByThirdLink?: boolean;
  isStorageHydrated: boolean;
  isDismissed: boolean;
  hasSharedPrior: boolean;
  sharedInSession?: boolean;
  proGateState: { readonly kind: string };
}

export type PostActivationShareNudgeState =
  | { readonly kind: "hidden" }
  | {
      readonly kind: "active";
      readonly surface: PostActivationShareNudgeSurface;
      readonly handle: string;
      readonly linkCount: number;
      readonly pageViews: number | null;
      readonly linkClicks: number | null;
      readonly showProUpsellLinks: boolean;
    };

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function readBrowserStorage(kind: "localStorage" | "sessionStorage"): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window[kind];
  } catch {
    return null;
  }
}

function resolvePersistenceStorages(
  storage?: StorageLike | null,
  fallbackStorage?: StorageLike | null,
): StorageLike[] {
  const candidates =
    storage !== undefined || fallbackStorage !== undefined
      ? [storage, fallbackStorage]
      : [readBrowserStorage("localStorage"), readBrowserStorage("sessionStorage")];
  return candidates.filter(
    (item, index): item is StorageLike => Boolean(item) && candidates.indexOf(item) === index,
  );
}

function hasPersistedUserFlag(
  memorySet: Set<string>,
  prefix: string,
  normalizedUserId: string,
  storages: readonly StorageLike[],
): boolean {
  if (memorySet.has(normalizedUserId)) return true;
  const fullKey = `${prefix}${normalizedUserId}`;
  for (const storage of storages) {
    try {
      if (storage.getItem(fullKey) !== null) {
        memorySet.add(normalizedUserId);
        return true;
      }
    } catch {
      // Continue down storage cascade.
    }
  }
  return false;
}

function writePersistedUserFlag(
  memorySet: Set<string>,
  prefix: string,
  normalizedUserId: string,
  storages: readonly StorageLike[],
): void {
  memorySet.add(normalizedUserId);
  const fullKey = `${prefix}${normalizedUserId}`;
  for (const storage of storages) {
    try {
      storage.setItem(fullKey, "1");
      return;
    } catch {
      // Try next storage tier (e.g. sessionStorage when localStorage throws QuotaExceededError).
    }
  }
}

function resolveSafeProfileOrigin(rawOrigin?: string): string {
  if (!rawOrigin) return DEFAULT_INVITE_ORIGIN;
  try {
    const parsed = new URL(rawOrigin);
    if (
      parsed.protocol === "https:" &&
      (parsed.hostname === "getat.me" || parsed.hostname === "www.getat.me")
    ) {
      return parsed.origin;
    }
    if (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    ) {
      return parsed.origin;
    }
  } catch {
    // Fall back to canonical production origin.
  }
  return DEFAULT_INVITE_ORIGIN;
}

/**
 * Builds the canonical live profile URL (`https://getat.me/<handle>`, without `@`).
 * Returns `null` when the handle is missing, reserved, or malformed so callers never throw
 * or emit broken `/@handle` URLs.
 */
export function buildProfileShareUrl(handle?: string | null, origin?: string): string | null {
  const normalized = normalizeReferralHandle(handle);
  if (!normalized) return null;
  const safeOrigin = resolveSafeProfileOrigin(origin);
  return `${safeOrigin}/${encodeURIComponent(normalized)}`;
}

/** Formats the display-friendly live profile path (`getat.me/<handle>`). */
export function formatDisplayProfileUrl(handle?: string | null): string | null {
  const normalized = normalizeReferralHandle(handle);
  if (!normalized) return null;
  return `getat.me/${normalized}`;
}

/**
 * Cross-realm safe check for Web Share API user cancellations (`AbortError`),
 * handling `DOMException` instances that may not satisfy `instanceof Error`.
 */
export function isShareAbortError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "name" in err &&
    (err as { name?: unknown }).name === "AbortError"
  );
}

/**
 * Reads per-`userId` share-nudge dismissal and prior-share flags across the 3-tier
 * storage cascade (`localStorage` -> `sessionStorage` -> in-memory `Set`).
 * Fails closed (returns `{ isDismissed: false, hasSharedPrior: false }`) on empty/whitespace `userId`.
 */
export function readShareNudgePersistence(
  userId?: string | null,
  storage?: StorageLike | null,
  fallbackStorage?: StorageLike | null,
): { readonly isDismissed: boolean; readonly hasSharedPrior: boolean } {
  const normalizedUserId = userId?.trim();
  if (!normalizedUserId) {
    return { isDismissed: false, hasSharedPrior: false };
  }
  const storages = resolvePersistenceStorages(storage, fallbackStorage);
  return {
    isDismissed: hasPersistedUserFlag(
      memoryDismissedUsers,
      SHARE_NUDGE_DISMISSED_PREFIX,
      normalizedUserId,
      storages,
    ),
    hasSharedPrior: hasPersistedUserFlag(
      memorySharedUsers,
      SHARE_NUDGE_SHARED_PREFIX,
      normalizedUserId,
      storages,
    ),
  };
}

/** Marks the post-activation share nudge dismissed for a specific `userId`. */
export function markShareNudgeDismissed(
  userId?: string | null,
  storage?: StorageLike | null,
  fallbackStorage?: StorageLike | null,
): void {
  const normalizedUserId = userId?.trim();
  if (!normalizedUserId) return;
  const storages = resolvePersistenceStorages(storage, fallbackStorage);
  writePersistedUserFlag(
    memoryDismissedUsers,
    SHARE_NUDGE_DISMISSED_PREFIX,
    normalizedUserId,
    storages,
  );
}

/** Records that a specific `userId` has shared their profile so future visits/surfaces do not re-nudge. */
export function markShareNudgeShared(
  userId?: string | null,
  storage?: StorageLike | null,
  fallbackStorage?: StorageLike | null,
): void {
  const normalizedUserId = userId?.trim();
  if (!normalizedUserId) return;
  const storages = resolvePersistenceStorages(storage, fallbackStorage);
  writePersistedUserFlag(memorySharedUsers, SHARE_NUDGE_SHARED_PREFIX, normalizedUserId, storages);
}

export function resetShareNudgeStateForTesting(): void {
  memoryDismissedUsers.clear();
  memorySharedUsers.clear();
}

/**
 * Resolves whether the single dismissible post-activation share nudge should render:
 * - Strictly fail-closed on non-owner, bypassGates, non-Free / paid / unlimited-links / active
 *   legacy Stripe / unloaded / unchecked accounts, unhydrated storage, or invalid handle.
 * - Strictly mutually exclusive with 0-2 link activation nudges (`linkCount >= 3`).
 * - `isDismissed` always hides immediately; `hasSharedPrior` suppresses future visits/surfaces
 *   while `sharedInSession` keeps the confirmation card stable until dismissed or left.
 * - `"profile"` triggers after the live 3rd-link crossing (`triggeredByThirdLink`).
 * - `"dashboard"` triggers with 3+ links and confirmed `pageViews === 0` (or `sharedInSession`).
 * - `showProUpsellLinks` is strictly gated on `proGateState.kind === "upsell"` (`activeLegacyPlan` safe).
 */
export function resolvePostActivationShareNudgeState(
  params: PostActivationShareNudgeInput,
): PostActivationShareNudgeState {
  if (
    !params.isOwner ||
    params.bypassGates ||
    !isFreeActivationEligible(params) ||
    !params.isStorageHydrated ||
    params.isDismissed ||
    (params.hasSharedPrior && !params.sharedInSession)
  ) {
    return { kind: "hidden" };
  }

  const normalizedHandle = normalizeReferralHandle(params.handle);
  if (
    !normalizedHandle ||
    !isNonNegativeInteger(params.linkCount) ||
    params.linkCount < ACTIVATION_TARGET_LINK_COUNT
  ) {
    return { kind: "hidden" };
  }

  if (params.surface === "profile") {
    if (!params.triggeredByThirdLink) {
      return { kind: "hidden" };
    }
  } else {
    if (
      !isNonNegativeInteger(params.pageViews) ||
      (params.pageViews !== 0 && !params.sharedInSession)
    ) {
      return { kind: "hidden" };
    }
  }

  return {
    kind: "active",
    surface: params.surface,
    handle: normalizedHandle,
    linkCount: params.linkCount,
    pageViews: isNonNegativeInteger(params.pageViews) ? params.pageViews : null,
    linkClicks: isNonNegativeInteger(params.linkClicks) ? params.linkClicks : null,
    showProUpsellLinks: params.proGateState.kind === "upsell",
  };
}
