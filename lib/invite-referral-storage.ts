import type { StorageLike } from "./analytics";
import { normalizeReferralHandle, REFERRAL_TTL_MS } from "./invite-referrals";

export const REFERRAL_STORAGE_KEY = "getatme_ref_v1";
export const REFERRAL_COOKIE_NAME = "getatme_ref";
const REFERRAL_COOKIE_MAX_AGE_SECONDS = Math.floor(REFERRAL_TTL_MS / 1000);

export interface CookieAdapter {
  read: () => string;
  write: (cookieString: string) => void;
  isHttps?: () => boolean;
}

interface ReferralStorageAdapters {
  localStorage?: StorageLike | null;
  sessionStorage?: StorageLike | null;
  cookie?: CookieAdapter | null;
  now?: number;
}

interface StoredReferralPayload {
  handle: string;
  ts: number;
}

let memoryReferral: StoredReferralPayload | null = null;

export function resetReferralStorageForTesting(): void {
  memoryReferral = null;
}

function getBrowserLocalStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function getBrowserSessionStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function getBrowserCookieAdapter(): CookieAdapter | null {
  if (typeof document === "undefined") return null;
  return {
    read: () => {
      try {
        return document.cookie ?? "";
      } catch {
        return "";
      }
    },
    write: (value: string) => {
      try {
        document.cookie = value;
      } catch {
        // Ignore cookie write failures in restricted browsing contexts
      }
    },
    isHttps: () => {
      try {
        return typeof window !== "undefined" && window.location?.protocol === "https:";
      } catch {
        return false;
      }
    },
  };
}

function isFreshTimestamp(ts: number, now: number): boolean {
  if (!Number.isFinite(ts)) return false;
  if (now - ts > REFERRAL_TTL_MS) return false;
  if (ts - now > 60_000) return false;
  return true;
}

function parseStoredPayload(raw: string | null, now: number): string | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredReferralPayload>;
    if (!parsed || typeof parsed.ts !== "number" || !isFreshTimestamp(parsed.ts, now)) {
      return null;
    }
    return normalizeReferralHandle(parsed.handle);
  } catch {
    return null;
  }
}

function readCookieReferral(cookieAdapter: CookieAdapter | null): string | null {
  if (!cookieAdapter) return null;
  try {
    const rawCookie = cookieAdapter.read();
    if (!rawCookie) return null;
    const prefix = `${REFERRAL_COOKIE_NAME}=`;
    for (const part of rawCookie.split(";")) {
      const trimmed = part.trim();
      if (trimmed.startsWith(prefix)) {
        const value = decodeURIComponent(trimmed.slice(prefix.length));
        return normalizeReferralHandle(value);
      }
    }
  } catch {
    return null;
  }
  return null;
}

function safeStorageGet(storage: StorageLike | null): string | null {
  if (!storage) return null;
  try {
    return storage.getItem(REFERRAL_STORAGE_KEY);
  } catch {
    return null;
  }
}

function safeStorageSet(storage: StorageLike | null, value: string): void {
  if (!storage) return;
  try {
    storage.setItem(REFERRAL_STORAGE_KEY, value);
  } catch {
    // Safari Private Mode / QuotaExceededError — memory fallback stays intact
  }
}

function safeStorageRemove(storage: StorageLike | null): void {
  if (!storage || typeof storage.removeItem !== "function") return;
  try {
    storage.removeItem(REFERRAL_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

function resolveAdapters(adapters?: ReferralStorageAdapters) {
  return {
    localStore:
      adapters?.localStorage !== undefined ? adapters.localStorage : getBrowserLocalStorage(),
    sessionStore:
      adapters?.sessionStorage !== undefined ? adapters.sessionStorage : getBrowserSessionStorage(),
    cookieAdapter: adapters?.cookie !== undefined ? adapters.cookie : getBrowserCookieAdapter(),
  };
}

/**
 * Persist a validated referral handle across memory, localStorage, sessionStorage,
 * and a Path=/ SameSite=Lax (+ Secure on HTTPS) cookie with a 14-day TTL.
 * Rejects any handle failing `normalizeReferralHandle`.
 */
export function persistReferralHandle(
  rawHandle: string,
  adapters?: ReferralStorageAdapters,
): string | null {
  const normalized = normalizeReferralHandle(rawHandle);
  if (!normalized) return null;

  const now = adapters?.now ?? Date.now();
  const payload: StoredReferralPayload = { handle: normalized, ts: now };
  const serialized = JSON.stringify(payload);

  memoryReferral = payload;

  const { localStore, sessionStore, cookieAdapter } = resolveAdapters(adapters);

  safeStorageSet(localStore, serialized);
  safeStorageSet(sessionStore, serialized);

  if (cookieAdapter) {
    try {
      const secureSuffix = cookieAdapter.isHttps?.() ? "; Secure" : "";
      cookieAdapter.write(
        `${REFERRAL_COOKIE_NAME}=${encodeURIComponent(normalized)}; Path=/; Max-Age=${REFERRAL_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secureSuffix}`,
      );
    } catch {
      // Memory fallback already recorded
    }
  }

  return normalized;
}

/**
 * Read a fresh, validated referral handle across localStorage -> sessionStorage
 * -> cookie -> memory fallback. Automatically clears expired or corrupted entries.
 */
export function readStoredReferralHandle(adapters?: ReferralStorageAdapters): string | null {
  const now = adapters?.now ?? Date.now();
  const { localStore, sessionStore, cookieAdapter } = resolveAdapters(adapters);

  const localRaw = safeStorageGet(localStore);
  if (localRaw !== null) {
    const fromLocal = parseStoredPayload(localRaw, now);
    if (fromLocal) return fromLocal;
    safeStorageRemove(localStore);
  }

  const sessionRaw = safeStorageGet(sessionStore);
  if (sessionRaw !== null) {
    const fromSession = parseStoredPayload(sessionRaw, now);
    if (fromSession) return fromSession;
    safeStorageRemove(sessionStore);
  }

  const fromCookie = readCookieReferral(cookieAdapter);
  if (fromCookie) return fromCookie;

  if (memoryReferral) {
    if (isFreshTimestamp(memoryReferral.ts, now)) {
      return normalizeReferralHandle(memoryReferral.handle);
    }
    memoryReferral = null;
  }

  return null;
}

/** Clear referral handle from memory, localStorage, sessionStorage, and cookie. */
export function clearStoredReferralHandle(adapters?: ReferralStorageAdapters): void {
  memoryReferral = null;

  const { localStore, sessionStore, cookieAdapter } = resolveAdapters(adapters);

  safeStorageRemove(localStore);
  safeStorageRemove(sessionStore);

  if (cookieAdapter) {
    try {
      const secureSuffix = cookieAdapter.isHttps?.() ? "; Secure" : "";
      cookieAdapter.write(
        `${REFERRAL_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax${secureSuffix}`,
      );
    } catch {
      // Ignore cookie clear errors
    }
  }
}
