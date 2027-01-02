import { afterEach, describe, expect, test } from "bun:test";
import { stripComments } from "jsonc-parser";
import * as CompareHubOgModule from "../app/compare/opengraph-image";
import CompareOgImage, {
  generateStaticParams as compareOgParams,
} from "../app/compare/[slug]/opengraph-image";
import * as TemplatesHubOgModule from "../app/templates/opengraph-image";
import TemplateOgImage, {
  generateStaticParams as templateOgParams,
} from "../app/templates/[slug]/opengraph-image";
import * as UseCasesHubOgModule from "../app/use-cases/opengraph-image";
import UseCaseOgImage, {
  generateStaticParams as useCaseOgParams,
} from "../app/use-cases/[slug]/opengraph-image";
import {
  resetAnalyticsStateForTesting,
  setAnalyticsClientForTesting,
  trackFreeVsProMatrixCtaClicked,
  trackFreeVsProMatrixInteracted,
  trackMigrationChecklistCtaClicked,
  trackMigrationChecklistInteracted,
  trackProConversionPreviewCtaClicked,
  trackProConversionPreviewInteracted,
  trackThemePreviewerCtaClicked,
  trackThemePreviewerInteracted,
} from "../lib/analytics";
import { MAX_REFERRAL_BONUS_LINKS } from "../lib/invite-referrals";
import { LINK_TEMPLATE_BY_ID, LINK_TEMPLATES } from "../lib/link-templates";
import {
  PLAN_FIT_BILLING_INTERVALS,
  computePlanAnnualSavings,
  formatCentsUsd,
} from "../lib/plan-fit-estimator";
import { OG_ROUTE_LABEL_MAX_CHARS } from "../lib/og/marketing-card";
import { FREE_LINK_LIMIT, PLAN_CATALOG, validateCustomDomain } from "../lib/plans";
import { COMPARISON_PAGES, getComparisonBySlug } from "../lib/seo/comparisons";
import {
  FREE_VS_PRO_MATRIX_ACTIONS,
  FREE_VS_PRO_MATRIX_CTA_ACTIONS,
  FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
  FREE_VS_PRO_MATRIX_FOCUSES,
  FREE_VS_PRO_MATRIX_FOCUS_OPTIONS,
  FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
  FREE_VS_PRO_MATRIX_ROWS,
  FREE_VS_PRO_MATRIX_SURFACES,
  buildFreeVsProMatrixPricingHref,
  evaluateFreeVsProMatrix,
  getFreeVsProMatrixPreset,
} from "../lib/seo/free-vs-pro-matrix";
import {
  PRO_CONVERSION_PREVIEW_SURFACES,
  buildProConversionPreviewPricingHref,
  evaluateProConversionPreview,
  formatPreviewCustomDomain,
} from "../lib/seo/pro-conversion-preview";
import { buildMigrationPricingHref } from "../lib/seo/migration-checklist";
import { SEO_HUB_OG_SUBTITLES, SEO_HUB_PAGES } from "../lib/seo/registry";
import { TEMPLATE_PAGES, getTemplateBySlug } from "../lib/seo/templates";
import { buildPreviewerPricingHref } from "../lib/seo/theme-previewer";
import { COMPARISON_SLUGS, TEMPLATE_SLUGS, USE_CASE_SLUGS } from "../lib/seo/types";
import { USE_CASE_PAGES, getUseCaseBySlug } from "../lib/seo/use-cases";
import { BUILT_IN_THEMES } from "../lib/themes";

const rootDir = `${import.meta.dir}/..`;

const FORBIDDEN_MATRIX_AND_PREVIEW_TOKENS = [
  "linktree",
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
  "top links",
];

afterEach(() => {
  resetAnalyticsStateForTesting();
});

describe("lib/seo/free-vs-pro-matrix.ts pure logic, PLAN_CATALOG parity & prototype-pollution safety", () => {
  test("evaluates all 8 surfaces x 3 focuses x 2 billing intervals with accurate Free/Premium/Pro/ProMax boundaries", () => {
    expect(FREE_VS_PRO_MATRIX_SURFACES).toEqual([
      "faq",
      "blog_index",
      "templates_hub",
      "contact",
      "terms",
      "compare_detail",
      "template_detail",
      "use_case_detail",
    ]);
    // Verify 3-way disjointness across detail slug allowlists
    const compSlugSet = new Set<string>(COMPARISON_SLUGS);
    const tplSlugSet = new Set<string>(TEMPLATE_SLUGS);
    for (const slug of USE_CASE_SLUGS) {
      expect(compSlugSet.has(slug)).toBe(false);
      expect(tplSlugSet.has(slug)).toBe(false);
    }
    for (const slug of TEMPLATE_SLUGS) {
      expect(compSlugSet.has(slug)).toBe(false);
    }
    expect(FREE_VS_PRO_MATRIX_FOCUSES).toEqual(["all", "free", "pro"]);
    expect(FREE_VS_PRO_MATRIX_FOCUS_OPTIONS.map((o) => o.id)).toEqual([
      ...FREE_VS_PRO_MATRIX_FOCUSES,
    ]);
    expect(FREE_VS_PRO_MATRIX_ROWS).toHaveLength(6);

    // Every feature title stays concise (<= 22 chars) for table-fixed 640px layout
    for (const row of FREE_VS_PRO_MATRIX_ROWS) {
      expect(row.feature.length).toBeLessThanOrEqual(22);
    }

    // Row 1 & Row 2 parity: collapsible sections, scheduled links, custom branding & QR are on BOTH Free and Pro
    const linksRow = FREE_VS_PRO_MATRIX_ROWS.find((r) => r.id === "links");
    const themesRow = FREE_VS_PRO_MATRIX_ROWS.find((r) => r.id === "themes");
    expect(linksRow?.freeValue).toContain(`${FREE_LINK_LIMIT} base links`);
    expect(linksRow?.freeValue).toContain(`+${MAX_REFERRAL_BONUS_LINKS}`);
    expect(linksRow?.freeValue.toLowerCase()).toContain("collapsible sections");
    expect(linksRow?.freeValue.toLowerCase()).toContain("scheduled links");
    expect(linksRow?.proValue.toLowerCase()).toContain("unlimited links");
    expect(linksRow?.proValue.toLowerCase()).toContain("collapsible sections");
    expect(linksRow?.proValue).toContain(PLAN_CATALOG.premium.price.annual);

    expect(themesRow?.freeValue).toContain(`${BUILT_IN_THEMES.length} dark themes`);
    expect(themesRow?.freeValue).toContain(`${LINK_TEMPLATES.length} one-click templates`);
    expect(themesRow?.freeValue.toLowerCase()).toContain("custom branding");
    expect(themesRow?.freeValue.toLowerCase()).toContain("qr sharing");
    expect(themesRow?.proValue.toLowerCase()).toContain("custom branding");
    expect(themesRow?.proValue.toLowerCase()).toContain("qr sharing");

    const proSavings = computePlanAnnualSavings("pro");

    for (const surface of FREE_VS_PRO_MATRIX_SURFACES) {
      const preset = getFreeVsProMatrixPreset(surface);
      expect(preset.surface).toBe(surface);
      expect(preset.anchorId).toBe(
        surface === "faq"
          ? "faq-pro-matrix"
          : surface === "blog_index"
            ? "blog-index-pro-matrix"
            : surface === "templates_hub"
              ? "templates-hub-pro-matrix"
              : surface === "contact"
                ? "contact-pro-matrix"
                : surface === "terms"
                  ? "terms-pro-matrix"
                  : surface === "compare_detail"
                    ? "compare-detail-pro-matrix"
                    : surface === "template_detail"
                      ? "template-detail-pro-matrix"
                      : "use-case-detail-pro-matrix",
      );
      expect(preset.layout).toBe(surface);
      if (
        surface === "terms" ||
        surface === "compare_detail" ||
        surface === "template_detail" ||
        surface === "use_case_detail"
      ) {
        expect(preset.eyebrow.length).toBeLessThanOrEqual(45);
      }

      for (const focus of FREE_VS_PRO_MATRIX_FOCUSES) {
        for (const billingInterval of PLAN_FIT_BILLING_INTERVALS) {
          const result = evaluateFreeVsProMatrix({ surface, focus, billingInterval });
          const expectedPrice =
            billingInterval === "annual"
              ? PLAN_CATALOG.pro.price.annual
              : PLAN_CATALOG.pro.price.month;

          expect(result.focus).toBe(focus);
          expect(result.billingInterval).toBe(billingInterval);
          expect(result.freePriceDisplay).toBe(`${formatCentsUsd(0)}/mo`);
          expect(result.activePriceDisplay).toBe(expectedPrice);
          expect(result.proCadenceSubline).toBe(
            billingInterval === "annual" ? "billed annually" : "billed monthly",
          );
          expect(result.cadenceDetailText.length).toBeLessThanOrEqual(90);
          expect(result.focusSummaryText.length).toBeLessThanOrEqual(145);
          expect(result.cadenceDetailText).toContain(proSavings.annualSavingsDisplay);
          expect(result.cadenceDetailText).toContain(`${proSavings.savingsPercent}%`);
          expect(result.proMaxFootnote).toContain(PLAN_CATALOG.promax.price.annual);
          expect(result.proMaxFootnote).toContain(PLAN_CATALOG.promax.price.month);

          const serialized = JSON.stringify(result).toLowerCase();
          for (const token of FORBIDDEN_MATRIX_AND_PREVIEW_TOKENS) {
            expect(serialized, `${surface}/${focus} must not contain "${token}"`).not.toContain(
              token,
            );
          }
        }
      }
    }
  });

  test("defeats prototype pollution and non-string runtime inputs in matrix & compare_hub pricing href builders", () => {
    for (const badKey of ["__proto__", "constructor", "toString", "valueOf", "hasOwnProperty"]) {
      const preset = getFreeVsProMatrixPreset(badKey as never);
      expect(preset.surface).toBe("faq");
      const evalResult = evaluateFreeVsProMatrix({
        surface: badKey as never,
        focus: badKey as never,
      });
      expect(evalResult.preset.surface).toBe("faq");
      expect(evalResult.focus).toBe("all");
      expect(buildFreeVsProMatrixPricingHref(badKey, "pricing")).toBe("/pricing");
      expect(buildFreeVsProMatrixPricingHref(badKey, "plan-fit-estimator")).toBe(
        "/pricing#plan-fit-estimator",
      );
      expect(buildProConversionPreviewPricingHref(badKey, "pricing")).toBe("/pricing");
    }

    // Explicit non-string fail-closed checks (must never throw TypeError)
    for (const nonString of [null, undefined, 42, {}, []]) {
      expect(buildFreeVsProMatrixPricingHref(nonString as never, "pricing")).toBe("/pricing");
      expect(buildFreeVsProMatrixPricingHref(nonString as never, "plan-fit-estimator")).toBe(
        "/pricing#plan-fit-estimator",
      );
      expect(buildProConversionPreviewPricingHref(nonString as never, "pricing")).toBe("/pricing");
      expect(buildProConversionPreviewPricingHref(nonString as never, "plan-fit-estimator")).toBe(
        "/pricing#plan-fit-estimator",
      );
      expect(buildMigrationPricingHref(nonString as never)).toBe("/pricing#plan-fit-estimator");
      expect(buildPreviewerPricingHref(nonString as never)).toBe("/pricing#plan-fit-estimator");
    }

    expect(buildFreeVsProMatrixPricingHref("faq", "pricing")).toBe("/pricing?source=faq");
    expect(buildFreeVsProMatrixPricingHref("faq", "plan-fit-estimator")).toBe(
      "/pricing?source=faq#plan-fit-estimator",
    );
    expect(buildFreeVsProMatrixPricingHref("blog_index", "pricing")).toBe(
      "/pricing?source=blog_index",
    );
    expect(buildFreeVsProMatrixPricingHref("templates_hub", "pricing")).toBe(
      "/pricing?source=templates_hub",
    );
    expect(buildFreeVsProMatrixPricingHref("templates_hub", "plan-fit-estimator")).toBe(
      "/pricing?source=templates_hub#plan-fit-estimator",
    );
    expect(buildFreeVsProMatrixPricingHref("contact", "pricing")).toBe("/pricing?source=contact");
    expect(buildFreeVsProMatrixPricingHref("contact", "plan-fit-estimator")).toBe(
      "/pricing?source=contact#plan-fit-estimator",
    );
    expect(buildFreeVsProMatrixPricingHref("terms", "pricing")).toBe("/pricing?source=terms");
    expect(buildFreeVsProMatrixPricingHref("terms", "plan-fit-estimator")).toBe(
      "/pricing?source=terms#plan-fit-estimator",
    );
    expect(buildFreeVsProMatrixPricingHref("compare_detail", "pricing")).toBe(
      "/pricing?source=compare_detail",
    );
    expect(buildFreeVsProMatrixPricingHref("compare_detail", "plan-fit-estimator")).toBe(
      "/pricing?source=compare_detail#plan-fit-estimator",
    );
    expect(buildFreeVsProMatrixPricingHref("template_detail", "pricing")).toBe(
      "/pricing?source=template_detail",
    );
    expect(buildFreeVsProMatrixPricingHref("template_detail", "plan-fit-estimator")).toBe(
      "/pricing?source=template_detail#plan-fit-estimator",
    );
    expect(buildFreeVsProMatrixPricingHref("use_case_detail", "pricing")).toBe(
      "/pricing?source=use_case_detail",
    );
    expect(buildFreeVsProMatrixPricingHref("use_case_detail", "plan-fit-estimator")).toBe(
      "/pricing?source=use_case_detail#plan-fit-estimator",
    );
    expect(buildFreeVsProMatrixPricingHref("https://evil.com", "pricing")).toBe("/pricing");
    expect(buildProConversionPreviewPricingHref("compare_hub", "pricing")).toBe(
      "/pricing?source=compare_hub",
    );
    expect(buildProConversionPreviewPricingHref("compare_hub", "plan-fit-estimator")).toBe(
      "/pricing?source=compare_hub#plan-fit-estimator",
    );
    expect(buildProConversionPreviewPricingHref("use_cases_hub", "pricing")).toBe(
      "/pricing?source=use_cases_hub",
    );
    expect(buildProConversionPreviewPricingHref("use_cases_hub", "plan-fit-estimator")).toBe(
      "/pricing?source=use_cases_hub#plan-fit-estimator",
    );
    expect(buildProConversionPreviewPricingHref("advertising", "pricing")).toBe(
      "/pricing?source=advertising",
    );
    expect(buildProConversionPreviewPricingHref("advertising", "plan-fit-estimator")).toBe(
      "/pricing?source=advertising#plan-fit-estimator",
    );
    expect(buildProConversionPreviewPricingHref("privacy", "pricing")).toBe(
      "/pricing?source=privacy",
    );
    expect(buildProConversionPreviewPricingHref("privacy", "plan-fit-estimator")).toBe(
      "/pricing?source=privacy#plan-fit-estimator",
    );

    const compareHubEval = evaluateProConversionPreview({ surface: "compare_hub" });
    expect(compareHubEval.preset.anchorId).toBe("compare-hub-handle-preview");
    expect(compareHubEval.preset.bookingHeading.length).toBeLessThanOrEqual(36);
    expect(compareHubEval.preset.reviewQuote.length).toBeLessThanOrEqual(105);
    for (const label of compareHubEval.preset.sampleLinks) {
      expect(label.length).toBeLessThanOrEqual(32);
    }
  });
});

describe("Closed-allowlist zero-PII telemetry for #faq-pro-matrix, #blog-index-pro-matrix, #compare-hub-handle-preview & new SEO slugs", () => {
  test("emits strictly 6-key snake_case payloads for free_vs_pro_matrix_* and accepts compare_hub, koji & real-estate-agent-bio-hub", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    // Interaction and CTA action allowlists must be strictly disjoint
    const interactionSet = new Set<string>(FREE_VS_PRO_MATRIX_ACTIONS);
    for (const ctaAction of FREE_VS_PRO_MATRIX_CTA_ACTIONS) {
      expect(interactionSet.has(ctaAction)).toBe(false);
    }

    expect(
      trackFreeVsProMatrixInteracted({
        surface: "faq",
        focus: "pro",
        billingInterval: "month",
        action: "focus_selected",
        hasCustomHandle: true,
        hasRef: false,
        ...({ handle: "secret_agent_handle", email: "agent@example.com" } as object),
      }),
    ).toBe(true);

    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "blog_index",
        focus: "free",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@private_handle" } as object),
      }),
    ).toBe(true);

    // Reject cross-event action leakage, prototype-inherited records, arrays, null, unknown enums & non-booleans
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "faq",
        focus: "all",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "blog_index",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);

    const protoPayload = Object.create({
      surface: "faq",
      focus: "all",
      billingInterval: "annual",
      action: "billing_toggled",
      hasCustomHandle: false,
      hasRef: false,
    });
    expect(trackFreeVsProMatrixInteracted(protoPayload)).toBe(false);
    expect(trackFreeVsProMatrixCtaClicked(protoPayload)).toBe(false);
    expect(trackFreeVsProMatrixInteracted(null as never)).toBe(false);
    expect(trackFreeVsProMatrixInteracted([] as never)).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "pricing",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "faq",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: "yes" as unknown as boolean,
        hasRef: false,
      }),
    ).toBe(false);

    // Allowlist regression coverage for new surface & 2 new SEO slugs
    expect(
      trackProConversionPreviewInteracted({
        surface: "compare_hub",
        capability: "links_domain",
        billingInterval: "annual",
        action: "capability_selected",
        hasCustomHandle: true,
        hasRef: false,
        ...({ handle: "compare_secret_handle" } as object),
      }),
    ).toBe(true);
    expect(
      trackProConversionPreviewCtaClicked({
        surface: "compare_hub",
        capability: "booking",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: true,
        hasRef: true,
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "koji",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "real-estate-agent-bio-hub",
        themeSlug: "mocha",
        recommendedTier: "free",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(true);

    // Allowlist regression coverage for new hub surfaces & +2 SEO slugs (hoo-be, hair-stylist-salon-booking-bio)
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "templates_hub",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({ handle: "templates_secret_handle", email: "stylist@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "templates_hub",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@salon_private" } as object),
      }),
    ).toBe(true);
    expect(
      trackProConversionPreviewInteracted({
        surface: "use_cases_hub",
        capability: "booking",
        billingInterval: "annual",
        action: "capability_selected",
        hasCustomHandle: true,
        hasRef: false,
        ...({ handle: "use_cases_secret_handle" } as object),
      }),
    ).toBe(true);
    expect(
      trackProConversionPreviewCtaClicked({
        surface: "use_cases_hub",
        capability: "reviews",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: true,
        hasRef: true,
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "hoo-be",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "hair-stylist-salon-booking-bio",
        themeSlug: "rosepine",
        recommendedTier: "free",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(true);

    // Allowlist regression coverage for /contact & /advertising surfaces + lnk-bio & tattoo-artist-booking-bio
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "contact",
        focus: "pro",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "contact_secret_handle",
          email: "tattoo@example.com",
          domain: "private.example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "contact",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@ink_private" } as object),
      }),
    ).toBe(true);
    expect(
      trackProConversionPreviewInteracted({
        surface: "advertising",
        capability: "booking",
        billingInterval: "annual",
        action: "capability_selected",
        hasCustomHandle: true,
        hasRef: false,
        ...({ handle: "advertising_secret_handle" } as object),
      }),
    ).toBe(true);
    expect(
      trackProConversionPreviewCtaClicked({
        surface: "advertising",
        capability: "links_domain",
        billingInterval: "month",
        action: "cta_plan_fit",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "lnk-bio",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "tattoo-artist-booking-bio",
        themeSlug: "dracula",
        recommendedTier: "free",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(true);

    // Allowlist regression coverage for /terms & /privacy surfaces + tap-bio & dj-event-booking-bio
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "terms",
        focus: "pro",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "terms_secret_handle",
          email: "dj@example.com",
          phone: "555-0199",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "terms",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@terms_private" } as object),
      }),
    ).toBe(true);
    expect(
      trackProConversionPreviewInteracted({
        surface: "privacy",
        capability: "booking",
        billingInterval: "annual",
        action: "capability_selected",
        hasCustomHandle: true,
        hasRef: false,
        ...({ handle: "privacy_secret_handle", email: "owner@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackProConversionPreviewCtaClicked({
        surface: "privacy",
        capability: "links_domain",
        billingInterval: "month",
        action: "cta_plan_fit",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "tap-bio",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "dj-event-booking-bio",
        themeSlug: "tokyo",
        recommendedTier: "free",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(true);

    // Allowlist & zero-PII regression coverage for /compare/bio-site & /templates/wedding-planner-booking-bio
    expect(
      trackMigrationChecklistInteracted({
        competitor: "bio-site",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "biosite_secret_handle",
          email: "planner@example.com",
          phone: "555-0142",
          domain: "private-wedding.example",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "bio-site",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@biosite_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "wedding-planner-booking-bio",
        themeSlug: "rosepine",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "wedding_secret_handle",
          email: "bride@example.com",
          phone: "555-0188",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "wedding-planner-booking-bio",
        themeSlug: "mocha",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@wedding_private_draft", domain: "secret-events.example" } as object),
      }),
    ).toBe(true);

    // Allowlist & zero-PII regression coverage for compare_detail + /compare/snipfeed & /templates/esthetician-medspa-booking-bio
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "snipfeed",
        focus: "pro",
        billingInterval: "month",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "snipfeed_secret_handle",
          email: "esthetician@example.com",
          phone: "555-0197",
          query: "?utm_email=bad",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "linktree",
        focus: "all",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@switcher_private_draft", domain: "secret-spa.example" } as object),
      }),
    ).toBe(true);

    // Negative allowlist checks: compare_detail requires valid allowlisted comparisonSlug; other surfaces reject it
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    for (const badSlug of [
      "unknown-competitor",
      "snipfeed?email=bad@example.com",
      "__proto__",
      "constructor",
      "",
      null,
      123,
    ]) {
      expect(
        trackFreeVsProMatrixInteracted({
          surface: "compare_detail",
          comparisonSlug: badSlug as string,
          focus: "all",
          billingInterval: "annual",
          action: "focus_selected",
          hasCustomHandle: false,
          hasRef: false,
        }),
      ).toBe(false);
      expect(
        trackFreeVsProMatrixCtaClicked({
          surface: "compare_detail",
          comparisonSlug: badSlug as string,
          focus: "all",
          billingInterval: "annual",
          action: "cta_register",
          hasCustomHandle: false,
          hasRef: false,
        }),
      ).toBe(false);
    }
    const protoSlugPayload = Object.assign(Object.create({ comparisonSlug: "snipfeed" }), {
      surface: "compare_detail",
      focus: "pro",
      billingInterval: "annual",
      action: "billing_toggled",
      hasCustomHandle: false,
      hasRef: false,
    });
    expect(trackFreeVsProMatrixInteracted(protoSlugPayload)).toBe(false);
    expect(trackFreeVsProMatrixCtaClicked(protoSlugPayload)).toBe(false);

    for (const nonCompareSurface of [
      "faq",
      "blog_index",
      "templates_hub",
      "contact",
      "terms",
      "template_detail",
      "use_case_detail",
    ]) {
      for (const straySlug of ["linktree", "", null]) {
        expect(
          trackFreeVsProMatrixInteracted({
            surface: nonCompareSurface,
            comparisonSlug: straySlug as string,
            ...(nonCompareSurface === "template_detail"
              ? { templateSlug: "nail-tech-lash-studio-booking-bio" }
              : nonCompareSurface === "use_case_detail"
                ? { useCaseSlug: "consultants" }
                : {}),
            focus: "all",
            billingInterval: "annual",
            action: "billing_toggled",
            hasCustomHandle: false,
            hasRef: false,
          }),
        ).toBe(false);
        expect(
          trackFreeVsProMatrixCtaClicked({
            surface: nonCompareSurface,
            comparisonSlug: straySlug as string,
            ...(nonCompareSurface === "template_detail"
              ? { templateSlug: "nail-tech-lash-studio-booking-bio" }
              : nonCompareSurface === "use_case_detail"
                ? { useCaseSlug: "consultants" }
                : {}),
            focus: "all",
            billingInterval: "annual",
            action: "cta_pricing",
            hasCustomHandle: false,
            hasRef: false,
          }),
        ).toBe(false);
      }
    }

    // Allowlist & zero-PII regression coverage for template_detail + /compare/pillar & /templates/nail-tech-lash-studio-booking-bio
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "nail-tech-lash-studio-booking-bio",
        focus: "pro",
        billingInterval: "month",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "nail_lash_secret_handle",
          email: "lash@example.com",
          phone: "555-0194",
          query: "?utm_email=bad",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "consultant-booking-page",
        focus: "all",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@template_private_draft", domain: "secret-nails.example" } as object),
      }),
    ).toBe(true);

    // Negative allowlist checks: template_detail requires allowlisted templateSlug; other surfaces & compare_detail reject it
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    for (const badTemplateSlug of [
      "unknown-blueprint",
      "nail-tech-lash-studio-booking-bio?email=bad@example.com",
      "__proto__",
      "constructor",
      "",
      null,
      123,
    ]) {
      expect(
        trackFreeVsProMatrixInteracted({
          surface: "template_detail",
          templateSlug: badTemplateSlug as string,
          focus: "all",
          billingInterval: "annual",
          action: "focus_selected",
          hasCustomHandle: false,
          hasRef: false,
        }),
      ).toBe(false);
      expect(
        trackFreeVsProMatrixCtaClicked({
          surface: "template_detail",
          templateSlug: badTemplateSlug as string,
          focus: "all",
          billingInterval: "annual",
          action: "cta_register",
          hasCustomHandle: false,
          hasRef: false,
        }),
      ).toBe(false);
    }
    const protoTemplateSlugPayload = Object.assign(
      Object.create({ templateSlug: "nail-tech-lash-studio-booking-bio" }),
      {
        surface: "template_detail",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      },
    );
    expect(trackFreeVsProMatrixInteracted(protoTemplateSlugPayload)).toBe(false);
    expect(trackFreeVsProMatrixCtaClicked(protoTemplateSlugPayload)).toBe(false);

    for (const nonTemplateSurface of [
      "faq",
      "blog_index",
      "templates_hub",
      "contact",
      "terms",
      "compare_detail",
      "use_case_detail",
    ]) {
      for (const strayTemplateSlug of ["nail-tech-lash-studio-booking-bio", "", null]) {
        expect(
          trackFreeVsProMatrixInteracted({
            surface: nonTemplateSurface,
            ...(nonTemplateSurface === "compare_detail"
              ? { comparisonSlug: "pillar" }
              : nonTemplateSurface === "use_case_detail"
                ? { useCaseSlug: "consultants" }
                : {}),
            templateSlug: strayTemplateSlug as string,
            focus: "all",
            billingInterval: "annual",
            action: "billing_toggled",
            hasCustomHandle: false,
            hasRef: false,
          }),
        ).toBe(false);
        expect(
          trackFreeVsProMatrixCtaClicked({
            surface: nonTemplateSurface,
            ...(nonTemplateSurface === "compare_detail"
              ? { comparisonSlug: "pillar" }
              : nonTemplateSurface === "use_case_detail"
                ? { useCaseSlug: "consultants" }
                : {}),
            templateSlug: strayTemplateSlug as string,
            focus: "all",
            billingInterval: "annual",
            action: "cta_pricing",
            hasCustomHandle: false,
            hasRef: false,
          }),
        ).toBe(false);
      }
    }

    // Allowlist & zero-PII regression coverage for use_case_detail + /compare/pensight & /templates/barber-shop-booking-bio
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "consultants",
        focus: "pro",
        billingInterval: "month",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "use_case_secret_handle",
          email: "advisor@example.com",
          phone: "555-0177",
          query: "?utm_email=bad",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "local-businesses",
        focus: "all",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@use_case_private_draft", domain: "secret-barber.example" } as object),
      }),
    ).toBe(true);

    // Negative allowlist checks: use_case_detail requires allowlisted useCaseSlug; all other surfaces & detail surfaces reject it
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    for (const badUseCaseSlug of [
      "unknown-use-case",
      "consultants?email=bad@example.com",
      "pensight",
      "zaap",
      "komi",
      "solo-to",
      "hopp",
      "direct-me",
      "allmylinks",
      "liinks",
      "flowcode",
      "bitly",
      "uniqode",
      "hihello",
      "popl",
      "blinq",
      "dot-card",
      "linq",
      "mobilo",
      "barber-shop-booking-bio",
      "massage-therapist-wellness-booking-bio",
      "florist-event-design-booking-bio",
      "interior-designer-staging-booking-bio",
      "personal-chef-catering-booking-bio",
      "tutor-music-teacher-booking-bio",
      "pet-groomer-trainer-booking-bio",
      "auto-detailer-mobile-wash-booking-bio",
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "house-cleaning-maid-service-quote-bio",
      "hvac-plumbing-electrical-service-bio",
      "pool-pest-exterior-service-bio",
      "moving-junk-removal-delivery-bio",
      "notary-mobile-signing-agent-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "insurance-broker-financial-advisor-bio",
      "__proto__",
      "constructor",
      "",
      null,
      123,
    ]) {
      expect(
        trackFreeVsProMatrixInteracted({
          surface: "use_case_detail",
          useCaseSlug: badUseCaseSlug as string,
          focus: "all",
          billingInterval: "annual",
          action: "focus_selected",
          hasCustomHandle: false,
          hasRef: false,
        }),
      ).toBe(false);
      expect(
        trackFreeVsProMatrixCtaClicked({
          surface: "use_case_detail",
          useCaseSlug: badUseCaseSlug as string,
          focus: "all",
          billingInterval: "annual",
          action: "cta_register",
          hasCustomHandle: false,
          hasRef: false,
        }),
      ).toBe(false);
    }
    const protoUseCaseSlugPayload = Object.assign(Object.create({ useCaseSlug: "consultants" }), {
      surface: "use_case_detail",
      focus: "pro",
      billingInterval: "annual",
      action: "billing_toggled",
      hasCustomHandle: false,
      hasRef: false,
    });
    expect(trackFreeVsProMatrixInteracted(protoUseCaseSlugPayload)).toBe(false);
    expect(trackFreeVsProMatrixCtaClicked(protoUseCaseSlugPayload)).toBe(false);

    for (const nonUseCaseSurface of [
      "faq",
      "blog_index",
      "templates_hub",
      "contact",
      "terms",
      "compare_detail",
      "template_detail",
    ]) {
      for (const strayUseCaseSlug of ["consultants", "", null]) {
        expect(
          trackFreeVsProMatrixInteracted({
            surface: nonUseCaseSurface,
            ...(nonUseCaseSurface === "compare_detail"
              ? { comparisonSlug: "pensight" }
              : nonUseCaseSurface === "template_detail"
                ? { templateSlug: "barber-shop-booking-bio" }
                : {}),
            useCaseSlug: strayUseCaseSlug as string,
            focus: "all",
            billingInterval: "annual",
            action: "billing_toggled",
            hasCustomHandle: false,
            hasRef: false,
          }),
        ).toBe(false);
        expect(
          trackFreeVsProMatrixCtaClicked({
            surface: nonUseCaseSurface,
            ...(nonUseCaseSurface === "compare_detail"
              ? { comparisonSlug: "pensight" }
              : nonUseCaseSurface === "template_detail"
                ? { templateSlug: "barber-shop-booking-bio" }
                : {}),
            useCaseSlug: strayUseCaseSlug as string,
            focus: "all",
            billingInterval: "annual",
            action: "cta_pricing",
            hasCustomHandle: false,
            hasRef: false,
          }),
        ).toBe(false);
      }
    }

    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "zaap",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({ handle: "zaap_matrix_secret", email: "zaap-switcher@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "zaap",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@zaap_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "massage-therapist-wellness-booking-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "massage_matrix_secret", email: "massage@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "massage-therapist-wellness-booking-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@massage_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "beauty-and-grooming-pros",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "beauty_matrix_secret", email: "beauty@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "beauty-and-grooming-pros",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@beauty_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across new slugs
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "zaap",
        useCaseSlug: "beauty-and-grooming-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "massage-therapist-wellness-booking-bio",
        comparisonSlug: "zaap",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "beauty-and-grooming-pros",
        templateSlug: "massage-therapist-wellness-booking-bio",
        focus: "all",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "zaap",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "zaap_checklist_secret",
          email: "zaap-creator@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "zaap",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@zaap_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "massage-therapist-wellness-booking-bio",
        themeSlug: "macchiato",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "massage_studio_secret_handle",
          email: "bodywork@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "massage-therapist-wellness-booking-bio",
        themeSlug: "frappe",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@massage_private_draft", domain: "secret-haven.example" } as object),
      }),
    ).toBe(true);

    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "komi",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({ handle: "komi_matrix_secret", email: "komi-switcher@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "komi",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@komi_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "florist-event-design-booking-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "florist_matrix_secret", email: "florist@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "florist-event-design-booking-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@florist_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "event-and-wedding-pros",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "events_matrix_secret", email: "events@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "event-and-wedding-pros",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@events_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across komi / florist / event-and-wedding-pros
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "komi",
        useCaseSlug: "event-and-wedding-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "florist-event-design-booking-bio",
        comparisonSlug: "komi",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "event-and-wedding-pros",
        templateSlug: "florist-event-design-booking-bio",
        focus: "all",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "komi",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "komi_checklist_secret",
          email: "komi-artist@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "komi",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@komi_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "florist-event-design-booking-bio",
        themeSlug: "rosepine",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "florist_studio_secret_handle",
          email: "stems@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "florist-event-design-booking-bio",
        themeSlug: "macchiato",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@florist_private_draft", domain: "secret-petal.example" } as object),
      }),
    ).toBe(true);

    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "solo-to",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({ handle: "soloto_matrix_secret", email: "soloto-switcher@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "solo-to",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@soloto_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "interior-designer-staging-booking-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "interior_matrix_secret", email: "interiors@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "interior-designer-staging-booking-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@interior_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "fitness-and-wellness-coaches",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "fitness_matrix_secret", email: "fitness@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "fitness-and-wellness-coaches",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@fitness_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across solo-to / interior-designer / fitness-and-wellness-coaches
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "solo-to",
        useCaseSlug: "fitness-and-wellness-coaches",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "interior-designer-staging-booking-bio",
        comparisonSlug: "solo-to",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "fitness-and-wellness-coaches",
        templateSlug: "interior-designer-staging-booking-bio",
        focus: "all",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "solo-to",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "soloto_checklist_secret",
          email: "soloto-creator@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "solo-to",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@soloto_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "interior-designer-staging-booking-bio",
        themeSlug: "mocha",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "interior_studio_secret_handle",
          email: "staging@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "interior-designer-staging-booking-bio",
        themeSlug: "rosepine",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@interior_private_draft", domain: "secret-linen.example" } as object),
      }),
    ).toBe(true);

    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "hopp",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({ handle: "hopp_matrix_secret", email: "hopp-switcher@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "hopp",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@hopp_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "personal-chef-catering-booking-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "chef_matrix_secret", email: "chef@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "personal-chef-catering-booking-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@chef_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "home-and-design-pros",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "homedesign_matrix_secret", email: "homedesign@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "home-and-design-pros",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@homedesign_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across hopp / personal-chef-catering / home-and-design-pros
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "hopp",
        useCaseSlug: "home-and-design-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "personal-chef-catering-booking-bio",
        comparisonSlug: "hopp",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "home-and-design-pros",
        templateSlug: "personal-chef-catering-booking-bio",
        focus: "all",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "hopp",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "hopp_checklist_secret",
          email: "hopp-creator@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "hopp",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@hopp_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "personal-chef-catering-booking-bio",
        themeSlug: "rosepine",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "chef_studio_secret_handle",
          email: "catering@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "personal-chef-catering-booking-bio",
        themeSlug: "tomorrow",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@chef_private_draft", domain: "secret-hearth.example" } as object),
      }),
    ).toBe(true);

    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "direct-me",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({ handle: "directme_matrix_secret", email: "directme-switcher@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "direct-me",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@directme_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "tutor-music-teacher-booking-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "tutor_matrix_secret", email: "tutor@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "tutor-music-teacher-booking-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@tutor_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "educators-and-tutors",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "educators_matrix_secret", email: "educators@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "educators-and-tutors",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@educators_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across direct-me / tutor-music-teacher / educators-and-tutors
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "direct-me",
        useCaseSlug: "educators-and-tutors",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "tutor-music-teacher-booking-bio",
        comparisonSlug: "direct-me",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "educators-and-tutors",
        templateSlug: "tutor-music-teacher-booking-bio",
        focus: "all",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "direct-me",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "directme_checklist_secret",
          email: "directme-creator@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "direct-me",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@directme_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "tutor-music-teacher-booking-bio",
        themeSlug: "tokyo",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "tutor_studio_secret_handle",
          email: "lessons@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "tutor-music-teacher-booking-bio",
        themeSlug: "frappe",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@tutor_private_draft", domain: "secret-cadence.example" } as object),
      }),
    ).toBe(true);

    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "allmylinks",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "allmylinks_matrix_secret",
          email: "allmylinks-switcher@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "allmylinks",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@allmylinks_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "pet-groomer-trainer-booking-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "petgroomer_matrix_secret", email: "petgroomer@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "pet-groomer-trainer-booking-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@petgroomer_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "pet-and-animal-pros",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "petpros_matrix_secret", email: "petpros@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "pet-and-animal-pros",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@petpros_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across allmylinks / pet-groomer-trainer / pet-and-animal-pros
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "allmylinks",
        useCaseSlug: "pet-and-animal-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "pet-groomer-trainer-booking-bio",
        comparisonSlug: "allmylinks",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "pet-and-animal-pros",
        templateSlug: "pet-groomer-trainer-booking-bio",
        focus: "all",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "allmylinks",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "allmylinks_checklist_secret",
          email: "allmylinks-creator@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "allmylinks",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@allmylinks_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "pet-groomer-trainer-booking-bio",
        themeSlug: "macchiato",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "pet_studio_secret_handle",
          email: "groomer@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "pet-groomer-trainer-booking-bio",
        themeSlug: "mocha",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@pet_private_draft", domain: "secret-coatpaw.example" } as object),
      }),
    ).toBe(true);

    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "liinks",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "liinks_matrix_secret",
          email: "liinks-switcher@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "liinks",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@liinks_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "auto-detailer-mobile-wash-booking-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "autodetail_matrix_secret", email: "autodetail@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "auto-detailer-mobile-wash-booking-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@autodetail_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "auto-and-mobile-pros",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "autopros_matrix_secret", email: "autopros@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "auto-and-mobile-pros",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@autopros_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across liinks / auto-detailer-mobile-wash / auto-and-mobile-pros
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "liinks",
        useCaseSlug: "auto-and-mobile-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "auto-detailer-mobile-wash-booking-bio",
        comparisonSlug: "liinks",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "auto-and-mobile-pros",
        templateSlug: "auto-detailer-mobile-wash-booking-bio",
        focus: "all",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "liinks",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "liinks_checklist_secret",
          email: "liinks-creator@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "liinks",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@liinks_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "auto-detailer-mobile-wash-booking-bio",
        themeSlug: "monokai",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "auto_shop_secret_handle",
          email: "detailer@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "auto-detailer-mobile-wash-booking-bio",
        themeSlug: "tokyo",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@auto_private_draft", domain: "secret-apexdetail.example" } as object),
      }),
    ).toBe(true);

    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "flowcode",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "flowcode_matrix_secret",
          email: "flowcode-switcher@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "flowcode",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@flowcode_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "handyman-pressure-washing-booking-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "handyman_matrix_secret", email: "handyman@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "handyman-pressure-washing-booking-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@handyman_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "trades-and-home-service-pros",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "tradespros_matrix_secret", email: "tradespros@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "trades-and-home-service-pros",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@tradespros_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across flowcode / handyman-pressure-washing / trades-and-home-service-pros
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "flowcode",
        useCaseSlug: "trades-and-home-service-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "handyman-pressure-washing-booking-bio",
        comparisonSlug: "flowcode",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "trades-and-home-service-pros",
        templateSlug: "handyman-pressure-washing-booking-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "flowcode",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "flowcode_checklist_secret",
          email: "flowcode-qr@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "flowcode",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@flowcode_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "handyman-pressure-washing-booking-bio",
        themeSlug: "tomorrow",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "trades_shop_secret_handle",
          email: "trades-pro@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "handyman-pressure-washing-booking-bio",
        themeSlug: "one",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@trades_private_draft", domain: "secret-ridgetrades.example" } as object),
      }),
    ).toBe(true);

    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "bitly",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "bitly_matrix_secret",
          email: "bitly-switcher@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "bitly",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@bitly_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "lawn-care-landscaping-quote-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "lawncare_matrix_secret", email: "lawncare@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "lawn-care-landscaping-quote-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@lawncare_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "lawn-care-and-landscaping-pros",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "lawnpros_matrix_secret", email: "lawnpros@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "lawn-care-and-landscaping-pros",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@lawnpros_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across bitly / lawn-care-landscaping-quote-bio / lawn-care-and-landscaping-pros
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "bitly",
        useCaseSlug: "lawn-care-and-landscaping-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "lawn-care-landscaping-quote-bio",
        comparisonSlug: "bitly",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "lawn-care-and-landscaping-pros",
        templateSlug: "lawn-care-landscaping-quote-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "bitly",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "bitly_checklist_secret",
          email: "bitly-short@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "bitly",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@bitly_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "lawn-care-landscaping-quote-bio",
        themeSlug: "frappe",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "lawn_shop_secret_handle",
          email: "lawn-pro@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "lawn-care-landscaping-quote-bio",
        themeSlug: "macchiato",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@lawn_private_draft", domain: "secret-turfcraft.example" } as object),
      }),
    ).toBe(true);

    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "uniqode",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "uniqode_matrix_secret",
          email: "uniqode-switcher@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "uniqode",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@uniqode_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "house-cleaning-maid-service-quote-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "cleaning_matrix_secret", email: "cleaning@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "house-cleaning-maid-service-quote-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@cleaning_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "cleaning-and-home-organization-pros",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "cleanpros_matrix_secret", email: "cleanpros@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "cleaning-and-home-organization-pros",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@cleanpros_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across uniqode / house-cleaning-maid-service-quote-bio / cleaning-and-home-organization-pros
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "uniqode",
        useCaseSlug: "cleaning-and-home-organization-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "house-cleaning-maid-service-quote-bio",
        comparisonSlug: "uniqode",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "cleaning-and-home-organization-pros",
        templateSlug: "house-cleaning-maid-service-quote-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "uniqode",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "uniqode_checklist_secret",
          email: "uniqode-qr@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "uniqode",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@uniqode_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "house-cleaning-maid-service-quote-bio",
        themeSlug: "macchiato",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "cleaning_shop_secret_handle",
          email: "cleaning-pro@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "house-cleaning-maid-service-quote-bio",
        themeSlug: "frappe",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@cleaning_private_draft", domain: "secret-freshsweep.example" } as object),
      }),
    ).toBe(true);

    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "hihello",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "hihello_matrix_secret",
          email: "hihello-switcher@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "hihello",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@hihello_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "hvac-plumbing-electrical-service-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "hvac_matrix_secret", email: "hvac-pro@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "hvac-plumbing-electrical-service-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@hvac_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "home-maintenance-and-recurring-service-pros",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "homecare_matrix_secret", email: "homecare@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "home-maintenance-and-recurring-service-pros",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@homecare_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across hihello / hvac-plumbing-electrical-service-bio / home-maintenance-and-recurring-service-pros
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "hihello",
        useCaseSlug: "home-maintenance-and-recurring-service-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "hvac-plumbing-electrical-service-bio",
        comparisonSlug: "hihello",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "home-maintenance-and-recurring-service-pros",
        templateSlug: "hvac-plumbing-electrical-service-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "hihello",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "hihello_checklist_secret",
          email: "hihello-cards@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "hihello",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@hihello_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "hvac-plumbing-electrical-service-bio",
        themeSlug: "tokyo",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "hvac_shop_secret_handle",
          email: "volt-pro@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "hvac-plumbing-electrical-service-bio",
        themeSlug: "tomorrow",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@hvac_private_draft", domain: "secret-voltair.example" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "popl",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "popl_matrix_secret",
          email: "popl-switcher@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "popl",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@popl_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "pool-pest-exterior-service-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "poolpest_matrix_secret", email: "poolpest-pro@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "pool-pest-exterior-service-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@poolpest_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "mobile-and-field-service-pros",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "fieldroute_matrix_secret", email: "fieldroute@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "mobile-and-field-service-pros",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@fieldroute_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across popl / pool-pest-exterior-service-bio / mobile-and-field-service-pros
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "popl",
        useCaseSlug: "mobile-and-field-service-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "pool-pest-exterior-service-bio",
        comparisonSlug: "popl",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "mobile-and-field-service-pros",
        templateSlug: "pool-pest-exterior-service-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "popl",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "popl_checklist_secret",
          email: "popl-nfc@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "popl",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@popl_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "pool-pest-exterior-service-bio",
        themeSlug: "one",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "poolpest_shop_secret_handle",
          email: "clear-route-pro@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "pool-pest-exterior-service-bio",
        themeSlug: "frappe",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@poolpest_private_draft", domain: "secret-clearroute.example" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "blinq",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "blinq_matrix_secret",
          email: "blinq-switcher@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "blinq",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@blinq_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "moving-junk-removal-delivery-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "moving_matrix_secret", email: "moving-pro@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "moving-junk-removal-delivery-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@moving_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "moving-hauling-and-delivery-pros",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "localhaul_matrix_secret", email: "localhaul@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "moving-hauling-and-delivery-pros",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@localhaul_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across blinq / moving-junk-removal-delivery-bio / moving-hauling-and-delivery-pros
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "blinq",
        useCaseSlug: "moving-hauling-and-delivery-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "moving-junk-removal-delivery-bio",
        comparisonSlug: "blinq",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "moving-hauling-and-delivery-pros",
        templateSlug: "moving-junk-removal-delivery-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "blinq",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "blinq_checklist_secret",
          email: "blinq-cards@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "blinq",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@blinq_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "moving-junk-removal-delivery-bio",
        themeSlug: "monokai",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "moving_shop_secret_handle",
          email: "haul-move-pro@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "moving-junk-removal-delivery-bio",
        themeSlug: "tomorrow",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@moving_private_draft", domain: "secret-haulmove.example" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "dot-card",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "dotcard_matrix_secret",
          email: "dotcard-switcher@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "dot-card",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@dotcard_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "notary-mobile-signing-agent-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "notary_matrix_secret", email: "notary-pro@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "notary-mobile-signing-agent-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@notary_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "notaries-and-mobile-signing-pros",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "mobilenotary_matrix_secret", email: "mobilenotary@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "notaries-and-mobile-signing-pros",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@mobilenotary_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across dot-card / notary-mobile-signing-agent-bio / notaries-and-mobile-signing-pros
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "dot-card",
        useCaseSlug: "notaries-and-mobile-signing-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "notary-mobile-signing-agent-bio",
        comparisonSlug: "dot-card",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "notaries-and-mobile-signing-pros",
        templateSlug: "notary-mobile-signing-agent-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "dot-card",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "dotcard_checklist_secret",
          email: "dotcard-cards@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "dot-card",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@dotcard_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "notary-mobile-signing-agent-bio",
        themeSlug: "tomorrow",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "notary_shop_secret_handle",
          email: "notary-signing-pro@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "notary-mobile-signing-agent-bio",
        themeSlug: "mocha",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@notary_private_draft", domain: "secret-notarypro.example" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "linq",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "linq_matrix_secret",
          email: "linq-switcher@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "linq",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@linq_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "bookkeeper-tax-prep-cpa-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({ handle: "bookkeeper_matrix_secret", email: "bookkeeper-pro@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "bookkeeper-tax-prep-cpa-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@bookkeeper_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "bookkeepers-and-tax-pros",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "taxpro_matrix_secret", email: "taxpro@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "bookkeepers-and-tax-pros",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@taxpro_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across linq / bookkeeper-tax-prep-cpa-bio / bookkeepers-and-tax-pros
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "linq",
        useCaseSlug: "bookkeepers-and-tax-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "bookkeeper-tax-prep-cpa-bio",
        comparisonSlug: "linq",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "bookkeepers-and-tax-pros",
        templateSlug: "bookkeeper-tax-prep-cpa-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "faq",
        useCaseSlug: "bookkeepers-and-tax-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "linq",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "linq_checklist_secret",
          email: "linq-cards@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "linq",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@linq_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "bookkeeper-tax-prep-cpa-bio",
        themeSlug: "mocha",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "bookkeeper_shop_secret_handle",
          email: "clearbooks-pro@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "bookkeeper-tax-prep-cpa-bio",
        themeSlug: "tomorrow",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@bookkeeper_private_draft", domain: "secret-clearbooks.example" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "mobilo",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "mobilo_matrix_secret",
          email: "mobilo-switcher@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "compare_detail",
        comparisonSlug: "mobilo",
        focus: "pro",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: true,
        ...({ draft: "@mobilo_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "insurance-broker-financial-advisor-bio",
        focus: "free",
        billingInterval: "annual",
        action: "focus_selected",
        hasCustomHandle: false,
        hasRef: false,
        ...({
          handle: "insurance_matrix_secret",
          email: "insurance-pro@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "template_detail",
        templateSlug: "insurance-broker-financial-advisor-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_pricing",
        hasCustomHandle: true,
        hasRef: false,
        ...({ draft: "@insurance_matrix_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "use_case_detail",
        useCaseSlug: "insurance-and-financial-pros",
        focus: "pro",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: true,
        hasRef: true,
        ...({ handle: "inspro_matrix_secret", email: "inspro@example.com" } as object),
      }),
    ).toBe(true);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "insurance-and-financial-pros",
        focus: "all",
        billingInterval: "month",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
        ...({ draft: "@inspro_matrix_draft" } as object),
      }),
    ).toBe(true);
    // Strict 3-way mutual exclusivity across mobilo / insurance-broker-financial-advisor-bio / insurance-and-financial-pros
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "compare_detail",
        comparisonSlug: "mobilo",
        useCaseSlug: "insurance-and-financial-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "template_detail",
        templateSlug: "insurance-broker-financial-advisor-bio",
        comparisonSlug: "mobilo",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixCtaClicked({
        surface: "use_case_detail",
        useCaseSlug: "insurance-and-financial-pros",
        templateSlug: "insurance-broker-financial-advisor-bio",
        focus: "pro",
        billingInterval: "annual",
        action: "cta_register",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackFreeVsProMatrixInteracted({
        surface: "faq",
        useCaseSlug: "insurance-and-financial-pros",
        focus: "all",
        billingInterval: "annual",
        action: "billing_toggled",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "mobilo",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "mobilo_checklist_secret",
          email: "mobilo-cards@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "mobilo",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@mobilo_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "insurance-broker-financial-advisor-bio",
        themeSlug: "tokyo",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "insurance_shop_secret_handle",
          email: "harborview-pro@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "insurance-broker-financial-advisor-bio",
        themeSlug: "mocha",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@insurance_private_draft", domain: "secret-harborview.example" } as object),
      }),
    ).toBe(true);

    expect(
      trackMigrationChecklistInteracted({
        competitor: "pensight",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "pensight_checklist_secret",
          email: "pensight-coach@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "pensight",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@pensight_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "barber-shop-booking-bio",
        themeSlug: "monokai",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "barber_studio_secret_handle",
          email: "barber@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "barber-shop-booking-bio",
        themeSlug: "tomorrow",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@barber_private_draft", domain: "secret-blade.example" } as object),
      }),
    ).toBe(true);

    expect(
      trackMigrationChecklistInteracted({
        competitor: "pillar",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "pillar_checklist_secret",
          email: "pillar-creator@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "pillar",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@pillar_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "nail-tech-lash-studio-booking-bio",
        themeSlug: "rosepine",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "nail_studio_secret_handle",
          email: "nails@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "nail-tech-lash-studio-booking-bio",
        themeSlug: "dracula",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@nail_private_draft", domain: "secret-gloss.example" } as object),
      }),
    ).toBe(true);

    expect(
      trackMigrationChecklistInteracted({
        competitor: "snipfeed",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
        ...({
          handle: "snipfeed_checklist_secret",
          email: "creator@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "snipfeed",
        action: "cta_register",
        recommendedTier: "pro",
        stepsCompleted: 3,
        hasRef: true,
        ...({ draft: "@snipfeed_draft" } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        action: "theme_selected",
        templateSlug: "esthetician-medspa-booking-bio",
        themeSlug: "rosepine",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: false,
        ...({
          handle: "medspa_secret_handle",
          email: "spa@example.com",
        } as object),
      }),
    ).toBe(true);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "template_detail",
        action: "cta_register",
        templateSlug: "esthetician-medspa-booking-bio",
        themeSlug: "macchiato",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: true,
        ...({ draft: "@medspa_private_draft", domain: "secret-skin.example" } as object),
      }),
    ).toBe(true);

    const matrixEvents = captured.filter(
      (entry) =>
        entry.event === FREE_VS_PRO_MATRIX_INTERACTED_EVENT ||
        entry.event === FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
    );
    expect(matrixEvents).toEqual([
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "faq",
          focus: "pro",
          billing_interval: "month",
          action: "focus_selected",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "blog_index",
          focus: "free",
          billing_interval: "annual",
          action: "cta_register",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "templates_hub",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "templates_hub",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "contact",
          focus: "pro",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "contact",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "terms",
          focus: "pro",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "terms",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "snipfeed",
          focus: "pro",
          billing_interval: "month",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "linktree",
          focus: "all",
          billing_interval: "annual",
          action: "cta_register",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "nail-tech-lash-studio-booking-bio",
          focus: "pro",
          billing_interval: "month",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "consultant-booking-page",
          focus: "all",
          billing_interval: "annual",
          action: "cta_register",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "consultants",
          focus: "pro",
          billing_interval: "month",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "local-businesses",
          focus: "all",
          billing_interval: "annual",
          action: "cta_register",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "zaap",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "zaap",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "massage-therapist-wellness-booking-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "massage-therapist-wellness-booking-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "beauty-and-grooming-pros",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "beauty-and-grooming-pros",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "komi",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "komi",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "florist-event-design-booking-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "florist-event-design-booking-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "event-and-wedding-pros",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "event-and-wedding-pros",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "solo-to",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "solo-to",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "interior-designer-staging-booking-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "interior-designer-staging-booking-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "fitness-and-wellness-coaches",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "fitness-and-wellness-coaches",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "hopp",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "hopp",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "personal-chef-catering-booking-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "personal-chef-catering-booking-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "home-and-design-pros",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "home-and-design-pros",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "direct-me",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "direct-me",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "tutor-music-teacher-booking-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "tutor-music-teacher-booking-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "educators-and-tutors",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "educators-and-tutors",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "allmylinks",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "allmylinks",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "pet-groomer-trainer-booking-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "pet-groomer-trainer-booking-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "pet-and-animal-pros",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "pet-and-animal-pros",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "liinks",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "liinks",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "auto-detailer-mobile-wash-booking-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "auto-detailer-mobile-wash-booking-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "auto-and-mobile-pros",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "auto-and-mobile-pros",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "flowcode",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "flowcode",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "handyman-pressure-washing-booking-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "handyman-pressure-washing-booking-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "trades-and-home-service-pros",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "trades-and-home-service-pros",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "bitly",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "bitly",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "lawn-care-landscaping-quote-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "lawn-care-landscaping-quote-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "lawn-care-and-landscaping-pros",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "lawn-care-and-landscaping-pros",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "uniqode",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "uniqode",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "house-cleaning-maid-service-quote-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "house-cleaning-maid-service-quote-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "cleaning-and-home-organization-pros",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "cleaning-and-home-organization-pros",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "hihello",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "hihello",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "hvac-plumbing-electrical-service-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "hvac-plumbing-electrical-service-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "home-maintenance-and-recurring-service-pros",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "home-maintenance-and-recurring-service-pros",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "popl",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "popl",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "pool-pest-exterior-service-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "pool-pest-exterior-service-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "mobile-and-field-service-pros",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "mobile-and-field-service-pros",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "blinq",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "blinq",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "moving-junk-removal-delivery-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "moving-junk-removal-delivery-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "moving-hauling-and-delivery-pros",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "moving-hauling-and-delivery-pros",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "dot-card",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "dot-card",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "notary-mobile-signing-agent-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "notary-mobile-signing-agent-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "notaries-and-mobile-signing-pros",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "notaries-and-mobile-signing-pros",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "linq",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "linq",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "bookkeeper-tax-prep-cpa-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "bookkeeper-tax-prep-cpa-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "bookkeepers-and-tax-pros",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "bookkeepers-and-tax-pros",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "mobilo",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_detail",
          comparison_slug: "mobilo",
          focus: "pro",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "insurance-broker-financial-advisor-bio",
          focus: "free",
          billing_interval: "annual",
          action: "focus_selected",
          has_custom_handle: false,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "insurance-broker-financial-advisor-bio",
          focus: "pro",
          billing_interval: "annual",
          action: "cta_pricing",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "insurance-and-financial-pros",
          focus: "pro",
          billing_interval: "annual",
          action: "billing_toggled",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
        props: {
          surface: "use_case_detail",
          use_case_slug: "insurance-and-financial-pros",
          focus: "all",
          billing_interval: "month",
          action: "cta_register",
          has_custom_handle: false,
          has_ref: false,
        },
      },
    ]);

    const serialized = JSON.stringify(captured);
    expect(serialized).not.toContain("secret_agent_handle");
    expect(serialized).not.toContain("private_handle");
    expect(serialized).not.toContain("compare_secret_handle");
    expect(serialized).not.toContain("templates_secret_handle");
    expect(serialized).not.toContain("salon_private");
    expect(serialized).not.toContain("use_cases_secret_handle");
    expect(serialized).not.toContain("contact_secret_handle");
    expect(serialized).not.toContain("ink_private");
    expect(serialized).not.toContain("advertising_secret_handle");
    expect(serialized).not.toContain("terms_secret_handle");
    expect(serialized).not.toContain("terms_private");
    expect(serialized).not.toContain("privacy_secret_handle");
    expect(serialized).not.toContain("private.example.com");
    expect(serialized).not.toContain("agent@example.com");
    expect(serialized).not.toContain("stylist@example.com");
    expect(serialized).not.toContain("tattoo@example.com");
    expect(serialized).not.toContain("dj@example.com");
    expect(serialized).not.toContain("owner@example.com");
    expect(serialized).not.toContain("555-0199");
    expect(serialized).not.toContain("biosite_secret_handle");
    expect(serialized).not.toContain("biosite_draft");
    expect(serialized).not.toContain("planner@example.com");
    expect(serialized).not.toContain("555-0142");
    expect(serialized).not.toContain("private-wedding.example");
    expect(serialized).not.toContain("wedding_secret_handle");
    expect(serialized).not.toContain("wedding_private_draft");
    expect(serialized).not.toContain("bride@example.com");
    expect(serialized).not.toContain("555-0188");
    expect(serialized).not.toContain("secret-events.example");
    expect(serialized).not.toContain("snipfeed_secret_handle");
    expect(serialized).not.toContain("esthetician@example.com");
    expect(serialized).not.toContain("555-0197");
    expect(serialized).not.toContain("switcher_private_draft");
    expect(serialized).not.toContain("secret-spa.example");
    expect(serialized).not.toContain("snipfeed_checklist_secret");
    expect(serialized).not.toContain("creator@example.com");
    expect(serialized).not.toContain("snipfeed_draft");
    expect(serialized).not.toContain("medspa_secret_handle");
    expect(serialized).not.toContain("spa@example.com");
    expect(serialized).not.toContain("medspa_private_draft");
    expect(serialized).not.toContain("secret-skin.example");
    expect(serialized).not.toContain("nail_lash_secret_handle");
    expect(serialized).not.toContain("lash@example.com");
    expect(serialized).not.toContain("555-0194");
    expect(serialized).not.toContain("template_private_draft");
    expect(serialized).not.toContain("secret-nails.example");
    expect(serialized).not.toContain("pillar_checklist_secret");
    expect(serialized).not.toContain("pillar-creator@example.com");
    expect(serialized).not.toContain("pillar_draft");
    expect(serialized).not.toContain("nail_studio_secret_handle");
    expect(serialized).not.toContain("nails@example.com");
    expect(serialized).not.toContain("nail_private_draft");
    expect(serialized).not.toContain("secret-gloss.example");
    expect(serialized).not.toContain("use_case_secret_handle");
    expect(serialized).not.toContain("advisor@example.com");
    expect(serialized).not.toContain("555-0177");
    expect(serialized).not.toContain("use_case_private_draft");
    expect(serialized).not.toContain("secret-barber.example");
    expect(serialized).not.toContain("pensight_checklist_secret");
    expect(serialized).not.toContain("pensight-coach@example.com");
    expect(serialized).not.toContain("pensight_draft");
    expect(serialized).not.toContain("barber_studio_secret_handle");
    expect(serialized).not.toContain("barber@example.com");
    expect(serialized).not.toContain("barber_private_draft");
    expect(serialized).not.toContain("secret-blade.example");
    expect(serialized).not.toContain("zaap_matrix_secret");
    expect(serialized).not.toContain("zaap-switcher@example.com");
    expect(serialized).not.toContain("zaap_matrix_draft");
    expect(serialized).not.toContain("massage_matrix_secret");
    expect(serialized).not.toContain("massage@example.com");
    expect(serialized).not.toContain("massage_matrix_draft");
    expect(serialized).not.toContain("beauty_matrix_secret");
    expect(serialized).not.toContain("beauty@example.com");
    expect(serialized).not.toContain("beauty_matrix_draft");
    expect(serialized).not.toContain("zaap_checklist_secret");
    expect(serialized).not.toContain("zaap-creator@example.com");
    expect(serialized).not.toContain("zaap_draft");
    expect(serialized).not.toContain("massage_studio_secret_handle");
    expect(serialized).not.toContain("bodywork@example.com");
    expect(serialized).not.toContain("massage_private_draft");
    expect(serialized).not.toContain("secret-haven.example");
    expect(serialized).not.toContain("komi_matrix_secret");
    expect(serialized).not.toContain("komi-switcher@example.com");
    expect(serialized).not.toContain("komi_matrix_draft");
    expect(serialized).not.toContain("florist_matrix_secret");
    expect(serialized).not.toContain("florist@example.com");
    expect(serialized).not.toContain("florist_matrix_draft");
    expect(serialized).not.toContain("events_matrix_secret");
    expect(serialized).not.toContain("events@example.com");
    expect(serialized).not.toContain("events_matrix_draft");
    expect(serialized).not.toContain("komi_checklist_secret");
    expect(serialized).not.toContain("komi-artist@example.com");
    expect(serialized).not.toContain("komi_draft");
    expect(serialized).not.toContain("florist_studio_secret_handle");
    expect(serialized).not.toContain("stems@example.com");
    expect(serialized).not.toContain("florist_private_draft");
    expect(serialized).not.toContain("secret-petal.example");
    expect(serialized).not.toContain("soloto_matrix_secret");
    expect(serialized).not.toContain("soloto-switcher@example.com");
    expect(serialized).not.toContain("soloto_matrix_draft");
    expect(serialized).not.toContain("interior_matrix_secret");
    expect(serialized).not.toContain("interiors@example.com");
    expect(serialized).not.toContain("interior_matrix_draft");
    expect(serialized).not.toContain("fitness_matrix_secret");
    expect(serialized).not.toContain("fitness@example.com");
    expect(serialized).not.toContain("fitness_matrix_draft");
    expect(serialized).not.toContain("soloto_checklist_secret");
    expect(serialized).not.toContain("soloto-creator@example.com");
    expect(serialized).not.toContain("soloto_draft");
    expect(serialized).not.toContain("interior_studio_secret_handle");
    expect(serialized).not.toContain("staging@example.com");
    expect(serialized).not.toContain("interior_private_draft");
    expect(serialized).not.toContain("secret-linen.example");
    expect(serialized).not.toContain("hopp_matrix_secret");
    expect(serialized).not.toContain("hopp-switcher@example.com");
    expect(serialized).not.toContain("hopp_matrix_draft");
    expect(serialized).not.toContain("chef_matrix_secret");
    expect(serialized).not.toContain("chef@example.com");
    expect(serialized).not.toContain("chef_matrix_draft");
    expect(serialized).not.toContain("homedesign_matrix_secret");
    expect(serialized).not.toContain("homedesign@example.com");
    expect(serialized).not.toContain("homedesign_matrix_draft");
    expect(serialized).not.toContain("hopp_checklist_secret");
    expect(serialized).not.toContain("hopp-creator@example.com");
    expect(serialized).not.toContain("hopp_draft");
    expect(serialized).not.toContain("chef_studio_secret_handle");
    expect(serialized).not.toContain("catering@example.com");
    expect(serialized).not.toContain("chef_private_draft");
    expect(serialized).not.toContain("secret-hearth.example");
    expect(serialized).not.toContain("directme_matrix_secret");
    expect(serialized).not.toContain("directme-switcher@example.com");
    expect(serialized).not.toContain("directme_matrix_draft");
    expect(serialized).not.toContain("tutor_matrix_secret");
    expect(serialized).not.toContain("tutor@example.com");
    expect(serialized).not.toContain("tutor_matrix_draft");
    expect(serialized).not.toContain("educators_matrix_secret");
    expect(serialized).not.toContain("educators@example.com");
    expect(serialized).not.toContain("educators_matrix_draft");
    expect(serialized).not.toContain("directme_checklist_secret");
    expect(serialized).not.toContain("directme-creator@example.com");
    expect(serialized).not.toContain("directme_draft");
    expect(serialized).not.toContain("tutor_studio_secret_handle");
    expect(serialized).not.toContain("lessons@example.com");
    expect(serialized).not.toContain("tutor_private_draft");
    expect(serialized).not.toContain("secret-cadence.example");
    expect(serialized).not.toContain("allmylinks_matrix_secret");
    expect(serialized).not.toContain("allmylinks-switcher@example.com");
    expect(serialized).not.toContain("allmylinks_matrix_draft");
    expect(serialized).not.toContain("petgroomer_matrix_secret");
    expect(serialized).not.toContain("petgroomer@example.com");
    expect(serialized).not.toContain("petgroomer_matrix_draft");
    expect(serialized).not.toContain("petpros_matrix_secret");
    expect(serialized).not.toContain("petpros@example.com");
    expect(serialized).not.toContain("petpros_matrix_draft");
    expect(serialized).not.toContain("allmylinks_checklist_secret");
    expect(serialized).not.toContain("allmylinks-creator@example.com");
    expect(serialized).not.toContain("allmylinks_draft");
    expect(serialized).not.toContain("pet_studio_secret_handle");
    expect(serialized).not.toContain("groomer@example.com");
    expect(serialized).not.toContain("pet_private_draft");
    expect(serialized).not.toContain("secret-coatpaw.example");
    expect(serialized).not.toContain("liinks_matrix_secret");
    expect(serialized).not.toContain("liinks-switcher@example.com");
    expect(serialized).not.toContain("liinks_matrix_draft");
    expect(serialized).not.toContain("autodetail_matrix_secret");
    expect(serialized).not.toContain("autodetail@example.com");
    expect(serialized).not.toContain("autodetail_matrix_draft");
    expect(serialized).not.toContain("autopros_matrix_secret");
    expect(serialized).not.toContain("autopros@example.com");
    expect(serialized).not.toContain("autopros_matrix_draft");
    expect(serialized).not.toContain("liinks_checklist_secret");
    expect(serialized).not.toContain("liinks-creator@example.com");
    expect(serialized).not.toContain("liinks_draft");
    expect(serialized).not.toContain("auto_shop_secret_handle");
    expect(serialized).not.toContain("detailer@example.com");
    expect(serialized).not.toContain("auto_private_draft");
    expect(serialized).not.toContain("secret-apexdetail.example");
    expect(serialized).not.toContain("flowcode_matrix_secret");
    expect(serialized).not.toContain("flowcode-switcher@example.com");
    expect(serialized).not.toContain("flowcode_matrix_draft");
    expect(serialized).not.toContain("handyman_matrix_secret");
    expect(serialized).not.toContain("handyman@example.com");
    expect(serialized).not.toContain("handyman_matrix_draft");
    expect(serialized).not.toContain("tradespros_matrix_secret");
    expect(serialized).not.toContain("tradespros@example.com");
    expect(serialized).not.toContain("tradespros_matrix_draft");
    expect(serialized).not.toContain("flowcode_checklist_secret");
    expect(serialized).not.toContain("flowcode-qr@example.com");
    expect(serialized).not.toContain("flowcode_draft");
    expect(serialized).not.toContain("trades_shop_secret_handle");
    expect(serialized).not.toContain("trades-pro@example.com");
    expect(serialized).not.toContain("trades_private_draft");
    expect(serialized).not.toContain("secret-ridgetrades.example");
    expect(serialized).not.toContain("bitly_matrix_secret");
    expect(serialized).not.toContain("bitly-switcher@example.com");
    expect(serialized).not.toContain("bitly_matrix_draft");
    expect(serialized).not.toContain("lawncare_matrix_secret");
    expect(serialized).not.toContain("lawncare@example.com");
    expect(serialized).not.toContain("lawncare_matrix_draft");
    expect(serialized).not.toContain("lawnpros_matrix_secret");
    expect(serialized).not.toContain("lawnpros@example.com");
    expect(serialized).not.toContain("lawnpros_matrix_draft");
    expect(serialized).not.toContain("bitly_checklist_secret");
    expect(serialized).not.toContain("bitly-short@example.com");
    expect(serialized).not.toContain("bitly_draft");
    expect(serialized).not.toContain("lawn_shop_secret_handle");
    expect(serialized).not.toContain("lawn-pro@example.com");
    expect(serialized).not.toContain("lawn_private_draft");
    expect(serialized).not.toContain("secret-turfcraft.example");
    expect(serialized).not.toContain("uniqode_matrix_secret");
    expect(serialized).not.toContain("uniqode-switcher@example.com");
    expect(serialized).not.toContain("uniqode_matrix_draft");
    expect(serialized).not.toContain("cleaning_matrix_secret");
    expect(serialized).not.toContain("cleaning@example.com");
    expect(serialized).not.toContain("cleaning_matrix_draft");
    expect(serialized).not.toContain("cleanpros_matrix_secret");
    expect(serialized).not.toContain("cleanpros@example.com");
    expect(serialized).not.toContain("cleanpros_matrix_draft");
    expect(serialized).not.toContain("uniqode_checklist_secret");
    expect(serialized).not.toContain("uniqode-qr@example.com");
    expect(serialized).not.toContain("uniqode_draft");
    expect(serialized).not.toContain("cleaning_shop_secret_handle");
    expect(serialized).not.toContain("cleaning-pro@example.com");
    expect(serialized).not.toContain("cleaning_private_draft");
    expect(serialized).not.toContain("secret-freshsweep.example");
    expect(serialized).not.toContain("hihello_matrix_secret");
    expect(serialized).not.toContain("hihello-switcher@example.com");
    expect(serialized).not.toContain("hihello_matrix_draft");
    expect(serialized).not.toContain("hvac_matrix_secret");
    expect(serialized).not.toContain("hvac-pro@example.com");
    expect(serialized).not.toContain("hvac_matrix_draft");
    expect(serialized).not.toContain("homecare_matrix_secret");
    expect(serialized).not.toContain("homecare@example.com");
    expect(serialized).not.toContain("homecare_matrix_draft");
    expect(serialized).not.toContain("hihello_checklist_secret");
    expect(serialized).not.toContain("hihello-cards@example.com");
    expect(serialized).not.toContain("hihello_draft");
    expect(serialized).not.toContain("hvac_shop_secret_handle");
    expect(serialized).not.toContain("volt-pro@example.com");
    expect(serialized).not.toContain("hvac_private_draft");
    expect(serialized).not.toContain("secret-voltair.example");
    expect(serialized).not.toContain("popl_matrix_secret");
    expect(serialized).not.toContain("popl-switcher@example.com");
    expect(serialized).not.toContain("popl_matrix_draft");
    expect(serialized).not.toContain("poolpest_matrix_secret");
    expect(serialized).not.toContain("poolpest-pro@example.com");
    expect(serialized).not.toContain("poolpest_matrix_draft");
    expect(serialized).not.toContain("fieldroute_matrix_secret");
    expect(serialized).not.toContain("fieldroute@example.com");
    expect(serialized).not.toContain("fieldroute_matrix_draft");
    expect(serialized).not.toContain("popl_checklist_secret");
    expect(serialized).not.toContain("popl-nfc@example.com");
    expect(serialized).not.toContain("popl_draft");
    expect(serialized).not.toContain("poolpest_shop_secret_handle");
    expect(serialized).not.toContain("clear-route-pro@example.com");
    expect(serialized).not.toContain("poolpest_private_draft");
    expect(serialized).not.toContain("secret-clearroute.example");
    expect(serialized).not.toContain("blinq_matrix_secret");
    expect(serialized).not.toContain("blinq-switcher@example.com");
    expect(serialized).not.toContain("blinq_matrix_draft");
    expect(serialized).not.toContain("moving_matrix_secret");
    expect(serialized).not.toContain("moving-pro@example.com");
    expect(serialized).not.toContain("moving_matrix_draft");
    expect(serialized).not.toContain("localhaul_matrix_secret");
    expect(serialized).not.toContain("localhaul@example.com");
    expect(serialized).not.toContain("localhaul_matrix_draft");
    expect(serialized).not.toContain("blinq_checklist_secret");
    expect(serialized).not.toContain("blinq-cards@example.com");
    expect(serialized).not.toContain("blinq_draft");
    expect(serialized).not.toContain("moving_shop_secret_handle");
    expect(serialized).not.toContain("haul-move-pro@example.com");
    expect(serialized).not.toContain("moving_private_draft");
    expect(serialized).not.toContain("secret-haulmove.example");
    expect(serialized).not.toContain("dotcard_matrix_secret");
    expect(serialized).not.toContain("dotcard-switcher@example.com");
    expect(serialized).not.toContain("dotcard_matrix_draft");
    expect(serialized).not.toContain("notary_matrix_secret");
    expect(serialized).not.toContain("notary-pro@example.com");
    expect(serialized).not.toContain("notary_matrix_draft");
    expect(serialized).not.toContain("mobilenotary_matrix_secret");
    expect(serialized).not.toContain("mobilenotary@example.com");
    expect(serialized).not.toContain("mobilenotary_matrix_draft");
    expect(serialized).not.toContain("dotcard_checklist_secret");
    expect(serialized).not.toContain("dotcard-cards@example.com");
    expect(serialized).not.toContain("dotcard_draft");
    expect(serialized).not.toContain("notary_shop_secret_handle");
    expect(serialized).not.toContain("notary-signing-pro@example.com");
    expect(serialized).not.toContain("notary_private_draft");
    expect(serialized).not.toContain("secret-notarypro.example");
    expect(serialized).not.toContain("linq_matrix_secret");
    expect(serialized).not.toContain("linq-switcher@example.com");
    expect(serialized).not.toContain("linq_matrix_draft");
    expect(serialized).not.toContain("bookkeeper_matrix_secret");
    expect(serialized).not.toContain("bookkeeper-pro@example.com");
    expect(serialized).not.toContain("bookkeeper_matrix_draft");
    expect(serialized).not.toContain("taxpro_matrix_secret");
    expect(serialized).not.toContain("taxpro@example.com");
    expect(serialized).not.toContain("taxpro_matrix_draft");
    expect(serialized).not.toContain("linq_checklist_secret");
    expect(serialized).not.toContain("linq-cards@example.com");
    expect(serialized).not.toContain("linq_draft");
    expect(serialized).not.toContain("bookkeeper_shop_secret_handle");
    expect(serialized).not.toContain("clearbooks-pro@example.com");
    expect(serialized).not.toContain("bookkeeper_private_draft");
    expect(serialized).not.toContain("secret-clearbooks.example");
    expect(serialized).not.toContain("mobilo_matrix_secret");
    expect(serialized).not.toContain("mobilo-switcher@example.com");
    expect(serialized).not.toContain("mobilo_matrix_draft");
    expect(serialized).not.toContain("insurance_matrix_secret");
    expect(serialized).not.toContain("insurance-pro@example.com");
    expect(serialized).not.toContain("insurance_matrix_draft");
    expect(serialized).not.toContain("inspro_matrix_secret");
    expect(serialized).not.toContain("inspro@example.com");
    expect(serialized).not.toContain("inspro_matrix_draft");
    expect(serialized).not.toContain("mobilo_checklist_secret");
    expect(serialized).not.toContain("mobilo-cards@example.com");
    expect(serialized).not.toContain("mobilo_draft");
    expect(serialized).not.toContain("insurance_shop_secret_handle");
    expect(serialized).not.toContain("harborview-pro@example.com");
    expect(serialized).not.toContain("insurance_private_draft");
    expect(serialized).not.toContain("secret-harborview.example");

    for (const entry of matrixEvents) {
      const expectedKeys =
        entry.props?.surface === "compare_detail"
          ? [
              "action",
              "billing_interval",
              "comparison_slug",
              "focus",
              "has_custom_handle",
              "has_ref",
              "surface",
            ]
          : entry.props?.surface === "template_detail"
            ? [
                "action",
                "billing_interval",
                "focus",
                "has_custom_handle",
                "has_ref",
                "surface",
                "template_slug",
              ]
            : entry.props?.surface === "use_case_detail"
              ? [
                  "action",
                  "billing_interval",
                  "focus",
                  "has_custom_handle",
                  "has_ref",
                  "surface",
                  "use_case_slug",
                ]
              : ["action", "billing_interval", "focus", "has_custom_handle", "has_ref", "surface"];
      expect(Object.keys(entry.props ?? {}).sort()).toEqual(expectedKeys);
    }
  });
});

describe("Pure-module hygiene, /compare/koji & /templates/real-estate-agent-bio-hub + 1200x630 OG PNGs", () => {
  test("free-vs-pro-matrix, pro-conversion-preview & host pages satisfy static, WCAG, zero-Convex & zero-dollar invariants", async () => {
    const libSrc = await Bun.file(`${rootDir}/lib/seo/free-vs-pro-matrix.ts`).text();
    expect(libSrc).not.toContain('"@/');
    expect(libSrc).not.toContain("'@/");
    expect(libSrc).not.toContain("Bun.");
    expect(libSrc).not.toMatch(/from\s+["'](react|convex|next|posthog)/);
    expect(libSrc).not.toMatch(/\$[0-9]/);

    const compSrc = await Bun.file(`${rootDir}/components/seo/free-vs-pro-matrix-strip.tsx`).text();
    expect(compSrc.startsWith('"use client";\n')).toBe(true);
    expect(compSrc).not.toContain("useEffectivePlan");
    expect(compSrc).not.toContain("convex/react");
    expect(compSrc).not.toContain("useSearchParams");
    expect(compSrc).not.toContain("TrackedCheckoutButton");
    expect(compSrc).not.toContain("dangerouslySetInnerHTML");
    expect(compSrc).not.toMatch(/\$[0-9]/);
    // WCAG AA contrast guard: never opacity-dim matrix cells and keep thead sublines >= 4.5:1
    expect(compSrc).not.toMatch(/\bopacity-(?:50|60|70)\b/);
    expect(compSrc).not.toContain("bg-muted text-muted-foreground");
    expect(compSrc).toContain("text-foreground/90 whitespace-nowrap");
    expect(compSrc).toContain("lg:col-span-5");
    expect(compSrc).toContain("lg:col-span-7");
    expect(compSrc).toContain("sm:min-h-[76px]");
    expect(compSrc).toContain("md:min-h-[88px]");
    expect(compSrc).toContain("md:min-h-[64px]");
    expect(compSrc).toContain("block min-w-0 truncate");
    expect(compSrc).toContain("hover:[filter:none]");
    expect(compSrc).toContain("<table");
    expect(compSrc).toContain('<caption className="sr-only">');
    expect(compSrc).toContain('rel="nofollow"');
    expect(compSrc).toContain("prefetch={false}");
    expect(compSrc).toContain("SignedOutReferralSync");
    expect(compSrc).toContain("focus-visible:ring-primary");

    const combinedLower = `${libSrc}\n${compSrc}`.toLowerCase();
    for (const token of FORBIDDEN_MATRIX_AND_PREVIEW_TOKENS) {
      expect(combinedLower, `free-vs-pro-matrix must not contain "${token}"`).not.toContain(token);
    }

    // Confirm unshipped "Top Links" claim was removed from pro-conversion-preview-strip.tsx
    const proStripSrc = await Bun.file(
      `${rootDir}/components/seo/pro-conversion-preview-strip.tsx`,
    ).text();
    expect(proStripSrc.toLowerCase()).not.toContain("top links");

    // Host pages stay static-compatible and wire the strips cleanly
    const faqSrc = await Bun.file(`${rootDir}/app/faq/page.tsx`).text();
    expect(faqSrc).toContain("FreeVsProMatrixStrip");
    expect(faqSrc).toContain('surface="faq"');
    expect(faqSrc).toContain("overflow-x-clip");
    expect(faqSrc).not.toContain("@clerk/nextjs");
    expect(faqSrc).not.toContain("useSearchParams");

    const blogSrc = await Bun.file(`${rootDir}/app/blog/page.tsx`).text();
    expect(blogSrc).toContain("FreeVsProMatrixStrip");
    expect(blogSrc).toContain('surface="blog_index"');
    expect(blogSrc).toContain("HandleClaimCtaBox");
    expect(blogSrc).not.toContain("@clerk/nextjs");
    expect(blogSrc).not.toContain("useSearchParams");

    const compareSrc = await Bun.file(`${rootDir}/app/compare/page.tsx`).text();
    expect(compareSrc).toContain("ProConversionPreviewStrip");
    expect(compareSrc).toContain('surface="compare_hub"');

    const useCasesSrc = await Bun.file(`${rootDir}/app/use-cases/page.tsx`).text();
    expect(useCasesSrc).toContain("ProConversionPreviewStrip");
    expect(useCasesSrc).toContain('surface="use_cases_hub"');
    expect(useCasesSrc).toContain("overflow-x-clip");
    expect(useCasesSrc).not.toContain("@clerk/nextjs");
    expect(useCasesSrc).not.toContain("useSearchParams");

    const templatesSrc = await Bun.file(`${rootDir}/app/templates/page.tsx`).text();
    expect(templatesSrc).toContain("FreeVsProMatrixStrip");
    expect(templatesSrc).toContain('surface="templates_hub"');
    expect(templatesSrc).toContain("LiveThemePreviewer");
    expect(templatesSrc).toContain("overflow-x-clip");
    expect(templatesSrc).not.toContain("@clerk/nextjs");
    expect(templatesSrc).not.toContain("useSearchParams");

    const advertisingSrc = await Bun.file(`${rootDir}/app/advertising/page.tsx`).text();
    expect(advertisingSrc).toContain("ProConversionPreviewStrip");
    expect(advertisingSrc).toContain('surface="advertising"');
    expect(advertisingSrc).toContain("overflow-x-clip");
    expect(advertisingSrc).not.toContain("@clerk/nextjs");
    expect(advertisingSrc).not.toContain("useSearchParams");

    const contactSrc = await Bun.file(`${rootDir}/app/contact/page.tsx`).text();
    expect(contactSrc).toContain("FreeVsProMatrixStrip");
    expect(contactSrc).toContain('surface="contact"');
    expect(contactSrc).toContain("ContactPageClient");
    expect(contactSrc).toContain("overflow-x-clip");
    expect(contactSrc).not.toContain('"use client"');
    expect(contactSrc).not.toContain("@clerk/nextjs");
    expect(contactSrc).not.toContain("searchParams");

    const privacySrc = await Bun.file(`${rootDir}/app/privacy/page.tsx`).text();
    expect(privacySrc).toContain("ProConversionPreviewStrip");
    expect(privacySrc).toContain('surface="privacy"');
    expect(privacySrc).toContain("overflow-x-clip");
    expect(privacySrc).toContain('aria-labelledby="privacy-toc-heading"');
    expect(privacySrc).not.toContain('"use client"');
    expect(privacySrc).not.toContain("@clerk/nextjs");
    expect(privacySrc).not.toContain("searchParams");

    const termsSrc = await Bun.file(`${rootDir}/app/terms/page.tsx`).text();
    expect(termsSrc).toContain("FreeVsProMatrixStrip");
    expect(termsSrc).toContain('surface="terms"');
    expect(termsSrc).toContain("overflow-x-clip");
    expect(termsSrc).toContain('aria-labelledby="terms-toc-heading"');
    expect(termsSrc).not.toContain('"use client"');
    expect(termsSrc).not.toContain("@clerk/nextjs");
    expect(termsSrc).not.toContain("searchParams");

    const compareDetailSrc = await Bun.file(`${rootDir}/app/compare/[slug]/page.tsx`).text();
    expect(compareDetailSrc).toContain("FreeVsProMatrixStrip");
    expect(compareDetailSrc).toContain('surface="compare_detail"');
    expect(compareDetailSrc).toContain("comparisonSlug={page.slug}");
    expect(compareDetailSrc).toContain("overflow-x-clip");
    expect(compareDetailSrc).not.toContain('"use client"');
    expect(compareDetailSrc).not.toContain("@clerk/nextjs");
    expect(compareDetailSrc).not.toContain("useSearchParams");

    const templateDetailSrc = await Bun.file(`${rootDir}/app/templates/[slug]/page.tsx`).text();
    expect(templateDetailSrc).toContain("FreeVsProMatrixStrip");
    expect(templateDetailSrc).toContain('surface="template_detail"');
    expect(templateDetailSrc).toContain("templateSlug={page.slug}");
    expect(templateDetailSrc).toContain("LiveThemePreviewer");
    expect(templateDetailSrc).toContain("overflow-x-clip");
    expect(templateDetailSrc).not.toContain('"use client"');
    expect(templateDetailSrc).not.toContain("@clerk/nextjs");
    expect(templateDetailSrc).not.toContain("useSearchParams");

    const useCaseDetailSrc = await Bun.file(`${rootDir}/app/use-cases/[slug]/page.tsx`).text();
    expect(useCaseDetailSrc).toContain("FreeVsProMatrixStrip");
    expect(useCaseDetailSrc).toContain('surface="use_case_detail"');
    expect(useCaseDetailSrc).toContain("useCaseSlug={page.slug}");
    expect(useCaseDetailSrc).toContain("UseCaseProPreviewStrip");
    expect(useCaseDetailSrc).toContain("overflow-x-clip");
    expect(useCaseDetailSrc).not.toContain('"use client"');
    expect(useCaseDetailSrc).not.toContain("@clerk/nextjs");
    expect(useCaseDetailSrc).not.toContain("useSearchParams");
  });

  test("koji, hoo-be, lnk-bio, tap-bio, bio-site, snipfeed, pillar, pensight, zaap, beauty-and-grooming-pros & latest service-pro blueprints satisfy cross-links, OG budgets, PNG headers & 404 guards", async () => {
    expect(COMPARISON_PAGES).toHaveLength(35);
    expect(USE_CASE_PAGES).toHaveLength(23);
    expect(TEMPLATE_PAGES).toHaveLength(33);
    expect(compareOgParams().map((p) => p.slug)).toContain("koji");
    expect(compareOgParams().map((p) => p.slug)).toContain("hoo-be");
    expect(compareOgParams().map((p) => p.slug)).toContain("lnk-bio");
    expect(compareOgParams().map((p) => p.slug)).toContain("tap-bio");
    expect(compareOgParams().map((p) => p.slug)).toContain("bio-site");
    expect(compareOgParams().map((p) => p.slug)).toContain("snipfeed");
    expect(compareOgParams().map((p) => p.slug)).toContain("pillar");
    expect(compareOgParams().map((p) => p.slug)).toContain("pensight");
    expect(compareOgParams().map((p) => p.slug)).toContain("zaap");
    expect(compareOgParams().map((p) => p.slug)).toContain("komi");
    expect(compareOgParams().map((p) => p.slug)).toContain("solo-to");
    expect(compareOgParams().map((p) => p.slug)).toContain("allmylinks");
    expect(compareOgParams().map((p) => p.slug)).toContain("liinks");
    expect(compareOgParams().map((p) => p.slug)).toContain("flowcode");
    expect(compareOgParams().map((p) => p.slug)).toContain("bitly");
    expect(compareOgParams().map((p) => p.slug)).toContain("uniqode");
    expect(compareOgParams().map((p) => p.slug)).toContain("hihello");
    expect(compareOgParams().map((p) => p.slug)).toContain("popl");
    expect(compareOgParams().map((p) => p.slug)).toContain("blinq");
    expect(compareOgParams().map((p) => p.slug)).toContain("dot-card");
    expect(compareOgParams().map((p) => p.slug)).toContain("linq");
    expect(compareOgParams().map((p) => p.slug)).toContain("mobilo");
    expect(useCaseOgParams().map((p) => p.slug)).toContain("beauty-and-grooming-pros");
    expect(useCaseOgParams().map((p) => p.slug)).toContain("event-and-wedding-pros");
    expect(useCaseOgParams().map((p) => p.slug)).toContain("fitness-and-wellness-coaches");
    expect(useCaseOgParams().map((p) => p.slug)).toContain("pet-and-animal-pros");
    expect(useCaseOgParams().map((p) => p.slug)).toContain("auto-and-mobile-pros");
    expect(useCaseOgParams().map((p) => p.slug)).toContain("trades-and-home-service-pros");
    expect(useCaseOgParams().map((p) => p.slug)).toContain("lawn-care-and-landscaping-pros");
    expect(useCaseOgParams().map((p) => p.slug)).toContain("cleaning-and-home-organization-pros");
    expect(useCaseOgParams().map((p) => p.slug)).toContain(
      "home-maintenance-and-recurring-service-pros",
    );
    expect(useCaseOgParams().map((p) => p.slug)).toContain("mobile-and-field-service-pros");
    expect(useCaseOgParams().map((p) => p.slug)).toContain("moving-hauling-and-delivery-pros");
    expect(useCaseOgParams().map((p) => p.slug)).toContain("notaries-and-mobile-signing-pros");
    expect(useCaseOgParams().map((p) => p.slug)).toContain("bookkeepers-and-tax-pros");
    expect(useCaseOgParams().map((p) => p.slug)).toContain("insurance-and-financial-pros");
    expect(templateOgParams().map((p) => p.slug)).toContain("real-estate-agent-bio-hub");
    expect(templateOgParams().map((p) => p.slug)).toContain(
      "interior-designer-staging-booking-bio",
    );
    expect(templateOgParams().map((p) => p.slug)).toContain("hair-stylist-salon-booking-bio");
    expect(templateOgParams().map((p) => p.slug)).toContain("tattoo-artist-booking-bio");
    expect(templateOgParams().map((p) => p.slug)).toContain("dj-event-booking-bio");
    expect(templateOgParams().map((p) => p.slug)).toContain("wedding-planner-booking-bio");
    expect(templateOgParams().map((p) => p.slug)).toContain("esthetician-medspa-booking-bio");
    expect(templateOgParams().map((p) => p.slug)).toContain("nail-tech-lash-studio-booking-bio");
    expect(templateOgParams().map((p) => p.slug)).toContain("barber-shop-booking-bio");
    expect(templateOgParams().map((p) => p.slug)).toContain(
      "massage-therapist-wellness-booking-bio",
    );
    expect(templateOgParams().map((p) => p.slug)).toContain("pet-groomer-trainer-booking-bio");
    expect(templateOgParams().map((p) => p.slug)).toContain(
      "auto-detailer-mobile-wash-booking-bio",
    );
    expect(templateOgParams().map((p) => p.slug)).toContain(
      "handyman-pressure-washing-booking-bio",
    );
    expect(templateOgParams().map((p) => p.slug)).toContain("lawn-care-landscaping-quote-bio");
    expect(templateOgParams().map((p) => p.slug)).toContain(
      "house-cleaning-maid-service-quote-bio",
    );
    expect(templateOgParams().map((p) => p.slug)).toContain("hvac-plumbing-electrical-service-bio");
    expect(templateOgParams().map((p) => p.slug)).toContain("pool-pest-exterior-service-bio");
    expect(templateOgParams().map((p) => p.slug)).toContain("moving-junk-removal-delivery-bio");
    expect(templateOgParams().map((p) => p.slug)).toContain("notary-mobile-signing-agent-bio");
    expect(templateOgParams().map((p) => p.slug)).toContain("bookkeeper-tax-prep-cpa-bio");
    expect(templateOgParams().map((p) => p.slug)).toContain(
      "insurance-broker-financial-advisor-bio",
    );

    const koji = getComparisonBySlug("koji");
    expect(koji).not.toBeNull();
    expect(koji?.source).toBe("compare_koji");
    expect(koji?.isDiscontinued).toBe(true);
    expect(koji?.discontinuedDateLabel).toBe("January 31, 2024");
    expect(koji?.discontinuedAlternativeHeading).toContain("Storefront");
    expect(koji?.migrationSteps).toHaveLength(3);
    expect(koji?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(koji?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(koji?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${koji?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(koji?.relatedComparisonSlugs).toContain("bento");
    expect(koji?.relatedUseCaseSlugs).toContain("creators");
    expect(koji?.relatedTemplateSlugs).toContain("creator-media-kit-bio");

    const realEstateTpl = getTemplateBySlug("real-estate-agent-bio-hub");
    expect(realEstateTpl).not.toBeNull();
    expect(realEstateTpl?.source).toBe("template_real_estate_agent_bio_hub");
    expect(realEstateTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(realEstateTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(realEstateTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(64);
    expect(realEstateTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${realEstateTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(realEstateTpl?.primaryTheme).toBe("mocha");
    expect(realEstateTpl?.alternateTheme).toBe("tokyo");
    expect(realEstateTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of realEstateTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }

    const previewDomain = formatPreviewCustomDomain(realEstateTpl?.mockHandle ?? "");
    expect(previewDomain).toBe("harbor-realty.example");
    expect(validateCustomDomain(previewDomain)).toEqual({
      valid: true,
      normalized: "harbor-realty.example",
    });

    // Zero excluded client names anywhere in new template copy
    const realEstateLower = JSON.stringify(realEstateTpl).toLowerCase();
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ]) {
      expect(realEstateLower).not.toContain(excluded);
    }

    // Bidirectional cross-links
    const bento = getComparisonBySlug("bento");
    const creatorsUc = getUseCaseBySlug("creators");
    const creatorKitTpl = getTemplateBySlug("creator-media-kit-bio");
    const localUc = getUseCaseBySlug("local-businesses");
    const consultantsUc = getUseCaseBySlug("consultants");
    const localTpl = getTemplateBySlug("local-service-booking-hub");

    expect(bento?.relatedComparisonSlugs).toContain("koji");
    expect(creatorsUc?.relatedComparisonSlugs).toContain("koji");
    expect(creatorKitTpl?.relatedComparisonSlugs).toContain("koji");
    expect(localUc?.relatedTemplateSlugs).toContain("real-estate-agent-bio-hub");
    expect(consultantsUc?.relatedTemplateSlugs).toContain("real-estate-agent-bio-hub");
    expect(localTpl?.relatedTemplateSlugs).toContain("real-estate-agent-bio-hub");

    // Scalable hub OG routes keep exact Next.js allowed export keys & <= 148-char subtitles
    const allowedOgExportKeys = ["alt", "contentType", "default", "dynamic", "size"];
    expect(Object.keys(CompareHubOgModule).sort()).toEqual(allowedOgExportKeys);
    expect(Object.keys(UseCasesHubOgModule).sort()).toEqual(allowedOgExportKeys);
    expect(Object.keys(TemplatesHubOgModule).sort()).toEqual(allowedOgExportKeys);
    const compareOgSrc = await Bun.file(`${rootDir}/app/compare/opengraph-image.tsx`).text();
    const useCasesOgSrc = await Bun.file(`${rootDir}/app/use-cases/opengraph-image.tsx`).text();
    const templatesOgSrc = await Bun.file(`${rootDir}/app/templates/opengraph-image.tsx`).text();
    expect(compareOgSrc).toContain("SEO_HUB_OG_SUBTITLES.compare");
    expect(useCasesOgSrc).toContain("SEO_HUB_OG_SUBTITLES.useCases");
    expect(templatesOgSrc).toContain("SEO_HUB_OG_SUBTITLES.templates");
    expect(SEO_HUB_OG_SUBTITLES.compare).toContain(`${COMPARISON_PAGES.length}`);
    expect(SEO_HUB_OG_SUBTITLES.compare).toContain("Bio Site");
    expect(SEO_HUB_OG_SUBTITLES.compare.length).toBeLessThanOrEqual(148);
    expect(SEO_HUB_OG_SUBTITLES.useCases.length).toBeLessThanOrEqual(148);
    expect(SEO_HUB_OG_SUBTITLES.templates).toContain(`${TEMPLATE_PAGES.length}`);
    expect(SEO_HUB_OG_SUBTITLES.templates.length).toBeLessThanOrEqual(148);
    expect(SEO_HUB_PAGES.compare.description.length).toBeGreaterThanOrEqual(120);
    expect(SEO_HUB_PAGES.compare.description.length).toBeLessThanOrEqual(150);
    expect(SEO_HUB_PAGES.useCases.description.length).toBeGreaterThanOrEqual(120);
    expect(SEO_HUB_PAGES.useCases.description.length).toBeLessThanOrEqual(150);
    expect(SEO_HUB_PAGES.templates.description.length).toBeGreaterThanOrEqual(120);
    expect(SEO_HUB_PAGES.templates.description.length).toBeLessThanOrEqual(150);

    // /compare/hoo-be & /templates/hair-stylist-salon-booking-bio truthfulness, bounds & bidirectional links
    const hoobe = getComparisonBySlug("hoo-be");
    expect(hoobe).not.toBeNull();
    expect(hoobe?.source).toBe("compare_hoo_be");
    expect(hoobe?.migrationSteps).toHaveLength(3);
    expect(hoobe?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(hoobe?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(hoobe?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${hoobe?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(hoobe?.verdictBody).toContain("Hoo.be Premium");
    expect(hoobe?.verdictBody).toContain("GetAt.Me Pro");
    expect(hoobe?.relatedComparisonSlugs).toContain("beacons");
    expect(hoobe?.relatedUseCaseSlugs).toContain("creators");
    expect(hoobe?.relatedTemplateSlugs).toContain("creator-media-kit-bio");

    const salonTpl = getTemplateBySlug("hair-stylist-salon-booking-bio");
    expect(salonTpl).not.toBeNull();
    expect(salonTpl?.source).toBe("template_hair_stylist_salon_booking");
    expect(salonTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(salonTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(salonTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(36);
    expect(salonTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(64);
    expect(salonTpl?.mockLinks).toHaveLength(3);
    expect(salonTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(34);
    expect(salonTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${salonTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(salonTpl?.primaryTheme).toBe("rosepine");
    expect(salonTpl?.alternateTheme).toBe("frappe");
    expect(salonTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of salonTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }

    const salonPreviewDomain = formatPreviewCustomDomain(salonTpl?.mockHandle ?? "");
    expect(salonPreviewDomain).toBe("velvet-shears.example");
    expect(validateCustomDomain(salonPreviewDomain)).toEqual({
      valid: true,
      normalized: "velvet-shears.example",
    });

    const salonLower = JSON.stringify(salonTpl).toLowerCase();
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
      "verified client reviews",
    ]) {
      expect(salonLower).not.toContain(excluded);
    }
    expect(salonLower).toContain("badge applications");
    expect(salonLower).toContain("collapsible sections");

    const beacons = getComparisonBySlug("beacons");
    const bioLink = getComparisonBySlug("bio-link");
    const milkshake = getComparisonBySlug("milkshake");
    const freelancersUc = getUseCaseBySlug("freelancers");
    expect(beacons?.relatedComparisonSlugs).toContain("hoo-be");
    expect(creatorsUc?.relatedComparisonSlugs).toContain("hoo-be");
    expect(creatorKitTpl?.relatedComparisonSlugs).toContain("hoo-be");
    expect(localUc?.relatedTemplateSlugs).toContain("hair-stylist-salon-booking-bio");
    expect(localTpl?.relatedTemplateSlugs).toContain("hair-stylist-salon-booking-bio");
    expect(milkshake?.relatedTemplateSlugs).toContain("hair-stylist-salon-booking-bio");

    // /compare/lnk-bio & /templates/tattoo-artist-booking-bio truthfulness, bounds & bidirectional links
    const lnkBio = getComparisonBySlug("lnk-bio");
    expect(lnkBio).not.toBeNull();
    expect(lnkBio?.source).toBe("compare_lnk_bio");
    expect(lnkBio?.migrationSteps).toHaveLength(3);
    expect(lnkBio?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(lnkBio?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(lnkBio?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${lnkBio?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(lnkBio?.relatedComparisonSlugs).toContain("bio-link");
    expect(lnkBio?.relatedUseCaseSlugs).toContain("creators");
    expect(lnkBio?.relatedTemplateSlugs).toContain("tattoo-artist-booking-bio");

    const tattooTpl = getTemplateBySlug("tattoo-artist-booking-bio");
    expect(tattooTpl).not.toBeNull();
    expect(tattooTpl?.source).toBe("template_tattoo_artist_booking");
    expect(tattooTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(tattooTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(tattooTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(36);
    expect(tattooTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(64);
    expect(tattooTpl?.mockLinks).toHaveLength(3);
    expect(tattooTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(34);
    expect(tattooTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${tattooTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(tattooTpl?.primaryTheme).toBe("dracula");
    expect(tattooTpl?.alternateTheme).toBe("rosepine");
    expect(tattooTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of tattooTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }

    const tattooPreviewDomain = formatPreviewCustomDomain(tattooTpl?.mockHandle ?? "");
    expect(tattooPreviewDomain).toBe("ironwood-ink.example");
    expect(validateCustomDomain(tattooPreviewDomain)).toEqual({
      valid: true,
      normalized: "ironwood-ink.example",
    });

    const tattooLower = JSON.stringify(tattooTpl).toLowerCase();
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
      "verified client reviews",
    ]) {
      expect(tattooLower).not.toContain(excluded);
    }
    expect(tattooLower).toContain("badge applications");
    expect(tattooLower).toContain("collapsible sections");
    expect(tattooLower).toContain("scheduled link");

    expect(bioLink?.relatedComparisonSlugs).toContain("lnk-bio");
    expect(creatorsUc?.relatedComparisonSlugs).toContain("lnk-bio");
    expect(creatorKitTpl?.relatedComparisonSlugs).toContain("lnk-bio");
    expect(localUc?.relatedTemplateSlugs).toContain("tattoo-artist-booking-bio");
    expect(freelancersUc?.relatedTemplateSlugs).toContain("tattoo-artist-booking-bio");
    expect(salonTpl?.relatedTemplateSlugs).toContain("tattoo-artist-booking-bio");

    // /compare/tap-bio & /templates/dj-event-booking-bio truthfulness, bounds & bidirectional links
    const tapBio = getComparisonBySlug("tap-bio");
    expect(tapBio).not.toBeNull();
    expect(tapBio?.source).toBe("compare_tap_bio");
    expect(tapBio?.isDiscontinued).toBe(true);
    expect(tapBio?.discontinuedDateLabel).toBe("October 31, 2026");
    expect(tapBio?.discontinuedAlternativeHeading).toContain("Swipeable Card");
    expect(tapBio?.migrationSteps).toHaveLength(3);
    expect(tapBio?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(tapBio?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(tapBio?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${tapBio?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(tapBio?.relatedComparisonSlugs).toContain("milkshake");
    expect(tapBio?.relatedComparisonSlugs).toContain("bento");
    expect(tapBio?.relatedUseCaseSlugs).toContain("creators");
    expect(tapBio?.relatedUseCaseSlugs).toContain("musicians-and-artists");
    expect(tapBio?.relatedTemplateSlugs).toContain("dj-event-booking-bio");

    const djTpl = getTemplateBySlug("dj-event-booking-bio");
    expect(djTpl).not.toBeNull();
    expect(djTpl?.source).toBe("template_dj_event_booking");
    expect(djTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(djTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(djTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(djTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(16);
    expect(djTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(34);
    expect(djTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(64);
    expect(djTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of djTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(djTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(34);
    expect(djTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${djTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(djTpl?.primaryTheme).toBe("tokyo");
    expect(djTpl?.alternateTheme).toBe("dracula");
    expect(djTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of djTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }

    const djPreviewDomain = formatPreviewCustomDomain(djTpl?.mockHandle ?? "");
    expect(djPreviewDomain).toBe("pulse-decks.example");
    expect(validateCustomDomain(djPreviewDomain)).toEqual({
      valid: true,
      normalized: "pulse-decks.example",
    });

    const djLower = JSON.stringify(djTpl).toLowerCase();
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
      "verified client reviews",
    ]) {
      expect(djLower).not.toContain(excluded);
    }
    expect(djLower).toContain("badge applications");
    expect(djLower).toContain("collapsible sections");
    expect(djLower).toContain("scheduled link");

    const linktree = getComparisonBySlug("linktree");
    const musiciansUc = getUseCaseBySlug("musicians-and-artists");
    const musicianTpl = getTemplateBySlug("musician-artist-epk");
    expect(milkshake?.relatedComparisonSlugs).toContain("tap-bio");
    expect(bento?.relatedComparisonSlugs).toContain("tap-bio");
    expect(koji?.relatedComparisonSlugs).toContain("tap-bio");
    expect(creatorsUc?.relatedComparisonSlugs).toContain("tap-bio");
    expect(musiciansUc?.relatedComparisonSlugs).toContain("tap-bio");
    expect(creatorKitTpl?.relatedComparisonSlugs).toContain("tap-bio");
    expect(musiciansUc?.relatedTemplateSlugs).toContain("dj-event-booking-bio");
    expect(localUc?.relatedTemplateSlugs).toContain("dj-event-booking-bio");
    expect(musicianTpl?.relatedTemplateSlugs).toContain("dj-event-booking-bio");
    expect(localTpl?.relatedTemplateSlugs).toContain("dj-event-booking-bio");
    expect(linktree?.relatedTemplateSlugs).toContain("dj-event-booking-bio");
    expect(beacons?.relatedTemplateSlugs).toContain("dj-event-booking-bio");

    // /compare/bio-site & /templates/wedding-planner-booking-bio truthfulness, bounds & bidirectional links
    const bioSite = getComparisonBySlug("bio-site");
    expect(bioSite).not.toBeNull();
    expect(bioSite?.source).toBe("compare_bio_site");
    expect(bioSite?.competitorName).toBe("Bio Site");
    expect(bioSite?.migrationSteps).toHaveLength(3);
    expect(bioSite?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(bioSite?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(bioSite?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${bioSite?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(bioSite?.verdictBody).toContain("Squarespace");
    expect(bioSite?.verdictBody).toContain("bio.site");
    expect(bioSite?.relatedComparisonSlugs).toContain("carrd");
    expect(bioSite?.relatedComparisonSlugs).toContain("linktree");
    expect(bioSite?.relatedComparisonSlugs).toContain("milkshake");
    expect(bioSite?.relatedUseCaseSlugs).toContain("creators");
    expect(bioSite?.relatedUseCaseSlugs).toContain("freelancers");
    expect(bioSite?.relatedUseCaseSlugs).toContain("local-businesses");
    expect(bioSite?.relatedTemplateSlugs).toContain("wedding-planner-booking-bio");

    const weddingTpl = getTemplateBySlug("wedding-planner-booking-bio");
    expect(weddingTpl).not.toBeNull();
    expect(weddingTpl?.source).toBe("template_wedding_planner_booking");
    expect(weddingTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(weddingTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(weddingTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(weddingTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(16);
    expect(weddingTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(34);
    expect(weddingTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(64);
    expect(weddingTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of weddingTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(weddingTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(34);
    expect(weddingTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${weddingTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(weddingTpl?.primaryTheme).toBe("rosepine");
    expect(weddingTpl?.alternateTheme).toBe("mocha");
    expect(weddingTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of weddingTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }

    const weddingPreviewDomain = formatPreviewCustomDomain(weddingTpl?.mockHandle ?? "");
    expect(weddingPreviewDomain).toBe("ivory-aisle.example");
    expect(validateCustomDomain(weddingPreviewDomain)).toEqual({
      valid: true,
      normalized: "ivory-aisle.example",
    });

    const weddingLower = JSON.stringify(weddingTpl).toLowerCase();
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
      "verified client reviews",
    ]) {
      expect(weddingLower).not.toContain(excluded);
    }
    expect(weddingLower).toContain("badge applications");
    expect(weddingLower).toContain("collapsible sections");
    expect(weddingLower).toContain("scheduled link");

    const carrd = getComparisonBySlug("carrd");
    const photoTpl = getTemplateBySlug("photographer-booking-portfolio");
    expect(carrd?.relatedComparisonSlugs).toContain("bio-site");
    expect(linktree?.relatedComparisonSlugs).toContain("bio-site");
    expect(milkshake?.relatedComparisonSlugs).toContain("bio-site");
    expect(creatorsUc?.relatedComparisonSlugs).toContain("bio-site");
    expect(freelancersUc?.relatedComparisonSlugs).toContain("bio-site");
    expect(localUc?.relatedComparisonSlugs).toContain("bio-site");
    expect(photoTpl?.relatedComparisonSlugs).toContain("bio-site");
    expect(carrd?.relatedTemplateSlugs).toContain("wedding-planner-booking-bio");
    expect(freelancersUc?.relatedTemplateSlugs).toContain("wedding-planner-booking-bio");
    expect(localUc?.relatedTemplateSlugs).toContain("wedding-planner-booking-bio");
    expect(photoTpl?.relatedTemplateSlugs).toContain("wedding-planner-booking-bio");
    expect(djTpl?.relatedTemplateSlugs).toContain("wedding-planner-booking-bio");
    expect(localTpl?.relatedTemplateSlugs).toContain("wedding-planner-booking-bio");

    // /compare/snipfeed & /templates/esthetician-medspa-booking-bio truthfulness, bounds & bidirectional links
    const snipfeed = getComparisonBySlug("snipfeed");
    expect(snipfeed).not.toBeNull();
    expect(snipfeed?.source).toBe("compare_snipfeed");
    expect(snipfeed?.competitorName).toBe("Snipfeed");
    expect(snipfeed?.isDiscontinued).toBeUndefined();
    expect(snipfeed?.migrationSteps).toHaveLength(3);
    expect(snipfeed?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(snipfeed?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(snipfeed?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${snipfeed?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(snipfeed?.verdictBody).toContain("Planoly");
    expect(snipfeed?.verdictBody).toContain("Creator Store");
    expect(snipfeed?.relatedComparisonSlugs).toContain("stan-store");
    expect(snipfeed?.relatedComparisonSlugs).toContain("beacons");
    expect(snipfeed?.relatedComparisonSlugs).toContain("later-linkinbio");
    expect(snipfeed?.relatedUseCaseSlugs).toContain("creators");
    expect(snipfeed?.relatedUseCaseSlugs).toContain("coaches");
    expect(snipfeed?.relatedTemplateSlugs).toContain("esthetician-medspa-booking-bio");

    const estheticianTpl = getTemplateBySlug("esthetician-medspa-booking-bio");
    expect(estheticianTpl).not.toBeNull();
    expect(estheticianTpl?.source).toBe("template_esthetician_medspa_booking");
    expect(estheticianTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(estheticianTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(estheticianTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(estheticianTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(estheticianTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(estheticianTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(estheticianTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of estheticianTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(estheticianTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(estheticianTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${estheticianTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(estheticianTpl?.primaryTheme).toBe("rosepine");
    expect(estheticianTpl?.alternateTheme).toBe("macchiato");
    expect(estheticianTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of estheticianTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }

    const estheticianPreviewDomain = formatPreviewCustomDomain(estheticianTpl?.mockHandle ?? "");
    expect(estheticianPreviewDomain).toBe("lumen-skin.example");
    expect(validateCustomDomain(estheticianPreviewDomain)).toEqual({
      valid: true,
      normalized: "lumen-skin.example",
    });

    const estheticianLower = JSON.stringify(estheticianTpl).toLowerCase();
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
      "verified client reviews",
      "hipaa-compliant",
      "hipaa compliant",
      "cures acne",
      "eliminates wrinkles",
    ]) {
      expect(estheticianLower).not.toContain(excluded);
    }
    expect(estheticianLower).toContain("badge applications");
    expect(estheticianLower).toContain("collapsible sections");
    expect(estheticianLower).toContain("scheduled link");
    expect(estheticianLower).toContain("emr");

    const stanStore = getComparisonBySlug("stan-store");
    const later = getComparisonBySlug("later-linkinbio");
    const coachesUc = getUseCaseBySlug("coaches");
    expect(stanStore?.relatedComparisonSlugs).toContain("snipfeed");
    expect(beacons?.relatedComparisonSlugs).toContain("snipfeed");
    expect(later?.relatedComparisonSlugs).toContain("snipfeed");
    expect(creatorsUc?.relatedComparisonSlugs).toContain("snipfeed");
    expect(coachesUc?.relatedComparisonSlugs).toContain("snipfeed");
    expect(creatorKitTpl?.relatedComparisonSlugs).toContain("snipfeed");
    expect(localUc?.relatedTemplateSlugs).toContain("esthetician-medspa-booking-bio");
    expect(freelancersUc?.relatedTemplateSlugs).toContain("esthetician-medspa-booking-bio");
    expect(salonTpl?.relatedTemplateSlugs).toContain("esthetician-medspa-booking-bio");
    expect(localTpl?.relatedTemplateSlugs).toContain("esthetician-medspa-booking-bio");

    // /compare/pillar & /templates/nail-tech-lash-studio-booking-bio truthfulness, bounds & bidirectional links
    const pillar = getComparisonBySlug("pillar");
    expect(pillar).not.toBeNull();
    expect(pillar?.source).toBe("compare_pillar");
    expect(pillar?.competitorName).toBe("Pillar");
    expect(pillar?.isDiscontinued).toBeUndefined();
    expect(pillar?.migrationSteps).toHaveLength(3);
    expect(pillar?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(pillar?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(pillar?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${pillar?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(pillar?.verdictBody).toContain("pillar.io");
    expect(pillar?.verdictBody.toLowerCase()).toContain("media kit");
    expect(pillar?.relatedComparisonSlugs).toContain("beacons");
    expect(pillar?.relatedComparisonSlugs).toContain("stan-store");
    expect(pillar?.relatedComparisonSlugs).toContain("snipfeed");
    expect(pillar?.relatedComparisonSlugs).toContain("linktree");
    expect(pillar?.relatedUseCaseSlugs).toContain("creators");
    expect(pillar?.relatedUseCaseSlugs).toContain("coaches");
    expect(pillar?.relatedTemplateSlugs).toContain("creator-media-kit-bio");
    expect(pillar?.relatedTemplateSlugs).toContain("nail-tech-lash-studio-booking-bio");

    const nailLashTpl = getTemplateBySlug("nail-tech-lash-studio-booking-bio");
    expect(nailLashTpl).not.toBeNull();
    expect(nailLashTpl?.source).toBe("template_nail_tech_lash_studio_booking");
    expect(nailLashTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(nailLashTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(nailLashTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(nailLashTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(nailLashTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(nailLashTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(nailLashTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of nailLashTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(nailLashTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(nailLashTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${nailLashTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(nailLashTpl?.primaryTheme).toBe("rosepine");
    expect(nailLashTpl?.alternateTheme).toBe("dracula");
    expect(nailLashTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of nailLashTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }

    const nailLashPreviewDomain = formatPreviewCustomDomain(nailLashTpl?.mockHandle ?? "");
    expect(nailLashPreviewDomain).toBe("gloss-lash.example");
    expect(validateCustomDomain(nailLashPreviewDomain)).toEqual({
      valid: true,
      normalized: "gloss-lash.example",
    });

    const nailLashLower = JSON.stringify(nailLashTpl).toLowerCase();
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
      "verified client reviews",
    ]) {
      expect(nailLashLower).not.toContain(excluded);
    }
    expect(nailLashLower).toContain("badge applications");
    expect(nailLashLower).toContain("collapsible sections");
    expect(nailLashLower).toContain("scheduled link");
    expect(nailLashLower).toContain("aftercare");
    expect(nailLashLower).toContain("deposit");

    expect(beacons?.relatedComparisonSlugs).toContain("pillar");
    expect(stanStore?.relatedComparisonSlugs).toContain("pillar");
    expect(snipfeed?.relatedComparisonSlugs).toContain("pillar");
    expect(linktree?.relatedComparisonSlugs).toContain("pillar");
    expect(creatorsUc?.relatedComparisonSlugs).toContain("pillar");
    expect(coachesUc?.relatedComparisonSlugs).toContain("pillar");
    expect(creatorKitTpl?.relatedComparisonSlugs).toContain("pillar");
    expect(nailLashTpl?.relatedComparisonSlugs).toContain("pillar");
    expect(localUc?.relatedTemplateSlugs).toContain("nail-tech-lash-studio-booking-bio");
    expect(freelancersUc?.relatedTemplateSlugs).toContain("nail-tech-lash-studio-booking-bio");
    expect(salonTpl?.relatedTemplateSlugs).toContain("nail-tech-lash-studio-booking-bio");
    expect(estheticianTpl?.relatedTemplateSlugs).toContain("nail-tech-lash-studio-booking-bio");
    expect(localTpl?.relatedTemplateSlugs).toContain("nail-tech-lash-studio-booking-bio");

    // /compare/pensight & /templates/barber-shop-booking-bio truthfulness, bounds & bidirectional links
    const pensight = getComparisonBySlug("pensight");
    expect(pensight).not.toBeNull();
    expect(pensight?.source).toBe("compare_pensight");
    expect(pensight?.competitorName).toBe("Pensight");
    expect(pensight?.isDiscontinued).toBeUndefined();
    expect(pensight?.migrationSteps).toHaveLength(3);
    expect(pensight?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(pensight?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(pensight?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${pensight?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(pensight?.verdictBody).toContain("pensight.com");
    expect(pensight?.verdictBody.toLowerCase()).toContain("coaching");
    expect(pensight?.competitorFreeTier.toLowerCase()).toContain("free");
    expect(pensight?.relatedComparisonSlugs).toContain("stan-store");
    expect(pensight?.relatedComparisonSlugs).toContain("pillar");
    expect(pensight?.relatedComparisonSlugs).toContain("beacons");
    expect(pensight?.relatedComparisonSlugs).toContain("snipfeed");
    expect(pensight?.relatedComparisonSlugs).toContain("linktree");
    expect(pensight?.relatedUseCaseSlugs).toContain("coaches");
    expect(pensight?.relatedUseCaseSlugs).toContain("consultants");
    expect(pensight?.relatedUseCaseSlugs).toContain("creators");
    expect(pensight?.relatedTemplateSlugs).toContain("coach-discovery-call-bio");
    expect(pensight?.relatedTemplateSlugs).toContain("consultant-booking-page");
    expect(pensight?.relatedTemplateSlugs).toContain("barber-shop-booking-bio");

    const barberTpl = getTemplateBySlug("barber-shop-booking-bio");
    expect(barberTpl).not.toBeNull();
    expect(barberTpl?.source).toBe("template_barber_shop_booking");
    expect(barberTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(barberTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(barberTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(barberTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(barberTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(barberTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(barberTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of barberTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(barberTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(barberTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${barberTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(barberTpl?.primaryTheme).toBe("monokai");
    expect(barberTpl?.alternateTheme).toBe("tomorrow");
    expect(barberTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of barberTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }

    const barberPreviewDomain = formatPreviewCustomDomain(barberTpl?.mockHandle ?? "");
    expect(barberPreviewDomain).toBe("blade-studio.example");
    expect(validateCustomDomain(barberPreviewDomain)).toEqual({
      valid: true,
      normalized: "blade-studio.example",
    });

    const barberLower = JSON.stringify(barberTpl).toLowerCase();
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
      "verified client reviews",
    ]) {
      expect(barberLower).not.toContain(excluded);
    }
    expect(barberLower).toContain("badge applications");
    expect(barberLower).toContain("collapsible sections");
    expect(barberLower).toContain("scheduled link");
    expect(barberLower).toContain("walk-in");
    expect(barberLower).toContain("deposit");
    expect(barberLower).toContain("cancellation");

    const coachTpl = getTemplateBySlug("coach-discovery-call-bio");
    const consultantTpl = getTemplateBySlug("consultant-booking-page");
    expect(stanStore?.relatedComparisonSlugs).toContain("pensight");
    expect(pillar?.relatedComparisonSlugs).toContain("pensight");
    expect(beacons?.relatedComparisonSlugs).toContain("pensight");
    expect(snipfeed?.relatedComparisonSlugs).toContain("pensight");
    expect(linktree?.relatedComparisonSlugs).toContain("pensight");
    expect(coachesUc?.relatedComparisonSlugs).toContain("pensight");
    expect(consultantsUc?.relatedComparisonSlugs).toContain("pensight");
    expect(creatorsUc?.relatedComparisonSlugs).toContain("pensight");
    expect(coachTpl?.relatedComparisonSlugs).toContain("pensight");
    expect(consultantTpl?.relatedComparisonSlugs).toContain("pensight");
    expect(creatorKitTpl?.relatedComparisonSlugs).toContain("pensight");
    expect(barberTpl?.relatedComparisonSlugs).toContain("pensight");
    expect(localUc?.relatedTemplateSlugs).toContain("barber-shop-booking-bio");
    expect(freelancersUc?.relatedTemplateSlugs).toContain("barber-shop-booking-bio");
    expect(salonTpl?.relatedTemplateSlugs).toContain("barber-shop-booking-bio");
    expect(nailLashTpl?.relatedTemplateSlugs).toContain("barber-shop-booking-bio");
    expect(tattooTpl?.relatedTemplateSlugs).toContain("barber-shop-booking-bio");
    expect(localTpl?.relatedTemplateSlugs).toContain("barber-shop-booking-bio");

    // /compare/zaap truthfulness, budgets & bidirectional cross-links
    const zaap = getComparisonBySlug("zaap");
    expect(zaap).not.toBeNull();
    expect(zaap?.source).toBe("compare_zaap");
    expect(zaap?.isDiscontinued).toBeUndefined();
    expect(zaap?.migrationSteps).toHaveLength(3);
    expect(zaap?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(zaap?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(zaap?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${zaap?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const zaapLower = JSON.stringify(zaap).toLowerCase();
    expect(zaapLower).toContain("zaap.ai");
    expect(zaapLower).toContain("free starter tier");
    expect(zaapLower).toContain("digital");
    expect(zaapLower).toContain("email");
    expect(zaapLower).not.toContain("verified client reviews");
    expect(zaap?.relatedComparisonSlugs).toContain("pensight");
    expect(zaap?.relatedUseCaseSlugs).toContain("beauty-and-grooming-pros");
    expect(zaap?.relatedTemplateSlugs).toContain("massage-therapist-wellness-booking-bio");

    // /templates/massage-therapist-wellness-booking-bio budgets, domain & PHI/HIPAA boundaries
    const massageTpl = getTemplateBySlug("massage-therapist-wellness-booking-bio");
    expect(massageTpl).not.toBeNull();
    expect(massageTpl?.source).toBe("template_massage_therapist_wellness_booking");
    expect(massageTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(massageTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(massageTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(massageTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(massageTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(massageTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(massageTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of massageTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(massageTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(massageTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${massageTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(massageTpl?.primaryTheme).toBe("macchiato");
    expect(massageTpl?.alternateTheme).toBe("frappe");
    expect(massageTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of massageTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const massagePreviewDomain = formatPreviewCustomDomain(massageTpl?.mockHandle ?? "");
    expect(massagePreviewDomain).toBe("haven-massage.example");
    expect(validateCustomDomain(massagePreviewDomain)).toEqual({
      valid: true,
      normalized: "haven-massage.example",
    });

    const massageRaw = JSON.stringify(massageTpl);
    const massageLower = massageRaw.toLowerCase();
    for (const forbidden of [
      "hipaa-compliant",
      "hipaa compliant",
      "business associate agreement",
      "soap notes",
      "cures",
      "diagnoses",
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ]) {
      expect(massageLower).not.toContain(forbidden);
    }
    expect(massageLower).not.toMatch(/\bbaa\b/);
    expect(massageRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(massageRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    expect(massageLower).toContain("protected health information");
    expect(massageLower).toContain("live visitor chat");
    expect(massageLower).toContain("outbound gift-certificate");
    expect(massageLower).toContain("modality");
    expect(massageLower).toContain("waiver");
    expect(massageLower).toContain("cancellation");
    expect(massageLower).toContain("badge applications");

    // /use-cases/beauty-and-grooming-pros vertical hub cross-links & budgets
    const beautyUc = getUseCaseBySlug("beauty-and-grooming-pros");
    expect(beautyUc).not.toBeNull();
    expect(beautyUc?.source).toBe("use_case_beauty_and_grooming_pros");
    expect(beautyUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(beautyUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${beautyUc?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const beautyLower = JSON.stringify(beautyUc).toLowerCase();
    expect(beautyLower).not.toContain("verified client reviews");
    expect(beautyLower).not.toContain("hipaa-compliant");
    expect(beautyLower).not.toContain("hipaa compliant");
    expect(beautyLower).toContain("protected health information");

    const expectedBeautyTemplates = [
      "hair-stylist-salon-booking-bio",
      "barber-shop-booking-bio",
      "nail-tech-lash-studio-booking-bio",
      "esthetician-medspa-booking-bio",
      "tattoo-artist-booking-bio",
      "massage-therapist-wellness-booking-bio",
    ] as const;
    for (const tplSlug of expectedBeautyTemplates) {
      expect(beautyUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain("beauty-and-grooming-pros");
    }

    expect(pensight?.relatedComparisonSlugs).toContain("zaap");
    expect(stanStore?.relatedComparisonSlugs).toContain("zaap");
    expect(pillar?.relatedComparisonSlugs).toContain("zaap");
    expect(beacons?.relatedComparisonSlugs).toContain("zaap");
    expect(snipfeed?.relatedComparisonSlugs).toContain("zaap");
    expect(linktree?.relatedComparisonSlugs).toContain("zaap");
    expect(coachesUc?.relatedComparisonSlugs).toContain("zaap");
    expect(consultantsUc?.relatedComparisonSlugs).toContain("zaap");
    expect(creatorsUc?.relatedComparisonSlugs).toContain("zaap");
    expect(localUc?.relatedUseCaseSlugs).toContain("beauty-and-grooming-pros");
    expect(freelancersUc?.relatedUseCaseSlugs).toContain("beauty-and-grooming-pros");
    expect(localUc?.relatedTemplateSlugs).toContain("massage-therapist-wellness-booking-bio");
    expect(freelancersUc?.relatedTemplateSlugs).toContain("massage-therapist-wellness-booking-bio");
    expect(salonTpl?.relatedTemplateSlugs).toContain("massage-therapist-wellness-booking-bio");
    expect(nailLashTpl?.relatedTemplateSlugs).toContain("massage-therapist-wellness-booking-bio");
    expect(barberTpl?.relatedTemplateSlugs).toContain("massage-therapist-wellness-booking-bio");
    expect(localTpl?.relatedTemplateSlugs).toContain("massage-therapist-wellness-booking-bio");

    // /compare/komi truthfulness, zero invented 3p $ prices, bounds & bidirectional cross-links
    const komi = getComparisonBySlug("komi");
    expect(komi).not.toBeNull();
    expect(komi?.source).toBe("compare_komi");
    expect(komi?.competitorName).toBe("Komi");
    expect(komi?.isDiscontinued).toBeUndefined();
    expect(komi?.migrationSteps).toHaveLength(3);
    expect(komi?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(komi?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(komi?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${komi?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const komiRaw = JSON.stringify(komi);
    const komiLower = komiRaw.toLowerCase();
    expect(komi?.verdictBody).toContain("komi.io");
    expect(komi?.competitorFreeTier.toLowerCase()).toContain("starter");
    expect(komiLower).toContain("talent");
    expect(komiLower).toContain("brand");
    expect(komiLower).not.toContain("verified client reviews");
    expect(komiRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(komiRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ]) {
      expect(komiLower).not.toContain(excluded);
    }
    const allowedCatalogDollars = new Set<string>([
      PLAN_CATALOG.premium.price.annual,
      PLAN_CATALOG.premium.price.month,
      PLAN_CATALOG.pro.price.annual,
      PLAN_CATALOG.pro.price.month,
      PLAN_CATALOG.promax.price.annual,
      PLAN_CATALOG.promax.price.month,
    ]);
    for (const match of komiRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in komi`,
      ).toBe(true);
    }
    expect(komi?.relatedComparisonSlugs).toContain("hoo-be");
    expect(komi?.relatedComparisonSlugs).toContain("beacons");
    expect(komi?.relatedComparisonSlugs).toContain("pillar");
    expect(komi?.relatedComparisonSlugs).toContain("zaap");
    expect(komi?.relatedComparisonSlugs).toContain("stan-store");
    expect(komi?.relatedComparisonSlugs).toContain("linktree");
    expect(komi?.relatedUseCaseSlugs).toContain("event-and-wedding-pros");
    expect(komi?.relatedTemplateSlugs).toContain("florist-event-design-booking-bio");
    expect(hoobe?.relatedComparisonSlugs).toContain("komi");
    expect(beacons?.relatedComparisonSlugs).toContain("komi");
    expect(pillar?.relatedComparisonSlugs).toContain("komi");
    expect(zaap?.relatedComparisonSlugs).toContain("komi");
    expect(stanStore?.relatedComparisonSlugs).toContain("komi");
    expect(linktree?.relatedComparisonSlugs).toContain("komi");
    expect(creatorsUc?.relatedComparisonSlugs).toContain("komi");
    expect(getUseCaseBySlug("musicians-and-artists")?.relatedComparisonSlugs).toContain("komi");
    expect(freelancersUc?.relatedComparisonSlugs).toContain("komi");

    // /templates/florist-event-design-booking-bio budgets, domain, PII & distinct floral positioning
    const floristTpl = getTemplateBySlug("florist-event-design-booking-bio");
    expect(floristTpl).not.toBeNull();
    expect(floristTpl?.source).toBe("template_florist_event_design_booking");
    expect(floristTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(floristTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(floristTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(floristTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(floristTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(floristTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(floristTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of floristTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(floristTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(floristTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${floristTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(floristTpl?.primaryTheme).toBe("rosepine");
    expect(floristTpl?.alternateTheme).toBe("macchiato");
    expect(floristTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of floristTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const floristPreviewDomain = formatPreviewCustomDomain(floristTpl?.mockHandle ?? "");
    expect(floristPreviewDomain).toBe("petal-studio.example");
    expect(validateCustomDomain(floristPreviewDomain)).toEqual({
      valid: true,
      normalized: "petal-studio.example",
    });

    const floristRaw = JSON.stringify(floristTpl);
    const floristLower = floristRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ]) {
      expect(floristLower).not.toContain(forbidden);
    }
    expect(floristRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(floristRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    expect(floristLower).toContain("lookbook");
    expect(floristLower).toContain("venue");
    expect(floristLower).toContain("delivery");
    expect(floristLower).toContain("petal-studio.example");
    expect(floristLower).toContain("badge applications");

    // /use-cases/event-and-wedding-pros vertical hub cross-links, PII/client hygiene & budgets
    const eventsUc = getUseCaseBySlug("event-and-wedding-pros");
    expect(eventsUc).not.toBeNull();
    expect(eventsUc?.source).toBe("use_case_event_and_wedding_pros");
    expect(eventsUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(eventsUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${eventsUc?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const eventsRaw = JSON.stringify(eventsUc);
    const eventsLower = eventsRaw.toLowerCase();
    expect(eventsRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(eventsRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ]) {
      expect(eventsLower).not.toContain(forbidden);
    }
    expect(eventsLower).toContain("event-booking.example");

    const expectedEventTemplates = [
      "wedding-planner-booking-bio",
      "florist-event-design-booking-bio",
      "photographer-booking-portfolio",
      "dj-event-booking-bio",
    ] as const;
    for (const tplSlug of expectedEventTemplates) {
      expect(eventsUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain("event-and-wedding-pros");
    }
    expect(localUc?.relatedUseCaseSlugs).toContain("event-and-wedding-pros");
    expect(freelancersUc?.relatedUseCaseSlugs).toContain("event-and-wedding-pros");
    expect(getUseCaseBySlug("musicians-and-artists")?.relatedUseCaseSlugs).toContain(
      "event-and-wedding-pros",
    );
    expect(localUc?.relatedTemplateSlugs).toContain("florist-event-design-booking-bio");
    expect(freelancersUc?.relatedTemplateSlugs).toContain("florist-event-design-booking-bio");
    expect(getTemplateBySlug("wedding-planner-booking-bio")?.relatedTemplateSlugs).toContain(
      "florist-event-design-booking-bio",
    );
    expect(getTemplateBySlug("photographer-booking-portfolio")?.relatedTemplateSlugs).toContain(
      "florist-event-design-booking-bio",
    );
    expect(getTemplateBySlug("dj-event-booking-bio")?.relatedTemplateSlugs).toContain(
      "florist-event-design-booking-bio",
    );
    expect(localTpl?.relatedTemplateSlugs).toContain("florist-event-design-booking-bio");

    // /compare/solo-to truthfulness, zero invented 3p $ prices, bounds & bidirectional cross-links
    const soloTo = getComparisonBySlug("solo-to");
    expect(soloTo).not.toBeNull();
    expect(soloTo?.source).toBe("compare_solo_to");
    expect(soloTo?.competitorName).toBe("Solo.to");
    expect(soloTo?.isDiscontinued).toBeUndefined();
    expect(soloTo?.migrationSteps).toHaveLength(3);
    expect(soloTo?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(soloTo?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(soloTo?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${soloTo?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const soloToRaw = JSON.stringify(soloTo);
    const soloToLower = soloToRaw.toLowerCase();
    expect(soloTo?.verdictBody).toContain("solo.to");
    expect(soloToLower).toContain("embed");
    expect(soloToLower).toContain("pixel");
    expect(soloToLower).not.toContain("verified client reviews");
    expect(soloToRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(soloToRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ]) {
      expect(soloToLower).not.toContain(excluded);
    }
    for (const match of soloToRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in solo-to`,
      ).toBe(true);
    }
    expect(soloTo?.relatedComparisonSlugs).toContain("bio-link");
    expect(soloTo?.relatedComparisonSlugs).toContain("lnk-bio");
    expect(soloTo?.relatedComparisonSlugs).toContain("carrd");
    expect(soloTo?.relatedComparisonSlugs).toContain("hoo-be");
    expect(soloTo?.relatedComparisonSlugs).toContain("bio-site");
    expect(soloTo?.relatedComparisonSlugs).toContain("linktree");
    expect(soloTo?.relatedUseCaseSlugs).toContain("fitness-and-wellness-coaches");
    expect(soloTo?.relatedTemplateSlugs).toContain("interior-designer-staging-booking-bio");
    expect(getComparisonBySlug("bio-link")?.relatedComparisonSlugs).toContain("solo-to");
    expect(lnkBio?.relatedComparisonSlugs).toContain("solo-to");
    expect(getComparisonBySlug("carrd")?.relatedComparisonSlugs).toContain("solo-to");
    expect(hoobe?.relatedComparisonSlugs).toContain("solo-to");
    expect(bioSite?.relatedComparisonSlugs).toContain("solo-to");
    expect(linktree?.relatedComparisonSlugs).toContain("solo-to");
    expect(creatorsUc?.relatedComparisonSlugs).toContain("solo-to");
    expect(freelancersUc?.relatedComparisonSlugs).toContain("solo-to");
    expect(getUseCaseBySlug("musicians-and-artists")?.relatedComparisonSlugs).toContain("solo-to");
    expect(getTemplateBySlug("creator-media-kit-bio")?.relatedComparisonSlugs).toContain("solo-to");
    expect(getTemplateBySlug("musician-artist-epk")?.relatedComparisonSlugs).toContain("solo-to");

    // /templates/interior-designer-staging-booking-bio budgets, domain, PII & distinct positioning
    const interiorTpl = getTemplateBySlug("interior-designer-staging-booking-bio");
    expect(interiorTpl).not.toBeNull();
    expect(interiorTpl?.source).toBe("template_interior_designer_staging_booking");
    expect(interiorTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(interiorTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(interiorTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(interiorTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(interiorTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(interiorTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(interiorTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of interiorTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(interiorTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(interiorTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${interiorTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(interiorTpl?.primaryTheme).toBe("mocha");
    expect(interiorTpl?.alternateTheme).toBe("rosepine");
    expect(interiorTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of interiorTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const interiorPreviewDomain = formatPreviewCustomDomain(interiorTpl?.mockHandle ?? "");
    expect(interiorPreviewDomain).toBe("linen-design.example");
    expect(validateCustomDomain(interiorPreviewDomain)).toEqual({
      valid: true,
      normalized: "linen-design.example",
    });

    const interiorRaw = JSON.stringify(interiorTpl);
    const interiorLower = interiorRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ]) {
      expect(interiorLower).not.toContain(forbidden);
    }
    expect(interiorRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(interiorRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    expect(interiorLower).toContain("lookbook");
    expect(interiorLower).toContain("staging");
    expect(interiorLower).toContain("moodboard");
    expect(interiorLower).toContain("linen-design.example");
    expect(interiorLower).toContain("badge applications");
    expect(realEstateTpl?.relatedTemplateSlugs).toContain("interior-designer-staging-booking-bio");
    expect(getTemplateBySlug("freelancer-portfolio-hub")?.relatedTemplateSlugs).toContain(
      "interior-designer-staging-booking-bio",
    );
    expect(getTemplateBySlug("photographer-booking-portfolio")?.relatedTemplateSlugs).toContain(
      "interior-designer-staging-booking-bio",
    );
    expect(localTpl?.relatedTemplateSlugs).toContain("interior-designer-staging-booking-bio");
    expect(freelancersUc?.relatedTemplateSlugs).toContain("interior-designer-staging-booking-bio");
    expect(consultantsUc?.relatedTemplateSlugs).toContain("interior-designer-staging-booking-bio");
    expect(localUc?.relatedTemplateSlugs).toContain("interior-designer-staging-booking-bio");

    // /use-cases/fitness-and-wellness-coaches vertical hub cross-links, PHI/PII hygiene & budgets
    const fitnessUc = getUseCaseBySlug("fitness-and-wellness-coaches");
    expect(fitnessUc).not.toBeNull();
    expect(fitnessUc?.source).toBe("use_case_fitness_and_wellness_coaches");
    expect(fitnessUc?.audienceName.length ?? 999).toBeLessThanOrEqual(31);
    expect(fitnessUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(fitnessUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${fitnessUc?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const fitnessUcRaw = JSON.stringify(fitnessUc);
    const fitnessUcLower = fitnessUcRaw.toLowerCase();
    expect(fitnessUcRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(fitnessUcRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "hipaa-compliant",
      "hipaa compliant",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ]) {
      expect(fitnessUcLower).not.toContain(forbidden);
    }
    expect(fitnessUcLower).toContain("protected health information");
    expect(fitnessUcLower).toContain("fit-wellness.example");

    const expectedFitnessTemplates = [
      "fitness-trainer-booking-bio",
      "massage-therapist-wellness-booking-bio",
      "coach-discovery-call-bio",
      "esthetician-medspa-booking-bio",
    ] as const;
    for (const tplSlug of expectedFitnessTemplates) {
      expect(fitnessUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain(
        "fitness-and-wellness-coaches",
      );
    }
    expect(coachesUc?.relatedUseCaseSlugs).toContain("fitness-and-wellness-coaches");
    expect(beautyUc?.relatedUseCaseSlugs).toContain("fitness-and-wellness-coaches");
    expect(localUc?.relatedUseCaseSlugs).toContain("fitness-and-wellness-coaches");
    expect(linktree?.relatedUseCaseSlugs).toContain("fitness-and-wellness-coaches");
    expect(getComparisonBySlug("shorby")?.relatedUseCaseSlugs).toContain(
      "fitness-and-wellness-coaches",
    );
    expect(pensight?.relatedUseCaseSlugs).toContain("fitness-and-wellness-coaches");

    // /compare/hopp truthfulness, zero invented 3p $ prices, bounds & bidirectional cross-links
    const hopp = getComparisonBySlug("hopp");
    expect(hopp).not.toBeNull();
    expect(hopp?.source).toBe("compare_hopp");
    expect(hopp?.competitorName).toBe("Hopp");
    expect(hopp?.isDiscontinued).toBeUndefined();
    expect(hopp?.migrationSteps).toHaveLength(3);
    expect(hopp?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(hopp?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(hopp?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${hopp?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const hoppRaw = JSON.stringify(hopp);
    const hoppLower = hoppRaw.toLowerCase();
    expect(hopp?.verdictBody).toContain("Wix");
    expect(hoppLower).toContain("url shortener");
    expect(hoppLower).toContain("pre-roll");
    expect(hoppLower).toContain("promo");
    expect(hoppLower).not.toContain("verified client reviews");
    expect(hoppRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(hoppRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ]) {
      expect(hoppLower).not.toContain(excluded);
    }
    for (const match of hoppRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in hopp`,
      ).toBe(true);
    }
    expect(hopp?.relatedComparisonSlugs).toContain("bio-site");
    expect(hopp?.relatedComparisonSlugs).toContain("carrd");
    expect(hopp?.relatedComparisonSlugs).toContain("solo-to");
    expect(hopp?.relatedComparisonSlugs).toContain("linktree");
    expect(hopp?.relatedComparisonSlugs).toContain("beacons");
    expect(hopp?.relatedComparisonSlugs).toContain("lnk-bio");
    expect(hopp?.relatedUseCaseSlugs).toContain("home-and-design-pros");
    expect(hopp?.relatedTemplateSlugs).toContain("personal-chef-catering-booking-bio");
    expect(bioSite?.relatedComparisonSlugs).toContain("hopp");
    expect(getComparisonBySlug("carrd")?.relatedComparisonSlugs).toContain("hopp");
    expect(soloTo?.relatedComparisonSlugs).toContain("hopp");
    expect(linktree?.relatedComparisonSlugs).toContain("hopp");
    expect(beacons?.relatedComparisonSlugs).toContain("hopp");
    expect(lnkBio?.relatedComparisonSlugs).toContain("hopp");
    expect(creatorsUc?.relatedComparisonSlugs).toContain("hopp");
    expect(freelancersUc?.relatedComparisonSlugs).toContain("hopp");
    expect(localUc?.relatedComparisonSlugs).toContain("hopp");
    expect(getTemplateBySlug("creator-media-kit-bio")?.relatedComparisonSlugs).toContain("hopp");
    expect(localTpl?.relatedComparisonSlugs).toContain("hopp");

    // /templates/personal-chef-catering-booking-bio budgets, domain, allergen boundary & distinct positioning
    const chefTpl = getTemplateBySlug("personal-chef-catering-booking-bio");
    expect(chefTpl).not.toBeNull();
    expect(chefTpl?.source).toBe("template_personal_chef_catering_booking");
    expect(chefTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(chefTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(chefTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(chefTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(chefTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(chefTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(chefTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of chefTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(chefTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(chefTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${chefTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(chefTpl?.primaryTheme).toBe("rosepine");
    expect(chefTpl?.alternateTheme).toBe("tomorrow");
    expect(chefTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of chefTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const chefPreviewDomain = formatPreviewCustomDomain(chefTpl?.mockHandle ?? "");
    expect(chefPreviewDomain).toBe("hearth-chef.example");
    expect(validateCustomDomain(chefPreviewDomain)).toEqual({
      valid: true,
      normalized: "hearth-chef.example",
    });

    const chefRaw = JSON.stringify(chefTpl);
    const chefLower = chefRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "hipaa-compliant",
      "hipaa compliant",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ]) {
      expect(chefLower).not.toContain(forbidden);
    }
    expect(chefRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(chefRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    expect(chefLower).toContain("tasting");
    expect(chefLower).toContain("meal-prep");
    expect(chefLower).toContain("allergen");
    expect(chefLower).toContain("live visitor chat");
    expect(chefLower).toContain("hearth-chef.example");
    expect(chefLower).toContain("badge applications");
    expect(getTemplateBySlug("florist-event-design-booking-bio")?.relatedTemplateSlugs).toContain(
      "personal-chef-catering-booking-bio",
    );
    expect(getTemplateBySlug("wedding-planner-booking-bio")?.relatedTemplateSlugs).toContain(
      "personal-chef-catering-booking-bio",
    );
    expect(localTpl?.relatedTemplateSlugs).toContain("personal-chef-catering-booking-bio");
    expect(getTemplateBySlug("dj-event-booking-bio")?.relatedTemplateSlugs).toContain(
      "personal-chef-catering-booking-bio",
    );
    expect(eventsUc?.relatedTemplateSlugs).toContain("personal-chef-catering-booking-bio");
    expect(localUc?.relatedTemplateSlugs).toContain("personal-chef-catering-booking-bio");
    expect(freelancersUc?.relatedTemplateSlugs).toContain("personal-chef-catering-booking-bio");

    // /use-cases/home-and-design-pros vertical hub cross-links, PII/client hygiene & budgets
    const homeDesignUc = getUseCaseBySlug("home-and-design-pros");
    expect(homeDesignUc).not.toBeNull();
    expect(homeDesignUc?.source).toBe("use_case_home_and_design_pros");
    expect(homeDesignUc?.audienceName.length ?? 999).toBeLessThanOrEqual(31);
    expect(homeDesignUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(homeDesignUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${homeDesignUc?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const homeDesignUcRaw = JSON.stringify(homeDesignUc);
    const homeDesignUcLower = homeDesignUcRaw.toLowerCase();
    expect(homeDesignUcRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(homeDesignUcRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ]) {
      expect(homeDesignUcLower).not.toContain(forbidden);
    }
    expect(homeDesignUcLower).toContain("home-design.example");

    const expectedHomeDesignTemplates = [
      "interior-designer-staging-booking-bio",
      "real-estate-agent-bio-hub",
      "local-service-booking-hub",
      "photographer-booking-portfolio",
    ] as const;
    for (const tplSlug of expectedHomeDesignTemplates) {
      expect(homeDesignUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain("home-and-design-pros");
    }
    expect(localUc?.relatedUseCaseSlugs).toContain("home-and-design-pros");
    expect(freelancersUc?.relatedUseCaseSlugs).toContain("home-and-design-pros");
    expect(consultantsUc?.relatedUseCaseSlugs).toContain("home-and-design-pros");
    expect(linktree?.relatedUseCaseSlugs).toContain("home-and-design-pros");
    expect(bioSite?.relatedUseCaseSlugs).toContain("home-and-design-pros");
    expect(getComparisonBySlug("carrd")?.relatedUseCaseSlugs).toContain("home-and-design-pros");

    // /compare/direct-me truthfulness, zero invented 3p $ prices, bounds & bidirectional cross-links
    const directMe = getComparisonBySlug("direct-me");
    expect(directMe).not.toBeNull();
    expect(directMe?.source).toBe("compare_direct_me");
    expect(directMe?.competitorName).toBe("Direct.me");
    expect(directMe?.isDiscontinued).toBeUndefined();
    expect(directMe?.migrationSteps).toHaveLength(3);
    expect(directMe?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(directMe?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(directMe?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${directMe?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const directMeRaw = JSON.stringify(directMe);
    const directMeLower = directMeRaw.toLowerCase();
    expect(directMeLower).toContain("link tiles");
    expect(directMeLower).toContain("tag");
    expect(directMeLower).toContain("deep linking");
    expect(directMeLower).toContain("short links");
    expect(directMeLower).toContain("media kit");
    expect(directMeLower).toContain("starter, pro, business, and specialist");
    expect(directMeLower).not.toContain("verified client reviews");
    expect(directMeRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(directMeRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ]) {
      expect(directMeLower).not.toContain(excluded);
    }
    for (const match of directMeRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in direct-me`,
      ).toBe(true);
    }
    expect(directMe?.relatedComparisonSlugs).toContain("bio-link");
    expect(directMe?.relatedComparisonSlugs).toContain("solo-to");
    expect(directMe?.relatedComparisonSlugs).toContain("hopp");
    expect(directMe?.relatedComparisonSlugs).toContain("lnk-bio");
    expect(directMe?.relatedComparisonSlugs).toContain("linktree");
    expect(directMe?.relatedComparisonSlugs).toContain("beacons");
    expect(directMe?.relatedUseCaseSlugs).toContain("educators-and-tutors");
    expect(directMe?.relatedTemplateSlugs).toContain("tutor-music-teacher-booking-bio");
    expect(getComparisonBySlug("bio-link")?.relatedComparisonSlugs).toContain("direct-me");
    expect(soloTo?.relatedComparisonSlugs).toContain("direct-me");
    expect(hopp?.relatedComparisonSlugs).toContain("direct-me");
    expect(lnkBio?.relatedComparisonSlugs).toContain("direct-me");
    expect(linktree?.relatedComparisonSlugs).toContain("direct-me");
    expect(beacons?.relatedComparisonSlugs).toContain("direct-me");
    expect(creatorsUc?.relatedComparisonSlugs).toContain("direct-me");
    expect(freelancersUc?.relatedComparisonSlugs).toContain("direct-me");
    expect(getUseCaseBySlug("musicians-and-artists")?.relatedComparisonSlugs).toContain(
      "direct-me",
    );
    expect(getTemplateBySlug("creator-media-kit-bio")?.relatedComparisonSlugs).toContain(
      "direct-me",
    );
    expect(getTemplateBySlug("musician-artist-epk")?.relatedComparisonSlugs).toContain("direct-me");

    // /templates/tutor-music-teacher-booking-bio budgets, domain, COPPA/FERPA parent boundary & distinct positioning
    const tutorTpl = getTemplateBySlug("tutor-music-teacher-booking-bio");
    expect(tutorTpl).not.toBeNull();
    expect(tutorTpl?.source).toBe("template_tutor_music_teacher_booking");
    expect(tutorTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(tutorTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(tutorTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(tutorTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(tutorTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(tutorTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(tutorTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of tutorTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(tutorTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(tutorTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${tutorTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(tutorTpl?.primaryTheme).toBe("tokyo");
    expect(tutorTpl?.alternateTheme).toBe("frappe");
    expect(tutorTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of tutorTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const tutorPreviewDomain = formatPreviewCustomDomain(tutorTpl?.mockHandle ?? "");
    expect(tutorPreviewDomain).toBe("cadence-tutor.example");
    expect(validateCustomDomain(tutorPreviewDomain)).toEqual({
      valid: true,
      normalized: "cadence-tutor.example",
    });

    const tutorRaw = JSON.stringify(tutorTpl);
    const tutorLower = tutorRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "coppa-compliant",
      "coppa compliant",
      "ferpa-compliant",
      "ferpa compliant",
      "hipaa-compliant",
      "hipaa compliant",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ]) {
      expect(tutorLower).not.toContain(forbidden);
    }
    expect(tutorRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(tutorRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    expect(tutorLower).toContain("trial-lesson");
    expect(tutorLower).toContain("semester");
    expect(tutorLower).toContain("practice-sheet");
    expect(tutorLower).toContain("parents, legal guardians, or adult learners (18+)");
    expect(tutorLower).toContain("live visitor chat");
    expect(tutorLower).toContain("cadence-tutor.example");
    expect(tutorLower).toContain("badge applications");
    expect(getTemplateBySlug("coach-discovery-call-bio")?.relatedTemplateSlugs).toContain(
      "tutor-music-teacher-booking-bio",
    );
    expect(getTemplateBySlug("consultant-booking-page")?.relatedTemplateSlugs).toContain(
      "tutor-music-teacher-booking-bio",
    );
    expect(getTemplateBySlug("musician-artist-epk")?.relatedTemplateSlugs).toContain(
      "tutor-music-teacher-booking-bio",
    );
    expect(localTpl?.relatedTemplateSlugs).toContain("tutor-music-teacher-booking-bio");
    expect(coachesUc?.relatedTemplateSlugs).toContain("tutor-music-teacher-booking-bio");
    expect(getUseCaseBySlug("musicians-and-artists")?.relatedTemplateSlugs).toContain(
      "tutor-music-teacher-booking-bio",
    );
    expect(localUc?.relatedTemplateSlugs).toContain("tutor-music-teacher-booking-bio");

    // /use-cases/educators-and-tutors vertical hub cross-links, COPPA/FERPA parent boundary & budgets
    const educatorsUc = getUseCaseBySlug("educators-and-tutors");
    expect(educatorsUc).not.toBeNull();
    expect(educatorsUc?.source).toBe("use_case_educators_and_tutors");
    expect(educatorsUc?.audienceName.length ?? 999).toBeLessThanOrEqual(31);
    expect(educatorsUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(educatorsUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${educatorsUc?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const educatorsUcRaw = JSON.stringify(educatorsUc);
    const educatorsUcLower = educatorsUcRaw.toLowerCase();
    expect(educatorsUcRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(educatorsUcRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "coppa-compliant",
      "coppa compliant",
      "ferpa-compliant",
      "ferpa compliant",
      "hipaa-compliant",
      "hipaa compliant",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ]) {
      expect(educatorsUcLower).not.toContain(forbidden);
    }
    expect(educatorsUcLower).toContain("educators-tutors.example");
    expect(educatorsUcLower).toContain("parents, legal guardians, or adult learners (18+)");

    const expectedEducatorTemplates = [
      "tutor-music-teacher-booking-bio",
      "coach-discovery-call-bio",
      "consultant-booking-page",
      "musician-artist-epk",
    ] as const;
    for (const tplSlug of expectedEducatorTemplates) {
      expect(educatorsUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain("educators-and-tutors");
    }
    expect(coachesUc?.relatedUseCaseSlugs).toContain("educators-and-tutors");
    expect(consultantsUc?.relatedUseCaseSlugs).toContain("educators-and-tutors");
    expect(getUseCaseBySlug("musicians-and-artists")?.relatedUseCaseSlugs).toContain(
      "educators-and-tutors",
    );
    expect(localUc?.relatedUseCaseSlugs).toContain("educators-and-tutors");
    expect(linktree?.relatedUseCaseSlugs).toContain("educators-and-tutors");
    expect(pensight?.relatedUseCaseSlugs).toContain("educators-and-tutors");
    expect(getComparisonBySlug("zaap")?.relatedUseCaseSlugs).toContain("educators-and-tutors");

    // /compare/allmylinks truthfulness, anti-conflation, zero invented 3p $ prices, bounds & cross-links
    const allmylinks = getComparisonBySlug("allmylinks");
    expect(allmylinks).not.toBeNull();
    expect(allmylinks?.source).toBe("compare_allmylinks");
    expect(allmylinks?.competitorName).toBe("AllMyLinks");
    expect(allmylinks?.isDiscontinued).toBeUndefined();
    expect(allmylinks?.migrationSteps).toHaveLength(3);
    expect(allmylinks?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(allmylinks?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(allmylinks?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${allmylinks?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const allmylinksRaw = JSON.stringify(allmylinks);
    const allmylinksLower = allmylinksRaw.toLowerCase();
    expect(allmylinksLower).toContain("allmylinks.com");
    expect(allmylinksLower).toContain("social icons");
    expect(allmylinksLower).toContain("cname");
    expect(allmylinksLower).toContain("qr code");
    expect(allmylinksLower).not.toContain("allmylinks.club");
    expect(allmylinksLower).not.toContain("getallmylinks");
    expect(allmylinksLower).not.toContain("pro embeds");
    expect(allmylinksLower).not.toContain("featured embeds");
    expect(allmylinksLower).not.toContain("verified client reviews");
    expect(allmylinksRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(allmylinksRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(allmylinksLower).not.toContain(excluded);
    }
    for (const match of allmylinksRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in allmylinks`,
      ).toBe(true);
    }
    for (const compSlug of [
      "bio-link",
      "direct-me",
      "solo-to",
      "lnk-bio",
      "linktree",
      "beacons",
    ] as const) {
      expect(allmylinks?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedComparisonSlugs).toContain("allmylinks");
    }
    for (const ucSlug of [
      "creators",
      "freelancers",
      "local-businesses",
      "pet-and-animal-pros",
    ] as const) {
      expect(allmylinks?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedComparisonSlugs).toContain("allmylinks");
    }
    for (const tplSlug of [
      "creator-media-kit-bio",
      "local-service-booking-hub",
      "pet-groomer-trainer-booking-bio",
    ] as const) {
      expect(allmylinks?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedComparisonSlugs).toContain("allmylinks");
    }

    // /templates/pet-groomer-trainer-booking-bio budgets, domain, pet-care safety boundaries & cross-links
    const petTpl = getTemplateBySlug("pet-groomer-trainer-booking-bio");
    expect(petTpl).not.toBeNull();
    expect(petTpl?.source).toBe("template_pet_groomer_trainer_booking");
    expect(petTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(petTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(petTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(petTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(petTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(petTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(petTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of petTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(petTpl?.mockHighlightPill).toBe("Pro · Intro Slots & Reviews");
    expect(petTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(petTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${petTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(petTpl?.primaryTheme).toBe("macchiato");
    expect(petTpl?.alternateTheme).toBe("mocha");
    expect(petTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of petTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const petPreviewDomain = formatPreviewCustomDomain(petTpl?.mockHandle ?? "");
    expect(petPreviewDomain).toBe("coat-and-paw.example");
    expect(validateCustomDomain(petPreviewDomain)).toEqual({
      valid: true,
      normalized: "coat-and-paw.example",
    });

    const petTplRaw = JSON.stringify(petTpl);
    const petTplLower = petTplRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "hipaa-compliant",
      "hipaa compliant",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(petTplLower).not.toContain(forbidden);
    }
    expect(petTplRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(petTplRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    expect(petTplLower).toContain("breed");
    expect(petTplLower).toContain("vaccination");
    expect(petTplLower).toContain("mobile");
    expect(petTplLower).toContain("obedience");
    expect(petTplLower).toContain("home-access/gate/alarm codes");
    expect(petTplLower).toContain("emergency-vet phone numbers");
    expect(petTplLower).toContain("coat-and-paw.example");
    expect(petTplLower).toContain("badge applications");
    for (const compSlug of ["allmylinks", "taplink", "linktree"] as const) {
      expect(petTpl?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedTemplateSlugs).toContain(
        "pet-groomer-trainer-booking-bio",
      );
    }
    for (const ucSlug of [
      "pet-and-animal-pros",
      "local-businesses",
      "beauty-and-grooming-pros",
      "coaches",
    ] as const) {
      expect(petTpl?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedTemplateSlugs).toContain(
        "pet-groomer-trainer-booking-bio",
      );
    }
    for (const relTplSlug of [
      "local-service-booking-hub",
      "photographer-booking-portfolio",
      "coach-discovery-call-bio",
      "hair-stylist-salon-booking-bio",
    ] as const) {
      expect(petTpl?.relatedTemplateSlugs).toContain(relTplSlug);
      expect(getTemplateBySlug(relTplSlug)?.relatedTemplateSlugs).toContain(
        "pet-groomer-trainer-booking-bio",
      );
    }

    // /use-cases/pet-and-animal-pros vertical hub cross-links, pet-care safety boundaries & budgets
    const petUc = getUseCaseBySlug("pet-and-animal-pros");
    expect(petUc).not.toBeNull();
    expect(petUc?.source).toBe("use_case_pet_and_animal_pros");
    expect(petUc?.audienceName.length ?? 999).toBeLessThanOrEqual(31);
    expect(petUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(petUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${petUc?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const petUcRaw = JSON.stringify(petUc);
    const petUcLower = petUcRaw.toLowerCase();
    expect(petUcRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(petUcRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "hipaa-compliant",
      "hipaa compliant",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(petUcLower).not.toContain(forbidden);
    }
    expect(petUcLower).toContain("pet-care-pros.example");
    expect(petUcLower).toContain("home-access/gate/alarm codes");
    expect(petUcLower).toContain("emergency-vet phone numbers");

    const expectedPetTemplates = [
      "pet-groomer-trainer-booking-bio",
      "local-service-booking-hub",
      "photographer-booking-portfolio",
      "coach-discovery-call-bio",
    ] as const;
    for (const tplSlug of expectedPetTemplates) {
      expect(petUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain("pet-and-animal-pros");
    }
    for (const relUcSlug of [
      "local-businesses",
      "beauty-and-grooming-pros",
      "coaches",
      "freelancers",
    ] as const) {
      expect(petUc?.relatedUseCaseSlugs).toContain(relUcSlug);
      expect(getUseCaseBySlug(relUcSlug)?.relatedUseCaseSlugs).toContain("pet-and-animal-pros");
    }
    for (const compSlug of ["allmylinks", "bio-site", "taplink", "linktree"] as const) {
      expect(petUc?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedUseCaseSlugs).toContain("pet-and-animal-pros");
    }

    // /compare/liinks truthfulness, anti-conflation, zero invented 3p $ prices, bounds & cross-links
    const liinks = getComparisonBySlug("liinks");
    expect(liinks).not.toBeNull();
    expect(liinks?.source).toBe("compare_liinks");
    expect(liinks?.competitorName).toBe("Liinks");
    expect(liinks?.isDiscontinued).toBeUndefined();
    expect(liinks?.migrationSteps).toHaveLength(3);
    expect(liinks?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(liinks?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(liinks?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${liinks?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const liinksRaw = JSON.stringify(liinks);
    const liinksLower = liinksRaw.toLowerCase();
    expect(liinksLower).toContain("liinks.co");
    expect(liinksLower).toContain("carousel");
    expect(liinksLower).toContain("folders");
    expect(liinksLower).toContain("redirects");
    expect(liinksLower).toContain("rest api");
    expect(liinksLower).not.toContain("liink.is");
    expect(liinksLower).not.toContain("liinks.com");
    expect(liinksLower).not.toContain("liinks.app");
    expect(liinksLower).not.toContain("liinks.io");
    expect(liinksLower).not.toContain("liinks.bio");
    expect(liinksLower).not.toContain("verified client reviews");
    expect(liinksRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(liinksRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(liinksLower).not.toContain(excluded);
    }
    for (const match of liinksRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in liinks`,
      ).toBe(true);
    }
    for (const compSlug of [
      "carrd",
      "bio-site",
      "campsite",
      "taplink",
      "linktree",
      "beacons",
    ] as const) {
      expect(liinks?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedComparisonSlugs).toContain("liinks");
    }
    for (const ucSlug of [
      "creators",
      "freelancers",
      "local-businesses",
      "auto-and-mobile-pros",
    ] as const) {
      expect(liinks?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedComparisonSlugs).toContain("liinks");
    }
    for (const tplSlug of [
      "creator-media-kit-bio",
      "freelancer-portfolio-hub",
      "auto-detailer-mobile-wash-booking-bio",
    ] as const) {
      expect(liinks?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedComparisonSlugs).toContain("liinks");
    }

    // /templates/auto-detailer-mobile-wash-booking-bio budgets, domain, safety boundaries & cross-links
    const autoTpl = getTemplateBySlug("auto-detailer-mobile-wash-booking-bio");
    expect(autoTpl).not.toBeNull();
    expect(autoTpl?.source).toBe("template_auto_detailer_mobile_wash_booking");
    expect(autoTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(autoTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(autoTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(autoTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(autoTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(autoTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(autoTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of autoTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(autoTpl?.mockHighlightPill).toBe("Pro · Detail Slots & Reviews");
    expect(autoTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(autoTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${autoTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(autoTpl?.primaryTheme).toBe("monokai");
    expect(autoTpl?.alternateTheme).toBe("tokyo");
    expect(autoTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of autoTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const autoPreviewDomain = formatPreviewCustomDomain(autoTpl?.mockHandle ?? "");
    expect(autoPreviewDomain).toBe("apex-detail.example");
    expect(validateCustomDomain(autoPreviewDomain)).toEqual({
      valid: true,
      normalized: "apex-detail.example",
    });

    const autoTplRaw = JSON.stringify(autoTpl);
    const autoTplLower = autoTplRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(autoTplLower).not.toContain(forbidden);
    }
    expect(autoTplRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(autoTplRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    expect(autoTplLower).toContain("vehicle-size");
    expect(autoTplLower).toContain("water/power");
    expect(autoTplLower).toContain("ceramic-coating");
    expect(autoTplLower).toContain("maintenance-wash");
    expect(autoTplLower).toContain("vins");
    expect(autoTplLower).toContain("gate/garage/lockbox access codes");
    expect(autoTplLower).toContain("apex-detail.example");
    expect(autoTplLower).toContain("badge applications");
    for (const compSlug of ["liinks", "taplink", "linktree"] as const) {
      expect(autoTpl?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedTemplateSlugs).toContain(
        "auto-detailer-mobile-wash-booking-bio",
      );
    }
    for (const ucSlug of [
      "auto-and-mobile-pros",
      "local-businesses",
      "freelancers",
      "home-and-design-pros",
    ] as const) {
      expect(autoTpl?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedTemplateSlugs).toContain(
        "auto-detailer-mobile-wash-booking-bio",
      );
    }
    for (const relTplSlug of [
      "local-service-booking-hub",
      "photographer-booking-portfolio",
      "freelancer-portfolio-hub",
      "pet-groomer-trainer-booking-bio",
    ] as const) {
      expect(autoTpl?.relatedTemplateSlugs).toContain(relTplSlug);
      expect(getTemplateBySlug(relTplSlug)?.relatedTemplateSlugs).toContain(
        "auto-detailer-mobile-wash-booking-bio",
      );
    }

    // /use-cases/auto-and-mobile-pros vertical hub cross-links, safety boundaries & budgets
    const autoUc = getUseCaseBySlug("auto-and-mobile-pros");
    expect(autoUc).not.toBeNull();
    expect(autoUc?.source).toBe("use_case_auto_and_mobile_pros");
    expect(autoUc?.audienceName.length ?? 999).toBeLessThanOrEqual(31);
    expect(autoUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(autoUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${autoUc?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const autoUcRaw = JSON.stringify(autoUc);
    const autoUcLower = autoUcRaw.toLowerCase();
    expect(autoUcRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(autoUcRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(autoUcLower).not.toContain(forbidden);
    }
    expect(autoUcLower).toContain("auto-pros.example");
    expect(autoUcLower).toContain("vins");
    expect(autoUcLower).toContain("gate/garage/lockbox access codes");

    const expectedAutoTemplates = [
      "auto-detailer-mobile-wash-booking-bio",
      "local-service-booking-hub",
      "photographer-booking-portfolio",
      "freelancer-portfolio-hub",
    ] as const;
    for (const tplSlug of expectedAutoTemplates) {
      expect(autoUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain("auto-and-mobile-pros");
    }
    for (const relUcSlug of [
      "local-businesses",
      "freelancers",
      "home-and-design-pros",
      "creators",
    ] as const) {
      expect(autoUc?.relatedUseCaseSlugs).toContain(relUcSlug);
      expect(getUseCaseBySlug(relUcSlug)?.relatedUseCaseSlugs).toContain("auto-and-mobile-pros");
    }
    for (const compSlug of ["liinks", "carrd", "taplink", "linktree"] as const) {
      expect(autoUc?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedUseCaseSlugs).toContain("auto-and-mobile-pros");
    }

    // /compare/flowcode truthfulness, anti-conflation, zero invented 3p $ prices, bounds & cross-links
    const flowcode = getComparisonBySlug("flowcode");
    expect(flowcode).not.toBeNull();
    expect(flowcode?.source).toBe("compare_flowcode");
    expect(flowcode?.competitorName).toBe("Flowcode");
    expect(flowcode?.isDiscontinued).toBeUndefined();
    expect(flowcode?.migrationSteps).toHaveLength(3);
    expect(flowcode?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(flowcode?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(flowcode?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${flowcode?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const flowcodeRaw = JSON.stringify(flowcode);
    const flowcodeLower = flowcodeRaw.toLowerCase();
    expect(flowcodeLower).toContain("flowcode.com");
    expect(flowcodeLower).toContain("flow.page");
    expect(flowcodeLower).toContain("flowpage");
    expect(flowcodeLower).toContain("dynamic qr");
    expect(flowcodeLower).toContain("vcard");
    expect(flowcodeLower).toContain("cname");
    expect(flowcodeLower).not.toContain("flowcode.co.uk");
    expect(flowcodeLower).not.toContain("flowcode.io");
    expect(flowcodeLower).not.toContain("flowcode.app");
    expect(flowcodeLower).not.toContain("flowpage.com");
    expect(flowcodeLower).not.toContain("flowpage.io");
    expect(flowcodeLower).not.toContain("microcontroller");
    expect(flowcodeLower).not.toContain("verified client reviews");
    expect(flowcodeRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(flowcodeRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(flowcodeLower).not.toContain(excluded);
    }
    for (const match of flowcodeRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in flowcode`,
      ).toBe(true);
    }
    for (const compSlug of [
      "bio-site",
      "taplink",
      "carrd",
      "liinks",
      "linktree",
      "beacons",
    ] as const) {
      expect(flowcode?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedComparisonSlugs).toContain("flowcode");
    }
    for (const ucSlug of [
      "local-businesses",
      "trades-and-home-service-pros",
      "auto-and-mobile-pros",
      "creators",
    ] as const) {
      expect(flowcode?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedComparisonSlugs).toContain("flowcode");
    }
    for (const tplSlug of [
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
      "auto-detailer-mobile-wash-booking-bio",
    ] as const) {
      expect(flowcode?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedComparisonSlugs).toContain("flowcode");
    }

    // /templates/handyman-pressure-washing-booking-bio budgets, domain, safety boundaries & cross-links
    const handymanTpl = getTemplateBySlug("handyman-pressure-washing-booking-bio");
    expect(handymanTpl).not.toBeNull();
    expect(handymanTpl?.source).toBe("template_handyman_pressure_washing_booking");
    expect(handymanTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(handymanTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(handymanTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(handymanTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(handymanTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(handymanTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(handymanTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of handymanTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(handymanTpl?.mockHighlightPill).toBe("Pro · Quote Slots & Reviews");
    expect(handymanTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(handymanTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${handymanTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(handymanTpl?.primaryTheme).toBe("tomorrow");
    expect(handymanTpl?.alternateTheme).toBe("one");
    expect(handymanTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of handymanTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const handymanPreviewDomain = formatPreviewCustomDomain(handymanTpl?.mockHandle ?? "");
    expect(handymanPreviewDomain).toBe("ridge-trades.example");
    expect(validateCustomDomain(handymanPreviewDomain)).toEqual({
      valid: true,
      normalized: "ridge-trades.example",
    });

    const handymanTplRaw = JSON.stringify(handymanTpl);
    const handymanTplLower = handymanTplRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(handymanTplLower).not.toContain(forbidden);
    }
    expect(handymanTplRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(handymanTplRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    expect(handymanTplLower).toContain("photo-estimate");
    expect(handymanTplLower).toContain("water-spigot");
    expect(handymanTplLower).toContain("service-radius");
    expect(handymanTplLower).toContain("repeat-maintenance");
    expect(handymanTplLower).toContain("yard-sign qr");
    expect(handymanTplLower).toContain("alarm/keypad/garage/lockbox access codes");
    expect(handymanTplLower).toContain("ridge-trades.example");
    expect(handymanTplLower).toContain("badge applications");
    for (const compSlug of ["flowcode", "taplink", "linktree"] as const) {
      expect(handymanTpl?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedTemplateSlugs).toContain(
        "handyman-pressure-washing-booking-bio",
      );
    }
    for (const ucSlug of [
      "trades-and-home-service-pros",
      "local-businesses",
      "home-and-design-pros",
      "auto-and-mobile-pros",
    ] as const) {
      expect(handymanTpl?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedTemplateSlugs).toContain(
        "handyman-pressure-washing-booking-bio",
      );
    }
    for (const relTplSlug of [
      "local-service-booking-hub",
      "interior-designer-staging-booking-bio",
      "auto-detailer-mobile-wash-booking-bio",
      "real-estate-agent-bio-hub",
    ] as const) {
      expect(handymanTpl?.relatedTemplateSlugs).toContain(relTplSlug);
      expect(getTemplateBySlug(relTplSlug)?.relatedTemplateSlugs).toContain(
        "handyman-pressure-washing-booking-bio",
      );
    }

    // /use-cases/trades-and-home-service-pros vertical hub cross-links, safety boundaries & budgets
    const tradesUc = getUseCaseBySlug("trades-and-home-service-pros");
    expect(tradesUc).not.toBeNull();
    expect(tradesUc?.source).toBe("use_case_trades_and_home_service_pros");
    expect(tradesUc?.audienceName.length ?? 999).toBeLessThanOrEqual(31);
    expect(tradesUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(tradesUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${tradesUc?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const tradesUcRaw = JSON.stringify(tradesUc);
    const tradesUcLower = tradesUcRaw.toLowerCase();
    expect(tradesUcRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(tradesUcRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(tradesUcLower).not.toContain(forbidden);
    }
    expect(tradesUcLower).toContain("trades-pros.example");
    expect(tradesUcLower).toContain("photo-estimate");
    expect(tradesUcLower).toContain("alarm/keypad/garage/lockbox access codes");

    const expectedTradesTemplates = [
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
      "interior-designer-staging-booking-bio",
      "auto-detailer-mobile-wash-booking-bio",
    ] as const;
    for (const tplSlug of expectedTradesTemplates) {
      expect(tradesUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain(
        "trades-and-home-service-pros",
      );
    }
    for (const relUcSlug of [
      "local-businesses",
      "home-and-design-pros",
      "auto-and-mobile-pros",
      "freelancers",
    ] as const) {
      expect(tradesUc?.relatedUseCaseSlugs).toContain(relUcSlug);
      expect(getUseCaseBySlug(relUcSlug)?.relatedUseCaseSlugs).toContain(
        "trades-and-home-service-pros",
      );
    }
    for (const compSlug of ["flowcode", "carrd", "taplink", "linktree"] as const) {
      expect(tradesUc?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedUseCaseSlugs).toContain(
        "trades-and-home-service-pros",
      );
    }

    // /compare/bitly truthfulness, zero invented 3p $ prices, bounds & bidirectional cross-links
    const bitly = getComparisonBySlug("bitly");
    expect(bitly).not.toBeNull();
    expect(bitly?.source).toBe("compare_bitly");
    expect(bitly?.competitorName).toBe("Bitly");
    expect(bitly?.isDiscontinued).toBeUndefined();
    expect(bitly?.migrationSteps).toHaveLength(3);
    expect(bitly?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(bitly?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(bitly?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${bitly?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const bitlyRaw = JSON.stringify(bitly);
    const bitlyLower = bitlyRaw.toLowerCase();
    expect(bitlyLower).toContain("bitly.com");
    expect(bitlyLower).toContain("bitly pages");
    expect(bitlyLower).toContain("url shortener");
    expect(bitlyLower).toContain("dynamic qr");
    expect(bitlyLower).not.toContain("verified client reviews");
    expect(bitlyRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(bitlyRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(bitlyLower).not.toContain(excluded);
    }
    for (const match of bitlyRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in bitly`,
      ).toBe(true);
    }
    for (const compSlug of [
      "flowcode",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ] as const) {
      expect(bitly?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedComparisonSlugs).toContain("bitly");
    }
    for (const ucSlug of [
      "local-businesses",
      "lawn-care-and-landscaping-pros",
      "trades-and-home-service-pros",
      "creators",
    ] as const) {
      expect(bitly?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedComparisonSlugs).toContain("bitly");
    }
    for (const tplSlug of [
      "lawn-care-landscaping-quote-bio",
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
    ] as const) {
      expect(bitly?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedComparisonSlugs).toContain("bitly");
    }

    // /templates/lawn-care-landscaping-quote-bio budgets, domain, safety boundaries & cross-links
    const lawnTpl = getTemplateBySlug("lawn-care-landscaping-quote-bio");
    expect(lawnTpl).not.toBeNull();
    expect(lawnTpl?.source).toBe("template_lawn_care_landscaping_quote");
    expect(lawnTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(lawnTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(lawnTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(lawnTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(lawnTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(lawnTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(lawnTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of lawnTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(lawnTpl?.mockHighlightPill).toBe("Pro · Yard Consults & Reviews");
    expect(lawnTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(lawnTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${lawnTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(lawnTpl?.primaryTheme).toBe("frappe");
    expect(lawnTpl?.alternateTheme).toBe("macchiato");
    expect(lawnTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of lawnTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const lawnPreviewDomain = formatPreviewCustomDomain(lawnTpl?.mockHandle ?? "");
    expect(lawnPreviewDomain).toBe("turf-craft.example");
    expect(validateCustomDomain(lawnPreviewDomain)).toEqual({
      valid: true,
      normalized: "turf-craft.example",
    });

    const lawnTplRaw = JSON.stringify(lawnTpl);
    const lawnTplLower = lawnTplRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(lawnTplLower).not.toContain(forbidden);
    }
    expect(lawnTplRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(lawnTplRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    expect(lawnTplLower).toContain("yard-photo");
    expect(lawnTplLower).toContain("gate-access");
    expect(lawnTplLower).toContain("service-radius");
    expect(lawnTplLower).toContain("aeration");
    expect(lawnTplLower).toContain("leaf-removal");
    expect(lawnTplLower).toContain("gate/keypad/garage/hoa access codes");
    expect(lawnTplLower).toContain("turf-craft.example");
    expect(lawnTplLower).toContain("badge applications");
    for (const compSlug of ["bitly", "flowcode", "taplink", "linktree"] as const) {
      expect(lawnTpl?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedTemplateSlugs).toContain(
        "lawn-care-landscaping-quote-bio",
      );
    }
    for (const ucSlug of [
      "lawn-care-and-landscaping-pros",
      "trades-and-home-service-pros",
      "local-businesses",
      "home-and-design-pros",
    ] as const) {
      expect(lawnTpl?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedTemplateSlugs).toContain(
        "lawn-care-landscaping-quote-bio",
      );
    }
    for (const relTplSlug of [
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
      "auto-detailer-mobile-wash-booking-bio",
      "interior-designer-staging-booking-bio",
    ] as const) {
      expect(lawnTpl?.relatedTemplateSlugs).toContain(relTplSlug);
      expect(getTemplateBySlug(relTplSlug)?.relatedTemplateSlugs).toContain(
        "lawn-care-landscaping-quote-bio",
      );
    }

    // /use-cases/lawn-care-and-landscaping-pros vertical hub cross-links, safety boundaries & budgets
    const lawnUc = getUseCaseBySlug("lawn-care-and-landscaping-pros");
    expect(lawnUc).not.toBeNull();
    expect(lawnUc?.source).toBe("use_case_lawn_care_and_landscaping_pros");
    expect(lawnUc?.audienceName.length ?? 999).toBeLessThanOrEqual(31);
    expect(lawnUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(lawnUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${lawnUc?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const lawnUcRaw = JSON.stringify(lawnUc);
    const lawnUcLower = lawnUcRaw.toLowerCase();
    expect(lawnUcRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(lawnUcRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(lawnUcLower).not.toContain(forbidden);
    }
    expect(lawnUcLower).toContain("lawn-pros.example");
    expect(lawnUcLower).toContain("yard-photo");
    expect(lawnUcLower).toContain("gate/keypad/garage/hoa access codes");

    const expectedLawnTemplates = [
      "lawn-care-landscaping-quote-bio",
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
      "auto-detailer-mobile-wash-booking-bio",
    ] as const;
    for (const tplSlug of expectedLawnTemplates) {
      expect(lawnUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain(
        "lawn-care-and-landscaping-pros",
      );
    }
    for (const relUcSlug of [
      "trades-and-home-service-pros",
      "local-businesses",
      "home-and-design-pros",
      "auto-and-mobile-pros",
    ] as const) {
      expect(lawnUc?.relatedUseCaseSlugs).toContain(relUcSlug);
      expect(getUseCaseBySlug(relUcSlug)?.relatedUseCaseSlugs).toContain(
        "lawn-care-and-landscaping-pros",
      );
    }
    for (const compSlug of ["bitly", "flowcode", "carrd", "taplink", "linktree"] as const) {
      expect(lawnUc?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedUseCaseSlugs).toContain(
        "lawn-care-and-landscaping-pros",
      );
    }

    // /compare/uniqode truthfulness, zero invented 3p $ prices, bounds & bidirectional cross-links
    const uniqode = getComparisonBySlug("uniqode");
    expect(uniqode).not.toBeNull();
    expect(uniqode?.source).toBe("compare_uniqode");
    expect(uniqode?.competitorName).toBe("Uniqode");
    expect(uniqode?.isDiscontinued).toBeUndefined();
    expect(uniqode?.migrationSteps).toHaveLength(3);
    expect(uniqode?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(uniqode?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(uniqode?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${uniqode?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const uniqodeRaw = JSON.stringify(uniqode);
    const uniqodeLower = uniqodeRaw.toLowerCase();
    expect(uniqodeLower).toContain("uniqode.com");
    expect(uniqodeLower).toContain("beaconstac");
    expect(uniqodeLower).toContain("digital business cards");
    expect(uniqodeLower).toContain("linkpage");
    expect(uniqodeLower).toContain("dynamic qr");
    expect(uniqodeLower).not.toContain("verified client reviews");
    expect(uniqodeRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(uniqodeRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(uniqodeLower).not.toContain(excluded);
    }
    for (const match of uniqodeRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in uniqode`,
      ).toBe(true);
    }
    for (const compSlug of [
      "bitly",
      "flowcode",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ] as const) {
      expect(uniqode?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedComparisonSlugs).toContain("uniqode");
    }
    for (const ucSlug of [
      "local-businesses",
      "cleaning-and-home-organization-pros",
      "lawn-care-and-landscaping-pros",
      "trades-and-home-service-pros",
      "consultants",
    ] as const) {
      expect(uniqode?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedComparisonSlugs).toContain("uniqode");
    }
    for (const tplSlug of [
      "house-cleaning-maid-service-quote-bio",
      "lawn-care-landscaping-quote-bio",
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
    ] as const) {
      expect(uniqode?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedComparisonSlugs).toContain("uniqode");
    }

    // /templates/house-cleaning-maid-service-quote-bio budgets, domain, safety boundaries & cross-links
    const cleaningTpl = getTemplateBySlug("house-cleaning-maid-service-quote-bio");
    expect(cleaningTpl).not.toBeNull();
    expect(cleaningTpl?.source).toBe("template_house_cleaning_maid_service_quote");
    expect(cleaningTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(cleaningTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(cleaningTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(cleaningTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(cleaningTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(cleaningTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(cleaningTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of cleaningTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(cleaningTpl?.mockHighlightPill).toBe("Pro · Quote Slots & Reviews");
    expect(cleaningTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(cleaningTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${cleaningTpl?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    expect(cleaningTpl?.primaryTheme).toBe("macchiato");
    expect(cleaningTpl?.alternateTheme).toBe("frappe");
    expect(cleaningTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of cleaningTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const cleaningPreviewDomain = formatPreviewCustomDomain(cleaningTpl?.mockHandle ?? "");
    expect(cleaningPreviewDomain).toBe("fresh-sweep.example");
    expect(validateCustomDomain(cleaningPreviewDomain)).toEqual({
      valid: true,
      normalized: "fresh-sweep.example",
    });

    const cleaningTplRaw = JSON.stringify(cleaningTpl);
    const cleaningTplLower = cleaningTplRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(cleaningTplLower).not.toContain(forbidden);
    }
    expect(cleaningTplRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(cleaningTplRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    expect(cleaningTplLower).toContain("deep-clean");
    expect(cleaningTplLower).toContain("move-out");
    expect(cleaningTplLower).toContain("bedroom/bath");
    expect(cleaningTplLower).toContain("eco-supply");
    expect(cleaningTplLower).toContain("fridge-magnet");
    expect(cleaningTplLower).toContain("key/smart-lock/alarm/keypad/garage entry codes");
    expect(cleaningTplLower).toContain("fresh-sweep.example");
    expect(cleaningTplLower).toContain("badge applications");
    for (const compSlug of ["uniqode", "bitly", "flowcode", "taplink", "linktree"] as const) {
      expect(cleaningTpl?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedTemplateSlugs).toContain(
        "house-cleaning-maid-service-quote-bio",
      );
    }
    for (const ucSlug of [
      "cleaning-and-home-organization-pros",
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "local-businesses",
      "home-and-design-pros",
    ] as const) {
      expect(cleaningTpl?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedTemplateSlugs).toContain(
        "house-cleaning-maid-service-quote-bio",
      );
    }
    for (const relTplSlug of [
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
      "lawn-care-landscaping-quote-bio",
      "interior-designer-staging-booking-bio",
    ] as const) {
      expect(cleaningTpl?.relatedTemplateSlugs).toContain(relTplSlug);
      expect(getTemplateBySlug(relTplSlug)?.relatedTemplateSlugs).toContain(
        "house-cleaning-maid-service-quote-bio",
      );
    }

    // /use-cases/cleaning-and-home-organization-pros vertical hub cross-links, safety boundaries & budgets
    const cleaningUc = getUseCaseBySlug("cleaning-and-home-organization-pros");
    expect(cleaningUc).not.toBeNull();
    expect(cleaningUc?.source).toBe("use_case_cleaning_and_home_organization_pros");
    expect(cleaningUc?.audienceName.length ?? 999).toBeLessThanOrEqual(31);
    expect(cleaningUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(cleaningUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${cleaningUc?.path ?? ""}`.length).toBeLessThanOrEqual(60);
    const cleaningUcRaw = JSON.stringify(cleaningUc);
    const cleaningUcLower = cleaningUcRaw.toLowerCase();
    expect(cleaningUcRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(cleaningUcRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(cleaningUcLower).not.toContain(forbidden);
    }
    expect(cleaningUcLower).toContain("sparkle-clean.example");
    expect(cleaningUcLower).toContain("deep-clean");
    expect(cleaningUcLower).toContain("key/smart-lock/alarm/keypad/garage entry codes");

    const expectedCleaningTemplates = [
      "house-cleaning-maid-service-quote-bio",
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
      "lawn-care-landscaping-quote-bio",
    ] as const;
    for (const tplSlug of expectedCleaningTemplates) {
      expect(cleaningUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain(
        "cleaning-and-home-organization-pros",
      );
    }
    for (const relUcSlug of [
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "local-businesses",
      "home-and-design-pros",
    ] as const) {
      expect(cleaningUc?.relatedUseCaseSlugs).toContain(relUcSlug);
      expect(getUseCaseBySlug(relUcSlug)?.relatedUseCaseSlugs).toContain(
        "cleaning-and-home-organization-pros",
      );
    }
    for (const compSlug of [
      "uniqode",
      "bitly",
      "flowcode",
      "carrd",
      "taplink",
      "linktree",
    ] as const) {
      expect(cleaningUc?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedUseCaseSlugs).toContain(
        "cleaning-and-home-organization-pros",
      );
    }

    // /compare/hihello truthfulness, zero invented 3p $ prices, bounds & bidirectional cross-links
    const hihello = getComparisonBySlug("hihello");
    expect(hihello).not.toBeNull();
    expect(hihello?.source).toBe("compare_hihello");
    expect(hihello?.competitorName).toBe("HiHello");
    expect(hihello?.isDiscontinued).toBeUndefined();
    expect(hihello?.migrationSteps).toHaveLength(3);
    expect(hihello?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(hihello?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(hihello?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${hihello?.path ?? ""}`.length).toBeLessThanOrEqual(OG_ROUTE_LABEL_MAX_CHARS);
    const hihelloRaw = JSON.stringify(hihello);
    const hihelloLower = hihelloRaw.toLowerCase();
    expect(hihelloLower).toContain("hihello.com");
    expect(hihelloLower).toContain("digital business cards");
    expect(hihelloLower).toContain("card scanner");
    expect(hihelloLower).toContain("qr");
    expect(hihelloLower).not.toContain("verified client reviews");
    expect(hihelloRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(hihelloRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(hihelloLower).not.toContain(excluded);
    }
    for (const match of hihelloRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in hihello`,
      ).toBe(true);
    }
    for (const compSlug of [
      "uniqode",
      "flowcode",
      "bitly",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ] as const) {
      expect(hihello?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedComparisonSlugs).toContain("hihello");
    }
    for (const ucSlug of [
      "home-maintenance-and-recurring-service-pros",
      "local-businesses",
      "trades-and-home-service-pros",
      "cleaning-and-home-organization-pros",
      "consultants",
    ] as const) {
      expect(hihello?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedComparisonSlugs).toContain("hihello");
    }
    for (const tplSlug of [
      "hvac-plumbing-electrical-service-bio",
      "handyman-pressure-washing-booking-bio",
      "house-cleaning-maid-service-quote-bio",
      "local-service-booking-hub",
    ] as const) {
      expect(hihello?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedComparisonSlugs).toContain("hihello");
    }

    // /templates/hvac-plumbing-electrical-service-bio budgets, domain, life-safety disclaimer & cross-links
    const hvacTpl = getTemplateBySlug("hvac-plumbing-electrical-service-bio");
    expect(hvacTpl).not.toBeNull();
    expect(hvacTpl?.source).toBe("template_hvac_plumbing_electrical_service");
    expect(hvacTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(hvacTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(hvacTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(hvacTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(hvacTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(hvacTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(hvacTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of hvacTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(hvacTpl?.mockHighlightPill).toBe("Pro · Service Slots & Reviews");
    expect(hvacTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(hvacTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${hvacTpl?.path ?? ""}`.length).toBeLessThanOrEqual(OG_ROUTE_LABEL_MAX_CHARS);
    expect(hvacTpl?.primaryTheme).toBe("tokyo");
    expect(hvacTpl?.alternateTheme).toBe("tomorrow");
    expect(hvacTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of hvacTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const hvacPreviewDomain = formatPreviewCustomDomain(hvacTpl?.mockHandle ?? "");
    expect(hvacPreviewDomain).toBe("volt-air-pro.example");
    expect(validateCustomDomain(hvacPreviewDomain)).toEqual({
      valid: true,
      normalized: "volt-air-pro.example",
    });

    const hvacTplRaw = JSON.stringify(hvacTpl);
    const hvacTplLower = hvacTplRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(hvacTplLower).not.toContain(forbidden);
    }
    expect(hvacTplRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(hvacTplRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    expect(hvacTplLower).toContain("gas leaks");
    expect(hvacTplLower).toContain("electrical arcing");
    expect(hvacTplLower).toContain("active flooding");
    expect(hvacTplLower).toContain("911");
    expect(hvacTplLower).toContain("utility emergency line");
    expect(hvacTplLower).toContain("non-emergency");
    expect(hvacTplLower).toContain("license");
    expect(hvacTplLower).toContain("permit");
    expect(hvacTplLower).toContain("volt-air-pro.example");
    expect(hvacTplLower).toContain("badge applications");
    for (const compSlug of ["hihello", "uniqode", "bitly", "flowcode", "linktree"] as const) {
      expect(hvacTpl?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedTemplateSlugs).toContain(
        "hvac-plumbing-electrical-service-bio",
      );
    }
    for (const ucSlug of [
      "home-maintenance-and-recurring-service-pros",
      "trades-and-home-service-pros",
      "local-businesses",
      "home-and-design-pros",
    ] as const) {
      expect(hvacTpl?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedTemplateSlugs).toContain(
        "hvac-plumbing-electrical-service-bio",
      );
    }
    for (const relTplSlug of [
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "house-cleaning-maid-service-quote-bio",
      "local-service-booking-hub",
    ] as const) {
      expect(hvacTpl?.relatedTemplateSlugs).toContain(relTplSlug);
      expect(getTemplateBySlug(relTplSlug)?.relatedTemplateSlugs).toContain(
        "hvac-plumbing-electrical-service-bio",
      );
    }

    // /use-cases/home-maintenance-and-recurring-service-pros vertical hub cross-links, life-safety & budgets
    const homeMaintUc = getUseCaseBySlug("home-maintenance-and-recurring-service-pros");
    expect(homeMaintUc).not.toBeNull();
    expect(homeMaintUc?.source).toBe("use_case_home_maintenance_and_recurring_service_pros");
    expect(homeMaintUc?.audienceName.length ?? 999).toBeLessThanOrEqual(31);
    expect(homeMaintUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(homeMaintUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${homeMaintUc?.path ?? ""}`.length).toBeLessThanOrEqual(
      OG_ROUTE_LABEL_MAX_CHARS,
    );
    const homeMaintUcRaw = JSON.stringify(homeMaintUc);
    const homeMaintUcLower = homeMaintUcRaw.toLowerCase();
    expect(homeMaintUcRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(homeMaintUcRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(homeMaintUcLower).not.toContain(forbidden);
    }
    expect(homeMaintUcLower).toContain("home-care-pro.example");
    expect(homeMaintUcLower).toContain("gas leaks");
    expect(homeMaintUcLower).toContain("electrical arcing");
    expect(homeMaintUcLower).toContain("active flooding");
    expect(homeMaintUcLower).toContain("911");
    expect(homeMaintUcLower).toContain("utility emergency line");

    const expectedHomeMaintTemplates = [
      "hvac-plumbing-electrical-service-bio",
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "house-cleaning-maid-service-quote-bio",
      "local-service-booking-hub",
    ] as const;
    for (const tplSlug of expectedHomeMaintTemplates) {
      expect(homeMaintUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain(
        "home-maintenance-and-recurring-service-pros",
      );
    }
    for (const relUcSlug of [
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "cleaning-and-home-organization-pros",
      "local-businesses",
      "home-and-design-pros",
    ] as const) {
      expect(homeMaintUc?.relatedUseCaseSlugs).toContain(relUcSlug);
      expect(getUseCaseBySlug(relUcSlug)?.relatedUseCaseSlugs).toContain(
        "home-maintenance-and-recurring-service-pros",
      );
    }
    for (const compSlug of [
      "hihello",
      "uniqode",
      "bitly",
      "flowcode",
      "carrd",
      "linktree",
    ] as const) {
      expect(homeMaintUc?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedUseCaseSlugs).toContain(
        "home-maintenance-and-recurring-service-pros",
      );
    }

    // /compare/popl truthfulness, zero invented 3p $ prices, bounds & bidirectional cross-links
    const popl = getComparisonBySlug("popl");
    expect(popl).not.toBeNull();
    expect(popl?.source).toBe("compare_popl");
    expect(popl?.competitorName).toBe("Popl");
    expect(popl?.isDiscontinued).toBeUndefined();
    expect(popl?.migrationSteps).toHaveLength(3);
    expect(popl?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(popl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(popl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${popl?.path ?? ""}`.length).toBeLessThanOrEqual(OG_ROUTE_LABEL_MAX_CHARS);
    const poplRaw = JSON.stringify(popl);
    const poplLower = poplRaw.toLowerCase();
    expect(poplLower).toContain("popl.co");
    expect(poplLower).toContain("nfc");
    expect(poplLower).toContain("badge");
    expect(poplLower).toContain("qr");
    expect(poplLower).not.toContain("google calendar");
    expect(poplLower).not.toContain("verified client reviews");
    expect(poplRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(poplRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(poplLower).not.toContain(excluded);
    }
    for (const match of poplRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in popl`,
      ).toBe(true);
    }
    for (const compSlug of [
      "hihello",
      "uniqode",
      "flowcode",
      "bitly",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ] as const) {
      expect(popl?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedComparisonSlugs).toContain("popl");
    }
    for (const ucSlug of [
      "mobile-and-field-service-pros",
      "home-maintenance-and-recurring-service-pros",
      "local-businesses",
      "trades-and-home-service-pros",
      "consultants",
    ] as const) {
      expect(popl?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedComparisonSlugs).toContain("popl");
    }
    for (const tplSlug of [
      "pool-pest-exterior-service-bio",
      "hvac-plumbing-electrical-service-bio",
      "auto-detailer-mobile-wash-booking-bio",
      "handyman-pressure-washing-booking-bio",
      "local-service-booking-hub",
    ] as const) {
      expect(popl?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedComparisonSlugs).toContain("popl");
    }

    // /templates/pool-pest-exterior-service-bio budgets, domain, life-safety disclaimer & cross-links
    const poolPestTpl = getTemplateBySlug("pool-pest-exterior-service-bio");
    expect(poolPestTpl).not.toBeNull();
    expect(poolPestTpl?.source).toBe("template_pool_pest_exterior_service");
    expect(poolPestTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(poolPestTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(poolPestTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(poolPestTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(poolPestTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(poolPestTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(poolPestTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of poolPestTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(poolPestTpl?.mockHighlightPill).toBe("Pro · Route Slots & Reviews");
    expect(poolPestTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(poolPestTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${poolPestTpl?.path ?? ""}`.length).toBeLessThanOrEqual(
      OG_ROUTE_LABEL_MAX_CHARS,
    );
    expect(poolPestTpl?.primaryTheme).toBe("one");
    expect(poolPestTpl?.alternateTheme).toBe("frappe");
    expect(poolPestTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of poolPestTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const poolPestPreviewDomain = formatPreviewCustomDomain(poolPestTpl?.mockHandle ?? "");
    expect(poolPestPreviewDomain).toBe("clear-route.example");
    expect(validateCustomDomain(poolPestPreviewDomain)).toEqual({
      valid: true,
      normalized: "clear-route.example",
    });

    const poolPestTplRaw = JSON.stringify(poolPestTpl);
    const poolPestTplLower = poolPestTplRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "google calendar",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(poolPestTplLower).not.toContain(forbidden);
    }
    expect(poolPestTplRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(poolPestTplRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    expect(poolPestTplLower).toContain("poison control");
    expect(poolPestTplLower).toContain("anaphylaxis");
    expect(poolPestTplLower).toContain("electrical pool-equipment");
    expect(poolPestTplLower).toContain("911");
    expect(poolPestTplLower).toContain("utility emergency line");
    expect(poolPestTplLower).toContain("safety data sheets");
    expect(poolPestTplLower).toContain("license");
    expect(poolPestTplLower).toContain("clear-route.example");
    expect(poolPestTplLower).toContain("badge applications");
    for (const compSlug of [
      "popl",
      "hihello",
      "uniqode",
      "bitly",
      "flowcode",
      "linktree",
    ] as const) {
      expect(poolPestTpl?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedTemplateSlugs).toContain(
        "pool-pest-exterior-service-bio",
      );
    }
    for (const ucSlug of [
      "mobile-and-field-service-pros",
      "home-maintenance-and-recurring-service-pros",
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "local-businesses",
    ] as const) {
      expect(poolPestTpl?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedTemplateSlugs).toContain(
        "pool-pest-exterior-service-bio",
      );
    }
    for (const relTplSlug of [
      "hvac-plumbing-electrical-service-bio",
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "auto-detailer-mobile-wash-booking-bio",
      "house-cleaning-maid-service-quote-bio",
      "local-service-booking-hub",
    ] as const) {
      expect(poolPestTpl?.relatedTemplateSlugs).toContain(relTplSlug);
      expect(getTemplateBySlug(relTplSlug)?.relatedTemplateSlugs).toContain(
        "pool-pest-exterior-service-bio",
      );
    }

    // /use-cases/mobile-and-field-service-pros vertical hub cross-links, life-safety & budgets
    const mobileFieldUc = getUseCaseBySlug("mobile-and-field-service-pros");
    expect(mobileFieldUc).not.toBeNull();
    expect(mobileFieldUc?.source).toBe("use_case_mobile_and_field_service_pros");
    expect(mobileFieldUc?.audienceName.length ?? 999).toBeLessThanOrEqual(31);
    expect(mobileFieldUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(mobileFieldUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${mobileFieldUc?.path ?? ""}`.length).toBeLessThanOrEqual(
      OG_ROUTE_LABEL_MAX_CHARS,
    );
    const mobileFieldUcRaw = JSON.stringify(mobileFieldUc);
    const mobileFieldUcLower = mobileFieldUcRaw.toLowerCase();
    expect(mobileFieldUcRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(mobileFieldUcRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "google calendar",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(mobileFieldUcLower).not.toContain(forbidden);
    }
    expect(mobileFieldUcLower).toContain("field-route.example");
    expect(mobileFieldUcLower).toContain("poison control");
    expect(mobileFieldUcLower).toContain("911");
    expect(mobileFieldUcLower).toContain("utility emergency line");

    const expectedMobileFieldTemplates = [
      "pool-pest-exterior-service-bio",
      "hvac-plumbing-electrical-service-bio",
      "auto-detailer-mobile-wash-booking-bio",
      "handyman-pressure-washing-booking-bio",
      "lawn-care-landscaping-quote-bio",
      "local-service-booking-hub",
    ] as const;
    for (const tplSlug of expectedMobileFieldTemplates) {
      expect(mobileFieldUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain(
        "mobile-and-field-service-pros",
      );
    }
    for (const relUcSlug of [
      "home-maintenance-and-recurring-service-pros",
      "trades-and-home-service-pros",
      "auto-and-mobile-pros",
      "lawn-care-and-landscaping-pros",
      "local-businesses",
    ] as const) {
      expect(mobileFieldUc?.relatedUseCaseSlugs).toContain(relUcSlug);
      expect(getUseCaseBySlug(relUcSlug)?.relatedUseCaseSlugs).toContain(
        "mobile-and-field-service-pros",
      );
    }
    for (const compSlug of [
      "popl",
      "hihello",
      "uniqode",
      "bitly",
      "flowcode",
      "carrd",
      "linktree",
    ] as const) {
      expect(mobileFieldUc?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedUseCaseSlugs).toContain(
        "mobile-and-field-service-pros",
      );
    }

    // /compare/blinq truthfulness, zero invented 3p $ prices, bounds & bidirectional cross-links
    const blinq = getComparisonBySlug("blinq");
    expect(blinq).not.toBeNull();
    expect(blinq?.source).toBe("compare_blinq");
    expect(blinq?.competitorName).toBe("Blinq");
    expect(blinq?.isDiscontinued).toBeUndefined();
    expect(blinq?.migrationSteps).toHaveLength(3);
    expect(blinq?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(blinq?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(blinq?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${blinq?.path ?? ""}`.length).toBeLessThanOrEqual(OG_ROUTE_LABEL_MAX_CHARS);
    const blinqRaw = JSON.stringify(blinq);
    const blinqLower = blinqRaw.toLowerCase();
    expect(blinqLower).toContain("blinq.me");
    expect(blinqLower).toContain("nfc");
    expect(blinqLower).toContain("wallet");
    expect(blinqLower).toContain("email signature");
    expect(blinqLower).toContain("qr");
    expect(blinqLower).not.toContain("google calendar");
    expect(blinqLower).not.toContain("verified client reviews");
    expect(blinqRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(blinqRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(blinqLower).not.toContain(excluded);
    }
    for (const match of blinqRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in blinq`,
      ).toBe(true);
    }
    for (const compSlug of [
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "bitly",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ] as const) {
      expect(blinq?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedComparisonSlugs).toContain("blinq");
    }
    for (const ucSlug of [
      "moving-hauling-and-delivery-pros",
      "mobile-and-field-service-pros",
      "home-maintenance-and-recurring-service-pros",
      "local-businesses",
      "trades-and-home-service-pros",
      "consultants",
    ] as const) {
      expect(blinq?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedComparisonSlugs).toContain("blinq");
    }
    for (const tplSlug of [
      "moving-junk-removal-delivery-bio",
      "pool-pest-exterior-service-bio",
      "handyman-pressure-washing-booking-bio",
      "house-cleaning-maid-service-quote-bio",
      "local-service-booking-hub",
    ] as const) {
      expect(blinq?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedComparisonSlugs).toContain("blinq");
    }

    // /templates/moving-junk-removal-delivery-bio budgets, domain, hazmat/911 disclaimer & cross-links
    const movingTpl = getTemplateBySlug("moving-junk-removal-delivery-bio");
    expect(movingTpl).not.toBeNull();
    expect(movingTpl?.source).toBe("template_moving_junk_removal_delivery");
    expect(movingTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(movingTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(movingTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(movingTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(movingTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(movingTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(movingTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of movingTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(movingTpl?.mockHighlightPill).toBe("Pro · Haul Slots & Reviews");
    expect(movingTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(movingTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${movingTpl?.path ?? ""}`.length).toBeLessThanOrEqual(OG_ROUTE_LABEL_MAX_CHARS);
    expect(movingTpl?.primaryTheme).toBe("monokai");
    expect(movingTpl?.alternateTheme).toBe("tomorrow");
    expect(movingTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of movingTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const movingPreviewDomain = formatPreviewCustomDomain(movingTpl?.mockHandle ?? "");
    expect(movingPreviewDomain).toBe("haul-move.example");
    expect(validateCustomDomain(movingPreviewDomain)).toEqual({
      valid: true,
      normalized: "haul-move.example",
    });

    const movingTplRaw = JSON.stringify(movingTpl);
    const movingTplLower = movingTplRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "google calendar",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(movingTplLower).not.toContain(forbidden);
    }
    expect(movingTplRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(movingTplRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    expect(movingTplLower).toContain("municipal hazmat");
    expect(movingTplLower).toContain("asbestos");
    expect(movingTplLower).toContain("biohazard");
    expect(movingTplLower).toContain("911");
    expect(movingTplLower).toContain("utility emergency line");
    expect(movingTplLower).toContain("usdot");
    expect(movingTplLower).toContain("bills of lading");
    expect(movingTplLower).toContain("inventory manifests");
    expect(movingTplLower).toContain("haul-move.example");
    expect(movingTplLower).toContain("badge applications");
    for (const compSlug of [
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "bitly",
      "flowcode",
      "linktree",
    ] as const) {
      expect(movingTpl?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedTemplateSlugs).toContain(
        "moving-junk-removal-delivery-bio",
      );
    }
    for (const ucSlug of [
      "moving-hauling-and-delivery-pros",
      "mobile-and-field-service-pros",
      "trades-and-home-service-pros",
      "cleaning-and-home-organization-pros",
      "local-businesses",
    ] as const) {
      expect(movingTpl?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedTemplateSlugs).toContain(
        "moving-junk-removal-delivery-bio",
      );
    }
    for (const relTplSlug of [
      "handyman-pressure-washing-booking-bio",
      "pool-pest-exterior-service-bio",
      "house-cleaning-maid-service-quote-bio",
      "local-service-booking-hub",
      "hvac-plumbing-electrical-service-bio",
      "auto-detailer-mobile-wash-booking-bio",
    ] as const) {
      expect(movingTpl?.relatedTemplateSlugs).toContain(relTplSlug);
      expect(getTemplateBySlug(relTplSlug)?.relatedTemplateSlugs).toContain(
        "moving-junk-removal-delivery-bio",
      );
    }

    // /use-cases/moving-hauling-and-delivery-pros vertical hub cross-links, safety & budgets
    const movingUc = getUseCaseBySlug("moving-hauling-and-delivery-pros");
    expect(movingUc).not.toBeNull();
    expect(movingUc?.source).toBe("use_case_moving_hauling_and_delivery_pros");
    expect(movingUc?.audienceName.length ?? 999).toBeLessThanOrEqual(31);
    expect(movingUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(movingUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${movingUc?.path ?? ""}`.length).toBeLessThanOrEqual(OG_ROUTE_LABEL_MAX_CHARS);
    const movingUcRaw = JSON.stringify(movingUc);
    const movingUcLower = movingUcRaw.toLowerCase();
    expect(movingUcRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(movingUcRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "google calendar",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(movingUcLower).not.toContain(forbidden);
    }
    expect(movingUcLower).toContain("local-haul-pro.example");
    expect(movingUcLower).toContain("municipal hazmat");
    expect(movingUcLower).toContain("911");
    expect(movingUcLower).toContain("utility emergency line");
    expect(movingUcLower).toContain("bills of lading");
    expect(movingUcLower).toContain("usdot");

    const expectedMovingTemplates = [
      "moving-junk-removal-delivery-bio",
      "handyman-pressure-washing-booking-bio",
      "pool-pest-exterior-service-bio",
      "house-cleaning-maid-service-quote-bio",
      "local-service-booking-hub",
    ] as const;
    for (const tplSlug of expectedMovingTemplates) {
      expect(movingUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain(
        "moving-hauling-and-delivery-pros",
      );
    }
    for (const relUcSlug of [
      "mobile-and-field-service-pros",
      "trades-and-home-service-pros",
      "cleaning-and-home-organization-pros",
      "home-maintenance-and-recurring-service-pros",
      "local-businesses",
    ] as const) {
      expect(movingUc?.relatedUseCaseSlugs).toContain(relUcSlug);
      expect(getUseCaseBySlug(relUcSlug)?.relatedUseCaseSlugs).toContain(
        "moving-hauling-and-delivery-pros",
      );
    }
    for (const compSlug of [
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "bitly",
      "flowcode",
      "carrd",
      "linktree",
    ] as const) {
      expect(movingUc?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedUseCaseSlugs).toContain(
        "moving-hauling-and-delivery-pros",
      );
    }

    // /compare/dot-card truthfulness, zero invented 3p $ prices, bounds & bidirectional cross-links
    const dotCard = getComparisonBySlug("dot-card");
    expect(dotCard).not.toBeNull();
    expect(dotCard?.source).toBe("compare_dot_card");
    expect(dotCard?.competitorName).toBe("Dot Card");
    expect(dotCard?.isDiscontinued).toBeUndefined();
    expect(dotCard?.migrationSteps).toHaveLength(3);
    expect(dotCard?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(dotCard?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(dotCard?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${dotCard?.path ?? ""}`.length).toBeLessThanOrEqual(OG_ROUTE_LABEL_MAX_CHARS);
    const dotCardRaw = JSON.stringify(dotCard);
    const dotCardLower = dotCardRaw.toLowerCase();
    expect(dotCardLower).toContain("dotcards.net");
    expect(dotCardLower).toContain("dot.profile");
    expect(dotCardLower).toContain("dot.cards");
    expect(dotCardLower).toContain("nfc");
    expect(dotCardLower).toContain("qr");
    expect(dotCardLower).not.toContain("google calendar");
    expect(dotCardLower).not.toContain("verified client reviews");
    expect(dotCardRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(dotCardRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(dotCardLower).not.toContain(excluded);
    }
    for (const match of dotCardRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in dot-card`,
      ).toBe(true);
    }
    for (const compSlug of [
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "bitly",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ] as const) {
      expect(dotCard?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedComparisonSlugs).toContain("dot-card");
    }
    for (const ucSlug of [
      "notaries-and-mobile-signing-pros",
      "consultants",
      "local-businesses",
      "moving-hauling-and-delivery-pros",
      "mobile-and-field-service-pros",
      "home-and-design-pros",
    ] as const) {
      expect(dotCard?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedComparisonSlugs).toContain("dot-card");
    }
    for (const tplSlug of [
      "notary-mobile-signing-agent-bio",
      "consultant-booking-page",
      "local-service-booking-hub",
      "real-estate-agent-bio-hub",
      "moving-junk-removal-delivery-bio",
    ] as const) {
      expect(dotCard?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedComparisonSlugs).toContain("dot-card");
    }

    // /templates/notary-mobile-signing-agent-bio budgets, domain, UPL & sensitive-PII/PHI disclaimer & cross-links
    const notaryTpl = getTemplateBySlug("notary-mobile-signing-agent-bio");
    expect(notaryTpl).not.toBeNull();
    expect(notaryTpl?.source).toBe("template_notary_mobile_signing_agent");
    expect(notaryTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(notaryTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(notaryTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(notaryTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(notaryTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(notaryTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(notaryTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of notaryTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(notaryTpl?.mockHighlightPill).toBe("Pro · Signing Slots & Reviews");
    expect(notaryTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(notaryTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${notaryTpl?.path ?? ""}`.length).toBeLessThanOrEqual(OG_ROUTE_LABEL_MAX_CHARS);
    expect(notaryTpl?.primaryTheme).toBe("tomorrow");
    expect(notaryTpl?.alternateTheme).toBe("mocha");
    expect(notaryTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of notaryTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const notaryPreviewDomain = formatPreviewCustomDomain(notaryTpl?.mockHandle ?? "");
    expect(notaryPreviewDomain).toBe("notary-pro.example");
    expect(validateCustomDomain(notaryPreviewDomain)).toEqual({
      valid: true,
      normalized: "notary-pro.example",
    });

    const notaryTplRaw = JSON.stringify(notaryTpl);
    const notaryTplLower = notaryTplRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "google calendar",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(notaryTplLower).not.toContain(forbidden);
    }
    expect(notaryTplRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(notaryTplRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    expect(notaryTplLower).toContain("unauthorized practice of law");
    expect(notaryTplLower).toContain("not attorneys");
    expect(notaryTplLower).toContain("ssns");
    expect(notaryTplLower).toContain("loan packets");
    expect(notaryTplLower).toContain("hipaa");
    expect(notaryTplLower).toContain("ejournal");
    expect(notaryTplLower).toContain("apostille");
    expect(notaryTplLower).toContain("notary-pro.example");
    expect(notaryTplLower).toContain("badge applications");
    for (const compSlug of [
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "linktree",
    ] as const) {
      expect(notaryTpl?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedTemplateSlugs).toContain(
        "notary-mobile-signing-agent-bio",
      );
    }
    for (const ucSlug of [
      "notaries-and-mobile-signing-pros",
      "consultants",
      "local-businesses",
      "home-and-design-pros",
      "moving-hauling-and-delivery-pros",
    ] as const) {
      expect(notaryTpl?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedTemplateSlugs).toContain(
        "notary-mobile-signing-agent-bio",
      );
    }
    for (const relTplSlug of [
      "consultant-booking-page",
      "local-service-booking-hub",
      "real-estate-agent-bio-hub",
      "moving-junk-removal-delivery-bio",
      "coach-discovery-call-bio",
    ] as const) {
      expect(notaryTpl?.relatedTemplateSlugs).toContain(relTplSlug);
      expect(getTemplateBySlug(relTplSlug)?.relatedTemplateSlugs).toContain(
        "notary-mobile-signing-agent-bio",
      );
    }

    // /use-cases/notaries-and-mobile-signing-pros vertical hub cross-links, UPL/PII/PHI safety & budgets
    const notaryUc = getUseCaseBySlug("notaries-and-mobile-signing-pros");
    expect(notaryUc).not.toBeNull();
    expect(notaryUc?.source).toBe("use_case_notaries_and_mobile_signing_pros");
    expect(notaryUc?.audienceName.length ?? 999).toBeLessThanOrEqual(31);
    expect(notaryUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(notaryUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${notaryUc?.path ?? ""}`.length).toBeLessThanOrEqual(OG_ROUTE_LABEL_MAX_CHARS);
    const notaryUcRaw = JSON.stringify(notaryUc);
    const notaryUcLower = notaryUcRaw.toLowerCase();
    expect(notaryUcRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(notaryUcRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "google calendar",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(notaryUcLower).not.toContain(forbidden);
    }
    expect(notaryUcLower).toContain("mobile-notary.example");
    expect(notaryUcLower).toContain("unauthorized practice of law");
    expect(notaryUcLower).toContain("ssns");
    expect(notaryUcLower).toContain("loan packets");
    expect(notaryUcLower).toContain("hipaa");
    expect(notaryUcLower).toContain("ejournal");
    expect(notaryUcLower).toContain("apostille");

    const expectedNotaryTemplates = [
      "notary-mobile-signing-agent-bio",
      "consultant-booking-page",
      "local-service-booking-hub",
      "real-estate-agent-bio-hub",
      "moving-junk-removal-delivery-bio",
    ] as const;
    for (const tplSlug of expectedNotaryTemplates) {
      expect(notaryUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain(
        "notaries-and-mobile-signing-pros",
      );
    }
    for (const relUcSlug of [
      "consultants",
      "local-businesses",
      "home-and-design-pros",
      "moving-hauling-and-delivery-pros",
      "mobile-and-field-service-pros",
    ] as const) {
      expect(notaryUc?.relatedUseCaseSlugs).toContain(relUcSlug);
      expect(getUseCaseBySlug(relUcSlug)?.relatedUseCaseSlugs).toContain(
        "notaries-and-mobile-signing-pros",
      );
    }
    for (const compSlug of [
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "carrd",
      "linktree",
    ] as const) {
      expect(notaryUc?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedUseCaseSlugs).toContain(
        "notaries-and-mobile-signing-pros",
      );
    }

    // /compare/linq truthfulness, zero invented 3p $ prices, bounds & bidirectional cross-links
    const linq = getComparisonBySlug("linq");
    expect(linq).not.toBeNull();
    expect(linq?.source).toBe("compare_linq");
    expect(linq?.competitorName).toBe("Linq");
    expect(linq?.isDiscontinued).toBeUndefined();
    expect(linq?.migrationSteps).toHaveLength(3);
    expect(linq?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(linq?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(linq?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${linq?.path ?? ""}`.length).toBeLessThanOrEqual(OG_ROUTE_LABEL_MAX_CHARS);
    const linqRaw = JSON.stringify(linq);
    const linqLower = linqRaw.toLowerCase();
    expect(linqLower).toContain("linqapp.com");
    expect(linqLower).toContain("linq one");
    expect(linqLower).toContain("linq blue");
    expect(linqLower).toContain("retired");
    expect(linqLower).toContain("nfc");
    expect(linqLower).toContain("qr");
    expect(linqLower).not.toContain("google calendar");
    expect(linqLower).not.toContain("verified client reviews");
    expect(linqRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(linqRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(linqLower).not.toContain(excluded);
    }
    for (const match of linqRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in linq`,
      ).toBe(true);
    }
    for (const compSlug of [
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "bitly",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ] as const) {
      expect(linq?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedComparisonSlugs).toContain("linq");
    }
    for (const ucSlug of [
      "bookkeepers-and-tax-pros",
      "notaries-and-mobile-signing-pros",
      "consultants",
      "local-businesses",
      "moving-hauling-and-delivery-pros",
      "mobile-and-field-service-pros",
    ] as const) {
      expect(linq?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedComparisonSlugs).toContain("linq");
    }
    for (const tplSlug of [
      "bookkeeper-tax-prep-cpa-bio",
      "notary-mobile-signing-agent-bio",
      "consultant-booking-page",
      "local-service-booking-hub",
      "real-estate-agent-bio-hub",
    ] as const) {
      expect(linq?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedComparisonSlugs).toContain("linq");
    }

    // /templates/bookkeeper-tax-prep-cpa-bio budgets, domain, non-CPA scope & IRS PII disclaimer & cross-links
    const bookkeeperTpl = getTemplateBySlug("bookkeeper-tax-prep-cpa-bio");
    expect(bookkeeperTpl).not.toBeNull();
    expect(bookkeeperTpl?.source).toBe("template_bookkeeper_tax_prep_cpa");
    expect(bookkeeperTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(bookkeeperTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(bookkeeperTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(bookkeeperTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(bookkeeperTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(bookkeeperTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(bookkeeperTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of bookkeeperTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(bookkeeperTpl?.mockHighlightPill).toBe("Pro · Tax Consults & Reviews");
    expect(bookkeeperTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(bookkeeperTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${bookkeeperTpl?.path ?? ""}`.length).toBeLessThanOrEqual(
      OG_ROUTE_LABEL_MAX_CHARS,
    );
    expect(bookkeeperTpl?.primaryTheme).toBe("mocha");
    expect(bookkeeperTpl?.alternateTheme).toBe("tomorrow");
    expect(bookkeeperTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of bookkeeperTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const bookkeeperPreviewDomain = formatPreviewCustomDomain(bookkeeperTpl?.mockHandle ?? "");
    expect(bookkeeperPreviewDomain).toBe("clearbooks.example");
    expect(validateCustomDomain(bookkeeperPreviewDomain)).toEqual({
      valid: true,
      normalized: "clearbooks.example",
    });

    const bookkeeperTplRaw = JSON.stringify(bookkeeperTpl);
    const bookkeeperTplLower = bookkeeperTplRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "google calendar",
      "delinquent",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(bookkeeperTplLower).not.toContain(forbidden);
    }
    expect(bookkeeperTplRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(bookkeeperTplRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const match of bookkeeperTplRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in bookkeeper-tax-prep-cpa-bio`,
      ).toBe(true);
    }
    expect(bookkeeperTplLower).toContain("attest/audit");
    expect(bookkeeperTplLower).toContain("ptin");
    expect(bookkeeperTplLower).toContain("proadvisor");
    expect(bookkeeperTplLower).toContain("xero");
    expect(bookkeeperTplLower).toContain("ssns");
    expect(bookkeeperTplLower).toContain("eins");
    expect(bookkeeperTplLower).toContain("w-2");
    expect(bookkeeperTplLower).toContain("1099");
    expect(bookkeeperTplLower).toContain("encrypted client portal");
    expect(bookkeeperTplLower).toContain("engagement letter");
    expect(bookkeeperTplLower).toContain("form 8879");
    expect(bookkeeperTplLower).toContain("clearbooks.example");
    expect(bookkeeperTplLower).toContain("badge applications");
    for (const compSlug of [
      "linq",
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "linktree",
    ] as const) {
      expect(bookkeeperTpl?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedTemplateSlugs).toContain(
        "bookkeeper-tax-prep-cpa-bio",
      );
    }
    for (const ucSlug of [
      "bookkeepers-and-tax-pros",
      "notaries-and-mobile-signing-pros",
      "consultants",
      "local-businesses",
      "freelancers",
    ] as const) {
      expect(bookkeeperTpl?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedTemplateSlugs).toContain(
        "bookkeeper-tax-prep-cpa-bio",
      );
    }
    for (const relTplSlug of [
      "consultant-booking-page",
      "local-service-booking-hub",
      "notary-mobile-signing-agent-bio",
      "freelancer-portfolio-hub",
      "coach-discovery-call-bio",
    ] as const) {
      expect(bookkeeperTpl?.relatedTemplateSlugs).toContain(relTplSlug);
      expect(getTemplateBySlug(relTplSlug)?.relatedTemplateSlugs).toContain(
        "bookkeeper-tax-prep-cpa-bio",
      );
    }

    // /use-cases/bookkeepers-and-tax-pros vertical hub cross-links, non-CPA & IRS PII safety & budgets
    const bookkeeperUc = getUseCaseBySlug("bookkeepers-and-tax-pros");
    expect(bookkeeperUc).not.toBeNull();
    expect(bookkeeperUc?.source).toBe("use_case_bookkeepers_and_tax_pros");
    expect(bookkeeperUc?.audienceName.length ?? 999).toBeLessThanOrEqual(31);
    expect(bookkeeperUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(bookkeeperUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${bookkeeperUc?.path ?? ""}`.length).toBeLessThanOrEqual(
      OG_ROUTE_LABEL_MAX_CHARS,
    );
    const bookkeeperUcRaw = JSON.stringify(bookkeeperUc);
    const bookkeeperUcLower = bookkeeperUcRaw.toLowerCase();
    expect(bookkeeperUcRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(bookkeeperUcRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "google calendar",
      "delinquent",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(bookkeeperUcLower).not.toContain(forbidden);
    }
    for (const match of bookkeeperUcRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in bookkeepers-and-tax-pros`,
      ).toBe(true);
    }
    expect(bookkeeperUcLower).toContain("clearbooks-tax.example");
    expect(bookkeeperUcLower).toContain("attest/audit");
    expect(bookkeeperUcLower).toContain("ptin");
    expect(bookkeeperUcLower).toContain("ssns");
    expect(bookkeeperUcLower).toContain("eins");
    expect(bookkeeperUcLower).toContain("w-2");
    expect(bookkeeperUcLower).toContain("1099");
    expect(bookkeeperUcLower).toContain("encrypted client portal");
    expect(bookkeeperUcLower).toContain("form 8879");

    const expectedBookkeeperTemplates = [
      "bookkeeper-tax-prep-cpa-bio",
      "consultant-booking-page",
      "local-service-booking-hub",
      "notary-mobile-signing-agent-bio",
      "freelancer-portfolio-hub",
    ] as const;
    for (const tplSlug of expectedBookkeeperTemplates) {
      expect(bookkeeperUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain("bookkeepers-and-tax-pros");
    }
    for (const relUcSlug of [
      "notaries-and-mobile-signing-pros",
      "consultants",
      "local-businesses",
      "freelancers",
      "coaches",
    ] as const) {
      expect(bookkeeperUc?.relatedUseCaseSlugs).toContain(relUcSlug);
      expect(getUseCaseBySlug(relUcSlug)?.relatedUseCaseSlugs).toContain(
        "bookkeepers-and-tax-pros",
      );
    }
    for (const compSlug of [
      "linq",
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "carrd",
      "linktree",
    ] as const) {
      expect(bookkeeperUc?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedUseCaseSlugs).toContain(
        "bookkeepers-and-tax-pros",
      );
    }

    // /compare/mobilo truthfulness, zero invented 3p $ prices, bounds & bidirectional cross-links
    const mobilo = getComparisonBySlug("mobilo");
    expect(mobilo).not.toBeNull();
    expect(mobilo?.source).toBe("compare_mobilo");
    expect(mobilo?.competitorName).toBe("Mobilo");
    expect(mobilo?.isDiscontinued).toBeUndefined();
    expect(mobilo?.migrationSteps).toHaveLength(3);
    expect(mobilo?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(mobilo?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(mobilo?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${mobilo?.path ?? ""}`.length).toBeLessThanOrEqual(OG_ROUTE_LABEL_MAX_CHARS);
    const mobiloRaw = JSON.stringify(mobilo);
    const mobiloLower = mobiloRaw.toLowerCase();
    expect(mobiloLower).toContain("mobilocard.com");
    expect(mobiloLower).toContain("lead generation");
    expect(mobiloLower).toContain("crm");
    expect(mobiloLower).toContain("nfc");
    expect(mobiloLower).toContain("qr");
    expect(mobiloLower).not.toContain("google calendar");
    expect(mobiloLower).not.toContain("verified client reviews");
    expect(mobiloRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(mobiloRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const excluded of [
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(mobiloLower).not.toContain(excluded);
    }
    for (const match of mobiloRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in mobilo`,
      ).toBe(true);
    }
    for (const compSlug of [
      "linq",
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "bitly",
      "hopp",
      "direct-me",
      "linktree",
      "carrd",
      "bio-site",
    ] as const) {
      expect(mobilo?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedComparisonSlugs).toContain("mobilo");
    }
    for (const ucSlug of [
      "insurance-and-financial-pros",
      "bookkeepers-and-tax-pros",
      "notaries-and-mobile-signing-pros",
      "consultants",
      "local-businesses",
      "moving-hauling-and-delivery-pros",
      "mobile-and-field-service-pros",
    ] as const) {
      expect(mobilo?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedComparisonSlugs).toContain("mobilo");
    }
    for (const tplSlug of [
      "insurance-broker-financial-advisor-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "notary-mobile-signing-agent-bio",
      "consultant-booking-page",
      "local-service-booking-hub",
      "real-estate-agent-bio-hub",
    ] as const) {
      expect(mobilo?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedComparisonSlugs).toContain("mobilo");
    }

    // /templates/insurance-broker-financial-advisor-bio budgets, domain, FINRA/SEC/DOI compliance & PII disclaimer & cross-links
    const insuranceTpl = getTemplateBySlug("insurance-broker-financial-advisor-bio");
    expect(insuranceTpl).not.toBeNull();
    expect(insuranceTpl?.source).toBe("template_insurance_broker_financial_advisor");
    expect(insuranceTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(insuranceTpl?.shortName.length ?? 999).toBeLessThanOrEqual(30);
    expect(insuranceTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(insuranceTpl?.mockHandle.length ?? 999).toBeLessThanOrEqual(14);
    expect(insuranceTpl?.mockHeadline.length ?? 999).toBeLessThanOrEqual(30);
    expect(insuranceTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(60);
    expect(insuranceTpl?.mockLinks).toHaveLength(3);
    for (const mockLink of insuranceTpl?.mockLinks ?? []) {
      expect(mockLink.length).toBeLessThanOrEqual(32);
    }
    expect(insuranceTpl?.mockHighlightPill).toBe("Pro · Policy Consults & Domain");
    expect(insuranceTpl?.mockHighlightPill.length ?? 999).toBeLessThanOrEqual(30);
    expect(insuranceTpl?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(`getat.me${insuranceTpl?.path ?? ""}`.length).toBeLessThanOrEqual(
      OG_ROUTE_LABEL_MAX_CHARS,
    );
    expect(insuranceTpl?.primaryTheme).toBe("tokyo");
    expect(insuranceTpl?.alternateTheme).toBe("mocha");
    expect(insuranceTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of insuranceTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const insurancePreviewDomain = formatPreviewCustomDomain(insuranceTpl?.mockHandle ?? "");
    expect(insurancePreviewDomain).toBe("harborview.example");
    expect(validateCustomDomain(insurancePreviewDomain)).toEqual({
      valid: true,
      normalized: "harborview.example",
    });

    const insuranceTplRaw = JSON.stringify(insuranceTpl);
    const insuranceTplLower = insuranceTplRaw.toLowerCase();
    for (const forbidden of [
      "verified client reviews",
      "google calendar",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(insuranceTplLower).not.toContain(forbidden);
    }
    expect(insuranceTplRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(insuranceTplRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const match of insuranceTplRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in insurance-broker-financial-advisor-bio`,
      ).toBe(true);
    }
    expect(insuranceTplLower).toContain("nipr");
    expect(insuranceTplLower).toContain("brokercheck.finra.org");
    expect(insuranceTplLower).toContain("adviserinfo.sec.gov");
    expect(insuranceTplLower).toContain("sec marketing rule");
    expect(insuranceTplLower).toContain("finra rule 2210");
    expect(insuranceTplLower).toContain("sec rule 17a-4");
    expect(insuranceTplLower).toContain("finra rule 4511");
    expect(insuranceTplLower).toContain("ssns");
    expect(insuranceTplLower).toContain("policy numbers");
    expect(insuranceTplLower).toContain("health/medical records");
    expect(insuranceTplLower).toContain("brokerage account numbers");
    expect(insuranceTplLower).toContain("hipaa");
    expect(insuranceTplLower).toContain("harborview.example");
    expect(insuranceTplLower).toContain("badge applications");
    for (const compSlug of [
      "mobilo",
      "linq",
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "linktree",
    ] as const) {
      expect(insuranceTpl?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedTemplateSlugs).toContain(
        "insurance-broker-financial-advisor-bio",
      );
    }
    for (const ucSlug of [
      "insurance-and-financial-pros",
      "bookkeepers-and-tax-pros",
      "notaries-and-mobile-signing-pros",
      "consultants",
      "local-businesses",
      "coaches",
    ] as const) {
      expect(insuranceTpl?.relatedUseCaseSlugs).toContain(ucSlug);
      expect(getUseCaseBySlug(ucSlug)?.relatedTemplateSlugs).toContain(
        "insurance-broker-financial-advisor-bio",
      );
    }
    for (const relTplSlug of [
      "bookkeeper-tax-prep-cpa-bio",
      "consultant-booking-page",
      "notary-mobile-signing-agent-bio",
      "local-service-booking-hub",
      "real-estate-agent-bio-hub",
      "coach-discovery-call-bio",
    ] as const) {
      expect(insuranceTpl?.relatedTemplateSlugs).toContain(relTplSlug);
      expect(getTemplateBySlug(relTplSlug)?.relatedTemplateSlugs).toContain(
        "insurance-broker-financial-advisor-bio",
      );
    }

    // /use-cases/insurance-and-financial-pros vertical hub cross-links, FINRA/SEC/DOI compliance & PII safety & budgets
    const insuranceUc = getUseCaseBySlug("insurance-and-financial-pros");
    expect(insuranceUc).not.toBeNull();
    expect(insuranceUc?.source).toBe("use_case_insurance_and_financial_pros");
    expect(insuranceUc?.audienceName.length ?? 999).toBeLessThanOrEqual(31);
    expect(insuranceUc?.eyebrow.length ?? 999).toBeLessThanOrEqual(42);
    expect(insuranceUc?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(`getat.me${insuranceUc?.path ?? ""}`.length).toBeLessThanOrEqual(
      OG_ROUTE_LABEL_MAX_CHARS,
    );
    const insuranceUcRaw = JSON.stringify(insuranceUc);
    const insuranceUcLower = insuranceUcRaw.toLowerCase();
    expect(insuranceUcRaw).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(insuranceUcRaw).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
    for (const forbidden of [
      "verified client reviews",
      "google calendar",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "roofing",
      "monarch",
      "appalachian estate sales",
      "wnc history tours",
      "reaferral",
      ".golf",
    ]) {
      expect(insuranceUcLower).not.toContain(forbidden);
    }
    for (const match of insuranceUcRaw.match(/\$[0-9]+(?:\.[0-9]+)?(?:\/mo)?/g) ?? []) {
      expect(
        allowedCatalogDollars.has(match),
        `Unexpected non-catalog dollar token ${match} in insurance-and-financial-pros`,
      ).toBe(true);
    }
    expect(insuranceUcLower).toContain("harborview-ins.example");
    expect(insuranceUcLower).toContain("nipr");
    expect(insuranceUcLower).toContain("brokercheck.finra.org");
    expect(insuranceUcLower).toContain("adviserinfo.sec.gov");
    expect(insuranceUcLower).toContain("sec marketing rule");
    expect(insuranceUcLower).toContain("finra rule 2210");
    expect(insuranceUcLower).toContain("sec rule 17a-4");
    expect(insuranceUcLower).toContain("finra rule 4511");
    expect(insuranceUcLower).toContain("ssns");
    expect(insuranceUcLower).toContain("policy numbers");
    expect(insuranceUcLower).toContain("health/medical records");
    expect(insuranceUcLower).toContain("brokerage account numbers");
    expect(insuranceUcLower).toContain("hipaa");

    const expectedInsuranceTemplates = [
      "insurance-broker-financial-advisor-bio",
      "bookkeeper-tax-prep-cpa-bio",
      "consultant-booking-page",
      "notary-mobile-signing-agent-bio",
      "local-service-booking-hub",
    ] as const;
    for (const tplSlug of expectedInsuranceTemplates) {
      expect(insuranceUc?.relatedTemplateSlugs).toContain(tplSlug);
      expect(getTemplateBySlug(tplSlug)?.relatedUseCaseSlugs).toContain(
        "insurance-and-financial-pros",
      );
    }
    for (const relUcSlug of [
      "bookkeepers-and-tax-pros",
      "notaries-and-mobile-signing-pros",
      "consultants",
      "local-businesses",
      "coaches",
    ] as const) {
      expect(insuranceUc?.relatedUseCaseSlugs).toContain(relUcSlug);
      expect(getUseCaseBySlug(relUcSlug)?.relatedUseCaseSlugs).toContain(
        "insurance-and-financial-pros",
      );
    }
    for (const compSlug of [
      "mobilo",
      "linq",
      "dot-card",
      "blinq",
      "popl",
      "hihello",
      "uniqode",
      "flowcode",
      "carrd",
      "linktree",
    ] as const) {
      expect(insuranceUc?.relatedComparisonSlugs).toContain(compSlug);
      expect(getComparisonBySlug(compSlug)?.relatedUseCaseSlugs).toContain(
        "insurance-and-financial-pros",
      );
    }

    // Real 1200x630 PNG rendering + Cache-Control + nosniff headers (hubs + detail pages)
    for (const response of [
      await CompareHubOgModule.default(),
      await UseCasesHubOgModule.default(),
      await TemplatesHubOgModule.default(),
      await CompareOgImage({ params: Promise.resolve({ slug: "koji" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "hoo-be" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "lnk-bio" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "tap-bio" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "bio-site" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "snipfeed" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "pillar" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "pensight" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "zaap" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "komi" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "solo-to" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "hopp" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "direct-me" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "allmylinks" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "liinks" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "flowcode" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "bitly" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "uniqode" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "hihello" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "popl" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "blinq" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "dot-card" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "linq" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "mobilo" }) }),
      await UseCaseOgImage({ params: Promise.resolve({ slug: "beauty-and-grooming-pros" }) }),
      await UseCaseOgImage({ params: Promise.resolve({ slug: "event-and-wedding-pros" }) }),
      await UseCaseOgImage({ params: Promise.resolve({ slug: "fitness-and-wellness-coaches" }) }),
      await UseCaseOgImage({ params: Promise.resolve({ slug: "home-and-design-pros" }) }),
      await UseCaseOgImage({ params: Promise.resolve({ slug: "educators-and-tutors" }) }),
      await UseCaseOgImage({ params: Promise.resolve({ slug: "pet-and-animal-pros" }) }),
      await UseCaseOgImage({ params: Promise.resolve({ slug: "auto-and-mobile-pros" }) }),
      await UseCaseOgImage({ params: Promise.resolve({ slug: "trades-and-home-service-pros" }) }),
      await UseCaseOgImage({ params: Promise.resolve({ slug: "lawn-care-and-landscaping-pros" }) }),
      await UseCaseOgImage({
        params: Promise.resolve({ slug: "cleaning-and-home-organization-pros" }),
      }),
      await UseCaseOgImage({
        params: Promise.resolve({ slug: "home-maintenance-and-recurring-service-pros" }),
      }),
      await UseCaseOgImage({
        params: Promise.resolve({ slug: "mobile-and-field-service-pros" }),
      }),
      await UseCaseOgImage({
        params: Promise.resolve({ slug: "moving-hauling-and-delivery-pros" }),
      }),
      await UseCaseOgImage({
        params: Promise.resolve({ slug: "notaries-and-mobile-signing-pros" }),
      }),
      await UseCaseOgImage({
        params: Promise.resolve({ slug: "bookkeepers-and-tax-pros" }),
      }),
      await UseCaseOgImage({
        params: Promise.resolve({ slug: "insurance-and-financial-pros" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "real-estate-agent-bio-hub" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "hair-stylist-salon-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "tattoo-artist-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "dj-event-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "wedding-planner-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "esthetician-medspa-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "nail-tech-lash-studio-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "barber-shop-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "massage-therapist-wellness-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "florist-event-design-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "interior-designer-staging-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "personal-chef-catering-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "tutor-music-teacher-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "pet-groomer-trainer-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "auto-detailer-mobile-wash-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "handyman-pressure-washing-booking-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "lawn-care-landscaping-quote-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "house-cleaning-maid-service-quote-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "hvac-plumbing-electrical-service-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "pool-pest-exterior-service-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "moving-junk-removal-delivery-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "notary-mobile-signing-agent-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "bookkeeper-tax-prep-cpa-bio" }),
      }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "insurance-broker-financial-advisor-bio" }),
      }),
    ]) {
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("image/png");
      expect(response.headers.get("x-content-type-options")).toBe("nosniff");
      const cacheControl = response.headers.get("cache-control") ?? "";
      expect(cacheControl).toContain("s-maxage=86400");
      expect(cacheControl).not.toContain("immutable");

      const bytes = new Uint8Array(await response.arrayBuffer());
      expect(Array.from(bytes.slice(0, 8))).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
      const width =
        ((bytes[16]! << 24) | (bytes[17]! << 16) | (bytes[18]! << 8) | bytes[19]!) >>> 0;
      const height =
        ((bytes[20]! << 24) | (bytes[21]! << 16) | (bytes[22]! << 8) | bytes[23]!) >>> 0;
      expect(width).toBe(1200);
      expect(height).toBe(630);
    }

    // Unknown and prototype-pollution slug OG routes fail closed with 404 + no-store + nosniff
    for (const response of [
      await CompareOgImage({ params: Promise.resolve({ slug: "nonexistent-koji" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "__proto__" }) }),
      await CompareOgImage({ params: Promise.resolve({ slug: "constructor" }) }),
      await TemplateOgImage({ params: Promise.resolve({ slug: "nonexistent-real-estate" }) }),
      await TemplateOgImage({ params: Promise.resolve({ slug: "__proto__" }) }),
      await TemplateOgImage({ params: Promise.resolve({ slug: "constructor" }) }),
      await UseCaseOgImage({ params: Promise.resolve({ slug: "nonexistent-beauty" }) }),
      await UseCaseOgImage({ params: Promise.resolve({ slug: "__proto__" }) }),
      await UseCaseOgImage({ params: Promise.resolve({ slug: "constructor" }) }),
    ]) {
      expect(response.status).toBe(404);
      expect(response.headers.get("cache-control")).toContain("no-store");
      expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    }
  }, 60_000);
});

describe("PostHog funnel spec 1:1 parity for #compare-hub-handle-preview, #faq-pro-matrix, #blog-index-pro-matrix & 32 SEO pages", () => {
  test("seo-conversion-funnel.dashboard.json and .md stay 1:1 synced with free_vs_pro_matrix_*, compare_hub & +2 SEO pages", async () => {
    const raw = await Bun.file(
      `${rootDir}/docs/posthog/seo-conversion-funnel.dashboard.json`,
    ).text();
    expect(stripComments(raw)).toBe(raw);

    const dashboard = JSON.parse(raw) as {
      schemaVersion: string;
      interactiveToolEvents: {
        proConversionPreview: string[];
        freeVsProMatrix: string[];
      };
      dashboard: { description: string };
      insights: Array<{
        slug: string;
        name: string;
        description: string;
        query: {
          kind: string;
          source: {
            kind: string;
            dateRange?: { date_from?: string };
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
              funnelWindowIntervalUnit?: string;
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
    expect(dashboard.dashboard.description).toContain("#compare-hub-handle-preview");
    expect(dashboard.dashboard.description).toContain("#use-cases-hub-pro-preview");
    expect(dashboard.dashboard.description).toContain("#advertising-pro-preview");
    expect(dashboard.dashboard.description).toContain("#privacy-pro-preview");
    expect(dashboard.dashboard.description).toContain("#faq-pro-matrix");
    expect(dashboard.dashboard.description).toContain("#blog-index-pro-matrix");
    expect(dashboard.dashboard.description).toContain("#templates-hub-pro-matrix");
    expect(dashboard.dashboard.description).toContain("#contact-pro-matrix");
    expect(dashboard.dashboard.description).toContain("#terms-pro-matrix");
    expect(dashboard.dashboard.description).toContain("#compare-detail-pro-matrix");
    expect(dashboard.dashboard.description).toContain("#template-detail-pro-matrix");
    expect(dashboard.dashboard.description).toContain("#use-case-detail-pro-matrix");
    expect(dashboard.interactiveToolEvents.freeVsProMatrix).toEqual([
      FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
      FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
    ]);
    expect(dashboard.insights).toHaveLength(17);

    const bySlug = new Map(dashboard.insights.map((tile) => [tile.slug, tile]));

    const proPreviewFunnel = bySlug.get("pro-conversion-preview-conversion-funnel");
    expect(proPreviewFunnel?.name).toContain("Compare Hub");
    expect(proPreviewFunnel?.name).toContain("Use Cases Hub");
    expect(proPreviewFunnel?.name).toContain("Advertising");
    expect(proPreviewFunnel?.name).toContain("Privacy");
    expect(proPreviewFunnel?.description).toContain("#compare-hub-handle-preview");
    expect(proPreviewFunnel?.description).toContain("#use-cases-hub-pro-preview");
    expect(proPreviewFunnel?.description).toContain("#advertising-pro-preview");
    expect(proPreviewFunnel?.description).toContain("#privacy-pro-preview");
    expect(proPreviewFunnel?.query.source.series[0]?.properties?.[0]?.value).toEqual([
      ...PRO_CONVERSION_PREVIEW_SURFACES,
    ]);

    const proPreviewTrend = bySlug.get("pro-conversion-preview-engagement-trend");
    expect(proPreviewTrend?.name).toContain("Compare Hub");
    expect(proPreviewTrend?.name).toContain("Use Cases Hub");
    expect(proPreviewTrend?.name).toContain("Advertising");
    expect(proPreviewTrend?.name).toContain("Privacy");
    expect(proPreviewTrend?.description).toContain("#compare-hub-handle-preview");
    expect(proPreviewTrend?.description).toContain("#use-cases-hub-pro-preview");
    expect(proPreviewTrend?.description).toContain("#advertising-pro-preview");
    expect(proPreviewTrend?.description).toContain("#privacy-pro-preview");

    const useCasePreviewFunnel = bySlug.get("use-case-pro-preview-conversion-funnel");
    expect(useCasePreviewFunnel?.description).toContain("23 /use-cases/[slug]");
    const useCasePreviewTrend = bySlug.get("use-case-pro-preview-engagement-trend");
    expect(useCasePreviewTrend?.description).toContain("all 23 use-case pages");

    const matrixFunnel = bySlug.get("free-vs-pro-matrix-conversion-funnel");
    expect(matrixFunnel?.description).toContain("all 35 /compare/[slug]");
    expect(matrixFunnel?.description).toContain("all 33 /templates/[slug]");
    expect(matrixFunnel?.description).toContain("all 23 /use-cases/[slug]");
    expect(matrixFunnel?.name).toContain("Templates Hub");
    expect(matrixFunnel?.name).toContain("Contact");
    expect(matrixFunnel?.name).toContain("Terms");
    expect(matrixFunnel?.name).toContain("Compare Detail");
    expect(matrixFunnel?.name).toContain("Template Detail");
    expect(matrixFunnel?.name).toContain("Use-Case Detail");
    expect(matrixFunnel?.description).toContain("#templates-hub-pro-matrix");
    expect(matrixFunnel?.description).toContain("#contact-pro-matrix");
    expect(matrixFunnel?.description).toContain("#terms-pro-matrix");
    expect(matrixFunnel?.description).toContain("#compare-detail-pro-matrix");
    expect(matrixFunnel?.description).toContain("#template-detail-pro-matrix");
    expect(matrixFunnel?.description).toContain("#use-case-detail-pro-matrix");
    expect(matrixFunnel?.description).toContain("comparison_slug");
    expect(matrixFunnel?.description).toContain("template_slug");
    expect(matrixFunnel?.description).toContain("use_case_slug");
    expect(matrixFunnel?.query.kind).toBe("InsightVizNode");
    expect(matrixFunnel?.query.source.kind).toBe("FunnelsQuery");
    expect(matrixFunnel?.query.source.dateRange?.date_from).toBe("-30d");
    expect(matrixFunnel?.query.source.series.map((s) => s.event)).toEqual([
      FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
      FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
      "checkout_started",
      "subscribed",
    ]);
    expect(matrixFunnel?.query.source.series[0]?.properties?.[0]?.key).toBe("surface");
    expect(matrixFunnel?.query.source.series[0]?.properties?.[0]?.value).toEqual([
      ...FREE_VS_PRO_MATRIX_SURFACES,
    ]);
    expect(matrixFunnel?.query.source.funnelsFilter?.funnelVizType).toBe("steps");
    expect(matrixFunnel?.query.source.funnelsFilter?.funnelOrderType).toBe("ordered");
    expect(matrixFunnel?.query.source.funnelsFilter?.funnelWindowInterval).toBe(14);
    expect(matrixFunnel?.query.source.funnelsFilter?.funnelWindowIntervalUnit).toBe("day");
    expect(matrixFunnel?.query.source.funnelsFilter?.breakdownAttributionType).toBe("step");
    expect(matrixFunnel?.query.source.funnelsFilter?.breakdownAttributionValue).toBe(0);
    expect(matrixFunnel?.query.source.breakdownFilter?.breakdown).toBe("surface");

    const matrixTrend = bySlug.get("free-vs-pro-matrix-engagement-trend");
    expect(matrixTrend?.name).toContain("Templates Hub");
    expect(matrixTrend?.name).toContain("Contact");
    expect(matrixTrend?.name).toContain("Terms");
    expect(matrixTrend?.name).toContain("Compare Detail");
    expect(matrixTrend?.name).toContain("Template Detail");
    expect(matrixTrend?.name).toContain("Use-Case Detail");
    expect(matrixTrend?.description).toContain("#templates-hub-pro-matrix");
    expect(matrixTrend?.description).toContain("#contact-pro-matrix");
    expect(matrixTrend?.description).toContain("#terms-pro-matrix");
    expect(matrixTrend?.description).toContain("#compare-detail-pro-matrix");
    expect(matrixTrend?.description).toContain("#template-detail-pro-matrix");
    expect(matrixTrend?.description).toContain("#use-case-detail-pro-matrix");
    expect(matrixTrend?.description).toContain("comparison_slug");
    expect(matrixTrend?.description).toContain("template_slug");
    expect(matrixTrend?.description).toContain("use_case_slug");
    expect(matrixTrend?.query.source.kind).toBe("TrendsQuery");
    expect(matrixTrend?.query.source.dateRange?.date_from).toBe("-30d");
    expect(matrixTrend?.query.source.interval).toBe("week");
    expect(matrixTrend?.query.source.series.map((s) => s.event)).toEqual([
      FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
      FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
    ]);
    expect(matrixTrend?.query.source.series.every((s) => s.math === "dau")).toBe(true);
    expect(matrixTrend?.query.source.breakdownFilter?.breakdown).toBe("focus");

    const docMd = await Bun.file(`${rootDir}/docs/posthog/seo-conversion-funnel.md`).text();
    for (const token of [
      "94 static",
      "(94 Pages)",
      "Compare silo (36)",
      "compare_koji",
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
      "template_real_estate_agent_bio_hub",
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
      "Four pure-client",
      "#compare-hub-handle-preview",
      "#use-cases-hub-pro-preview",
      "#advertising-pro-preview",
      "#privacy-pro-preview",
      "#faq-pro-matrix",
      "#blog-index-pro-matrix",
      "#templates-hub-pro-matrix",
      "#contact-pro-matrix",
      "#terms-pro-matrix",
      "#compare-detail-pro-matrix",
      "#template-detail-pro-matrix",
      "#use-case-detail-pro-matrix",
      "comparison_slug",
      "template_slug",
      "use_case_slug",
      FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
      FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
      "free-vs-pro-matrix-conversion-funnel",
      "free-vs-pro-matrix-engagement-trend",
      ...FREE_VS_PRO_MATRIX_SURFACES,
      ...FREE_VS_PRO_MATRIX_FOCUSES,
    ]) {
      expect(docMd, `seo-conversion-funnel.md must mention "${token}"`).toContain(token);
    }

    // Explicitly verify bounded Section 2c mentions all new interactive anchors & surfaces (anti-bypass)
    const section2cStart = docMd.indexOf("## 2c.");
    const section3Start = docMd.indexOf("## 3.");
    expect(section2cStart).toBeGreaterThan(-1);
    expect(section3Start).toBeGreaterThan(section2cStart);
    const section2c = docMd.slice(section2cStart, section3Start);
    expect(section2c).toContain("#compare-hub-handle-preview");
    expect(section2c).toContain("#use-cases-hub-pro-preview");
    expect(section2c).toContain("use_cases_hub");
    expect(section2c).toContain("#advertising-pro-preview");
    expect(section2c).toContain("advertising");
    expect(section2c).toContain("#privacy-pro-preview");
    expect(section2c).toContain("privacy");
    expect(section2c).toContain("#faq-pro-matrix");
    expect(section2c).toContain("#blog-index-pro-matrix");
    expect(section2c).toContain("#templates-hub-pro-matrix");
    expect(section2c).toContain("templates_hub");
    expect(section2c).toContain("#contact-pro-matrix");
    expect(section2c).toContain("contact");
    expect(section2c).toContain("#terms-pro-matrix");
    expect(section2c).toContain("terms");
    expect(section2c).toContain("#compare-detail-pro-matrix");
    expect(section2c).toContain("compare_detail");
    expect(section2c).toContain("comparison_slug");
    expect(section2c).toContain("#template-detail-pro-matrix");
    expect(section2c).toContain("template_detail");
    expect(section2c).toContain("template_slug");
    expect(section2c).toContain("#use-case-detail-pro-matrix");
    expect(section2c).toContain("use_case_detail");
    expect(section2c).toContain("use_case_slug");
    expect(section2c).toContain("all 35 `/compare/[slug]`");
    expect(section2c).toContain("all 33 `/templates/[slug]`");
    expect(section2c).toContain("all 23 `/use-cases/[slug]`");
    expect(section2c).toContain("all 23 use-case pages");
  });
});
