import { afterEach, describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AdvertisingOg, {
  alt as advertisingOgAlt,
  contentType as advertisingOgContentType,
  dynamic as advertisingOgDynamic,
  size as advertisingOgSize,
} from "../app/advertising/opengraph-image";
import { metadata as advertisingMetadata } from "../app/advertising/page";
import ContactOg, {
  alt as contactOgAlt,
  contentType as contactOgContentType,
  dynamic as contactOgDynamic,
  size as contactOgSize,
} from "../app/contact/opengraph-image";
import { metadata as contactMetadata } from "../app/contact/page";
import PrivacyOg, {
  alt as privacyOgAlt,
  contentType as privacyOgContentType,
  dynamic as privacyOgDynamic,
  size as privacyOgSize,
} from "../app/privacy/opengraph-image";
import { metadata as privacyMetadata } from "../app/privacy/page";
import TermsOg, {
  alt as termsOgAlt,
  contentType as termsOgContentType,
  dynamic as termsOgDynamic,
  size as termsOgSize,
} from "../app/terms/opengraph-image";
import { metadata as termsMetadata } from "../app/terms/page";
import {
  AnalyticsProPreview,
  BookingProPreview,
} from "../components/activation/pro-upsell-previews";
import {
  resetAnalyticsStateForTesting,
  setAnalyticsClientForTesting,
  trackProPreviewInteracted,
} from "../lib/analytics";
import { computePlanAnnualSavings } from "../lib/plan-fit-estimator";
import { FREE_LINK_LIMIT, PLAN_CATALOG, formatPlanPriceSummary } from "../lib/plans";
import {
  ANALYTICS_PREVIEW_VIEWS,
  BOOKING_PREVIEW_DAYS,
  BOOKING_PREVIEW_FALLBACK_PATH,
  PRO_PREVIEW_INTERACTED_EVENT,
  PRO_PREVIEW_LABEL,
  PRO_PREVIEW_SURFACES,
  PRO_PREVIEW_TYPES,
  buildProPreviewValueStrip,
  formatPreviewProfilePath,
  getAnalyticsPreviewView,
  getBookingPreviewDay,
} from "../lib/pro-upsell-previews";
import { TWITTER_CREATOR, buildRouteOgImage, toCanonicalUrl } from "../lib/structured-data";

const rootDir = `${import.meta.dir}/..`;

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
});

describe("lib/pro-upsell-previews.ts pure helpers, PLAN_CATALOG parity, and legacy_plan suppression", () => {
  test("static booking & analytics preview fixtures match shipped Pro features and look up safely", () => {
    expect(PRO_PREVIEW_LABEL).toBe("Example Pro preview");
    expect(PRO_PREVIEW_INTERACTED_EVENT).toBe("pro_preview_interacted");
    expect(PRO_PREVIEW_TYPES).toEqual(["bookings", "analytics"]);
    expect(PRO_PREVIEW_SURFACES).toEqual(["dashboard", "profile"]);

    expect(BOOKING_PREVIEW_DAYS).toHaveLength(3);
    for (const day of BOOKING_PREVIEW_DAYS) {
      expect(day.slots).toHaveLength(3);
      expect(getBookingPreviewDay(day.id)).toEqual(day);
    }
    expect(getBookingPreviewDay("nonexistent" as "tue")).toEqual(BOOKING_PREVIEW_DAYS[0]!);

    expect(ANALYTICS_PREVIEW_VIEWS).toHaveLength(2);
    for (const view of ANALYTICS_PREVIEW_VIEWS) {
      expect(view.bars).toHaveLength(14);
      expect(view.metrics).toHaveLength(3);
      expect(view.srSummary.length).toBeGreaterThan(40);
      expect(getAnalyticsPreviewView(view.id)).toEqual(view);
      // Never claim unshipped per-link "top link" ranking
      expect(JSON.stringify(view).toLowerCase()).not.toContain("top link");
    }
    expect(getAnalyticsPreviewView("nonexistent" as "views")).toEqual(ANALYTICS_PREVIEW_VIEWS[0]!);
  });

  test("formatPreviewProfilePath normalizes valid handles and rejects reserved/unsafe inputs", () => {
    expect(formatPreviewProfilePath("alice_one")).toBe("getat.me/alice_one");
    expect(formatPreviewProfilePath("  @Sarah_Coach  ")).toBe("getat.me/sarah_coach");
    expect(formatPreviewProfilePath("studio-99")).toBe("getat.me/studio-99");

    for (const bad of [
      null,
      undefined,
      "",
      "   ",
      "ab",
      "a".repeat(33),
      "@@double",
      "pricing",
      "admin",
      "contact",
      "privacy",
      "terms",
      "advertising",
      "opengraph-image",
      "sentry-example-page",
      "https://evil.com",
      "<script>alert(1)</script>",
      "user@example.com",
    ]) {
      expect(formatPreviewProfilePath(bad), String(bad)).toBe(BOOKING_PREVIEW_FALLBACK_PATH);
    }
  });

  test("buildProPreviewValueStrip derives PLAN_CATALOG prices & annual savings, handles Premium accurately, and suppresses all prices & Free labels on legacy_plan", () => {
    const proSavings = computePlanAnnualSavings("pro");

    // 1. Free non-legacy
    const freeStrip = buildProPreviewValueStrip({
      currentPlan: "free",
      isLegacyPlan: false,
    });
    expect(freeStrip.currentTierLabel).toBe("Free");
    expect(freeStrip.currentSummary).toContain(`Up to ${FREE_LINK_LIMIT} base links`);
    expect(freeStrip.proLabel).toBe(PLAN_CATALOG.pro.name);
    expect(freeStrip.priceSummary).toBe(formatPlanPriceSummary("pro"));
    expect(freeStrip.priceSummary).toContain(PLAN_CATALOG.pro.price.annual);
    expect(freeStrip.priceSummary).toContain(PLAN_CATALOG.pro.price.month);
    expect(freeStrip.savingsLabel).toContain(proSavings.annualSavingsDisplay);
    expect(freeStrip.savingsLabel).toContain(`${proSavings.savingsPercent}%`);

    // 2. Clerk Premium non-legacy (never mislabeled Free)
    const premiumStrip = buildProPreviewValueStrip({
      currentPlan: "premium",
      isLegacyPlan: false,
    });
    expect(premiumStrip.currentTierLabel).toBe(PLAN_CATALOG.premium.name);
    expect(premiumStrip.currentSummary).toContain("Unlimited links");
    expect(premiumStrip.proLabel).toBe(`${PLAN_CATALOG.pro.name} adds`);
    expect(premiumStrip.priceSummary).toBe(formatPlanPriceSummary("pro"));
    expect(premiumStrip.savingsLabel).toContain(proSavings.annualSavingsDisplay);

    // 3. Defensive fallback for Pro / ProMax (never mislabeled Free)
    const proStrip = buildProPreviewValueStrip({
      currentPlan: "pro",
      isLegacyPlan: false,
    });
    expect(proStrip.currentTierLabel).toBe(PLAN_CATALOG.pro.name);
    expect(proStrip.currentTierLabel).not.toBe("Free");

    // 4. Active legacy Stripe Premium -> ZERO price strings, NEVER labeled Free
    const legacyPremiumStrip = buildProPreviewValueStrip({
      currentPlan: "premium",
      isLegacyPlan: true,
      legacyPlan: "premium",
    });
    expect(legacyPremiumStrip.currentTierLabel).toBe(`${PLAN_CATALOG.premium.name} (Legacy)`);
    expect(legacyPremiumStrip.priceSummary).toBeNull();
    expect(legacyPremiumStrip.savingsLabel).toBeNull();
    expect(JSON.stringify(legacyPremiumStrip)).not.toContain("$");
    expect(legacyPremiumStrip.currentTierLabel).not.toContain("Free");

    // 5. Unmapped active legacy Stripe -> ZERO price strings, NEVER labeled Free
    const legacyUnmappedStrip = buildProPreviewValueStrip({
      currentPlan: "free",
      isLegacyPlan: true,
      legacyPlan: null,
    });
    expect(legacyUnmappedStrip.currentTierLabel).toBe("Current plan");
    expect(legacyUnmappedStrip.priceSummary).toBeNull();
    expect(legacyUnmappedStrip.savingsLabel).toBeNull();
    expect(JSON.stringify(legacyUnmappedStrip)).not.toContain("$");
    expect(legacyUnmappedStrip.currentTierLabel).not.toContain("Free");
  });
});

describe("BookingProPreview & AnalyticsProPreview SSR markup, accessibility, contrast & legacy_plan safety", () => {
  test("BookingProPreview renders truthful preview labels, sanitized plain-text path, >=44px a11y toggles, and PLAN_CATALOG prices", () => {
    const proSavings = computePlanAnnualSavings("pro");
    const html = renderToStaticMarkup(
      createElement(BookingProPreview, {
        surface: "dashboard",
        currentPlan: "free",
        isLegacyPlan: false,
        trackingEnabled: true,
        handle: "@Sarah_Coach",
      }),
    );

    expect(html).toContain(PRO_PREVIEW_LABEL);
    expect(html).toContain("not real appointments");
    expect(html).toContain("getat.me/sarah_coach");
    expect(html).not.toContain('href="getat.me');
    expect(html).toContain("Mon–Fri, 9:00 AM–5:00 PM");
    expect(html).toContain("30-min slots");
    expect(html).toContain(".ics");
    expect(html).toContain(PLAN_CATALOG.pro.price.annual);
    expect(html).toContain(PLAN_CATALOG.pro.price.month);
    expect(html).toContain(proSavings.annualSavingsDisplay);

    // Accessibility, touch targets, 9-theme contrast & zero inner headings/landmarks
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("min-h-11");
    expect(html).toContain("hover:[filter:none]");
    expect(html).toContain("border-foreground/60");
    expect(html).toContain("bg-background");
    expect(html).toContain("text-foreground");
    expect(html).not.toContain("<h2");
    expect(html).not.toContain("<h3");
    expect(html).not.toContain("<section");
    expect(html).not.toContain('role="region"');
    expect(html).not.toContain("text-muted-foreground");

    // Reserved handle falls back safely
    const reservedHtml = renderToStaticMarkup(
      createElement(BookingProPreview, {
        surface: "profile",
        currentPlan: "free",
        isLegacyPlan: false,
        handle: "pricing",
      }),
    );
    expect(reservedHtml).toContain(BOOKING_PREVIEW_FALLBACK_PATH);
    expect(reservedHtml).not.toContain("getat.me/pricing");
  });

  test("AnalyticsProPreview renders truthful 14-day sparkline, zero-CLS symmetrical tiles, full-opacity bars, and suppresses all prices on legacy_plan", () => {
    const freeHtml = renderToStaticMarkup(
      createElement(AnalyticsProPreview, {
        surface: "profile",
        currentPlan: "free",
        isLegacyPlan: false,
        trackingEnabled: true,
      }),
    );
    expect(freeHtml).toContain(PRO_PREVIEW_LABEL);
    expect(freeHtml).toContain("Sample data — not your live traffic");
    expect(freeHtml).toContain("Views &amp; Clicks");
    expect(freeHtml).toContain("Bookings &amp; Messages");
    expect(freeHtml).toContain("14-day views");
    expect(freeHtml).toContain("Link clicks");
    expect(freeHtml).toContain("vs last week");
    expect(freeHtml).toContain(PLAN_CATALOG.pro.price.annual);
    expect(freeHtml).toContain("bg-primary");
    expect(freeHtml).not.toContain("opacity-80");
    expect(freeHtml).not.toContain("text-muted-foreground");
    expect(freeHtml).not.toContain("<h2");
    expect(freeHtml).not.toContain("<h3");

    // Premium non-legacy acknowledges unlimited links
    const premiumHtml = renderToStaticMarkup(
      createElement(AnalyticsProPreview, {
        surface: "dashboard",
        currentPlan: "premium",
        isLegacyPlan: false,
        trackingEnabled: true,
      }),
    );
    expect(premiumHtml).toContain("Premium:");
    expect(premiumHtml).toContain("Unlimited links");

    // Legacy plan suppresses ALL `$` characters & never labels current tier "Free:"
    for (const element of [
      createElement(BookingProPreview, {
        surface: "dashboard",
        currentPlan: "free",
        isLegacyPlan: true,
        legacyPlan: null,
        trackingEnabled: false,
      }),
      createElement(BookingProPreview, {
        surface: "profile",
        currentPlan: "premium",
        isLegacyPlan: true,
        legacyPlan: "premium",
        trackingEnabled: false,
      }),
      createElement(AnalyticsProPreview, {
        surface: "dashboard",
        currentPlan: "free",
        isLegacyPlan: true,
        legacyPlan: null,
        trackingEnabled: false,
      }),
      createElement(AnalyticsProPreview, {
        surface: "profile",
        currentPlan: "premium",
        isLegacyPlan: true,
        legacyPlan: "premium",
        trackingEnabled: false,
      }),
    ]) {
      const legacyHtml = renderToStaticMarkup(element);
      expect(legacyHtml).not.toContain("$");
      expect(legacyHtml).not.toContain("Free:");
    }
  });
});

describe("Closed-allowlist zero-PII PostHog tracking (trackProPreviewInteracted)", () => {
  test("captures strictly allowlisted 2-key payloads and rejects unknown, non-string, and prototype-pollution values", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    expect(trackProPreviewInteracted({ preview: "bookings", surface: "dashboard" })).toBe(true);
    expect(trackProPreviewInteracted({ preview: "  ANALYTICS ", surface: " PROFILE " })).toBe(true);
    expect(trackProPreviewInteracted({ preview: "bookings", surface: "profile" })).toBe(true);
    expect(trackProPreviewInteracted({ preview: "analytics", surface: "dashboard" })).toBe(true);

    const invalidInputs: unknown[] = [
      null,
      undefined,
      "bookings",
      { preview: "unknown", surface: "dashboard" },
      { preview: "bookings", surface: "pricing" },
      { preview: "__proto__", surface: "dashboard" },
      { preview: "constructor", surface: "profile" },
      { preview: "bookings", surface: "toString" },
      { preview: "valueOf", surface: "prototype" },
      { preview: "alice_one", surface: "dashboard" },
      { preview: "bookings", surface: "user@example.com" },
      { preview: "<script>", surface: "dashboard" },
      { preview: 123, surface: "dashboard" },
      { preview: "bookings", surface: { toString: () => "dashboard" } },
    ];

    for (const bad of invalidInputs) {
      expect(
        trackProPreviewInteracted(bad as Parameters<typeof trackProPreviewInteracted>[0]),
        `Expected rejection for ${String(bad)}`,
      ).toBe(false);
    }

    expect(captured).toEqual([
      { event: PRO_PREVIEW_INTERACTED_EVENT, props: { preview: "bookings", surface: "dashboard" } },
      { event: PRO_PREVIEW_INTERACTED_EVENT, props: { preview: "analytics", surface: "profile" } },
      { event: PRO_PREVIEW_INTERACTED_EVENT, props: { preview: "bookings", surface: "profile" } },
      {
        event: PRO_PREVIEW_INTERACTED_EVENT,
        props: { preview: "analytics", surface: "dashboard" },
      },
    ]);

    for (const entry of captured) {
      expect(Object.keys(entry.props ?? {}).sort()).toEqual(["preview", "surface"]);
    }
  });
});

describe("Source & wiring contracts for previews and /contact Server Component split", () => {
  test("preview helper & component enforce pure-lib, zero-Convex, zero-hardcoded-price, and fail-closed telemetry contracts", async () => {
    const helperSrc = await Bun.file(`${rootDir}/lib/pro-upsell-previews.ts`).text();
    expect(helperSrc).not.toContain("@/");
    expect(helperSrc).not.toMatch(/from ["'](?:react|next|convex|posthog)/);
    expect(helperSrc).not.toMatch(/\$[0-9]/);
    expect(helperSrc).toContain("PLAN_CATALOG");
    expect(helperSrc).toContain("computePlanAnnualSavings");
    expect(helperSrc).toContain("normalizeReferralHandle");

    const uiSrc = await Bun.file(`${rootDir}/components/activation/pro-upsell-previews.tsx`).text();
    expect(uiSrc).not.toContain("convex");
    expect(uiSrc).not.toContain("@clerk");
    expect(uiSrc).not.toContain("TrackedCheckoutButton");
    expect(uiSrc).not.toMatch(/\$[0-9]/);
    expect(uiSrc).toContain("trackingEnabled = false");
    expect(uiSrc).toContain("hasTrackedRef");
    expect(uiSrc).toContain("trackProPreviewInteracted");

    const dashboardSrc = await Bun.file(`${rootDir}/app/[handle]/dashboard/page.tsx`).text();
    expect(dashboardSrc).toContain("BookingProPreview");
    expect(dashboardSrc).toContain("AnalyticsProPreview");
    expect(dashboardSrc).toContain("shouldTrackUpsellImpression(proGateState)");
    expect((dashboardSrc.match(/\buseQuery\(/g) ?? []).length).toBe(3);

    const profileSrc = await Bun.file(`${rootDir}/app/[handle]/page.tsx`).text();
    expect(profileSrc).toContain("BookingProPreview");
    expect(profileSrc).toContain("handle={canonicalHandle}");
    expect(profileSrc).toContain("shouldTrackUpsellImpression(gateState)");

    const proFeaturesSrc = await Bun.file(`${rootDir}/components/features/pro-features.tsx`).text();
    expect(proFeaturesSrc).toContain("AnalyticsProPreview");
    expect(proFeaturesSrc).toContain("shouldTrackUpsellImpression(gateState)");
    expect((proFeaturesSrc.match(/contextSlot=/g) ?? []).length).toBe(1);

    // /contact is refactored to a Server Component exporting metadata cleanly at the __PAGE__ layer
    expect(await Bun.file(`${rootDir}/app/contact/layout.tsx`).exists()).toBe(false);
    const contactPageSrc = await Bun.file(`${rootDir}/app/contact/page.tsx`).text();
    expect(contactPageSrc).not.toContain('"use client"');
    expect(contactPageSrc).not.toContain("@clerk/nextjs");
    expect(contactPageSrc).not.toContain("searchParams");
    expect(contactPageSrc).not.toContain("DEFAULT_OG_IMAGE");
    expect(contactPageSrc).toContain("buildRouteOgImage");

    const contactClientSrc = await Bun.file(
      `${rootDir}/components/contact/contact-page-client.tsx`,
    ).text();
    expect(contactClientSrc).toContain("<Suspense fallback={null}>");
    expect(contactClientSrc).toContain("ContactQueryPrefill");
  });
});

describe("Utility routes (/contact, /privacy, /terms, /advertising) force-static OG PNGs & canonical metadata", () => {
  test("all 4 utility OG routes export force-static, 1200x630 image/png metadata, and render valid PNGs with clean headers", async () => {
    const routes = [
      {
        path: "/contact",
        dynamic: contactOgDynamic,
        size: contactOgSize,
        contentType: contactOgContentType,
        alt: contactOgAlt,
        render: ContactOg,
      },
      {
        path: "/privacy",
        dynamic: privacyOgDynamic,
        size: privacyOgSize,
        contentType: privacyOgContentType,
        alt: privacyOgAlt,
        render: PrivacyOg,
      },
      {
        path: "/terms",
        dynamic: termsOgDynamic,
        size: termsOgSize,
        contentType: termsOgContentType,
        alt: termsOgAlt,
        render: TermsOg,
      },
      {
        path: "/advertising",
        dynamic: advertisingOgDynamic,
        size: advertisingOgSize,
        contentType: advertisingOgContentType,
        alt: advertisingOgAlt,
        render: AdvertisingOg,
      },
    ] as const;

    for (const route of routes) {
      expect(route.dynamic, `${route.path} dynamic`).toBe("force-static");
      expect(route.size, `${route.path} size`).toEqual({ width: 1200, height: 630 });
      expect(route.contentType, `${route.path} contentType`).toBe("image/png");
      expect(route.alt.length, `${route.path} alt`).toBeGreaterThan(15);
      await assertValidStaticOgPngResponse(await route.render(), route.path);
    }
  });

  test("all 4 utility pages export complete canonical, single-branded title, matching route OG/Twitter image, and indexable robots metadata", () => {
    const entries = [
      {
        path: "/contact",
        expectedTitle: "Contact",
        ogAlt: contactOgAlt,
        metadata: contactMetadata,
      },
      {
        path: "/privacy",
        expectedTitle: "Privacy Policy",
        ogAlt: privacyOgAlt,
        metadata: privacyMetadata,
      },
      {
        path: "/terms",
        expectedTitle: "Terms of Service",
        ogAlt: termsOgAlt,
        metadata: termsMetadata,
      },
      {
        path: "/advertising",
        expectedTitle: "Advertising",
        ogAlt: advertisingOgAlt,
        metadata: advertisingMetadata,
      },
    ] as const;

    for (const { path, expectedTitle, ogAlt, metadata } of entries) {
      const canonical = toCanonicalUrl(path);
      const expectedOg = buildRouteOgImage(path, ogAlt);
      const expectedFullTitle = `${expectedTitle} | GetAt.Me`;

      // Plain brand-free title so RootLayout template "%s | GetAt.Me" never double-brands
      expect(metadata.title).toBe(expectedTitle);
      expect(String(metadata.title)).not.toContain("GetAt.Me");
      expect(typeof metadata.description).toBe("string");
      expect(String(metadata.description).length).toBeGreaterThanOrEqual(80);
      expect(metadata.alternates?.canonical).toBe(canonical);

      const og = metadata.openGraph as
        | {
            type?: string;
            locale?: string;
            url?: string;
            siteName?: string;
            title?: string;
            description?: string;
            images?: Array<{
              url?: string;
              width?: number;
              height?: number;
              type?: string;
              alt?: string;
            }>;
          }
        | undefined;
      expect(og?.type).toBe("website");
      expect(og?.locale).toBe("en_US");
      expect(og?.url).toBe(canonical);
      expect(og?.siteName).toBe("GetAt.Me");
      expect(og?.title).toBe(expectedFullTitle);
      expect(og?.images?.[0]).toEqual(expectedOg);

      const twitter = metadata.twitter as
        | {
            card?: string;
            title?: string;
            description?: string;
            creator?: string;
            images?: Array<{
              url?: string;
              width?: number;
              height?: number;
              type?: string;
              alt?: string;
            }>;
          }
        | undefined;
      expect(twitter?.card).toBe("summary_large_image");
      expect(twitter?.title).toBe(expectedFullTitle);
      expect(twitter?.creator).toBe(TWITTER_CREATOR);
      expect(twitter?.images?.[0]).toEqual(expectedOg);

      const robotsMeta = metadata.robots as { index?: boolean; follow?: boolean } | undefined;
      expect(robotsMeta?.index).toBe(true);
      expect(robotsMeta?.follow).toBe(true);
    }
  });
});
