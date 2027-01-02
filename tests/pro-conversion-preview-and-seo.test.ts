import { afterEach, describe, expect, test } from "bun:test";
import { stripComments } from "jsonc-parser";
import CompareOgImage, {
  generateStaticParams as compareOgParams,
} from "../app/compare/[slug]/opengraph-image";
import TemplateOgImage, {
  generateStaticParams as templateOgParams,
} from "../app/templates/[slug]/opengraph-image";
import {
  resetAnalyticsStateForTesting,
  setAnalyticsClientForTesting,
  trackProConversionPreviewCtaClicked,
  trackProConversionPreviewInteracted,
} from "../lib/analytics";
import { MAX_REFERRAL_BONUS_LINKS } from "../lib/invite-referrals";
import { LINK_TEMPLATE_BY_ID } from "../lib/link-templates";
import { PLAN_FIT_BILLING_INTERVALS, computePlanAnnualSavings } from "../lib/plan-fit-estimator";
import { FREE_LINK_LIMIT, PLAN_CATALOG, validateCustomDomain } from "../lib/plans";
import { COMPARISON_PAGES, getComparisonBySlug } from "../lib/seo/comparisons";
import { SEO_HUB_OG_SUBTITLES } from "../lib/seo/registry";
import {
  PRO_CONVERSION_PREVIEW_ACTIONS,
  PRO_CONVERSION_PREVIEW_CAPABILITIES,
  PRO_CONVERSION_PREVIEW_CAPABILITY_TABS,
  PRO_CONVERSION_PREVIEW_CTA_ACTIONS,
  PRO_CONVERSION_PREVIEW_CTA_CLICKED_EVENT,
  PRO_CONVERSION_PREVIEW_INTERACTED_EVENT,
  PRO_CONVERSION_PREVIEW_SLOTS,
  PRO_CONVERSION_PREVIEW_SURFACES,
  buildProConversionPreviewPricingHref,
  clampProPreviewSlotIndex,
  evaluatePreviewHandleDraft,
  evaluateProConversionPreview,
  formatPreviewCustomDomain,
  formatShortPreviewStatusHandle,
  getProConversionPreviewPreset,
} from "../lib/seo/pro-conversion-preview";
import { TEMPLATE_PAGES, getTemplateBySlug } from "../lib/seo/templates";
import { getUseCaseBySlug } from "../lib/seo/use-cases";
import { BUILT_IN_THEMES } from "../lib/themes";

const rootDir = `${import.meta.dir}/..`;

const FORBIDDEN_PREVIEW_COPY_TOKENS = [
  "beacons",
  "stan store",
  "calendly",
  "acuity",
  "carrd",
  "taplink",
  "campsite",
  "bio.link",
  "bento.me",
  "later",
  "linkin.bio",
  "shorby",
  "milkshake",
  "msha.ke",
  "koji",
  "withkoji",
  "hoo.be",
  "hoobe",
  "lnk.bio",
  "lnkbio",
  "tap.bio",
  "tap bio",
  "tapbio",
  "bio.site",
  "bio site",
  "biosite",
  "biosites",
  "squarespace",
  "snipfeed",
  "snipfeed.co",
  "planoly",
  "planoly.store",
  "pillar.io",
  "pensight",
  "pensight.com",
  "zaap",
  "zaap.ai",
  "komi",
  "komi.io",
  "solo.to",
  "solo-to",
  "soloto",
  "hopp.co",
  "hopp.bio",
  "hopp by wix",
  "base44",
  "direct.me",
  "direct-me",
  "directme",
  "allmylinks",
  "allmylinks.com",
  "all-my-links",
  "all my links",
  "allmylinks.club",
  "getallmylinks",
  "getallmylinks.com",
  "liinks",
  "liinks.co",
  "liinks app",
  "liinks.bio",
  "liink.is",
  "liinks.com",
  "liinks.app",
  "liinks.io",
  "flowcode",
  "flowcode.com",
  "flowpage",
  "flow.page",
  "flowcode.co.uk",
  "flowcode.io",
  "flowcode.app",
  "flowpage.com",
  "bitly",
  "bitly.com",
  "bit.ly",
  "bitly.is",
  "bitly.pro",
  "bitly pages",
  "bitly links",
  "bitly codes",
  "uniqode",
  "uniqode.com",
  "beaconstac",
  "beaconstac.com",
  "uniqode cards",
  "uniqode linkpage",
  "hihello",
  "hihello.com",
  "hihello.me",
  "hihello cards",
  "hihello scanner",
  "popl",
  "popl.co",
  "poplme.co",
  "popl teams",
  "popl badge",
  "blinq",
  "blinq.me",
  "blinq.me/",
  "blinq cards",
  "blinq business",
  "dot card",
  "dotcards.net",
  "dot.cards",
  "dot.profile",
  "dot.teams",
  "linq",
  "linqapp.com",
  "linq.app",
  "linq one",
  "linq blue",
  "linq pro",
  "linq teams",
  "mobilo",
  "mobilocard.com",
  "mobilo card",
  "mobilo teams",
  "jennings",
  "mack's shack",
  "king's roofing",
  "monarch",
  "wnc history tours",
  "reaferral",
  ".golf",
];

afterEach(() => {
  resetAnalyticsStateForTesting();
});

describe("lib/seo/pro-conversion-preview.ts pure logic, PLAN_CATALOG parity & prototype-pollution safety", () => {
  test("evaluates all 8 surfaces x 4 capabilities x 2 billing intervals with live PLAN_CATALOG rates", () => {
    expect(PRO_CONVERSION_PREVIEW_SURFACES).toEqual([
      "features",
      "compare_hub",
      "use_cases_hub",
      "advertising",
      "privacy",
      "blog_alternatives_2026",
      "blog_linktree_vs_getatme",
      "blog_consultants",
    ]);
    expect(PRO_CONVERSION_PREVIEW_CAPABILITIES).toEqual([
      "booking",
      "reviews",
      "analytics",
      "links_domain",
    ]);
    expect(PRO_CONVERSION_PREVIEW_CAPABILITY_TABS.map((tab) => tab.id)).toEqual([
      ...PRO_CONVERSION_PREVIEW_CAPABILITIES,
    ]);
    expect(PRO_CONVERSION_PREVIEW_SLOTS).toHaveLength(3);

    const proSavings = computePlanAnnualSavings("pro");
    const maxFreeLinks = FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS;

    for (const surface of PRO_CONVERSION_PREVIEW_SURFACES) {
      const preset = getProConversionPreviewPreset(surface);
      expect(preset.surface).toBe(surface);
      expect(preset.anchorId).toBe(
        surface === "features"
          ? "features-pro-preview"
          : surface === "compare_hub"
            ? "compare-hub-handle-preview"
            : surface === "use_cases_hub"
              ? "use-cases-hub-pro-preview"
              : surface === "advertising"
                ? "advertising-pro-preview"
                : surface === "privacy"
                  ? "privacy-pro-preview"
                  : "blog-pro-preview",
      );
      expect(preset.layout).toBe(
        surface === "features" ||
          surface === "compare_hub" ||
          surface === "use_cases_hub" ||
          surface === "advertising" ||
          surface === "privacy"
          ? "features"
          : "blog",
      );
      expect(preset.defaultSampleHandle.startsWith("sample_")).toBe(true);
      expect(preset.reviewAttribution.toLowerCase()).toContain("illustrative");

      const sampleDomain = formatPreviewCustomDomain(preset.defaultSampleHandle);
      expect(sampleDomain.endsWith(".example")).toBe(true);
      expect(validateCustomDomain(sampleDomain)).toEqual({
        valid: true,
        normalized: sampleDomain,
      });

      // Verify rendered preset strings contain zero competitor/client brand leaks
      const presetText = JSON.stringify({
        eyebrow: preset.eyebrow,
        heading: preset.heading,
        subheading: preset.subheading,
        bookingHeading: preset.bookingHeading,
        reviewQuote: preset.reviewQuote,
        reviewAttribution: preset.reviewAttribution,
        sampleLinks: preset.sampleLinks,
      }).toLowerCase();
      expect(presetText).not.toContain("linktree");
      for (const token of FORBIDDEN_PREVIEW_COPY_TOKENS) {
        expect(presetText, `${surface} preset must not contain "${token}"`).not.toContain(token);
      }

      for (const capability of PRO_CONVERSION_PREVIEW_CAPABILITIES) {
        for (const billingInterval of PLAN_FIT_BILLING_INTERVALS) {
          const result = evaluateProConversionPreview({
            surface,
            capability,
            billingInterval,
            selectedSlotIndex: 1,
          });
          const expectedPrice =
            billingInterval === "annual"
              ? PLAN_CATALOG.pro.price.annual
              : PLAN_CATALOG.pro.price.month;

          expect(result.capability).toBe(capability);
          expect(result.billingInterval).toBe(billingInterval);
          expect(result.activePriceDisplay).toBe(expectedPrice);
          expect(result.selectedSlotIndex).toBe(1);
          expect(result.selectedSlotLabel).toBe(PRO_CONVERSION_PREVIEW_SLOTS[1]);
          expect(result.cadenceDetailText).toContain(proSavings.annualSavingsDisplay);
          expect(result.cadenceDetailText).toContain(`${proSavings.savingsPercent}%`);
          expect(result.freeStarterSummary).toContain(`${FREE_LINK_LIMIT} base links`);
          expect(result.freeStarterSummary).toContain(`up to ${maxFreeLinks}`);
          expect(result.freeStarterSummary).toContain(`${BUILT_IN_THEMES.length} dark themes`);
          expect(result.freeStarterSummary).toContain(PLAN_CATALOG.premium.price.annual);
          expect(result.proMaxFootnote).toContain(PLAN_CATALOG.promax.price.annual);
          expect(result.proMaxFootnote).toContain(PLAN_CATALOG.promax.price.month);
        }
      }
    }
  });

  test("defeats prototype-pollution lookups, clamps slot indices, truncates status handles, and fails closed on unsafe pricing hrefs", () => {
    for (const badKey of ["__proto__", "constructor", "toString", "valueOf", "unknown"]) {
      const preset = getProConversionPreviewPreset(badKey as never);
      expect(preset.surface).toBe("features");
      const evalResult = evaluateProConversionPreview({
        surface: badKey as never,
        capability: badKey as never,
        selectedSlotIndex: Number.NaN,
      });
      expect(evalResult.preset.surface).toBe("features");
      expect(evalResult.capability).toBe("booking");
      expect(evalResult.selectedSlotIndex).toBe(0);
    }

    expect(clampProPreviewSlotIndex(-5)).toBe(0);
    expect(clampProPreviewSlotIndex(99)).toBe(PRO_CONVERSION_PREVIEW_SLOTS.length - 1);
    expect(clampProPreviewSlotIndex(Number.POSITIVE_INFINITY)).toBe(0);

    expect(formatShortPreviewStatusHandle("maya_photo")).toBe("maya_photo");
    expect(formatShortPreviewStatusHandle("averylongphotographerhandle12345")).toBe(
      "averylongphoto…",
    );

    expect(evaluatePreviewHandleDraft("maya_photo")).toEqual({
      normalizedValidHandle: "maya_photo",
      validationError: null,
    });
    expect(evaluatePreviewHandleDraft("pricing").normalizedValidHandle).toBeNull();

    expect(buildProConversionPreviewPricingHref("features", "pricing")).toBe(
      "/pricing?source=features",
    );
    expect(buildProConversionPreviewPricingHref("features", "plan-fit-estimator")).toBe(
      "/pricing?source=features#plan-fit-estimator",
    );
    expect(buildProConversionPreviewPricingHref("blog_consultants", "pricing")).toBe(
      "/pricing?source=blog_consultants",
    );
    expect(buildProConversionPreviewPricingHref("use_cases_hub", "pricing")).toBe(
      "/pricing?source=use_cases_hub",
    );
    expect(buildProConversionPreviewPricingHref("use_cases_hub", "plan-fit-estimator")).toBe(
      "/pricing?source=use_cases_hub#plan-fit-estimator",
    );
    const useCasesHubEval = evaluateProConversionPreview({ surface: "use_cases_hub" });
    expect(useCasesHubEval.preset.anchorId).toBe("use-cases-hub-pro-preview");
    expect(useCasesHubEval.preset.bookingHeading.length).toBeLessThanOrEqual(30);
    expect(useCasesHubEval.preset.reviewQuote.length).toBeLessThanOrEqual(105);
    for (const label of useCasesHubEval.preset.sampleLinks) {
      expect(label.length).toBeLessThanOrEqual(32);
    }
    const advertisingEval = evaluateProConversionPreview({ surface: "advertising" });
    expect(advertisingEval.preset.anchorId).toBe("advertising-pro-preview");
    expect(advertisingEval.preset.bookingHeading.length).toBeLessThanOrEqual(30);
    expect(advertisingEval.preset.reviewQuote.length).toBeLessThanOrEqual(105);
    expect(advertisingEval.preset.reviewAttribution.length).toBeLessThanOrEqual(48);
    for (const metric of advertisingEval.preset.sampleMetrics) {
      expect(metric.label.length).toBeLessThanOrEqual(18);
    }
    for (const label of advertisingEval.preset.sampleLinks) {
      expect(label.length).toBeLessThanOrEqual(32);
    }
    const privacyEval = evaluateProConversionPreview({ surface: "privacy" });
    expect(privacyEval.preset.anchorId).toBe("privacy-pro-preview");
    expect(privacyEval.preset.eyebrow.length).toBeLessThanOrEqual(45);
    expect(privacyEval.preset.bookingHeading.length).toBeLessThanOrEqual(30);
    expect(privacyEval.preset.reviewQuote.length).toBeLessThanOrEqual(105);
    expect(privacyEval.preset.reviewAttribution.length).toBeLessThanOrEqual(48);
    expect(privacyEval.preset.subheading.toLowerCase()).not.toContain("zero network calls");
    expect(privacyEval.preset.subheading.toLowerCase()).not.toContain("zero data stored");
    for (const metric of privacyEval.preset.sampleMetrics) {
      expect(metric.label.length).toBeLessThanOrEqual(18);
    }
    for (const label of privacyEval.preset.sampleLinks) {
      expect(label.length).toBeLessThanOrEqual(32);
    }
    expect(buildProConversionPreviewPricingHref("privacy", "pricing")).toBe(
      "/pricing?source=privacy",
    );
    expect(buildProConversionPreviewPricingHref("privacy", "plan-fit-estimator")).toBe(
      "/pricing?source=privacy#plan-fit-estimator",
    );
    expect(buildProConversionPreviewPricingHref("https://evil.com", "pricing")).toBe("/pricing");
    expect(buildProConversionPreviewPricingHref("unknown_surface", "plan-fit-estimator")).toBe(
      "/pricing#plan-fit-estimator",
    );
  });
});

describe("Closed-allowlist zero-PII PostHog telemetry for #features-pro-preview and #blog-pro-preview", () => {
  test("emits strictly 6-key snake_case payloads, never transmits typed handles, and rejects invalid/prototype inputs", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    // Interaction and CTA action allowlists must be strictly disjoint
    const interactionSet = new Set<string>(PRO_CONVERSION_PREVIEW_ACTIONS);
    for (const ctaAction of PRO_CONVERSION_PREVIEW_CTA_ACTIONS) {
      expect(interactionSet.has(ctaAction)).toBe(false);
    }

    expect(
      trackProConversionPreviewInteracted({
        surface: "features",
        capability: "analytics",
        billingInterval: "annual",
        action: "capability_selected",
        hasCustomHandle: true,
        hasRef: false,
        // Extra PII/handle keys must never leak into captured payload
        ...({ handle: "maya_secret", email: "maya@example.com", draft: "@maya" } as object),
      }),
    ).toBe(true);

    expect(
      trackProConversionPreviewCtaClicked({
        surface: "blog_consultants",
        capability: "booking",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "advisor_private" } as object),
      }),
    ).toBe(true);

    // Reject cross-event action leakage
    expect(
      trackProConversionPreviewInteracted({
        surface: "features",
        capability: "booking",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackProConversionPreviewCtaClicked({
        surface: "blog_linktree_vs_getatme",
        capability: "reviews",
        billingInterval: "annual",
        action: "capability_selected",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);

    // Reject prototype-inherited payload, arrays, null, unknown surface, non-boolean flags
    const protoPayload = Object.create({
      surface: "features",
      capability: "booking",
      billingInterval: "annual",
      action: "capability_selected",
      hasCustomHandle: false,
      hasRef: false,
    });
    expect(trackProConversionPreviewInteracted(protoPayload)).toBe(false);
    expect(trackProConversionPreviewCtaClicked(protoPayload)).toBe(false);
    expect(trackProConversionPreviewInteracted(null as never)).toBe(false);
    expect(trackProConversionPreviewInteracted([] as never)).toBe(false);
    expect(
      trackProConversionPreviewInteracted({
        surface: "unknown_surface",
        capability: "booking",
        billingInterval: "annual",
        action: "capability_selected",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackProConversionPreviewCtaClicked({
        surface: "blog_alternatives_2026",
        capability: "links_domain",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: "yes" as unknown as boolean,
        hasRef: false,
      }),
    ).toBe(false);

    expect(captured).toEqual([
      {
        event: PRO_CONVERSION_PREVIEW_INTERACTED_EVENT,
        props: {
          surface: "features",
          capability: "analytics",
          billing_interval: "annual",
          action: "capability_selected",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: PRO_CONVERSION_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          surface: "blog_consultants",
          capability: "booking",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: true,
          has_ref: true,
        },
      },
    ]);

    const serialized = JSON.stringify(captured);
    expect(serialized).not.toContain("maya_secret");
    expect(serialized).not.toContain("advisor_private");
    expect(serialized).not.toContain("maya@example.com");

    for (const entry of captured) {
      expect(Object.keys(entry.props ?? {}).sort()).toEqual([
        "action",
        "billing_interval",
        "capability",
        "has_custom_handle",
        "has_ref",
        "surface",
      ]);
    }
  });
});

describe("Pure-module hygiene, /compare/milkshake & /templates/photographer-booking-portfolio + 1200x630 OG PNGs", () => {
  test("lib/seo/pro-conversion-preview.ts, component & host pages satisfy static, zero-Convex & zero-dollar-literal invariants", async () => {
    const libSrc = await Bun.file(`${rootDir}/lib/seo/pro-conversion-preview.ts`).text();
    expect(libSrc).not.toContain('"@/');
    expect(libSrc).not.toContain("'@/");
    expect(libSrc).not.toContain("Bun.");
    expect(libSrc).not.toMatch(/from\s+["'](react|convex|next|posthog)/);
    expect(libSrc).not.toMatch(/\$[0-9]/);

    const compSrc = await Bun.file(
      `${rootDir}/components/seo/pro-conversion-preview-strip.tsx`,
    ).text();
    expect(compSrc.startsWith('"use client";\n')).toBe(true);
    expect(compSrc).not.toContain("useEffectivePlan");
    expect(compSrc).not.toContain("convex/react");
    expect(compSrc).not.toContain("useSearchParams");
    expect(compSrc).not.toContain("TrackedCheckoutButton");
    expect(compSrc).not.toContain("dangerouslySetInnerHTML");
    expect(compSrc).not.toMatch(/\$[0-9]/);
    expect(compSrc).toContain('role="tablist"');
    expect(compSrc).toContain('role="tabpanel"');
    expect(compSrc).toContain("not-prose");
    expect(compSrc).toContain("hover:[filter:none]");
    expect(compSrc).toContain('rel="nofollow"');
    expect(compSrc).toContain("prefetch={false}");
    expect(compSrc).toContain("SignedOutReferralSync");
    expect(compSrc).toContain("focus-visible:ring-primary");
    expect(compSrc).toMatch(/sanitizeInternalHref\(\s*buildRegisterHref\(/);

    const combinedLower = `${libSrc}\n${compSrc}`.toLowerCase();
    for (const token of FORBIDDEN_PREVIEW_COPY_TOKENS) {
      expect(combinedLower, `pro-conversion-preview must not contain "${token}"`).not.toContain(
        token,
      );
    }

    // All 8 host pages stay static-compatible (no Clerk/Convex/dynamic request hooks in RSC)
    for (const hostPath of [
      "app/features/page.tsx",
      "app/compare/page.tsx",
      "app/use-cases/page.tsx",
      "app/advertising/page.tsx",
      "app/privacy/page.tsx",
      "app/blog/best-link-in-bio-alternatives-2026/page.tsx",
      "app/blog/linktree-vs-getat-me/page.tsx",
      "app/blog/link-in-bio-for-consultants/page.tsx",
    ]) {
      const hostSrc = await Bun.file(`${rootDir}/${hostPath}`).text();
      expect(hostSrc, `${hostPath} must render ProConversionPreviewStrip`).toContain(
        "ProConversionPreviewStrip",
      );
      expect(hostSrc).not.toContain("@clerk/nextjs");
      expect(hostSrc).not.toContain("useSearchParams");
      expect(hostSrc).not.toContain("cookies(");
      expect(hostSrc).not.toContain("headers(");
    }
  });

  test("milkshake & photographer-booking-portfolio satisfy bidirectional cross-links, OG budgets, and render valid 1200x630 PNGs", async () => {
    expect(COMPARISON_PAGES).toHaveLength(35);
    expect(TEMPLATE_PAGES).toHaveLength(33);
    expect(compareOgParams().map((p) => p.slug)).toContain("milkshake");
    expect(templateOgParams().map((p) => p.slug)).toContain("photographer-booking-portfolio");

    const milkshake = getComparisonBySlug("milkshake");
    expect(milkshake).not.toBeNull();
    expect(milkshake?.source).toBe("compare_milkshake");
    expect(milkshake?.migrationSteps).toHaveLength(3);
    expect(milkshake?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(milkshake?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(milkshake?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${milkshake?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(milkshake?.relatedTemplateSlugs).toContain("photographer-booking-portfolio");
    expect(milkshake?.relatedUseCaseSlugs).toContain("creators");
    expect(milkshake?.relatedUseCaseSlugs).toContain("freelancers");

    const photoTpl = getTemplateBySlug("photographer-booking-portfolio");
    expect(photoTpl).not.toBeNull();
    expect(photoTpl?.source).toBe("template_photographer_booking");
    expect(photoTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(photoTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(photoTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(64);
    expect(photoTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${photoTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(photoTpl?.primaryTheme).toBe("rosepine");
    expect(photoTpl?.alternateTheme).toBe("tokyo");
    expect(photoTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of photoTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }

    const previewDomain = formatPreviewCustomDomain(photoTpl?.mockHandle ?? "");
    expect(previewDomain).toBe("frame-and-light.example");
    expect(validateCustomDomain(previewDomain)).toEqual({
      valid: true,
      normalized: "frame-and-light.example",
    });

    // Bidirectional cross-links with creators, freelancers & creator-media-kit-bio
    const creatorsUc = getUseCaseBySlug("creators");
    const freelancersUc = getUseCaseBySlug("freelancers");
    const creatorKitTpl = getTemplateBySlug("creator-media-kit-bio");
    expect(creatorsUc?.relatedComparisonSlugs).toContain("milkshake");
    expect(creatorsUc?.relatedTemplateSlugs).toContain("photographer-booking-portfolio");
    expect(freelancersUc?.relatedComparisonSlugs).toContain("milkshake");
    expect(freelancersUc?.relatedTemplateSlugs).toContain("photographer-booking-portfolio");
    expect(creatorKitTpl?.relatedComparisonSlugs).toContain("milkshake");
    expect(creatorKitTpl?.relatedComparisonSlugs).toContain("later-linkinbio");
    expect(photoTpl?.relatedComparisonSlugs).toContain("milkshake");
    expect(photoTpl?.relatedUseCaseSlugs).toContain("creators");
    expect(photoTpl?.relatedUseCaseSlugs).toContain("freelancers");

    // Verify compare hub OG subtitle uses scalable registry copy fitting cleanly without truncation (<= 148 chars)
    const compareOgSrc = await Bun.file(`${rootDir}/app/compare/opengraph-image.tsx`).text();
    expect(compareOgSrc).toContain("SEO_HUB_OG_SUBTITLES.compare");
    expect(SEO_HUB_OG_SUBTITLES.compare).toContain(`${COMPARISON_PAGES.length}`);
    expect(SEO_HUB_OG_SUBTITLES.compare.length).toBeLessThanOrEqual(148);

    // Real 1200x630 PNG rendering for both new OG routes + 404 guard
    for (const response of [
      await CompareOgImage({ params: Promise.resolve({ slug: "milkshake" }) }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "photographer-booking-portfolio" }),
      }),
    ]) {
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("image/png");
      const bytes = new Uint8Array(await response.arrayBuffer());
      expect(Array.from(bytes.slice(0, 8))).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
      const width =
        ((bytes[16]! << 24) | (bytes[17]! << 16) | (bytes[18]! << 8) | bytes[19]!) >>> 0;
      const height =
        ((bytes[20]! << 24) | (bytes[21]! << 16) | (bytes[22]! << 8) | bytes[23]!) >>> 0;
      expect(width).toBe(1200);
      expect(height).toBe(630);
    }

    const notFoundCompareOg = await CompareOgImage({
      params: Promise.resolve({ slug: "nonexistent-milkshake" }),
    });
    expect(notFoundCompareOg.status).toBe(404);
    const notFoundTemplateOg = await TemplateOgImage({
      params: Promise.resolve({ slug: "nonexistent-photographer" }),
    });
    expect(notFoundTemplateOg.status).toBe(404);
  });
});

describe("PostHog funnel spec 1:1 parity for #features-pro-preview, #blog-pro-preview & 30 SEO pages", () => {
  test("seo-conversion-funnel.dashboard.json and .md stay 1:1 synced with pro_conversion_preview_* and new SEO sources", async () => {
    const raw = await Bun.file(
      `${rootDir}/docs/posthog/seo-conversion-funnel.dashboard.json`,
    ).text();
    expect(stripComments(raw)).toBe(raw);

    const dashboard = JSON.parse(raw) as {
      schemaVersion: string;
      interactiveToolEvents: {
        proConversionPreview: string[];
      };
      dashboard: { description: string };
      insights: Array<{
        slug: string;
        query: {
          kind: string;
          source: {
            kind: string;
            interval?: string;
            series: Array<{
              event: string;
              math?: string;
              properties?: Array<{
                type?: string;
                key?: string;
                operator?: string;
                value?: string[];
              }>;
            }>;
            funnelsFilter?: {
              funnelVizType?: string;
              funnelOrderType?: string;
              funnelWindowInterval?: number;
              breakdownAttributionType?: string;
              breakdownAttributionValue?: number;
            };
            breakdownFilter?: {
              breakdown_type?: string;
              breakdown?: string;
            };
          };
        };
      }>;
    };

    expect(dashboard.schemaVersion).toBe("1.0.0");
    expect(dashboard.dashboard.description).toContain("94 static SEO");
    expect(dashboard.dashboard.description).toContain("#features-pro-preview");
    expect(dashboard.dashboard.description).toContain("#compare-hub-handle-preview");
    expect(dashboard.dashboard.description).toContain("#use-cases-hub-pro-preview");
    expect(dashboard.dashboard.description).toContain("#advertising-pro-preview");
    expect(dashboard.dashboard.description).toContain("#privacy-pro-preview");
    expect(dashboard.dashboard.description).toContain("#blog-pro-preview");
    expect(dashboard.interactiveToolEvents.proConversionPreview).toEqual([
      PRO_CONVERSION_PREVIEW_INTERACTED_EVENT,
      PRO_CONVERSION_PREVIEW_CTA_CLICKED_EVENT,
    ]);
    expect(dashboard.insights).toHaveLength(17);

    const bySlug = new Map(dashboard.insights.map((tile) => [tile.slug, tile]));

    const funnel = bySlug.get("pro-conversion-preview-conversion-funnel");
    expect(funnel?.query.kind).toBe("InsightVizNode");
    expect(funnel?.query.source.kind).toBe("FunnelsQuery");
    expect(funnel?.query.source.series.map((s) => s.event)).toEqual([
      PRO_CONVERSION_PREVIEW_INTERACTED_EVENT,
      PRO_CONVERSION_PREVIEW_CTA_CLICKED_EVENT,
      "checkout_started",
      "subscribed",
    ]);
    expect(funnel?.query.source.series[0]?.properties?.[0]?.key).toBe("surface");
    expect(funnel?.query.source.series[0]?.properties?.[0]?.value).toEqual([
      ...PRO_CONVERSION_PREVIEW_SURFACES,
    ]);
    expect(funnel?.query.source.funnelsFilter?.funnelVizType).toBe("steps");
    expect(funnel?.query.source.funnelsFilter?.funnelOrderType).toBe("ordered");
    expect(funnel?.query.source.funnelsFilter?.funnelWindowInterval).toBe(14);
    expect(funnel?.query.source.funnelsFilter?.breakdownAttributionType).toBe("step");
    expect(funnel?.query.source.funnelsFilter?.breakdownAttributionValue).toBe(0);
    expect(funnel?.query.source.breakdownFilter?.breakdown).toBe("surface");

    const trend = bySlug.get("pro-conversion-preview-engagement-trend");
    expect(trend?.query.source.kind).toBe("TrendsQuery");
    expect(trend?.query.source.interval).toBe("week");
    expect(trend?.query.source.series.map((s) => s.event)).toEqual([
      PRO_CONVERSION_PREVIEW_INTERACTED_EVENT,
      PRO_CONVERSION_PREVIEW_CTA_CLICKED_EVENT,
    ]);
    expect(trend?.query.source.series.every((s) => s.math === "dau")).toBe(true);
    expect(trend?.query.source.breakdownFilter?.breakdown).toBe("capability");

    const docMd = await Bun.file(`${rootDir}/docs/posthog/seo-conversion-funnel.md`).text();
    for (const token of [
      "94 static",
      "(94 Pages)",
      "Compare silo (36)",
      "compare_milkshake",
      "compare_hoo_be",
      "compare_lnk_bio",
      "compare_tap_bio",
      "compare_bio_site",
      "compare_snipfeed",
      "compare_pillar",
      "compare_pensight",
      "compare_zaap",
      "compare_komi",
      "compare_solo_to",
      "compare_hopp",
      "compare_direct_me",
      "compare_allmylinks",
      "compare_liinks",
      "compare_flowcode",
      "compare_bitly",
      "compare_uniqode",
      "compare_hihello",
      "compare_popl",
      "compare_blinq",
      "compare_dot_card",
      "compare_linq",
      "compare_mobilo",
      "Use-case silo (24)",
      "use_case_beauty_and_grooming_pros",
      "use_case_event_and_wedding_pros",
      "use_case_fitness_and_wellness_coaches",
      "use_case_home_and_design_pros",
      "use_case_educators_and_tutors",
      "use_case_pet_and_animal_pros",
      "use_case_auto_and_mobile_pros",
      "use_case_trades_and_home_service_pros",
      "use_case_lawn_care_and_landscaping_pros",
      "use_case_cleaning_and_home_organization_pros",
      "use_case_home_maintenance_and_recurring_service_pros",
      "use_case_mobile_and_field_service_pros",
      "use_case_moving_hauling_and_delivery_pros",
      "use_case_notaries_and_mobile_signing_pros",
      "use_case_bookkeepers_and_tax_pros",
      "use_case_insurance_and_financial_pros",
      "Template silo (34)",
      "template_photographer_booking",
      "template_hair_stylist_salon_booking",
      "template_tattoo_artist_booking",
      "template_dj_event_booking",
      "template_wedding_planner_booking",
      "template_esthetician_medspa_booking",
      "template_nail_tech_lash_studio_booking",
      "template_barber_shop_booking",
      "template_massage_therapist_wellness_booking",
      "template_florist_event_design_booking",
      "template_interior_designer_staging_booking",
      "template_personal_chef_catering_booking",
      "template_tutor_music_teacher_booking",
      "template_pet_groomer_trainer_booking",
      "template_auto_detailer_mobile_wash_booking",
      "template_handyman_pressure_washing_booking",
      "template_lawn_care_landscaping_quote",
      "template_house_cleaning_maid_service_quote",
      "template_hvac_plumbing_electrical_service",
      "template_pool_pest_exterior_service",
      "template_moving_junk_removal_delivery",
      "template_notary_mobile_signing_agent",
      "template_bookkeeper_tax_prep_cpa",
      "template_insurance_broker_financial_advisor",
      "#features-pro-preview",
      "#compare-hub-handle-preview",
      "#use-cases-hub-pro-preview",
      "#advertising-pro-preview",
      "#privacy-pro-preview",
      "#blog-pro-preview",
      PRO_CONVERSION_PREVIEW_INTERACTED_EVENT,
      PRO_CONVERSION_PREVIEW_CTA_CLICKED_EVENT,
      "pro-conversion-preview-conversion-funnel",
      "pro-conversion-preview-engagement-trend",
      ...PRO_CONVERSION_PREVIEW_SURFACES,
      ...PRO_CONVERSION_PREVIEW_CAPABILITIES,
    ]) {
      expect(docMd, `seo-conversion-funnel.md must mention "${token}"`).toContain(token);
    }
  });
});
