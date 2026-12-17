import type { StorageLike } from "./analytics";
import { getHandleError } from "./handles";
import { normalizeReferralHandle } from "./invite-referrals";

export const PENDING_HANDLE_STORAGE_ID = "getatme_pending_handle_v1";

/** Short-TTL (30 minutes) pending-handle retention window across sign-up & OAuth redirects. */
export const PENDING_HANDLE_TTL_MS = 30 * 60 * 1000;

const FUTURE_CLOCK_SKEW_TOLERANCE_MS = 60_000;

export const HANDLE_CLAIM_STATUSES = ["available", "taken", "invalid"] as const;
export type HandleClaimStatus = (typeof HANDLE_CLAIM_STATUSES)[number];

interface StoredPendingHandlePayload {
  handle: string;
  ts: number;
}

let memoryPendingHandle: StoredPendingHandlePayload | null = null;

export function resetPendingHandleStorageForTesting(): void {
  memoryPendingHandle = null;
}

/**
 * Interactive draft input cleaner for the handle-claim text field.
 * Strips optional `https://getat.me/` or `getat.me/` prefixes (and trailing path/query/hash),
 * strips a single leading `@`, lowercases, filters to `[a-z0-9_-]`, and caps at 32 characters.
 */
export function sanitizeHandleDraftInput(raw: string): string {
  const lowered = raw.trim().toLowerCase();
  if (!lowered) return "";

  let candidate = lowered;
  const urlMatch = candidate.match(/^(?:https?:\/\/)?(?:www\.)?getat\.me\/(.*)$/);
  if (urlMatch) {
    candidate = (urlMatch[1] ?? "").replace(/[/?#].*$/, "");
  }
  if (candidate.startsWith("@")) {
    candidate = candidate.slice(1);
  }
  return candidate.replace(/[^a-z0-9_-]/g, "").slice(0, 32);
}

/**
 * Strictly normalize and validate a pending handle from URL params, storage, or form submit.
 * Trims whitespace, strips at most one leading `@`, lowercases, and enforces `getHandleError`
 * (3–32 chars, `/^[a-z0-9_-]+$/`, non-reserved). Returns `null` for any unsafe or invalid value.
 */
export function normalizePendingHandle(raw?: string | null): string | null {
  if (typeof raw !== "string") return null;
  let candidate = raw.trim();
  if (!candidate) return null;
  if (candidate.startsWith("@")) {
    candidate = candidate.slice(1);
  }
  const normalized = candidate.toLowerCase();
  if (getHandleError(normalized) !== null) {
    return null;
  }
  return normalized;
}

/** Extract and strictly validate a `?handle=` query param from Next.js Server Component `searchParams`. */
export async function resolveHandleFromSearchParams(
  searchParams?: Promise<{ handle?: string | string[] }>,
): Promise<string | null> {
  const resolved = searchParams ? await searchParams : undefined;
  const raw = Array.isArray(resolved?.handle) ? resolved.handle[0] : resolved?.handle;
  return normalizePendingHandle(raw);
}

/**
 * Build a strictly internal `/register` href preserving valid `handle` and/or `ref` params.
 * Never accepts arbitrary base paths or off-origin URLs.
 */
export function buildRegisterHref(params?: {
  handle?: string | null;
  ref?: string | null;
}): string {
  const query = new URLSearchParams();
  const safeHandle = normalizePendingHandle(params?.handle);
  const safeRef = normalizeReferralHandle(params?.ref);
  if (safeHandle) {
    query.set("handle", safeHandle);
  }
  if (safeRef) {
    query.set("ref", safeRef);
  }
  const serialized = query.toString();
  return serialized ? `/register?${serialized}` : "/register";
}

/**
 * Build a strictly internal `/onboarding` href preserving valid `handle` and/or `ref` params.
 * Safe for Clerk `fallbackRedirectUrl` with zero open-redirect surface.
 */
export function buildOnboardingHref(params?: {
  handle?: string | null;
  ref?: string | null;
}): string {
  const query = new URLSearchParams();
  const safeHandle = normalizePendingHandle(params?.handle);
  const safeRef = normalizeReferralHandle(params?.ref);
  if (safeHandle) {
    query.set("handle", safeHandle);
  }
  if (safeRef) {
    query.set("ref", safeRef);
  }
  const serialized = query.toString();
  return serialized ? `/onboarding?${serialized}` : "/onboarding";
}

function getBrowserSessionStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function resolveSessionStorage(override?: StorageLike | null): StorageLike | null {
  return override !== undefined ? override : getBrowserSessionStorage();
}

function isFreshTimestamp(ts: unknown, now: number): ts is number {
  if (typeof ts !== "number" || !Number.isFinite(ts)) return false;
  if (now - ts > PENDING_HANDLE_TTL_MS) return false;
  if (ts - now > FUTURE_CLOCK_SKEW_TOLERANCE_MS) return false;
  return true;
}

function parseStoredPayload(raw: string, now: number): string | null {
  try {
    const parsed = JSON.parse(raw) as Partial<StoredPendingHandlePayload>;
    if (!parsed || !isFreshTimestamp(parsed.ts, now)) {
      return null;
    }
    return normalizePendingHandle(parsed.handle);
  } catch {
    return null;
  }
}

function safeStorageGet(storage: StorageLike | null): string | null {
  if (!storage) return null;
  try {
    return storage.getItem(PENDING_HANDLE_STORAGE_ID);
  } catch {
    return null;
  }
}

function safeStorageSet(storage: StorageLike | null, value: string): void {
  if (!storage) return;
  try {
    storage.setItem(PENDING_HANDLE_STORAGE_ID, value);
  } catch {
    // Safari Private Mode / QuotaExceededError — memory fallback stays intact.
  }
}

function safeStorageRemove(storage: StorageLike | null): void {
  if (!storage || typeof storage.removeItem !== "function") return;
  try {
    storage.removeItem(PENDING_HANDLE_STORAGE_ID);
  } catch {
    // Ignore storage removal errors.
  }
}

/**
 * Persist a strictly validated pending handle in `sessionStorage` + in-memory fallback
 * for 30 minutes so the handle survives Clerk email/OAuth sign-up redirects.
 */
export function persistPendingHandle(
  rawHandle: string,
  options?: { storage?: StorageLike | null; now?: number },
): string | null {
  const normalized = normalizePendingHandle(rawHandle);
  if (!normalized) return null;

  const now = options?.now ?? Date.now();
  const payload: StoredPendingHandlePayload = { handle: normalized, ts: now };
  memoryPendingHandle = payload;

  const storage = resolveSessionStorage(options?.storage);
  safeStorageSet(storage, JSON.stringify(payload));
  return normalized;
}

/**
 * Read a fresh, strictly validated pending handle from `sessionStorage` -> memory fallback.
 * Automatically clears both `sessionStorage` and memory if stored data is expired or corrupted.
 */
export function readPendingHandle(options?: {
  storage?: StorageLike | null;
  now?: number;
}): string | null {
  const now = options?.now ?? Date.now();
  const storage = resolveSessionStorage(options?.storage);
  const raw = safeStorageGet(storage);

  if (raw !== null) {
    const fromStorage = parseStoredPayload(raw, now);
    if (fromStorage) {
      return fromStorage;
    }
    safeStorageRemove(storage);
    memoryPendingHandle = null;
    return null;
  }

  if (memoryPendingHandle) {
    if (isFreshTimestamp(memoryPendingHandle.ts, now)) {
      const fromMemory = normalizePendingHandle(memoryPendingHandle.handle);
      if (fromMemory) return fromMemory;
    }
    memoryPendingHandle = null;
  }

  return null;
}

/** Clear pending handle from both `sessionStorage` and in-memory fallback. */
export function clearPendingHandle(options?: { storage?: StorageLike | null }): void {
  memoryPendingHandle = null;
  const storage = resolveSessionStorage(options?.storage);
  safeStorageRemove(storage);
}
