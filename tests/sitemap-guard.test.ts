import { afterEach, describe, expect, test } from "bun:test";
import { createRequire } from "node:module";
import { convexTest } from "convex-test";
import { GET as healthRouteGet, dynamic as healthRouteDynamic } from "../app/api/health/route";
import sitemap, { revalidate as sitemapRevalidate } from "../app/sitemap";
import { api } from "../convex/_generated/api";
import schema from "../convex/schema";
import { getSeoSitemapEntries } from "../lib/seo/registry";
import {
  evaluateSitemapEntries,
  isValidConvexSitemapUrl,
  type PublicHandleSitemapRow,
} from "../lib/seo/sitemap";
import { fetchPublicSitemapHandlesFromConvex } from "../lib/sitemap-handles-server";
import {
  buildHealthResponse,
  checkSitemapHandlesHealth,
  createCachedSitemapHealthChecker,
  createHealthGetHandler,
  DEFAULT_HEALTH_FAIL_TTL_MS,
  DEFAULT_HEALTH_OK_TTL_MS,
  HEALTH_SITEMAP_SAMPLE_LIMIT,
  shouldAllowEmptySitemapHandles,
} from "../lib/sitemap-health";
import { SITE_URL } from "../lib/structured-data";
import { config as proxyConfig } from "../proxy";

const convexModules = {
  "../convex/users.ts": () => import("../convex/users"),
  "../convex/_generated/server.ts": () => import("../convex/_generated/server"),
};

const VALID_CONVEX_URL = "https://quiet-elephant-218.convex.cloud";

function createConvexQuerySuccessFetch(
  value: readonly PublicHandleSitemapRow[],
  onRequest?: (url: string, init?: RequestInit) => void,
): typeof fetch {
  return Object.assign(
    async (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
      const url =
        typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      onRequest?.(url, init);
      return new Response(JSON.stringify({ status: "success", value }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    },
    { preconnect: fetch.preconnect },
  );
}

const originalFetch = globalThis.fetch;
const originalConsoleError = console.error;
const originalEnvSnapshot = {
  NEXT_PUBLIC_CONVEX_URL: process.env.NEXT_PUBLIC_CONVEX_URL,
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  NEXT_PUBLIC_POSTHOG_API_KEY: process.env.NEXT_PUBLIC_POSTHOG_API_KEY,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  VERCEL_ENV: process.env.VERCEL_ENV,
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PHASE: process.env.NEXT_PHASE,
};

function restoreEnv(): void {
  const envRecord = process.env as Record<string, string | undefined>;
  for (const [key, value] of Object.entries(originalEnvSnapshot)) {
    if (value === undefined) {
      delete envRecord[key];
    } else {
      envRecord[key] = value;
    }
  }
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  console.error = originalConsoleError;
  restoreEnv();
});

describe("Sitemap Convex URL hardening and evaluateSitemapEntries zero-handle guard", () => {
  test("isValidConvexSitemapUrl enforces clean HTTPS origins and rejects placeholders, stale hosts, .convex.site, credentials, ports, and paths", () => {
    expect(isValidConvexSitemapUrl(VALID_CONVEX_URL)).toBe(true);
    expect(isValidConvexSitemapUrl(`  ${VALID_CONVEX_URL}  `)).toBe(true);
    expect(isValidConvexSitemapUrl(`${VALID_CONVEX_URL}/`)).toBe(true);

    for (const badUrl of [
      undefined,
      null,
      "",
      "   ",
      "not-a-url",
      "http://quiet-elephant-218.convex.cloud",
      "https://placeholder.convex.cloud",
      "https://third-oyster-960.convex.cloud",
      "https://quiet-elephant-218.convex.site",
      "https://user:pass@quiet-elephant-218.convex.cloud",
      "https://quiet-elephant-218.convex.cloud:8443",
      "https://quiet-elephant-218.convex.cloud/api",
      "https://quiet-elephant-218.convex.cloud?foo=bar",
      "https://quiet-elephant-218.convex.cloud#frag",
    ]) {
      expect(
        isValidConvexSitemapUrl(badUrl),
        `Expected invalid Convex URL: ${String(badUrl)}`,
      ).toBe(false);
    }
  });

  test("evaluateSitemapEntries requires exact canonical lowercase handles, guards non-finite timestamps, and flags empty/all-filtered results loudly", async () => {
    const baseStatic = getSeoSitemapEntries();

    // 1. Healthy reachable Convex: emits only canonical lowercase non-reserved handles
    const healthyErrors: unknown[] = [];
    const healthy = await evaluateSitemapEntries({
      staticEntries: baseStatic,
      convexUrl: VALID_CONVEX_URL,
      fetchPublicHandles: async () => [
        { handle: "alice_one", _creationTime: 1_700_000_000_000 },
        { handle: "MixedCase", _creationTime: 1_700_000_000_000 },
        { handle: " padded_handle ", _creationTime: 1_700_000_000_000 },
        { handle: "pricing", _creationTime: 1_700_000_000_000 },
        { handle: "bob_builder", _creationTime: Number.NaN },
      ],
      onError: (err) => healthyErrors.push(err),
    });

    expect(healthy.status).toBe("ok");
    expect(healthy.staticCount).toBe(baseStatic.length);
    expect(healthy.rawProfileCount).toBe(5);
    expect(healthy.profileCount).toBe(2);
    expect(healthy.entries).toHaveLength(baseStatic.length + 2);
    expect(healthyErrors).toHaveLength(0);

    const urls = healthy.entries.map((entry) => entry.url);
    expect(urls).toContain(`${SITE_URL}/alice_one`);
    expect(urls).toContain(`${SITE_URL}/bob_builder`);
    expect(urls).not.toContain(`${SITE_URL}/mixedcase`);
    expect(urls).not.toContain(`${SITE_URL}/padded_handle`);

    const bobEntry = healthy.entries.find((entry) => entry.url === `${SITE_URL}/bob_builder`);
    expect(bobEntry?.lastModified).toBeUndefined();

    // 2. Reachable Convex returning [] -> degraded_empty_handles + onError called once
    const emptyErrors: unknown[] = [];
    const empty = await evaluateSitemapEntries({
      staticEntries: baseStatic,
      convexUrl: VALID_CONVEX_URL,
      fetchPublicHandles: async () => [],
      onError: (err) => emptyErrors.push(err),
    });
    expect(empty.status).toBe("degraded_empty_handles");
    expect(empty.profileCount).toBe(0);
    expect(empty.rawProfileCount).toBe(0);
    expect(empty.entries).toHaveLength(baseStatic.length);
    expect(emptyErrors).toHaveLength(1);
    expect(String(emptyErrors[0])).not.toContain(VALID_CONVEX_URL);

    // 3. Reachable Convex returning ONLY invalid/reserved/non-canonical handles -> degraded_empty_handles
    const filteredErrors: unknown[] = [];
    const allFiltered = await evaluateSitemapEntries({
      staticEntries: baseStatic,
      convexUrl: VALID_CONVEX_URL,
      fetchPublicHandles: async () => [
        { handle: "MixedCaseOnly", _creationTime: 1_700_000_000_000 },
        { handle: "pricing", _creationTime: 1_700_000_000_000 },
        { handle: "compare", _creationTime: 1_700_000_000_000 },
      ],
      onError: (err) => filteredErrors.push(err),
    });
    expect(allFiltered.status).toBe("degraded_empty_handles");
    expect(allFiltered.rawProfileCount).toBe(3);
    expect(allFiltered.profileCount).toBe(0);
    expect(filteredErrors).toHaveLength(1);
    const filteredErrText = String(filteredErrors[0]);
    expect(filteredErrText).not.toContain("MixedCaseOnly");
    expect(filteredErrText).not.toContain(VALID_CONVEX_URL);

    // 4. Non-array resolution -> degraded_fetch_error + onError once
    const nonArrayErrors: unknown[] = [];
    const nonArray = await evaluateSitemapEntries({
      staticEntries: baseStatic,
      convexUrl: VALID_CONVEX_URL,
      fetchPublicHandles: async () => null as unknown as readonly PublicHandleSitemapRow[],
      onError: (err) => nonArrayErrors.push(err),
    });
    expect(nonArray.status).toBe("degraded_fetch_error");
    expect(nonArrayErrors).toHaveLength(1);

    // 5. Timeout and rejection each invoke onError exactly once; unset/placeholder invoke 0 times
    const timeoutErrors: unknown[] = [];
    const timedOut = await evaluateSitemapEntries({
      staticEntries: baseStatic,
      convexUrl: VALID_CONVEX_URL,
      timeoutMs: 20,
      fetchPublicHandles: (signal) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener("abort", () => reject(new Error("aborted")));
        }),
      onError: (err) => timeoutErrors.push(err),
    });
    expect(timedOut.status).toBe("degraded_fetch_error");
    expect(timeoutErrors).toHaveLength(1);

    const skippedErrors: unknown[] = [];
    const skipped = await evaluateSitemapEntries({
      staticEntries: baseStatic,
      convexUrl: "https://placeholder.convex.cloud",
      fetchPublicHandles: async () => [{ handle: "alice_one", _creationTime: 1_700_000_000_000 }],
      onError: (err) => skippedErrors.push(err),
    });
    expect(skipped.status).toBe("skipped_unconfigured");
    expect(skippedErrors).toHaveLength(0);
  });
});

describe("Shared Convex fetcher and real app/sitemap.ts entrypoint guards", () => {
  test("fetchPublicSitemapHandlesFromConvex forwards AbortSignal, optional limit/noStore, falls back on ArgumentValidationError, and propagates failures", async () => {
    await expect(
      fetchPublicSitemapHandlesFromConvex(
        "https://third-oyster-960.convex.cloud",
        new AbortController().signal,
      ),
    ).rejects.toThrow("Invalid Convex URL");

    const seenRequests: Array<{
      url: string;
      body: unknown;
      cache?: RequestCache;
      signal?: AbortSignal | null;
    }> = [];
    const controller = new AbortController();

    const rows = await fetchPublicSitemapHandlesFromConvex(VALID_CONVEX_URL, controller.signal, {
      limit: HEALTH_SITEMAP_SAMPLE_LIMIT,
      noStore: true,
      fetchImpl: createConvexQuerySuccessFetch(
        [{ handle: "alice_one", _creationTime: 1_700_000_000_000 }],
        (url, init) => {
          seenRequests.push({
            url,
            body: typeof init?.body === "string" ? JSON.parse(init.body) : init?.body,
            cache: init?.cache,
            signal: init?.signal,
          });
        },
      ),
    });

    expect(rows).toEqual([{ handle: "alice_one", _creationTime: 1_700_000_000_000 }]);
    expect(seenRequests).toHaveLength(1);
    expect(seenRequests[0]?.url).toBe(`${VALID_CONVEX_URL}/api/query`);
    expect(seenRequests[0]?.signal).toBe(controller.signal);
    expect(seenRequests[0]?.cache).toBe("no-store");
    expect(seenRequests[0]?.body).toMatchObject({
      path: "users:getAllPublicHandles",
      args: [{ limit: HEALTH_SITEMAP_SAMPLE_LIMIT }],
    });

    // Without limit/noStore, omits limit arg and does not force cache: "no-store"
    const defaultRequests: Array<{ body: unknown; cache?: RequestCache }> = [];
    await fetchPublicSitemapHandlesFromConvex(VALID_CONVEX_URL, controller.signal, {
      fetchImpl: createConvexQuerySuccessFetch([], (_url, init) => {
        defaultRequests.push({
          body: typeof init?.body === "string" ? JSON.parse(init.body) : init?.body,
          cache: init?.cache,
        });
      }),
    });
    expect(defaultRequests[0]?.body).toMatchObject({
      path: "users:getAllPublicHandles",
      args: [{}],
    });
    expect(defaultRequests[0]?.cache).toBeUndefined();

    // Fallback to `{}` if an older deployment rejects optional `limit` with ArgumentValidationError
    let attempts = 0;
    const fallbackFetch = Object.assign(
      async (_input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
        attempts++;
        const payload = JSON.parse(String(init?.body ?? "{}")) as { args?: unknown[] };
        if (attempts === 1) {
          expect(payload.args).toEqual([{ limit: 25 }]);
          return new Response(
            JSON.stringify({
              status: "error",
              errorMessage: "ArgumentValidationError: Object contains extra field `limit`",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          );
        }
        expect(payload.args).toEqual([{}]);
        return new Response(
          JSON.stringify({
            status: "success",
            value: [{ handle: "fallback_ok", _creationTime: 1_700_000_000_000 }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
      { preconnect: fetch.preconnect },
    );
    const fallbackRows = await fetchPublicSitemapHandlesFromConvex(
      VALID_CONVEX_URL,
      controller.signal,
      {
        limit: 25,
        fetchImpl: fallbackFetch,
      },
    );
    expect(attempts).toBe(2);
    expect(fallbackRows).toEqual([{ handle: "fallback_ok", _creationTime: 1_700_000_000_000 }]);

    // Network/500 errors propagate (never silently return [])
    const failingFetch = Object.assign(
      async () => new Response("deployment paused", { status: 503 }),
      { preconnect: fetch.preconnect },
    );
    await expect(
      fetchPublicSitemapHandlesFromConvex(VALID_CONVEX_URL, controller.signal, {
        fetchImpl: failingFetch,
      }),
    ).rejects.toThrow();
  });

  test("real app/sitemap.ts emits profile handles when Convex is reachable and prevents ISR cache poisoning in prod runtime", async () => {
    expect(sitemapRevalidate).toBe(900);

    const envRecord = process.env as Record<string, string | undefined>;
    const loggedErrors: string[] = [];
    console.error = (...args: unknown[]) => {
      loggedErrors.push(args.map(String).join(" "));
    };

    // 1. Valid NEXT_PUBLIC_CONVEX_URL with reachable handles -> emits static + profile URLs
    envRecord.NEXT_PUBLIC_CONVEX_URL = VALID_CONVEX_URL;
    envRecord.VERCEL_ENV = "production";
    delete envRecord.NEXT_PHASE;
    globalThis.fetch = createConvexQuerySuccessFetch([
      { handle: "alice_one", _creationTime: 1_700_000_000_000 },
      { handle: "MixedCaseSkip", _creationTime: 1_700_000_000_000 },
      { handle: "sarahcreates", _creationTime: 1_700_000_000_000 },
    ]);

    const healthyEntries = await sitemap();
    const healthyUrls = healthyEntries.map((entry) => entry.url);
    expect(healthyUrls).toContain(`${SITE_URL}/alice_one`);
    expect(healthyUrls).toContain(`${SITE_URL}/sarahcreates`);
    expect(healthyUrls).not.toContain(`${SITE_URL}/mixedcaseskip`);
    expect(healthyEntries.length).toBeGreaterThan(getSeoSitemapEntries().length + 10);
    expect(loggedErrors).toHaveLength(0);

    // 2. Production runtime + empty handles -> logs and THROWS so Next.js ISR retains last-known-good cache
    globalThis.fetch = createConvexQuerySuccessFetch([]);
    await expect(sitemap()).rejects.toThrow(
      "Sitemap public handles unavailable during production revalidation",
    );
    expect(loggedErrors.some((msg) => msg.includes("0 valid public handles"))).toBe(true);

    // 3. Production runtime + Convex 503 -> logs and THROWS generic message (no URL leakage)
    loggedErrors.length = 0;
    globalThis.fetch = Object.assign(
      async () => new Response("deployment paused", { status: 503 }),
      { preconnect: fetch.preconnect },
    );
    try {
      await sitemap();
      throw new Error("Expected sitemap() to throw on prod runtime fetch error");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      expect(message).toBe("Sitemap public handles unavailable during production revalidation");
      expect(message).not.toContain(VALID_CONVEX_URL);
    }
    expect(loggedErrors).toHaveLength(1);

    // 4. Production build phase (`phase-production-build`) + empty handles -> logs and returns static gracefully
    loggedErrors.length = 0;
    envRecord.NEXT_PHASE = "phase-production-build";
    globalThis.fetch = createConvexQuerySuccessFetch([]);
    const buildEntries = await sitemap();
    expect(buildEntries.length).toBeGreaterThanOrEqual(getSeoSitemapEntries().length);
    expect(loggedErrors).toHaveLength(1);

    // 5. Non-prod runtime + empty handles -> logs and returns static gracefully
    loggedErrors.length = 0;
    envRecord.VERCEL_ENV = "preview";
    delete envRecord.NEXT_PHASE;
    const previewEntries = await sitemap();
    expect(previewEntries.length).toBeGreaterThanOrEqual(getSeoSitemapEntries().length);
    expect(loggedErrors).toHaveLength(1);
  });
});

describe("Convex getAllPublicHandles streaming limit & convexTest integration", () => {
  test("real api.users.getAllPublicHandles avoids UTF-8 prefix starvation, clamps non-finite limits, and wires cleanly into sitemap + health guards", async () => {
    const t = convexTest(schema, convexModules);

    // Empty DB: both sitemap evaluator and health check flag empty handles loudly
    const emptyErrors: unknown[] = [];
    const emptyEval = await evaluateSitemapEntries({
      staticEntries: getSeoSitemapEntries(),
      convexUrl: VALID_CONVEX_URL,
      fetchPublicHandles: async () => await t.query(api.users.getAllPublicHandles, {}),
      onError: (err) => emptyErrors.push(err),
    });
    expect(emptyEval.status).toBe("degraded_empty_handles");
    expect(emptyEval.profileCount).toBe(0);
    expect(emptyErrors).toHaveLength(1);

    const emptyHealth = await checkSitemapHandlesHealth({
      convexUrl: VALID_CONVEX_URL,
      fetchPublicHandles: async () =>
        await t.query(api.users.getAllPublicHandles, { limit: HEALTH_SITEMAP_SAMPLE_LIMIT }),
    });
    expect(emptyHealth).toEqual({ status: "empty", handleCount: 0 });

    // Seed 30 invalid/uppercase/reserved rows that sort BEFORE lowercase 'a'-'z' in UTF-8 order,
    // plus 3 valid lowercase handles to prove `{ limit: 25 }` is never starved.
    await t.run(async (ctx) => {
      for (let i = 0; i < 25; i++) {
        await ctx.db.insert("users", {
          userId: `u_upper_${i}`,
          handle: `UpperCase_${String(i).padStart(2, "0")}`,
        });
      }
      for (const bad of [" pricing", "@handle", "ab", "admin", "pricing"]) {
        await ctx.db.insert("users", {
          userId: `u_bad_${bad}`,
          handle: bad,
        });
      }
      await ctx.db.insert("users", { userId: "u_valid_1", handle: "alice_one" });
      await ctx.db.insert("users", { userId: "u_valid_2", handle: "bob_builder" });
      await ctx.db.insert("users", { userId: "u_valid_3", handle: "carol_creator" });
    });

    const sampled = await t.query(api.users.getAllPublicHandles, { limit: 25 });
    expect(sampled.map((row) => row.handle)).toEqual(["alice_one", "bob_builder", "carol_creator"]);

    const limitedToTwo = await t.query(api.users.getAllPublicHandles, { limit: 2 });
    expect(limitedToTwo.map((row) => row.handle)).toEqual(["alice_one", "bob_builder"]);

    // Clamping edge cases: 0, -5 -> 1; NaN, Infinity, 9999 -> safe bounded full result
    expect((await t.query(api.users.getAllPublicHandles, { limit: 0 })).length).toBe(1);
    expect((await t.query(api.users.getAllPublicHandles, { limit: -5 })).length).toBe(1);
    expect((await t.query(api.users.getAllPublicHandles, { limit: Number.NaN })).length).toBe(3);
    expect(
      (await t.query(api.users.getAllPublicHandles, { limit: Number.POSITIVE_INFINITY })).length,
    ).toBe(3);
    expect((await t.query(api.users.getAllPublicHandles, { limit: 9999 })).length).toBe(3);

    // Populated DB wired into both guards -> ok with handleCount > 0
    const liveEval = await evaluateSitemapEntries({
      staticEntries: getSeoSitemapEntries(),
      convexUrl: VALID_CONVEX_URL,
      fetchPublicHandles: async () => await t.query(api.users.getAllPublicHandles, {}),
    });
    expect(liveEval.status).toBe("ok");
    expect(liveEval.profileCount).toBe(3);

    const liveHealth = await checkSitemapHandlesHealth({
      convexUrl: VALID_CONVEX_URL,
      fetchPublicHandles: async () =>
        await t.query(api.users.getAllPublicHandles, { limit: HEALTH_SITEMAP_SAMPLE_LIMIT }),
    });
    expect(liveHealth).toEqual({ status: "ok", handleCount: 3 });
  });
});

describe("Cached sitemap health probe, /api/health contract, and proxy.ts exclusion", () => {
  test("createCachedSitemapHealthChecker deduplicates single-flight calls, enforces 300s/30s TTLs, bounds cache size, and cleans up inflight on errors", async () => {
    let clock = 1_000_000;
    let calls = 0;
    let mode: "ok" | "empty" | "throw" = "ok";
    let releaseFirst: (() => void) | undefined;

    const checker = createCachedSitemapHealthChecker({
      now: () => clock,
      okTtlMs: DEFAULT_HEALTH_OK_TTL_MS,
      failTtlMs: DEFAULT_HEALTH_FAIL_TTL_MS,
      maxCacheEntries: 2,
      fetchPublicHandles: async () => {
        calls++;
        if (calls === 1) {
          await new Promise<void>((resolve) => {
            releaseFirst = resolve;
          });
        }
        if (mode === "throw") {
          throw new Error("Convex paused");
        }
        if (mode === "empty") {
          return [];
        }
        return [{ handle: "alice_one", _creationTime: 1_700_000_000_000 }];
      },
    });

    // Invalid / blank URLs never hit fetcher or pollute cache
    expect(await checker(undefined)).toEqual({ status: "skipped", handleCount: 0 });
    expect(await checker("https://placeholder.convex.cloud")).toEqual({
      status: "error",
      handleCount: 0,
    });
    expect(calls).toBe(0);

    // 5 concurrent callers share a single in-flight probe (normalized origin key)
    const inflightPromises = [
      checker(VALID_CONVEX_URL),
      checker(`  ${VALID_CONVEX_URL}/  `),
      checker(VALID_CONVEX_URL),
      checker(VALID_CONVEX_URL),
      checker(VALID_CONVEX_URL),
    ];
    await Promise.resolve();
    releaseFirst?.();
    const results = await Promise.all(inflightPromises);
    expect(calls).toBe(1);
    for (const res of results) {
      expect(res).toEqual({ status: "ok", handleCount: 1 });
    }

    // Positive TTL (300s): cached at +299_999ms, expires at +300_000ms
    clock += DEFAULT_HEALTH_OK_TTL_MS - 1;
    expect(await checker(VALID_CONVEX_URL)).toEqual({ status: "ok", handleCount: 1 });
    expect(calls).toBe(1);

    clock += 1;
    mode = "throw";
    expect(await checker(VALID_CONVEX_URL)).toEqual({ status: "error", handleCount: 0 });
    expect(calls).toBe(2);

    // Negative TTL (30s): cached at +29_999ms, recovers at +30_000ms (proves inflight cleaned up)
    clock += DEFAULT_HEALTH_FAIL_TTL_MS - 1;
    expect(await checker(VALID_CONVEX_URL)).toEqual({ status: "error", handleCount: 0 });
    expect(calls).toBe(2);

    clock += 1;
    mode = "empty";
    expect(await checker(VALID_CONVEX_URL)).toEqual({ status: "empty", handleCount: 0 });
    expect(calls).toBe(3);

    // Bounded cache eviction (maxCacheEntries = 2): adding 2 new origins evicts VALID_CONVEX_URL
    mode = "ok";
    await checker("https://second-host.convex.cloud");
    await checker("https://third-host.convex.cloud");
    expect(calls).toBe(5);
    await checker(VALID_CONVEX_URL);
    expect(calls).toBe(6);
  });

  test("buildHealthResponse & app/api/health/route.ts enforce fail-closed matrix, cache headers, VERCEL_ENV precedence, and zero secret/PII leakage", async () => {
    expect(healthRouteDynamic).toBe("force-dynamic");
    expect(typeof healthRouteGet).toBe("function");

    // VERCEL_ENV === "production" strictly overrides NODE_ENV === "development"
    expect(
      shouldAllowEmptySitemapHandles({ VERCEL_ENV: "production", NODE_ENV: "development" }),
    ).toBe(false);
    expect(shouldAllowEmptySitemapHandles({ VERCEL_ENV: "preview", NODE_ENV: "production" })).toBe(
      true,
    );
    expect(shouldAllowEmptySitemapHandles({ VERCEL_ENV: undefined, NODE_ENV: "development" })).toBe(
      true,
    );
    expect(shouldAllowEmptySitemapHandles({ VERCEL_ENV: undefined, NODE_ENV: "test" })).toBe(false);

    const baseEnv = {
      NEXT_PUBLIC_CONVEX_URL: VALID_CONVEX_URL,
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_synthetic_value_never_leak",
      NEXT_PUBLIC_POSTHOG_API_KEY: "phc_synthetic_value_never_leak",
      RESEND_API_KEY: "re_synthetic_secret_never_leak",
      VERCEL_ENV: "production",
      NODE_ENV: "production",
    };

    // 1. Healthy -> 200 + s-maxage=300
    const okRes = await buildHealthResponse({
      env: baseEnv,
      checkSitemap: async () => ({ status: "ok", handleCount: 15 }),
    });
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get("cache-control")).toBe(
      "public, max-age=0, s-maxage=300, stale-while-revalidate=60",
    );
    const okJson = (await okRes.json()) as {
      ok: boolean;
      env: { missing: string[]; optionalMissing: string[] };
      sitemap: { ok: boolean; status: string; handleCount: number; sampleLimit: number };
    };
    expect(okJson).toEqual({
      ok: true,
      env: { missing: [], optionalMissing: [] },
      sitemap: {
        ok: true,
        status: "ok",
        handleCount: 15,
        sampleLimit: HEALTH_SITEMAP_SAMPLE_LIMIT,
      },
    });

    // 2. Prod empty handles -> 503 + no-store (even if NODE_ENV === "development")
    const prodEmptyRes = await buildHealthResponse({
      env: { ...baseEnv, VERCEL_ENV: "production", NODE_ENV: "development" },
      checkSitemap: async () => ({ status: "empty", handleCount: 0 }),
    });
    expect(prodEmptyRes.status).toBe(503);
    expect(prodEmptyRes.headers.get("cache-control")).toBe("no-store");
    expect(await prodEmptyRes.json()).toMatchObject({
      ok: false,
      sitemap: { ok: false, status: "empty", handleCount: 0 },
    });

    // 3. Preview empty handles -> 200 + empty_non_prod (using the same cached raw "empty" probe)
    let rawCalls = 0;
    const sharedChecker = createCachedSitemapHealthChecker({
      fetchPublicHandles: async () => {
        rawCalls++;
        return [];
      },
    });
    const prodFromShared = await buildHealthResponse({
      env: { ...baseEnv, VERCEL_ENV: "production" },
      checkSitemap: sharedChecker,
    });
    const previewFromShared = await buildHealthResponse({
      env: { ...baseEnv, VERCEL_ENV: "preview" },
      checkSitemap: sharedChecker,
    });
    expect(rawCalls).toBe(1);
    expect(prodFromShared.status).toBe(503);
    expect(previewFromShared.status).toBe(200);
    expect(await previewFromShared.json()).toMatchObject({
      ok: true,
      sitemap: { ok: true, status: "empty_non_prod", handleCount: 0 },
    });

    // 4. Missing Clerk key + healthy sitemap -> 503, ok: false, sitemap.ok: true
    const missingClerkRes = await buildHealthResponse({
      env: { ...baseEnv, NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "" },
      checkSitemap: async () => ({ status: "ok", handleCount: 12 }),
    });
    expect(missingClerkRes.status).toBe(503);
    expect(await missingClerkRes.json()).toMatchObject({
      ok: false,
      env: { missing: ["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"] },
      sitemap: { ok: true, status: "ok", handleCount: 12 },
    });

    // 5. Missing Convex URL -> 503 + skipped; placeholder Convex URL -> 503 + error
    const missingConvexRes = await buildHealthResponse({
      env: { ...baseEnv, NEXT_PUBLIC_CONVEX_URL: "" },
      checkSitemap: sharedChecker,
    });
    expect(missingConvexRes.status).toBe(503);
    expect(await missingConvexRes.json()).toMatchObject({
      ok: false,
      env: { missing: ["NEXT_PUBLIC_CONVEX_URL"] },
      sitemap: { ok: false, status: "skipped", handleCount: 0 },
    });

    const placeholderConvexRes = await buildHealthResponse({
      env: { ...baseEnv, NEXT_PUBLIC_CONVEX_URL: "https://placeholder.convex.cloud" },
      checkSitemap: sharedChecker,
    });
    expect(placeholderConvexRes.status).toBe(503);
    expect(await placeholderConvexRes.json()).toMatchObject({
      ok: false,
      env: { missing: [] },
      sitemap: { ok: false, status: "error", handleCount: 0 },
    });

    // 6. Zero leakage of synthetic secrets, emails, URLs, or returned handles in JSON body
    const envRecord = process.env as Record<string, string | undefined>;
    Object.assign(envRecord, baseEnv);

    let leakyCalls = 0;
    const leakyChecker = createCachedSitemapHealthChecker({
      fetchPublicHandles: async () => {
        leakyCalls++;
        throw new Error(
          `Auth failed for leak@example.com sk_live_secret123 phx_secret123 ${VALID_CONVEX_URL}`,
        );
      },
    });
    const leakyRes = await createHealthGetHandler({
      checkSitemap: leakyChecker,
      sampleLimit: HEALTH_SITEMAP_SAMPLE_LIMIT,
    })();
    expect(leakyCalls).toBe(1);
    expect(leakyRes.status).toBe(503);
    const leakyText = await leakyRes.text();
    expect(JSON.parse(leakyText)).toMatchObject({
      ok: false,
      sitemap: { ok: false, status: "error", handleCount: 0 },
    });
    for (const forbidden of [
      "leak@example.com",
      "sk_live_secret123",
      "phx_secret123",
      VALID_CONVEX_URL,
      "pk_test_synthetic",
      "phc_synthetic",
      "re_synthetic",
    ]) {
      expect(leakyText).not.toContain(forbidden);
    }

    const handleChecker = createCachedSitemapHealthChecker({
      fetchPublicHandles: async () => [
        { handle: "secret_handle_xyz", _creationTime: 1_700_000_000_000 },
      ],
    });
    const handleRes = await buildHealthResponse({
      env: baseEnv,
      checkSitemap: handleChecker,
    });
    const handleBody = await handleRes.text();
    expect(handleBody).not.toContain("secret_handle_xyz");
    expect(handleBody).not.toContain(VALID_CONVEX_URL);
    expect(handleBody).not.toContain("re_synthetic_secret_never_leak");

    // 7. Real app/api/health/route.ts GET() wiring (unique Convex origin keeps singleton cache isolated)
    const smokeConvexUrl = "https://health-route-smoke.convex.cloud";
    const routeRequests: Array<{ body: unknown; cache?: RequestCache }> = [];
    envRecord.NEXT_PUBLIC_CONVEX_URL = smokeConvexUrl;
    globalThis.fetch = createConvexQuerySuccessFetch(
      [{ handle: "smoke_valid_handle", _creationTime: 1_700_000_000_000 }],
      (_url, init) => {
        routeRequests.push({
          body: typeof init?.body === "string" ? JSON.parse(init.body) : init?.body,
          cache: init?.cache,
        });
      },
    );

    const routeOkRes = await healthRouteGet();
    expect(routeOkRes.status).toBe(200);
    expect(routeOkRes.headers.get("cache-control")).toBe(
      "public, max-age=0, s-maxage=300, stale-while-revalidate=60",
    );
    const routeOkText = await routeOkRes.text();
    expect(routeOkText).not.toContain("smoke_valid_handle");
    expect(JSON.parse(routeOkText)).toEqual({
      ok: true,
      env: { missing: [], optionalMissing: [] },
      sitemap: {
        ok: true,
        status: "ok",
        handleCount: 1,
        sampleLimit: HEALTH_SITEMAP_SAMPLE_LIMIT,
      },
    });
    expect(routeRequests).toHaveLength(1);
    expect(routeRequests[0]?.cache).toBe("no-store");
    expect(routeRequests[0]?.body).toMatchObject({
      path: "users:getAllPublicHandles",
      args: [{ limit: HEALTH_SITEMAP_SAMPLE_LIMIT }],
    });

    delete envRecord.NEXT_PUBLIC_CONVEX_URL;
    const routeMissingRes = await healthRouteGet();
    expect(routeMissingRes.status).toBe(503);
    expect(routeMissingRes.headers.get("cache-control")).toBe("no-store");
    expect(await routeMissingRes.json()).toMatchObject({
      ok: false,
      env: { missing: ["NEXT_PUBLIC_CONVEX_URL"] },
      sitemap: { ok: false, status: "skipped", handleCount: 0 },
    });
  });

  test("proxy.ts excludes /api/health and /api/health/ from every Clerk matcher while keeping other /api/* and /trpc/* routes protected", () => {
    const require = createRequire(import.meta.url);
    const { pathToRegexp } = require("next/dist/compiled/path-to-regexp") as {
      pathToRegexp: (path: string) => RegExp;
    };
    const compiledMatchers = proxyConfig.matcher.map((pattern) => pathToRegexp(pattern));
    const matchesAny = (pathname: string) => compiledMatchers.some((re) => re.test(pathname));

    // Also keep matcher[0] compatible with direct anchored RegExp checks used in SEO/metadata tests
    const catchAllRegex = new RegExp(`^${proxyConfig.matcher[0]}$`);
    expect(catchAllRegex.test("/api/health")).toBe(false);
    expect(catchAllRegex.test("/api/health/")).toBe(false);
    expect(catchAllRegex.test("/api/health-admin")).toBe(true);

    // /api/health (with or without trailing slash) must never trigger clerkMiddleware
    expect(matchesAny("/api/health")).toBe(false);
    expect(matchesAny("/api/health/")).toBe(false);

    // Adjacent and sibling API/tRPC routes MUST remain protected by clerkMiddleware
    for (const protectedPath of [
      "/api/contact",
      "/api/upload",
      "/api/resend",
      "/api/health-admin",
      "/api/health/debug",
      "/api/healthcheck",
      "/trpc/ping",
    ]) {
      expect(matchesAny(protectedPath), `Expected proxy matcher to cover ${protectedPath}`).toBe(
        true,
      );
    }
  });
});
