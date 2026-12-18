import type { ConvexReactClient } from "convex/react";
import { api } from "@/convex/_generated/api";
import { normalizePendingHandle, type HandleClaimStatus } from "./pending-handle";

export interface HandleAvailabilityResult {
  status: HandleClaimStatus;
  handle: string | null;
}

type ConvexQueryRunner = Pick<ConvexReactClient, "query">;

const CACHE_TTL_MS = 30_000;
const MAX_CACHE_ENTRIES = 50;

interface CacheEntry {
  result: HandleAvailabilityResult;
  expiresAt: number;
}

const resolvedCache = new Map<string, CacheEntry>();
const inflightCache = new Map<string, Promise<HandleAvailabilityResult | null>>();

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
 * Synchronous read of a fresh cached handle-availability result (zero network I/O).
 * Deletes expired entries on read and returns `null` when uncached.
 */
export function getCachedHandleAvailability(
  rawHandle: string,
  nowFn: () => number = Date.now,
): HandleAvailabilityResult | null {
  const normalized = normalizePendingHandle(rawHandle);
  if (!normalized) {
    return { status: "invalid", handle: null };
  }

  const cached = resolvedCache.get(normalized);
  if (!cached) return null;
  if (cached.expiresAt <= nowFn()) {
    resolvedCache.delete(normalized);
    return null;
  }
  return cached.result;
}

/**
 * Deduplicated one-shot `api.users.isHandleUnique` availability lookup for the
 * interactive handle-claim widget.
 *
 * - Normalizes & validates via `normalizePendingHandle` BEFORE cache or Convex calls.
 * - Makes zero Convex calls for invalid, short, or reserved handles.
 * - Uses one-shot `convex.query` (no persistent WebSocket subscription) returning boolean only (zero PII).
 * - Coalesces concurrent debounce/blur/submit checks into a single O(1) indexed query.
 * - Returns `null` on transient network or runtime errors without poisoning the cache.
 */
export async function checkHandleAvailabilityOnce(
  convex: ConvexQueryRunner,
  rawHandle: string,
  nowFn: () => number = Date.now,
): Promise<HandleAvailabilityResult | null> {
  const normalized = normalizePendingHandle(rawHandle);
  if (!normalized) {
    return { status: "invalid", handle: null };
  }

  const cached = getCachedHandleAvailability(normalized, nowFn);
  if (cached) {
    return cached;
  }

  const inflight = inflightCache.get(normalized);
  if (inflight) {
    return inflight;
  }

  const promise = Promise.resolve()
    .then(() => convex.query(api.users.isHandleUnique, { handle: normalized }))
    .then((isUnique) => {
      if (typeof isUnique !== "boolean") {
        return null;
      }
      const result: HandleAvailabilityResult = {
        status: isUnique ? "available" : "taken",
        handle: normalized,
      };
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

/** Test-only helper to clear the in-memory handle-availability cache. */
export function resetHandleAvailabilityCacheForTesting(): void {
  resolvedCache.clear();
  inflightCache.clear();
}
