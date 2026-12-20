import { afterEach, describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import HandleLayout, { generateMetadata as generateHandleMetadata } from "../app/[handle]/layout";
import BlogIndexOg, { dynamic as blogIndexOgDynamic } from "../app/blog/opengraph-image";
import { metadata as blogIndexMetadata } from "../app/blog/page";
import BlogAlternativesOg, {
  dynamic as blogAlternativesOgDynamic,
} from "../app/blog/best-link-in-bio-alternatives-2026/opengraph-image";
import { metadata as blogAlternativesMetadata } from "../app/blog/best-link-in-bio-alternatives-2026/page";
import BlogConsultantsOg, {
  dynamic as blogConsultantsOgDynamic,
} from "../app/blog/link-in-bio-for-consultants/opengraph-image";
import { metadata as blogConsultantsMetadata } from "../app/blog/link-in-bio-for-consultants/page";
import BlogLinktreeOg, {
  dynamic as blogLinktreeOgDynamic,
} from "../app/blog/linktree-vs-getat-me/opengraph-image";
import { metadata as blogLinktreeMetadata } from "../app/blog/linktree-vs-getat-me/page";
import CompareHubOg, { dynamic as compareHubOgDynamic } from "../app/compare/opengraph-image";
import CompareSlugOg, {
  dynamic as compareSlugOgDynamic,
  generateStaticParams as compareSlugOgParams,
} from "../app/compare/[slug]/opengraph-image";
import FaqOg, { dynamic as faqOgDynamic } from "../app/faq/opengraph-image";
import { metadata as faqMetadata } from "../app/faq/page";
import FeaturesOg, { dynamic as featuresOgDynamic } from "../app/features/opengraph-image";
import { metadata as featuresMetadata } from "../app/features/page";
import PricingOg, { dynamic as pricingOgDynamic } from "../app/pricing/opengraph-image";
import { metadata as pricingMetadata } from "../app/pricing/page";
import robots from "../app/robots";
import TemplatesHubOg, { dynamic as templatesHubOgDynamic } from "../app/templates/opengraph-image";
import TemplateSlugOg, {
  dynamic as templateSlugOgDynamic,
  generateStaticParams as templateSlugOgParams,
} from "../app/templates/[slug]/opengraph-image";
import UseCasesHubOg, { dynamic as useCasesHubOgDynamic } from "../app/use-cases/opengraph-image";
import UseCaseSlugOg, {
  dynamic as useCaseSlugOgDynamic,
  generateStaticParams as useCaseSlugOgParams,
} from "../app/use-cases/[slug]/opengraph-image";
import { BlogJsonLd } from "../components/blog-jsonld";
import {
  resetAnalyticsStateForTesting,
  setAnalyticsClientForTesting,
  trackHandleClaimWidgetChecked,
  trackHandleClaimWidgetSubmitted,
  trackOnboardingHandlePrefilled,
  type StorageLike,
} from "../lib/analytics";
import {
  checkHandleAvailabilityOnce,
  getCachedHandleAvailability,
  resetHandleAvailabilityCacheForTesting,
} from "../lib/handle-availability-cache";
import { RESERVED_HANDLES, getHandleError } from "../lib/handles";
import {
  PENDING_HANDLE_STORAGE_ID,
  PENDING_HANDLE_TTL_MS,
  buildOnboardingHref,
  buildRegisterHref,
  clearPendingHandle,
  normalizePendingHandle,
  persistPendingHandle,
  readPendingHandle,
  resetPendingHandleStorageForTesting,
  resolveHandleFromSearchParams,
  sanitizeHandleDraftInput,
} from "../lib/pending-handle";
import { COMPARISON_PAGES } from "../lib/seo/comparisons";
import { TEMPLATE_PAGES } from "../lib/seo/templates";
import { USE_CASE_PAGES } from "../lib/seo/use-cases";
import { SITE_URL, buildRouteOgImage } from "../lib/structured-data";

const rootDir = `${import.meta.dir}/..`;

function createMemoryStorage(): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

function createThrowingStorage(): StorageLike {
  return {
    getItem: () => {
      throw new Error("SecurityError");
    },
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
    removeItem: () => {
      throw new Error("SecurityError");
    },
  };
}

async function assertValidStaticOgPngResponse(res: Response, label: string) {
  expect(res.status, `${label} status`).toBe(200);
  expect(res.headers.get("content-type"), `${label} content-type`).toBe("image/png");
  expect(res.headers.get("x-content-type-options"), `${label} nosniff`).toBe("nosniff");
  const cc = res.headers.get("cache-control") ?? "";
  expect(cc, `${label} cache-control`).toContain("s-maxage=86400");
  expect(cc, `${label} must not pin immutable`).not.toContain("immutable");
  expect(cc, `${label} must not pin 1-year max-age`).not.toContain("31536000");

  const bytes = new Uint8Array(await res.arrayBuffer());
  expect(bytes.length, `${label} byte length`).toBeGreaterThan(1000);
  // PNG magic signature
  expect(bytes[0]).toBe(0x89);
  expect(bytes[1]).toBe(0x50);
  expect(bytes[2]).toBe(0x4e);
  expect(bytes[3]).toBe(0x47);
  // IHDR width & height (big-endian bytes 16..23)
  const width = ((bytes[16]! << 24) | (bytes[17]! << 16) | (bytes[18]! << 8) | bytes[19]!) >>> 0;
  const height = ((bytes[20]! << 24) | (bytes[21]! << 16) | (bytes[22]! << 8) | bytes[23]!) >>> 0;
  expect(width, `${label} PNG width`).toBe(1200);
  expect(height, `${label} PNG height`).toBe(630);
}

afterEach(() => {
  resetAnalyticsStateForTesting();
  resetPendingHandleStorageForTesting();
  resetHandleAvailabilityCacheForTesting();
});

describe("lib/pending-handle.ts normalization, URL builders, and sessionStorage persistence", () => {
  test("sanitizeHandleDraftInput cleans pasted URLs, leading @, mixed case, and invalid chars", () => {
    expect(sanitizeHandleDraftInput("  Alice_01  ")).toBe("alice_01");
    expect(sanitizeHandleDraftInput("@Bob-Creator")).toBe("bob-creator");
    expect(sanitizeHandleDraftInput("https://getat.me/@Alice?ref=bob")).toBe("alice");
    expect(sanitizeHandleDraftInput("http://www.getat.me/studio_one/#top")).toBe("studio_one");
    expect(sanitizeHandleDraftInput("getat.me/my-brand/dashboard")).toBe("my-brand");
    expect(sanitizeHandleDraftInput("a".repeat(45))).toHaveLength(32);
    expect(sanitizeHandleDraftInput("   ")).toBe("");
  });

  test("normalizePendingHandle & resolveHandleFromSearchParams enforce strict allowlist and reject reserved/unsafe inputs", async () => {
    expect(normalizePendingHandle("  @Studio_One  ")).toBe("studio_one");
    expect(normalizePendingHandle("valid-handle-99")).toBe("valid-handle-99");

    for (const bad of [
      null,
      undefined,
      "",
      "   ",
      "ab",
      "a".repeat(33),
      "@@double",
      "pricing",
      "compare",
      "use-cases",
      "templates",
      "sentry-example-page",
      "opengraph-image",
      "twitter-image",
      "user@example.com",
      "<script>alert(1)</script>",
      "alice\r\nSet-Cookie: x=1",
      "../admin",
    ]) {
      expect(normalizePendingHandle(bad), String(bad)).toBeNull();
    }

    expect(
      await resolveHandleFromSearchParams(
        Promise.resolve({ handle: ["  @Sarah_Dev ", "ignored"] }),
      ),
    ).toBe("sarah_dev");
    expect(await resolveHandleFromSearchParams(Promise.resolve({ handle: "pricing" }))).toBeNull();
    expect(await resolveHandleFromSearchParams(undefined)).toBeNull();
  });

  test("buildRegisterHref and buildOnboardingHref preserve valid handle + ref together and drop unsafe values", () => {
    expect(buildRegisterHref()).toBe("/register");
    expect(buildRegisterHref({ handle: "@Sarah_1" })).toBe("/register?handle=sarah_1");
    expect(buildRegisterHref({ ref: "@Alice_1" })).toBe("/register?ref=alice_1");
    expect(buildRegisterHref({ handle: "Sarah_1", ref: "Alice_1" })).toBe(
      "/register?handle=sarah_1&ref=alice_1",
    );
    expect(buildRegisterHref({ handle: "pricing", ref: "alice_1" })).toBe("/register?ref=alice_1");
    expect(buildRegisterHref({ handle: "https://evil.com", ref: "//evil.com" })).toBe("/register");

    expect(buildOnboardingHref()).toBe("/onboarding");
    expect(buildOnboardingHref({ handle: "sarah_1", ref: "alice_1" })).toBe(
      "/onboarding?handle=sarah_1&ref=alice_1",
    );
    expect(buildOnboardingHref({ handle: "sarah_1", ref: "pricing" })).toBe(
      "/onboarding?handle=sarah_1",
    );
    expect(buildOnboardingHref({ handle: "<script>", ref: "alice_1" })).toBe(
      "/onboarding?ref=alice_1",
    );
  });

  test("sessionStorage persistence enforces 30-min TTL, clock-skew & finite-ts guards, memory fallback, and corruption clearing", () => {
    const sessionStore = createMemoryStorage();
    const t0 = Date.UTC(2026, 11, 17, 12, 0, 0);

    expect(persistPendingHandle("@Sarah_Coach", { storage: sessionStore, now: t0 })).toBe(
      "sarah_coach",
    );
    expect(readPendingHandle({ storage: sessionStore, now: t0 + 1000 })).toBe("sarah_coach");

    // Rejects invalid / reserved before write
    expect(persistPendingHandle("pricing", { storage: sessionStore, now: t0 })).toBeNull();

    // Expired storage clears BOTH storage and memory fallback (no stale memory resurrection)
    expect(
      readPendingHandle({ storage: sessionStore, now: t0 + PENDING_HANDLE_TTL_MS + 1000 }),
    ).toBeNull();
    expect(sessionStore.store.has(PENDING_HANDLE_STORAGE_ID)).toBe(false);
    expect(readPendingHandle({ storage: sessionStore, now: t0 + 1000 })).toBeNull();

    // Rejects non-finite and future clock-skew timestamps (> 60s ahead)
    for (const rawPayload of [
      JSON.stringify({ handle: "sarah_coach", ts: t0 + 120_000 }),
      '{"handle":"sarah_coach","ts":null}',
      JSON.stringify({ handle: "pricing", ts: t0 }),
      "{corrupt-json",
    ]) {
      persistPendingHandle("old_memory", { storage: null, now: t0 });
      sessionStore.store.set(PENDING_HANDLE_STORAGE_ID, rawPayload);
      expect(readPendingHandle({ storage: sessionStore, now: t0 })).toBeNull();
      expect(sessionStore.store.has(PENDING_HANDLE_STORAGE_ID)).toBe(false);
      expect(readPendingHandle({ storage: null, now: t0 })).toBeNull();
    }

    // Throwing storage (Safari Private Mode) falls back cleanly to memory
    const throwing = createThrowingStorage();
    expect(persistPendingHandle("private_user", { storage: throwing, now: t0 })).toBe(
      "private_user",
    );
    expect(readPendingHandle({ storage: throwing, now: t0 + 5000 })).toBe("private_user");
    clearPendingHandle({ storage: throwing });
    expect(readPendingHandle({ storage: throwing, now: t0 + 5000 })).toBeNull();
  });
});

describe("lib/handle-availability-cache.ts egress protection and PostHog zero-PII telemetry", () => {
  test("zero Convex calls on invalid/reserved handles, deduplicates inflight, caches 30s, never poisons errors, and bounds cache", async () => {
    let calls = 0;
    let nowMs = 1_000_000;
    const taken = new Set(["taken_user"]);
    let nextResponse: "ok" | "throw" | "non_bool" = "ok";

    const fakeConvex = {
      query: async (_fn: unknown, args: { handle: string }) => {
        calls += 1;
        if (nextResponse === "throw") {
          nextResponse = "ok";
          throw new Error("Convex unavailable");
        }
        if (nextResponse === "non_bool") {
          nextResponse = "ok";
          return "unexpected";
        }
        await Promise.resolve();
        return !taken.has(args.handle);
      },
    } as unknown as Parameters<typeof checkHandleAvailabilityOnce>[0];

    // Invalid / reserved make 0 Convex calls
    expect(await checkHandleAvailabilityOnce(fakeConvex, "pricing", () => nowMs)).toEqual({
      status: "invalid",
      handle: null,
    });
    expect(await checkHandleAvailabilityOnce(fakeConvex, "ab", () => nowMs)).toEqual({
      status: "invalid",
      handle: null,
    });
    expect(calls).toBe(0);

    // Concurrent calls for `@Fresh_One` and `fresh_one` coalesce into 1 query
    const [r1, r2] = await Promise.all([
      checkHandleAvailabilityOnce(fakeConvex, "@Fresh_One", () => nowMs),
      checkHandleAvailabilityOnce(fakeConvex, "fresh_one", () => nowMs),
    ]);
    expect(r1).toEqual({ status: "available", handle: "fresh_one" });
    expect(r2).toEqual({ status: "available", handle: "fresh_one" });
    expect(calls).toBe(1);

    // Synchronous cache hit within 30s TTL
    expect(getCachedHandleAvailability("fresh_one", () => nowMs + 10_000)).toEqual({
      status: "available",
      handle: "fresh_one",
    });

    // Expired entry deleted on read and re-queried
    expect(getCachedHandleAvailability("fresh_one", () => nowMs + 31_000)).toBeNull();
    nowMs += 31_000;
    expect(await checkHandleAvailabilityOnce(fakeConvex, "taken_user", () => nowMs)).toEqual({
      status: "taken",
      handle: "taken_user",
    });
    expect(calls).toBe(2);

    // Transient error & non-boolean never poison cache
    nextResponse = "throw";
    expect(await checkHandleAvailabilityOnce(fakeConvex, "retry_me", () => nowMs)).toBeNull();
    expect(getCachedHandleAvailability("retry_me", () => nowMs)).toBeNull();
    nextResponse = "non_bool";
    expect(await checkHandleAvailabilityOnce(fakeConvex, "retry_me", () => nowMs)).toBeNull();
    expect(await checkHandleAvailabilityOnce(fakeConvex, "retry_me", () => nowMs)).toEqual({
      status: "available",
      handle: "retry_me",
    });

    // Bounded cache evicts oldest entry beyond 50
    for (let i = 0; i < 55; i += 1) {
      await checkHandleAvailabilityOnce(fakeConvex, `user_cap_${i}`, () => nowMs);
    }
    expect(getCachedHandleAvailability("user_cap_0", () => nowMs)).toBeNull();
    expect(getCachedHandleAvailability("user_cap_54", () => nowMs)).toEqual({
      status: "available",
      handle: "user_cap_54",
    });
  });

  test("PostHog handle-claim telemetry enforces closed status allowlist and zero PII", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    expect(
      trackHandleClaimWidgetChecked({ surface: "home", status: "available", hasRef: true }),
    ).toBe(true);
    expect(
      trackHandleClaimWidgetSubmitted({
        surface: "compare_linktree",
        status: "taken",
        hasRef: false,
      }),
    ).toBe(true);
    expect(
      trackOnboardingHandlePrefilled({
        surface: "onboarding",
        status: "invalid",
        hasRef: true,
      }),
    ).toBe(true);

    // Runtime allowlist drops invalid statuses
    expect(
      trackHandleClaimWidgetChecked({
        surface: "home",
        status: "unchecked",
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackHandleClaimWidgetSubmitted({
        surface: "home",
        status: "<script>",
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackOnboardingHandlePrefilled({
        surface: "onboarding",
        status: "unknown",
        hasRef: false,
      }),
    ).toBe(false);

    expect(captured).toEqual([
      {
        event: "handle_claim_widget_checked",
        props: { surface: "home", status: "available", has_ref: true },
      },
      {
        event: "handle_claim_widget_submitted",
        props: { surface: "compare_linktree", status: "taken", has_ref: false },
      },
      {
        event: "onboarding_handle_prefilled",
        props: { surface: "onboarding", status: "invalid", has_ref: true },
      },
    ]);

    for (const entry of captured) {
      expect(Object.keys(entry.props ?? {}).sort()).toEqual(["has_ref", "status", "surface"]);
    }
  });
});

describe("Route-specific force-static 1200x630 OpenGraph/Twitter PNG cards & metadata", () => {
  test("buildRouteOgImage normalizes paths cleanly and rejects unsafe inputs", () => {
    expect(buildRouteOgImage("/pricing", "Pricing")).toEqual({
      url: "/pricing/opengraph-image",
      width: 1200,
      height: 630,
      type: "image/png",
      alt: "Pricing",
    });
    expect(buildRouteOgImage("/compare/linktree/", "vs Linktree")).toEqual({
      url: "/compare/linktree/opengraph-image",
      width: 1200,
      height: 630,
      type: "image/png",
      alt: "vs Linktree",
    });
    expect(buildRouteOgImage("/", "Home")).toEqual({
      url: "/opengraph-image",
      width: 1200,
      height: 630,
      type: "image/png",
      alt: "Home",
    });
    for (const bad of ["//evil.com", "https://evil.com/x", "/\\evil.com", "/\n/x"]) {
      expect(() => buildRouteOgImage(bad, "bad")).toThrow();
    }
  });

  test("all 13 static OG route modules export force-static, match static params, and render valid 1200x630 PNGs with clean headers", async () => {
    for (const dyn of [
      pricingOgDynamic,
      featuresOgDynamic,
      faqOgDynamic,
      compareHubOgDynamic,
      compareSlugOgDynamic,
      useCasesHubOgDynamic,
      useCaseSlugOgDynamic,
      templatesHubOgDynamic,
      templateSlugOgDynamic,
      blogIndexOgDynamic,
      blogAlternativesOgDynamic,
      blogLinktreeOgDynamic,
      blogConsultantsOgDynamic,
    ]) {
      expect(dyn).toBe("force-static");
    }

    expect(compareSlugOgParams().map((p) => p.slug)).toEqual(COMPARISON_PAGES.map((p) => p.slug));
    expect(useCaseSlugOgParams().map((p) => p.slug)).toEqual(USE_CASE_PAGES.map((p) => p.slug));
    expect(templateSlugOgParams().map((p) => p.slug)).toEqual(TEMPLATE_PAGES.map((p) => p.slug));

    await assertValidStaticOgPngResponse(await PricingOg(), "/pricing");
    await assertValidStaticOgPngResponse(await FeaturesOg(), "/features");
    await assertValidStaticOgPngResponse(await FaqOg(), "/faq");
    await assertValidStaticOgPngResponse(await CompareHubOg(), "/compare");
    await assertValidStaticOgPngResponse(await UseCasesHubOg(), "/use-cases");
    await assertValidStaticOgPngResponse(await TemplatesHubOg(), "/templates");
    await assertValidStaticOgPngResponse(await BlogIndexOg(), "/blog");
    await assertValidStaticOgPngResponse(
      await BlogAlternativesOg(),
      "/blog/best-link-in-bio-alternatives-2026",
    );
    await assertValidStaticOgPngResponse(await BlogLinktreeOg(), "/blog/linktree-vs-getat-me");
    await assertValidStaticOgPngResponse(
      await BlogConsultantsOg(),
      "/blog/link-in-bio-for-consultants",
    );

    for (const page of COMPARISON_PAGES) {
      await assertValidStaticOgPngResponse(
        await CompareSlugOg({ params: Promise.resolve({ slug: page.slug }) }),
        page.path,
      );
    }
    for (const page of USE_CASE_PAGES) {
      await assertValidStaticOgPngResponse(
        await UseCaseSlugOg({ params: Promise.resolve({ slug: page.slug }) }),
        page.path,
      );
    }
    for (const page of TEMPLATE_PAGES) {
      await assertValidStaticOgPngResponse(
        await TemplateSlugOg({ params: Promise.resolve({ slug: page.slug }) }),
        page.path,
      );
    }
  }, 20_000);

  test("dynamic [slug]/opengraph-image handlers reject unknown and prototype-pollution slugs with 404 no-store", async () => {
    for (const badSlug of ["__proto__", "constructor", "toString", "nonexistent-slug"]) {
      for (const res of [
        await CompareSlugOg({ params: Promise.resolve({ slug: badSlug }) }),
        await UseCaseSlugOg({ params: Promise.resolve({ slug: badSlug }) }),
        await TemplateSlugOg({ params: Promise.resolve({ slug: badSlug }) }),
      ]) {
        expect(res.status, badSlug).toBe(404);
        expect(res.headers.get("cache-control")).toBe("no-store");
        expect(res.headers.get("x-content-type-options")).toBe("nosniff");
      }
    }
  });

  test("pricing, features, faq, blog index, blog posts, and BlogJsonLd wire route-specific OG and Twitter images", () => {
    const routeMetaPairs = [
      ["/pricing", pricingMetadata],
      ["/features", featuresMetadata],
      ["/faq", faqMetadata],
      ["/blog", blogIndexMetadata],
      ["/blog/best-link-in-bio-alternatives-2026", blogAlternativesMetadata],
      ["/blog/linktree-vs-getat-me", blogLinktreeMetadata],
      ["/blog/link-in-bio-for-consultants", blogConsultantsMetadata],
    ] as const;

    for (const [path, meta] of routeMetaPairs) {
      const expectedUrl = `${path}/opengraph-image`;
      const ogImages = meta.openGraph?.images as Array<{ url?: string }> | undefined;
      const twImages = meta.twitter?.images as Array<{ url?: string }> | undefined;
      expect(ogImages?.[0]?.url, `${path} og:image`).toBe(expectedUrl);
      expect(twImages?.[0]?.url, `${path} twitter:image`).toBe(expectedUrl);
    }

    const blogLdHtml = renderToStaticMarkup(
      createElement(BlogJsonLd, {
        title: "Test Post",
        description: "Test description",
        slug: "linktree-vs-getat-me",
        publishedTime: "2026-03-09T12:00:00Z",
      }),
    );
    const match = blogLdHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(match?.[1]).toBeTruthy();
    const parsed = JSON.parse(match![1]!) as {
      image: string;
      publisher: { logo: { url: string } };
    };
    expect(parsed.image).toBe(`${SITE_URL}/blog/linktree-vs-getat-me/opengraph-image`);
    expect(parsed.publisher.logo.url).toBe(`${SITE_URL}/opengraph-image`);
  });
});

describe("Sentry example route hygiene & onboarding/register wiring", () => {
  test("sentry-example-page and api/sentry-example-api are removed, reserved in handles, and 404 via [handle]/layout", async () => {
    expect(await Bun.file(`${rootDir}/app/sentry-example-page/page.tsx`).exists()).toBe(false);
    expect(await Bun.file(`${rootDir}/app/api/sentry-example-api/route.ts`).exists()).toBe(false);
    expect(RESERVED_HANDLES.has("sentry-example-page")).toBe(true);
    expect(getHandleError("sentry-example-page")).not.toBeNull();

    for (const variant of ["sentry-example-page", "SENTRY-EXAMPLE-PAGE"]) {
      await expect(
        HandleLayout({ children: "ok", params: Promise.resolve({ handle: variant }) }),
      ).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
      await expect(
        generateHandleMetadata({ params: Promise.resolve({ handle: variant }) }),
      ).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    }

    const robotsConfig = robots();
    const rules = Array.isArray(robotsConfig.rules) ? robotsConfig.rules : [robotsConfig.rules];
    const disallows = rules.flatMap((r) => (Array.isArray(r.disallow) ? r.disallow : []));
    expect(disallows).toContain("/sentry-example-page$");
  });

  test("onboarding uses boolean-only isHandleUnique (zero PII), clears pending handle, and register preserves handle + ref", async () => {
    const onboardingSrc = await Bun.file(`${rootDir}/app/onboarding/page.tsx`).text();
    expect(onboardingSrc).toContain("api.users.isHandleUnique");
    expect(onboardingSrc).not.toContain("api.users.getUserByHandle");
    expect(onboardingSrc).toContain("clearPendingHandle");
    expect(onboardingSrc).toContain("readPendingHandle");
    expect(onboardingSrc).toContain("trackOnboardingHandlePrefilled");

    const registerPageSrc = await Bun.file(
      `${rootDir}/app/register/[[...sign-up]]/page.tsx`,
    ).text();
    expect(registerPageSrc).toContain("resolveHandleFromSearchParams");
    expect(registerPageSrc).toContain("resolveRefFromSearchParams");

    const registerClientSrc = await Bun.file(
      `${rootDir}/components/invites/register-signup-client.tsx`,
    ).text();
    expect(registerClientSrc).toContain("includePendingHandle: true");
  });
});
