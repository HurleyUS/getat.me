import { describe, expect, test } from "bun:test";
import { convexTest } from "convex-test";
import { api } from "../convex/_generated/api";
import schema from "../convex/schema";
import { generateMetadata as generateHandleMetadata } from "../app/[handle]/layout";
import { metadata as dashboardMetadata } from "../app/[handle]/dashboard/layout";
import { metadata as accountMetadata } from "../app/[handle]/account/layout";
import { GET as getOgPng } from "../app/[handle]/og.png/route";
import {
  buildPrivateHandleSubrouteMetadata,
  buildPublicProfileMetadata,
  buildPublicProfileOgImageUrl,
  computeProfileOgVersionHash,
  formatProfileBioPreview,
  inspectRasterImageBytes,
  isTrustedProfileImageUrl,
  isValidPublicConvexUrl,
  normalizeMetadataHandle,
  resolveProfileCardPalette,
  toAsciiSafePreviewText,
} from "../lib/profile-metadata";
import {
  createAbortableFetch,
  fetchPublicProfileMetadataUncached,
  fetchSafeAvatarDataUri,
} from "../lib/profile-metadata-server";
import { fetchPublicSitemapHandlesFromConvex } from "../lib/sitemap-handles-server";
import { config as proxyConfig } from "../proxy";

const convexModules = {
  "../convex/users.ts": () => import("../convex/users"),
  "../convex/_generated/server.ts": () => import("../convex/_generated/server"),
};

function createMinimalPngBytes(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(24);
  // PNG signature
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  // IHDR length (13) + "IHDR"
  bytes.set([0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52], 8);
  // Width BE
  bytes[16] = (width >>> 24) & 0xff;
  bytes[17] = (width >>> 16) & 0xff;
  bytes[18] = (width >>> 8) & 0xff;
  bytes[19] = width & 0xff;
  // Height BE
  bytes[20] = (height >>> 24) & 0xff;
  bytes[21] = (height >>> 16) & 0xff;
  bytes[22] = (height >>> 8) & 0xff;
  bytes[23] = height & 0xff;
  return bytes;
}

function createMinimalGifBytes(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(10);
  bytes.set([0x47, 0x49, 0x46, 0x38, 0x39, 0x61], 0); // GIF89a
  bytes[6] = width & 0xff;
  bytes[7] = (width >>> 8) & 0xff;
  bytes[8] = height & 0xff;
  bytes[9] = (height >>> 8) & 0xff;
  return bytes;
}

function createMinimalJpegBytes(width: number, height: number, withFillBytes = true): Uint8Array {
  // SOI + optional APP0 + extra 0xFF fill bytes + SOF0 (length 11)
  const payload = [
    0xff,
    0xd8, // SOI
    0xff,
    0xe0,
    0x00,
    0x04,
    0x00,
    0x00, // APP0 len=4
    ...(withFillBytes ? [0xff, 0xff] : []),
    0xff,
    0xc0, // SOF0
    0x00,
    0x0b, // length=11
    0x08, // precision
    (height >>> 8) & 0xff,
    height & 0xff,
    (width >>> 8) & 0xff,
    width & 0xff,
    0x01,
    0x00,
    0x00,
    0x00,
  ];
  return new Uint8Array(payload);
}

describe("Convex getPublicProfileMetadata (bounded, zero PII)", () => {
  test("returns only the 5 public display fields, caps bio at 500 code points, and rejects non-canonical/reserved handles", async () => {
    const t = convexTest(schema, convexModules);
    const longBio = `${"🚀".repeat(260)}${"a".repeat(300)}`; // 560 code points

    await t.run(async (ctx) => {
      await ctx.db.insert("users", {
        userId: "user_meta_1",
        handle: "alex_dev",
        first: "Alexander",
        last: "PrivateName",
        email: "alex@private.example",
        phone: "+15551234567",
        bio: longBio,
        theme: "Dracula",
        brandColor: "#7aa2f7",
        subscriptionPlan: "pro",
      });
    });

    const result = await t.query(api.users.getPublicProfileMetadata, { handle: "alex_dev" });
    expect(result).not.toBeNull();
    expect(result?.handle).toBe("alex_dev");
    expect(result?.theme).toBe("Dracula");
    expect(result?.brandColor).toBe("#7aa2f7");
    expect(Array.from(result?.bio ?? "").length).toBe(500);

    // Zero PII / internal fields exposed
    for (const forbidden of ["email", "phone", "first", "last", "userId", "subscriptionPlan"]) {
      expect(result).not.toHaveProperty(forbidden);
    }

    // Exact canonical lowercase enforcement matches ProfilePage's exact by_handle query
    expect(await t.query(api.users.getPublicProfileMetadata, { handle: "Alex_Dev" })).toBeNull();
    expect(await t.query(api.users.getPublicProfileMetadata, { handle: "@alex_dev" })).toBeNull();
    expect(await t.query(api.users.getPublicProfileMetadata, { handle: "pricing" })).toBeNull();
    expect(await t.query(api.users.getPublicProfileMetadata, { handle: "ab" })).toBeNull();
    expect(await t.query(api.users.getPublicProfileMetadata, { handle: "unclaimed99" })).toBeNull();
  });
});

describe("Profile metadata sanitization, palette, SSRF & raster binary inspection", () => {
  test("normalizeMetadataHandle requires exact canonical lowercase and rejects @, uppercase, reserved, and traversal paths", () => {
    expect(normalizeMetadataHandle("alex_dev-1")).toBe("alex_dev-1");
    for (const bad of [
      "",
      "   ",
      "ab",
      "Alex",
      "ALEX",
      "@alex",
      " alex ",
      "pricing",
      "compare",
      "opengraph-image",
      "twitter-image",
      "../admin",
      "alex/foo",
      "bad!handle",
    ]) {
      expect(normalizeMetadataHandle(bad), bad).toBeNull();
    }
  });

  test("formatProfileBioPreview strips control/BiDi chars and truncates code-point safely without splitting emojis", () => {
    const dirty = "Hello\u202E world\n\t\x07\u2066from\x1F GetAt.Me";
    expect(formatProfileBioPreview(dirty, 160)).toBe("Hello world from GetAt.Me");

    const emojiBio = `${"🎵".repeat(15)} Building music & creator tools for everyone online`;
    const truncated = formatProfileBioPreview(emojiBio, 32);
    expect(truncated).not.toBeNull();
    expect(truncated!.endsWith("…")).toBe(true);
    expect(Array.from(truncated!).length).toBeLessThanOrEqual(32);
    // Ensure zero lone UTF-16 surrogates
    expect(/[\uD800-\uDFFF]/.test(truncated!.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, ""))).toBe(
      false,
    );

    expect(toAsciiSafePreviewText("Hi 🚀 \u202E world!")).toBe("Hi world!");
  });

  test("resolveProfileCardPalette normalizes Title-Case ThemeSelector values and confines brandColor to ambient glow", () => {
    const dracula = resolveProfileCardPalette("Dracula", "#000000");
    expect(dracula.themeSlug).toBe("dracula");
    expect(dracula.bg).toBe("#282a36");
    expect(dracula.text).toBe("#f8f8f2");
    expect(dracula.accent).toBe("#bd93f9");
    expect(dracula.ambientGlowHex).toBe("#000000"); // Confined to low-opacity ambient glow only

    const rosepine = resolveProfileCardPalette("  Rosepine  ", "#FFFFFF");
    expect(rosepine.themeSlug).toBe("rosepine");
    expect(rosepine.ambientGlowHex).toBe("#ffffff");

    const fallback = resolveProfileCardPalette("unknown_theme", "javascript:alert(1)");
    expect(fallback.themeSlug).toBe("mocha");
    expect(fallback.ambientGlowHex).toBe(fallback.accent);
  });

  test("isTrustedProfileImageUrl pins strictly to HTTPS Convex storage URLs and blocks SSRF vectors", () => {
    const deploy = "https://quiet-elephant-218.convex.cloud";
    expect(isValidPublicConvexUrl(deploy)).toBe(true);
    expect(isValidPublicConvexUrl("https://placeholder.convex.cloud")).toBe(false);
    expect(isValidPublicConvexUrl("http://quiet-elephant-218.convex.cloud")).toBe(false);

    expect(
      isTrustedProfileImageUrl(
        "https://quiet-elephant-218.convex.cloud/api/storage/abc-123",
        deploy,
      ),
    ).toBe("https://quiet-elephant-218.convex.cloud/api/storage/abc-123");

    for (const badUrl of [
      "http://quiet-elephant-218.convex.cloud/api/storage/abc-123",
      "https://other-deployment.convex.cloud/api/storage/abc-123",
      "https://quiet-elephant-218.convex.site/api/storage/abc-123",
      "https://getat.me/api/storage/abc-123",
      "https://quiet-elephant-218.convex.cloud/api/other",
      "https://user:pass@quiet-elephant-218.convex.cloud/api/storage/abc",
      "https://quiet-elephant-218.convex.cloud:8443/api/storage/abc",
      "https://169.254.169.254/latest/meta-data/",
      "data:image/png;base64,AAAA",
    ]) {
      expect(isTrustedProfileImageUrl(badUrl, deploy), badUrl).toBeNull();
    }
  });

  test("inspectRasterImageBytes accepts valid PNG/GIF/JPEG (with 0xFF fill) and rejects WebP, spoofed bytes, malformed JPEG, and dimension bombs", () => {
    expect(inspectRasterImageBytes(createMinimalPngBytes(512, 512))).toEqual({
      mime: "image/png",
      width: 512,
      height: 512,
    });
    expect(inspectRasterImageBytes(createMinimalGifBytes(200, 200))).toEqual({
      mime: "image/gif",
      width: 200,
      height: 200,
    });
    expect(inspectRasterImageBytes(createMinimalJpegBytes(800, 600, true))).toEqual({
      mime: "image/jpeg",
      width: 800,
      height: 600,
    });

    // Reject WebP RIFF header
    const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
    expect(inspectRasterImageBytes(webp)).toBeNull();

    // Reject spoofed SVG text
    expect(inspectRasterImageBytes(new TextEncoder().encode("<svg><script/></svg>"))).toBeNull();

    // Reject decompression bombs (> 4096px or > 16_777_216 px)
    expect(inspectRasterImageBytes(createMinimalPngBytes(4097, 100))).toBeNull();
    expect(inspectRasterImageBytes(createMinimalPngBytes(4096, 4096))).toEqual({
      mime: "image/png",
      width: 4096,
      height: 4096,
    });

    // Reject malformed JPEG with segmentLength < 2 (no infinite loop)
    const badJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x01, 0xff, 0xc0]);
    expect(inspectRasterImageBytes(badJpeg)).toBeNull();
  });

  test("buildPublicProfileMetadata emits rich profile OG/Twitter metadata without double suffix or twitter.creator, and isolates unclaimed/invalid/error states", () => {
    const profile = {
      handle: "sarahcreates",
      bio: "Executive coach & creator.\nBook a session below.",
      theme: "Tokyo",
      brandColor: "#7aa2f7",
      avatarUrl: "https://quiet-elephant-218.convex.cloud/api/storage/avatar-1",
    };

    const ogUrl = buildPublicProfileOgImageUrl(profile);
    expect(ogUrl).toMatch(/^https:\/\/getat\.me\/sarahcreates\/og\.png\?v=[0-9a-f]{8}$/);
    const updatedHash = computeProfileOgVersionHash({ ...profile, bio: "Updated bio" });
    expect(ogUrl.endsWith(updatedHash)).toBe(false);

    const found = buildPublicProfileMetadata({
      handle: "sarahcreates",
      result: { status: "ok", profile },
    });
    expect(found.title).toBe("@sarahcreates");
    expect(found.description).toBe("Executive coach & creator. Book a session below.");
    expect(found.alternates?.canonical).toBe("https://getat.me/sarahcreates");
    expect(found.robots).toEqual({ index: true, follow: true });
    expect(found.openGraph?.title).toBe("@sarahcreates | GetAt.Me");
    expect(found.openGraph?.url).toBe("https://getat.me/sarahcreates");
    expect((found.openGraph as { type?: string; username?: string })?.type).toBe("profile");
    expect((found.openGraph as { username?: string })?.username).toBe("sarahcreates");
    expect(found.openGraph?.images).toEqual([
      {
        url: ogUrl,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "@sarahcreates profile card on GetAt.Me",
      },
    ]);
    expect(found.twitter?.title).toBe("@sarahcreates | GetAt.Me");
    expect(found.twitter?.creator).toBeUndefined();
    expect(found.twitter?.images).toEqual(found.openGraph?.images);

    // Unclaimed valid handle: noindex, no canonical, website OG, default site image
    const unclaimed = buildPublicProfileMetadata({
      handle: "freshhandle99",
      result: { status: "not_found", profile: null },
    });
    expect(unclaimed.robots).toEqual({ index: false, follow: false });
    expect(unclaimed.alternates).toEqual({ canonical: null });
    expect((unclaimed.openGraph as { type?: string })?.type).toBe("website");

    // Invalid / mixed-case handles never throw toCanonicalUrl and never say "Claim @..."
    for (const badHandle of ["Alex", "@alex", "../etc", "bad!handle"]) {
      const invalid = buildPublicProfileMetadata({
        handle: badHandle,
        result: { status: "not_found", profile: null },
      });
      expect(invalid.title).toBe("Profile Not Found");
      expect(invalid.description).not.toContain("Claim @");
      expect(invalid.robots).toEqual({ index: false, follow: false });
      expect(invalid.alternates).toEqual({ canonical: null });
    }

    // Transient backend error: graceful degradation with canonical + indexable
    const errored = buildPublicProfileMetadata({
      handle: "sarahcreates",
      result: { status: "error", profile: null },
    });
    expect(errored.robots).toEqual({ index: true, follow: true });
    expect(errored.alternates?.canonical).toBe("https://getat.me/sarahcreates");
    expect(errored.twitter?.creator).toBeUndefined();
  });

  test("private /dashboard and /account layouts explicitly clear canonical, set noindex, and replace OG/Twitter wholesale", () => {
    for (const [meta, expectedTitle] of [
      [dashboardMetadata, "Dashboard"],
      [accountMetadata, "Account Settings"],
      [buildPrivateHandleSubrouteMetadata({ title: "Custom", description: "Private" }), "Custom"],
    ] as const) {
      expect(meta.title).toBe(expectedTitle);
      expect(meta.alternates).toEqual({ canonical: null });
      expect(meta.robots).toEqual({ index: false, follow: false });
      expect((meta.openGraph as { type?: string })?.type).toBe("website");
      expect(meta.openGraph?.url).toBeUndefined();
      expect(meta.twitter?.creator).toBeUndefined();
    }
  });
});

describe("Server fetchers, og.png route handler, cache headers & proxy bypass", () => {
  test("fetchPublicProfileMetadataUncached short-circuits invalid handles, skips placeholder Convex URL, and handles timeout cleanly", async () => {
    let called = false;
    const invalidRes = await fetchPublicProfileMetadataUncached("Alex", {
      queryProfile: async () => {
        called = true;
        return null;
      },
    });
    expect(invalidRes).toEqual({ status: "not_found", profile: null });
    expect(called).toBe(false);

    const placeholderRes = await fetchPublicProfileMetadataUncached("sarahcreates", {
      convexUrl: "https://placeholder.convex.cloud",
    });
    expect(placeholderRes).toEqual({ status: "error", profile: null });

    const timeoutRes = await fetchPublicProfileMetadataUncached("sarahcreates", {
      timeoutMs: 25,
      queryProfile: (_handle, signal) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener("abort", () => reject(new Error("aborted")));
        }),
    });
    expect(timeoutRes).toEqual({ status: "error", profile: null });
  });

  test("createAbortableFetch handles Node (no preconnect), Bun (bound preconnect), noStore, signal identity, and abort composition", async () => {
    // 1. Node runtime (plain fetch without `preconnect`)
    const nodeController = new AbortController();
    let seenSignal: AbortSignal | null | undefined;
    let seenCache: RequestCache | undefined;
    const nodeFetch = async (_input: Parameters<typeof fetch>[0], init?: RequestInit) => {
      seenSignal = init?.signal;
      seenCache = init?.cache;
      return new Response("ok", { status: 200 });
    };

    const wrappedNode = createAbortableFetch(nodeController.signal, {
      baseFetch: nodeFetch,
      noStore: true,
    });
    expect("preconnect" in wrappedNode).toBe(false);
    expect("preconnect" in nodeFetch).toBe(false);

    const nodeResp = await wrappedNode("https://example.com");
    expect(nodeResp.status).toBe(200);
    expect(seenSignal).toBe(nodeController.signal);
    expect(seenCache).toBe("no-store");

    // 2. Bun runtime (fetch WITH `preconnect` method preserving `this` binding)
    const bunController = new AbortController();
    const preconnectCalls: Array<{ thisArg: unknown; args: unknown[] }> = [];
    const bunFetch = Object.assign(
      async (_input: Parameters<typeof fetch>[0], init?: RequestInit) => {
        if (init?.signal?.aborted) {
          throw new DOMException("Aborted", "AbortError");
        }
        return new Response("ok", { status: 200 });
      },
      {
        preconnect(this: unknown, ...args: unknown[]) {
          preconnectCalls.push({ thisArg: this, args });
        },
      },
    );

    const wrappedBun = createAbortableFetch(bunController.signal, {
      baseFetch: bunFetch,
    });
    expect("preconnect" in wrappedBun).toBe(true);
    expect(typeof (wrappedBun as { preconnect?: unknown }).preconnect).toBe("function");
    (
      wrappedBun as { preconnect: (url: string, opts?: Record<string, unknown>) => void }
    ).preconnect("https://example.com", { dns: true });
    expect(preconnectCalls).toHaveLength(1);
    expect(preconnectCalls[0]?.thisArg).toBe(bunFetch);
    expect(preconnectCalls[0]?.args).toEqual(["https://example.com", { dns: true }]);

    // 3. Abort propagation (both timeout signal & distinct caller signal, including fallback path)
    bunController.abort("timeout");
    await expect(wrappedBun("https://example.com")).rejects.toThrow("Aborted");

    const timeoutCtrl = new AbortController();
    const callerCtrl = new AbortController();
    let composedSignal: AbortSignal | undefined;
    const hangingFetch = async (_input: Parameters<typeof fetch>[0], init?: RequestInit) => {
      composedSignal = init?.signal ?? undefined;
      return await new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new Error("signal_aborted")));
      });
    };

    const wrappedComposed = createAbortableFetch(timeoutCtrl.signal, {
      baseFetch: hangingFetch,
    });
    const pendingCallerAbort = wrappedComposed("https://example.com", {
      signal: callerCtrl.signal,
    });
    callerCtrl.abort("caller_cancelled");
    await expect(pendingCallerAbort).rejects.toThrow("signal_aborted");
    expect(composedSignal?.aborted).toBe(true);

    // Fallback path when `AbortSignal.any` is unavailable
    const originalAny = AbortSignal.any;
    const fallbackTimeoutCtrl = new AbortController();
    const fallbackCallerCtrl = new AbortController();
    try {
      Object.defineProperty(AbortSignal, "any", {
        value: undefined,
        configurable: true,
        writable: true,
      });
      const wrappedFallback = createAbortableFetch(fallbackTimeoutCtrl.signal, {
        baseFetch: hangingFetch,
      });
      const pendingFallback = wrappedFallback("https://example.com", {
        signal: fallbackCallerCtrl.signal,
      });
      fallbackTimeoutCtrl.abort("fallback_timeout");
      await expect(pendingFallback).rejects.toThrow("signal_aborted");
    } finally {
      Object.defineProperty(AbortSignal, "any", {
        value: originalAny,
        configurable: true,
        writable: true,
      });
    }

    // 4. `fetchPublicSitemapHandlesFromConvex` accepts a Node-style fetchImpl lacking `preconnect`
    const sitemapCtrl = new AbortController();
    let sitemapSignal: AbortSignal | null | undefined;
    const nodeSitemapFetch = async (_input: Parameters<typeof fetch>[0], init?: RequestInit) => {
      sitemapSignal = init?.signal;
      return new Response(
        JSON.stringify({
          status: "success",
          value: [{ handle: "node_safe", _creationTime: 1_700_000_000_000 }],
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    };
    const sitemapRows = await fetchPublicSitemapHandlesFromConvex(
      "https://quiet-elephant-218.convex.cloud",
      sitemapCtrl.signal,
      { fetchImpl: nodeSitemapFetch, noStore: true },
    );
    expect(sitemapRows).toEqual([{ handle: "node_safe", _creationTime: 1_700_000_000_000 }]);
    expect(sitemapSignal).toBe(sitemapCtrl.signal);
  });

  test("fetchSafeAvatarDataUri enforces redirect:error, streaming byte cap with reader.cancel(), and magic-byte validation", async () => {
    const convexUrl = "https://quiet-elephant-218.convex.cloud";
    const avatarUrl = `${convexUrl}/api/storage/img-1`;
    let capturedRedirect: RequestRedirect | undefined;

    const validPng = createMinimalPngBytes(128, 128);
    const dataUri = await fetchSafeAvatarDataUri(avatarUrl, {
      convexUrl,
      fetchImpl: async (_input, init) => {
        capturedRedirect = init?.redirect;
        return new Response(Buffer.from(validPng), {
          status: 200,
          headers: { "content-type": "application/octet-stream" },
        });
      },
    });
    expect(capturedRedirect).toBe("error");
    expect(dataUri?.startsWith("data:image/png;base64,")).toBe(true);

    // Oversized stream cancels reader cleanly and returns null
    let cancelled = false;
    const oversizedStream = new ReadableStream<Uint8Array>({
      pull(controller) {
        controller.enqueue(new Uint8Array(64));
      },
      cancel() {
        cancelled = true;
      },
    });
    const tooBig = await fetchSafeAvatarDataUri(avatarUrl, {
      convexUrl,
      maxBytes: 100,
      fetchImpl: async () => new Response(oversizedStream, { status: 200 }),
    });
    expect(tooBig).toBeNull();
    expect(cancelled).toBe(true);

    // WebP bytes spoofed as image/png are rejected
    const spoofed = await fetchSafeAvatarDataUri(avatarUrl, {
      convexUrl,
      fetchImpl: async () =>
        new Response(Buffer.from([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]), {
          status: 200,
          headers: { "content-type": "image/png" },
        }),
    });
    expect(spoofed).toBeNull();
  });

  test("og.png GET rejects invalid/reserved handles with 404, materializes PNG without immutable/31536000 leak, and bypasses proxy.ts clerkMiddleware", async () => {
    // 1. Invalid / reserved / mixed-case handles -> 404 no-store
    for (const bad of ["pricing", "Alex", "@alex", "ab"]) {
      const res = await getOgPng(new Request(`https://getat.me/${bad}/og.png`), {
        params: Promise.resolve({ handle: bad }),
      });
      expect(res.status, bad).toBe(404);
      expect(res.headers.get("cache-control")).toBe("no-store");
      expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    }

    // 2. Transient backend error (placeholder URL) -> materialized PNG with Cache-Control: no-store (never immutable/31536000)
    const prevConvexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
    process.env.NEXT_PUBLIC_CONVEX_URL = "https://placeholder.convex.cloud";
    try {
      const res = await getOgPng(
        new Request("https://getat.me/sarahcreates/og.png?v=deadbeef&evil=1"),
        { params: Promise.resolve({ handle: "sarahcreates" }) },
      );
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toBe("image/png");
      expect(res.headers.get("x-content-type-options")).toBe("nosniff");
      const cc = res.headers.get("cache-control") ?? "";
      expect(cc).toBe("no-store");
      expect(cc).not.toContain("immutable");
      expect(cc).not.toContain("31536000");

      const pngBytes = new Uint8Array(await res.arrayBuffer());
      expect(pngBytes[0]).toBe(0x89);
      expect(pngBytes[1]).toBe(0x50);
      expect(pngBytes[2]).toBe(0x4e);
      expect(pngBytes[3]).toBe(0x47);
    } finally {
      if (prevConvexUrl === undefined) {
        delete process.env.NEXT_PUBLIC_CONVEX_URL;
      } else {
        process.env.NEXT_PUBLIC_CONVEX_URL = prevConvexUrl;
      }
    }

    // 3. Reserved handles reject with 404 inside generateMetadata
    await expect(
      generateHandleMetadata({ params: Promise.resolve({ handle: "compare" }) }),
    ).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");

    // 4. proxy.ts matcher excludes /<handle>/og.png (including with ?v=<hash>)
    const catchAllMatcher = proxyConfig.matcher[0];
    const regex = new RegExp(`^${catchAllMatcher}$`);
    expect(regex.test("/sarahcreates/og.png")).toBe(false);
    expect(regex.test("/sarahcreates/og.png?v=1234abcd")).toBe(false);
  });
});
