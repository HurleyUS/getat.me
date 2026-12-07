import type { ConvexReactClient } from "convex/react";
import { api } from "@/convex/_generated/api";
import { normalizeReferralHandle } from "./invite-referrals";

interface ReferrerValidationResult {
  valid: boolean;
  handle: string | null;
}

interface ResolvedReferrerResult {
  handle: string | null;
  confirmedInvalid: boolean;
}

type ConvexQueryRunner = Pick<ConvexReactClient, "query">;

const CACHE_TTL_MS = 30_000;
const MAX_CACHE_ENTRIES = 50;

interface CacheEntry {
  result: ReferrerValidationResult;
  expiresAt: number;
}

const resolvedCache = new Map<string, CacheEntry>();
const inflightCache = new Map<string, Promise<ReferrerValidationResult | null>>();

function setBoundedCacheEntry(key: string, entry: CacheEntry): void {
  if (resolvedCache.has(key)) {
    resolvedCache.delete(key);
  } else if (resolvedCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = resolvedCache.keys().next().value;
    if (oldestKey !== undefined) {
      resolvedCache.delete(oldestKey);
    }
  }
  resolvedCache.set(key, entry);
}

/**
 * Deduplicated one-shot `validateReferrerHandle` helper shared between
 * `InviteCapture`, `InviteWelcomeBanner`, `useActiveReferralRedirect`, and `/onboarding`.
 *
 * - Makes zero Convex calls for syntactically invalid handles.
 * - Uses one-shot `convex.query` (no persistent WebSocket subscription).
 * - Deduplicates concurrent landing calls into a single 1-row O(1) round-trip.
 * - Returns `null` on network / deploy-skew errors without poisoning cache.
 */
export async function validateReferrerHandleOnce(
  convex: ConvexQueryRunner,
  rawHandle: string,
  nowFn: () => number = Date.now,
): Promise<ReferrerValidationResult | null> {
  const normalized = normalizeReferralHandle(rawHandle);
  if (!normalized) {
    return { valid: false, handle: null };
  }

  const now = nowFn();
  const cached = resolvedCache.get(normalized);
  if (cached && cached.expiresAt > now) {
    return cached.result;
  }

  const inflight = inflightCache.get(normalized);
  if (inflight) {
    return inflight;
  }

  const promise = convex
    .query(api.inviteReferrals.validateReferrerHandle, { handle: normalized })
    .then((result) => {
      setBoundedCacheEntry(normalized, {
        result,
        expiresAt: nowFn() + CACHE_TTL_MS,
      });
      return result;
    })
    .catch(() => null)
    .finally(() => {
      inflightCache.delete(normalized);
    });

  inflightCache.set(normalized, promise);
  return promise;
}

/**
 * Resolve a primary URL `?ref=` candidate with automatic fallback to a stored
 * valid referrer when the primary handle is syntactically valid yet rejected
 * by Convex (e.g., typo, nonexistent account, or `demo_*` showcase profile).
 */
export async function resolveValidatedReferrer(
  convex: ConvexQueryRunner,
  primaryRef?: string | null,
  fallbackRef?: string | null,
  nowFn: () => number = Date.now,
): Promise<ResolvedReferrerResult> {
  const primary = normalizeReferralHandle(primaryRef);
  const fallback = normalizeReferralHandle(fallbackRef);

  if (primary) {
    const primaryResult = await validateReferrerHandleOnce(convex, primary, nowFn);
    if (primaryResult?.valid && primaryResult.handle) {
      return { handle: primaryResult.handle, confirmedInvalid: false };
    }
    if (primaryResult === null) {
      // Transient network/deploy-skew error — do not treat primary as confirmed invalid
      return { handle: null, confirmedInvalid: false };
    }
  }

  if (fallback && fallback !== primary) {
    const fallbackResult = await validateReferrerHandleOnce(convex, fallback, nowFn);
    if (fallbackResult?.valid && fallbackResult.handle) {
      return { handle: fallbackResult.handle, confirmedInvalid: false };
    }
    return { handle: null, confirmedInvalid: fallbackResult !== null };
  }

  return { handle: null, confirmedInvalid: true };
}

/** Test-only helper to clear the in-memory referrer validation cache. */
export function resetReferrerValidationCacheForTesting(): void {
  resolvedCache.clear();
  inflightCache.clear();
}
