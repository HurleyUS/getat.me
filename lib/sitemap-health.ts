import {
  evaluateSitemapEntries,
  parseValidConvexSitemapOrigin,
  type PublicHandleSitemapRow,
} from "@/lib/seo/sitemap";

export const HEALTH_SITEMAP_SAMPLE_LIMIT = 25;
export const DEFAULT_HEALTH_OK_TTL_MS = 300_000;
export const DEFAULT_HEALTH_FAIL_TTL_MS = 30_000;
const DEFAULT_HEALTH_TIMEOUT_MS = 3_000;
const DEFAULT_HEALTH_CACHE_MAX_ENTRIES = 8;

type RawSitemapHealthStatus = "ok" | "empty" | "error" | "skipped";
type SitemapHealthStatus = RawSitemapHealthStatus | "empty_non_prod";

interface RawSitemapHealthResult {
  readonly status: RawSitemapHealthStatus;
  readonly handleCount: number;
}

interface SitemapHealthSummary {
  readonly ok: boolean;
  readonly status: SitemapHealthStatus;
  readonly handleCount: number;
  readonly sampleLimit: number;
}

interface HealthCheckEnv {
  readonly NEXT_PUBLIC_CONVEX_URL?: string;
  readonly NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?: string;
  readonly NEXT_PUBLIC_POSTHOG_API_KEY?: string;
  readonly RESEND_API_KEY?: string;
  readonly VERCEL_ENV?: string;
  readonly NODE_ENV?: string;
}

/**
 * Only allow an empty handle table to report healthy in explicit Vercel Preview or
 * non-production local development; `VERCEL_ENV === "production"` always fails closed.
 */
export function shouldAllowEmptySitemapHandles(
  env: Pick<HealthCheckEnv, "VERCEL_ENV" | "NODE_ENV">,
): boolean {
  return (
    env.VERCEL_ENV === "preview" ||
    (env.VERCEL_ENV !== "production" && env.NODE_ENV === "development")
  );
}

/**
 * Applies environment policy to a cached raw sitemap probe result on read so toggling
 * `VERCEL_ENV` or `NODE_ENV` never observes a stale policy decision.
 */
function resolveSitemapHealthSummary(
  raw: RawSitemapHealthResult,
  options: { allowEmptyHandles: boolean; sampleLimit: number },
): SitemapHealthSummary {
  if (raw.status === "ok" && raw.handleCount > 0) {
    return {
      ok: true,
      status: "ok",
      handleCount: raw.handleCount,
      sampleLimit: options.sampleLimit,
    };
  }
  if (raw.status === "empty" && options.allowEmptyHandles) {
    return {
      ok: true,
      status: "empty_non_prod",
      handleCount: 0,
      sampleLimit: options.sampleLimit,
    };
  }
  return {
    ok: false,
    status: raw.status,
    handleCount: 0,
    sampleLimit: options.sampleLimit,
  };
}

/**
 * Pure, Convex-SDK-free sitemap handle health probe. Delegates timeout, abort handling,
 * canonical lowercase validation, and reserved-handle filtering directly to
 * `evaluateSitemapEntries` so `/api/health` and `/sitemap.xml` never drift.
 */
export async function checkSitemapHandlesHealth(params: {
  convexUrl?: string | null;
  timeoutMs?: number;
  fetchPublicHandles: (signal: AbortSignal) => Promise<readonly PublicHandleSitemapRow[]>;
  onError?: (error: unknown) => void;
}): Promise<RawSitemapHealthResult> {
  const trimmedUrl = params.convexUrl?.trim();
  if (!trimmedUrl) {
    return { status: "skipped", handleCount: 0 };
  }
  if (parseValidConvexSitemapOrigin(trimmedUrl) === null) {
    return { status: "error", handleCount: 0 };
  }

  const evaluation = await evaluateSitemapEntries({
    staticEntries: [],
    convexUrl: trimmedUrl,
    timeoutMs: params.timeoutMs ?? DEFAULT_HEALTH_TIMEOUT_MS,
    fetchPublicHandles: params.fetchPublicHandles,
    onError: params.onError,
  });

  if (evaluation.status === "ok" && evaluation.profileCount > 0) {
    return { status: "ok", handleCount: evaluation.profileCount };
  }
  if (evaluation.status === "degraded_empty_handles") {
    return { status: "empty", handleCount: 0 };
  }
  return { status: "error", handleCount: 0 };
}

interface CacheEntry {
  readonly result: RawSitemapHealthResult;
  readonly expiresAt: number;
}

/**
 * Single-flight, TTL-cached wrapper around `checkSitemapHandlesHealth` keyed by
 * validated Convex origin with a strict entry cap and separate positive/negative TTLs
 * to prevent Convex egress amplification or outage retry storms on `/api/health`.
 */
export function createCachedSitemapHealthChecker(options: {
  fetchPublicHandles: (
    convexUrl: string,
    signal: AbortSignal,
  ) => Promise<readonly PublicHandleSitemapRow[]>;
  timeoutMs?: number;
  okTtlMs?: number;
  failTtlMs?: number;
  maxCacheEntries?: number;
  now?: () => number;
  onError?: (error: unknown) => void;
}): (convexUrl?: string | null) => Promise<RawSitemapHealthResult> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_HEALTH_TIMEOUT_MS;
  const okTtlMs = options.okTtlMs ?? DEFAULT_HEALTH_OK_TTL_MS;
  const failTtlMs = options.failTtlMs ?? DEFAULT_HEALTH_FAIL_TTL_MS;
  const maxCacheEntries = Math.max(1, options.maxCacheEntries ?? DEFAULT_HEALTH_CACHE_MAX_ENTRIES);
  const now = options.now ?? (() => Date.now());

  const cache = new Map<string, CacheEntry>();
  const inFlight = new Map<string, Promise<RawSitemapHealthResult>>();

  return async (convexUrl?: string | null): Promise<RawSitemapHealthResult> => {
    const trimmedUrl = convexUrl?.trim();
    if (!trimmedUrl) {
      return { status: "skipped", handleCount: 0 };
    }
    const cacheKey = parseValidConvexSitemapOrigin(trimmedUrl);
    if (cacheKey === null) {
      return { status: "error", handleCount: 0 };
    }

    const cached = cache.get(cacheKey);
    if (cached && cached.expiresAt > now()) {
      return cached.result;
    }

    const existing = inFlight.get(cacheKey);
    if (existing) {
      return existing;
    }

    const probePromise = (async (): Promise<RawSitemapHealthResult> => {
      let result: RawSitemapHealthResult = { status: "error", handleCount: 0 };
      try {
        result = await checkSitemapHandlesHealth({
          convexUrl: trimmedUrl,
          timeoutMs,
          fetchPublicHandles: (signal) => options.fetchPublicHandles(trimmedUrl, signal),
          onError: options.onError,
        });
      } catch (error) {
        options.onError?.(error);
        result = { status: "error", handleCount: 0 };
      } finally {
        const ttlMs = result.status === "ok" ? okTtlMs : failTtlMs;
        if (ttlMs > 0) {
          if (!cache.has(cacheKey) && cache.size >= maxCacheEntries) {
            const oldestKey = cache.keys().next().value;
            if (oldestKey !== undefined) {
              cache.delete(oldestKey);
            }
          }
          cache.set(cacheKey, { result, expiresAt: now() + ttlMs });
        }
        inFlight.delete(cacheKey);
      }
      return result;
    })();

    inFlight.set(cacheKey, probePromise);
    return probePromise;
  };
}

/**
 * Builds the `/api/health` HTTP response combining required env checks and the
 * sitemap public-handle health guard with zero PII, secret, or raw handle leakage.
 */
export async function buildHealthResponse(params: {
  env?: HealthCheckEnv;
  checkSitemap: (convexUrl?: string | null) => Promise<RawSitemapHealthResult>;
  sampleLimit?: number;
}): Promise<Response> {
  const env = params.env ?? process.env;
  const sampleLimit = params.sampleLimit ?? HEALTH_SITEMAP_SAMPLE_LIMIT;

  const missing: string[] = [];
  if (!env.NEXT_PUBLIC_CONVEX_URL?.trim()) missing.push("NEXT_PUBLIC_CONVEX_URL");
  if (!env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim()) {
    missing.push("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY");
  }

  const optionalMissing: string[] = [];
  if (!env.NEXT_PUBLIC_POSTHOG_API_KEY?.trim()) {
    optionalMissing.push("NEXT_PUBLIC_POSTHOG_API_KEY");
  }
  if (!env.RESEND_API_KEY?.trim()) {
    optionalMissing.push("RESEND_API_KEY");
  }

  const rawSitemap = await params.checkSitemap(env.NEXT_PUBLIC_CONVEX_URL);
  const sitemap = resolveSitemapHealthSummary(rawSitemap, {
    allowEmptyHandles: shouldAllowEmptySitemapHandles(env),
    sampleLimit,
  });

  const ok = missing.length === 0 && sitemap.ok;

  return Response.json(
    {
      ok,
      env: {
        missing,
        optionalMissing,
      },
      sitemap,
    },
    {
      status: ok ? 200 : 503,
      headers: {
        "Cache-Control": ok
          ? "public, max-age=0, s-maxage=300, stale-while-revalidate=60"
          : "no-store",
      },
    },
  );
}

/**
 * Creates a parameterless Next.js `GET` handler bound to the provided sitemap health checker.
 */
export function createHealthGetHandler(options: {
  checkSitemap: (convexUrl?: string | null) => Promise<RawSitemapHealthResult>;
  sampleLimit?: number;
}): () => Promise<Response> {
  return async () =>
    await buildHealthResponse({
      checkSitemap: options.checkSitemap,
      sampleLimit: options.sampleLimit,
    });
}
