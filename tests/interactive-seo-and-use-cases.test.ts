import { afterEach, describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import UseCaseOgImage, {
  generateStaticParams as useCaseOgParams,
} from "../app/use-cases/[slug]/opengraph-image";
import { SeoJsonLd } from "../components/seo/seo-json-ld";
import {
  resetAnalyticsStateForTesting,
  setAnalyticsClientForTesting,
  trackMigrationChecklistCtaClicked,
  trackMigrationChecklistInteracted,
  trackThemePreviewerCtaClicked,
  trackThemePreviewerInteracted,
} from "../lib/analytics";
import { MAX_REFERRAL_BONUS_LINKS } from "../lib/invite-referrals";
import { LINK_TEMPLATES } from "../lib/link-templates";
import { OG_ROUTE_LABEL_MAX_CHARS } from "../lib/og/marketing-card";
import { computePlanAnnualSavings } from "../lib/plan-fit-estimator";
import { FREE_LINK_LIMIT, PLAN_CATALOG, validateCustomDomain } from "../lib/plans";
import { COMPARISON_PAGES } from "../lib/seo/comparisons";
import {
  DEFAULT_MIGRATION_CAPABILITY_IDS,
  MIGRATION_CAPABILITY_ITEMS,
  MIGRATION_CHECKLIST_CTA_CLICKED_EVENT,
  MIGRATION_CHECKLIST_INTERACTED_EVENT,
  buildMigrationPricingHref,
  buildMigrationStepItems,
  evaluateMigrationReadiness,
} from "../lib/seo/migration-checklist";
import { SEO_LAST_MODIFIED } from "../lib/seo/sections";
import { TEMPLATE_PAGES } from "../lib/seo/templates";
import {
  DEFAULT_PREVIEWER_MODULES,
  PREVIEWER_PRO_MODULES,
  THEME_PREVIEWER_CTA_CLICKED_EVENT,
  THEME_PREVIEWER_INTERACTED_EVENT,
  buildPreviewerPricingHref,
  evaluatePreviewHandleDraft,
  evaluatePreviewerPlanSummary,
  formatPreviewCustomDomain,
  formatPreviewRegisterCtaLabel,
  getBlueprintShortTabLabel,
  resolvePreviewDisplayHandle,
} from "../lib/seo/theme-previewer";
import { COMPARISON_SLUGS, TEMPLATE_SLUGS, USE_CASE_SLUGS } from "../lib/seo/types";
import { USE_CASE_PAGES, getUseCaseBySlug } from "../lib/seo/use-cases";
import { SITE_URL, buildSeoPageGraphJsonLd, serializeJsonLd } from "../lib/structured-data";
import { BUILT_IN_THEMES } from "../lib/themes";

const rootDir = `${import.meta.dir}/..`;

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace(/^#/, "");
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexRgb(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

afterEach(() => {
  resetAnalyticsStateForTesting();
});

describe("Interactive Theme Previewer pure logic & WCAG AA contrast across all 9 built-in themes", () => {
  test("every rendered preview color pairing across all 9 themes meets WCAG AA (>= 4.5:1)", () => {
    expect(BUILT_IN_THEMES).toHaveLength(9);

    for (const theme of BUILT_IN_THEMES) {
      expect(
        contrastRatio(theme.previewText, theme.previewBg),
        `${theme.name} previewText on previewBg`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(theme.previewText, theme.previewCard),
        `${theme.name} previewText on previewCard`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(theme.previewAccentText, theme.previewAccent),
        `${theme.name} previewAccentText on previewAccent`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(theme.previewAccent, theme.previewBg),
        `${theme.name} previewAccent on previewBg`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(theme.previewAccent, theme.previewCard),
        `${theme.name} previewAccent on previewCard`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("normalizes custom domain previews (RFC 1123/2606), handle drafts, tab labels, and dynamic PLAN_CATALOG pricing", () => {
    expect(PREVIEWER_PRO_MODULES).toHaveLength(3);
    expect(TEMPLATE_PAGES).toHaveLength(TEMPLATE_SLUGS.length);

    // Every blueprint mockHandle normalizes into a valid custom domain passing validateCustomDomain()
    for (const tpl of TEMPLATE_PAGES) {
      const domain = formatPreviewCustomDomain(tpl.mockHandle);
      expect(domain.endsWith(".example")).toBe(true);
      expect(domain).not.toContain("_");
      expect(domain).not.toContain("@");
      expect(validateCustomDomain(domain)).toEqual({ valid: true, normalized: domain });
      expect(getBlueprintShortTabLabel(tpl.shortName)).not.toContain("Blueprint");
    }

    // Edge cases for custom domain formatting
    expect(formatPreviewCustomDomain("@alex_advises")).toBe("alex-advises.example");
    expect(formatPreviewCustomDomain("___---")).toBe("yourbrand.example");
    expect(formatPreviewCustomDomain("a")).toBe("yourbrand.example");
    expect(validateCustomDomain(formatPreviewCustomDomain("___---"))).toEqual({
      valid: true,
      normalized: "yourbrand.example",
    });

    // Handle draft evaluation & display fallback
    expect(resolvePreviewDisplayHandle("", "@alex_advises")).toBe("alex_advises");
    expect(resolvePreviewDisplayHandle("https://getat.me/Nova_Live", "@alex_advises")).toBe(
      "nova_live",
    );
    expect(evaluatePreviewHandleDraft("")).toEqual({
      normalizedValidHandle: null,
      validationError: null,
    });
    expect(evaluatePreviewHandleDraft("valid_creator")).toEqual({
      normalizedValidHandle: "valid_creator",
      validationError: null,
    });
    expect(evaluatePreviewHandleDraft("ab").normalizedValidHandle).toBeNull();
    expect(evaluatePreviewHandleDraft("ab").validationError).toContain("3–32");
    expect(evaluatePreviewHandleDraft("pricing").normalizedValidHandle).toBeNull();
    expect(evaluatePreviewHandleDraft("pricing").validationError).toContain("reserved");

    // Register CTA truncation keeps mobile buttons compact
    expect(formatPreviewRegisterCtaLabel(null)).toBe("Claim Your Free Handle");
    expect(formatPreviewRegisterCtaLabel("alex")).toBe("Claim getat.me/alex Free");
    expect(formatPreviewRegisterCtaLabel("averylongcreatorhandle")).toBe(
      "Claim getat.me/averylongcre… Free",
    );

    // Free vs Pro dynamic pricing summaries (zero $0 / $24 non-catalog literals)
    const proSavings = computePlanAnnualSavings("pro");
    const freeSummary = evaluatePreviewerPlanSummary(DEFAULT_PREVIEWER_MODULES);
    expect(freeSummary.recommendedTier).toBe("free");
    expect(freeSummary.priceHeadline).toBe("Free forever");
    expect(freeSummary.priceDetail).toContain(`${FREE_LINK_LIMIT} base links`);
    expect(freeSummary.priceDetail).toContain(`up to ${MAX_REFERRAL_BONUS_LINKS}`);
    expect(freeSummary.savingsNote).toContain(PLAN_CATALOG.pro.price.annual);
    expect(freeSummary.savingsNote).toContain(PLAN_CATALOG.pro.price.month);
    expect(freeSummary.savingsNote).toContain(`${proSavings.savingsPercent}%`);
    expect(freeSummary.priceHeadline).not.toContain("$0");

    const proSummary = evaluatePreviewerPlanSummary({
      booking: true,
      ratings: false,
      custom_domain: true,
    });
    expect(proSummary.recommendedTier).toBe("pro");
    expect(proSummary.enabledProModuleCount).toBe(2);
    expect(proSummary.priceHeadline).toContain(PLAN_CATALOG.pro.price.annual);
    expect(proSummary.priceDetail).toContain(PLAN_CATALOG.pro.price.month);
    expect(proSummary.savingsNote).toContain(`${proSavings.savingsPercent}%`);

    // Pricing href builder rejects unsafe sources
    expect(buildPreviewerPricingHref("templates_hub")).toBe(
      "/pricing?source=templates_hub#plan-fit-estimator",
    );
    expect(buildPreviewerPricingHref("https://evil.com")).toBe("/pricing#plan-fit-estimator");
  });
});

describe("Interactive Migration Readiness Checklist pure logic across all 9 competitors", () => {
  test("maps all 9 competitors' migration steps and escalates Free -> Premium -> Pro -> ProMax strictly from PLAN_CATALOG", () => {
    expect(COMPARISON_PAGES).toHaveLength(COMPARISON_SLUGS.length);
    expect(MIGRATION_CAPABILITY_ITEMS).toHaveLength(6);

    for (const comp of COMPARISON_PAGES) {
      const steps = buildMigrationStepItems(comp.migrationSteps);
      expect(steps).toHaveLength(3);
      expect(steps[0]?.title).toBe(comp.migrationSteps[0]?.title);
      expect(buildMigrationPricingHref(comp.source)).toBe(
        `/pricing?source=${comp.source}#plan-fit-estimator`,
      );
    }

    // Default state: 0/3 steps, Free capability selected
    const baseEval = evaluateMigrationReadiness({
      completedStepIndices: [],
      totalSteps: 3,
      selectedCapabilities: DEFAULT_MIGRATION_CAPABILITY_IDS,
    });
    expect(baseEval.completedSteps).toBe(0);
    expect(baseEval.progressPercent).toBe(0);
    expect(baseEval.recommendedTier).toBe("free");
    expect(baseEval.priceHeadline).toBe("Free forever");
    expect(baseEval.priceSubline).toContain(`${LINK_TEMPLATES.length} templates`);
    expect(baseEval.savingsNote).toContain(PLAN_CATALOG.pro.price.annual);
    expect(baseEval.savingsNote).toContain(PLAN_CATALOG.pro.price.month);

    // Unlimited links -> Premium
    const premEval = evaluateMigrationReadiness({
      completedStepIndices: [0, 0, 99, -1], // dedupes & ignores out-of-range indices
      totalSteps: 3,
      selectedCapabilities: ["core_links", "unlimited_links"],
    });
    expect(premEval.completedSteps).toBe(1);
    expect(premEval.progressPercent).toBe(33);
    expect(premEval.recommendedTier).toBe("premium");
    expect(premEval.priceHeadline).toContain(PLAN_CATALOG.premium.price.annual);
    expect(premEval.priceSubline).toContain(PLAN_CATALOG.premium.price.month);

    // Bookings/reviews/domain -> Pro
    const proEval = evaluateMigrationReadiness({
      completedStepIndices: [0, 1],
      totalSteps: 3,
      selectedCapabilities: ["core_links", "bookings_and_ics"],
    });
    expect(proEval.completedSteps).toBe(2);
    expect(proEval.progressPercent).toBe(67);
    expect(proEval.recommendedTier).toBe("pro");
    expect(proEval.priceHeadline).toContain(PLAN_CATALOG.pro.price.annual);
    expect(proEval.priceSubline).toContain(PLAN_CATALOG.pro.price.month);

    // ProMax suite -> ProMax + 100% completion
    const promaxEval = evaluateMigrationReadiness({
      completedStepIndices: [0, 1, 2],
      totalSteps: 3,
      selectedCapabilities: ["core_links", "promax_suite"],
    });
    expect(promaxEval.completedSteps).toBe(3);
    expect(promaxEval.progressPercent).toBe(100);
    expect(promaxEval.isAllStepsComplete).toBe(true);
    expect(promaxEval.recommendedTier).toBe("promax");
    expect(promaxEval.priceHeadline).toContain(PLAN_CATALOG.promax.price.annual);
    expect(promaxEval.priceSubline).toContain(PLAN_CATALOG.promax.price.month);
  });
});

describe("Closed-allowlist zero-PII PostHog telemetry for Theme Previewer & Migration Checklist", () => {
  test("accepts valid allowlisted payloads and emits strictly snake_case zero-PII properties", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    expect(
      trackThemePreviewerInteracted({
        surface: "templates_hub",
        templateSlug: "musician-artist-epk",
        themeSlug: "rosepine",
        action: "module_toggled",
        module: "booking",
        recommendedTier: "pro",
        hasCustomHandle: true,
        hasRef: false,
      }),
    ).toBe(true);

    expect(
      trackThemePreviewerInteracted({
        surface: "template_detail",
        templateSlug: "consultant-booking-page",
        themeSlug: "tokyo",
        action: "theme_selected",
        recommendedTier: "free",
        hasCustomHandle: false,
        hasRef: true,
      }),
    ).toBe(true);

    expect(
      trackThemePreviewerCtaClicked({
        surface: "templates_hub",
        templateSlug: "creator-media-kit-bio",
        themeSlug: "dracula",
        action: "cta_register",
        recommendedTier: "free",
        hasCustomHandle: true,
        hasRef: true,
      }),
    ).toBe(true);

    expect(
      trackMigrationChecklistInteracted({
        competitor: "bento",
        action: "step_toggled",
        recommendedTier: "pro",
        stepsCompleted: 2,
        hasRef: false,
      }),
    ).toBe(true);

    expect(
      trackMigrationChecklistCtaClicked({
        competitor: "linktree",
        action: "cta_pricing",
        recommendedTier: "promax",
        stepsCompleted: 99, // clamped to 3
        hasRef: true,
      }),
    ).toBe(true);

    expect(captured).toEqual([
      {
        event: THEME_PREVIEWER_INTERACTED_EVENT,
        props: {
          surface: "templates_hub",
          template_slug: "musician-artist-epk",
          theme_slug: "rosepine",
          action: "module_toggled",
          module: "booking",
          recommended_tier: "pro",
          has_custom_handle: true,
          has_ref: false,
        },
      },
      {
        event: THEME_PREVIEWER_INTERACTED_EVENT,
        props: {
          surface: "template_detail",
          template_slug: "consultant-booking-page",
          theme_slug: "tokyo",
          action: "theme_selected",
          recommended_tier: "free",
          has_custom_handle: false,
          has_ref: true,
        },
      },
      {
        event: THEME_PREVIEWER_CTA_CLICKED_EVENT,
        props: {
          surface: "templates_hub",
          template_slug: "creator-media-kit-bio",
          theme_slug: "dracula",
          action: "cta_register",
          recommended_tier: "free",
          has_custom_handle: true,
          has_ref: true,
        },
      },
      {
        event: MIGRATION_CHECKLIST_INTERACTED_EVENT,
        props: {
          competitor: "bento",
          action: "step_toggled",
          recommended_tier: "pro",
          steps_completed: 2,
          has_ref: false,
        },
      },
      {
        event: MIGRATION_CHECKLIST_CTA_CLICKED_EVENT,
        props: {
          competitor: "linktree",
          action: "cta_pricing",
          recommended_tier: "promax",
          steps_completed: 3,
          has_ref: true,
        },
      },
    ]);
  });

  test("rejects off-allowlist actions, cross-event actions, missing/stray module, NaN/Infinity, coerced booleans, arrays, and prototype-inherited properties", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    // Missing module on module_toggled
    expect(
      trackThemePreviewerInteracted({
        surface: "templates_hub",
        templateSlug: "musician-artist-epk",
        themeSlug: "rosepine",
        action: "module_toggled",
        recommendedTier: "pro",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);

    // Stray module on theme_selected
    expect(
      trackThemePreviewerInteracted({
        surface: "templates_hub",
        templateSlug: "musician-artist-epk",
        themeSlug: "rosepine",
        action: "theme_selected",
        module: "booking",
        recommendedTier: "free",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);

    // Cross-event action leakage (CTA action passed to interacted & vice versa)
    expect(
      trackThemePreviewerInteracted({
        surface: "templates_hub",
        templateSlug: "musician-artist-epk",
        themeSlug: "rosepine",
        action: "cta_register",
        recommendedTier: "free",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "templates_hub",
        templateSlug: "musician-artist-epk",
        themeSlug: "rosepine",
        action: "theme_selected",
        recommendedTier: "free",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);

    // Non-boolean coercion & invalid tier ("promax" is not in theme previewer tiers)
    expect(
      trackThemePreviewerInteracted({
        surface: "templates_hub",
        templateSlug: "musician-artist-epk",
        themeSlug: "rosepine",
        action: "theme_selected",
        recommendedTier: "promax",
        hasCustomHandle: false,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackThemePreviewerCtaClicked({
        surface: "templates_hub",
        templateSlug: "musician-artist-epk",
        themeSlug: "rosepine",
        action: "cta_register",
        recommendedTier: "free",
        hasCustomHandle: "yes" as unknown as boolean,
        hasRef: false,
      }),
    ).toBe(false);

    // NaN / Infinity / prototype-inherited properties on migration checklist
    expect(
      trackMigrationChecklistInteracted({
        competitor: "linktree",
        action: "step_toggled",
        recommendedTier: "free",
        stepsCompleted: Number.NaN,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistInteracted({
        competitor: "linktree",
        action: "step_toggled",
        recommendedTier: "free",
        stepsCompleted: Number.POSITIVE_INFINITY,
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackMigrationChecklistCtaClicked(
        Object.create({
          competitor: "linktree",
          action: "cta_register",
          recommendedTier: "free",
          stepsCompleted: 1,
          hasRef: false,
        }),
      ),
    ).toBe(false);
    expect(trackMigrationChecklistCtaClicked([] as unknown as never)).toBe(false);

    expect(captured).toHaveLength(0);
  });
});

describe("New creator use-case pages, un-truncated OG PNGs, /features JSON-LD, and source hygiene", () => {
  test("musicians-and-artists, podcasters-and-newsletter-writers, beauty-and-grooming-pros, event-and-wedding-pros, fitness-and-wellness-coaches, home-and-design-pros, educators-and-tutors, pet-and-animal-pros, auto-and-mobile-pros, trades-and-home-service-pros, lawn-care-and-landscaping-pros, cleaning-and-home-organization-pros, home-maintenance-and-recurring-service-pros, mobile-and-field-service-pros, moving-hauling-and-delivery-pros, notaries-and-mobile-signing-pros, bookkeepers-and-tax-pros & insurance-and-financial-pros generate 1200x630 PNGs with un-truncated routeLabels", async () => {
    expect(USE_CASE_SLUGS).toHaveLength(23);
    expect(USE_CASE_PAGES).toHaveLength(23);
    expect(OG_ROUTE_LABEL_MAX_CHARS).toBe(64);
    expect(useCaseOgParams().map((p) => p.slug)).toEqual(USE_CASE_PAGES.map((p) => p.slug));

    const newSlugs = [
      "musicians-and-artists",
      "podcasters-and-newsletter-writers",
      "beauty-and-grooming-pros",
      "event-and-wedding-pros",
      "fitness-and-wellness-coaches",
      "home-and-design-pros",
      "educators-and-tutors",
      "pet-and-animal-pros",
      "auto-and-mobile-pros",
      "trades-and-home-service-pros",
      "lawn-care-and-landscaping-pros",
      "cleaning-and-home-organization-pros",
      "home-maintenance-and-recurring-service-pros",
      "mobile-and-field-service-pros",
      "moving-hauling-and-delivery-pros",
      "notaries-and-mobile-signing-pros",
      "bookkeepers-and-tax-pros",
      "insurance-and-financial-pros",
    ] as const;
    for (const slug of newSlugs) {
      const page = getUseCaseBySlug(slug);
      expect(page).not.toBeNull();
      expect(page!.eyebrow.length).toBeLessThanOrEqual(42);
      expect(`getat.me${page!.path}`.length).toBeLessThanOrEqual(OG_ROUTE_LABEL_MAX_CHARS);

      const response = await UseCaseOgImage({ params: Promise.resolve({ slug }) });
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("image/png");
      expect(response.headers.get("x-content-type-options")).toBe("nosniff");
      expect(response.headers.get("cache-control")).not.toContain("immutable");
      const bytes = new Uint8Array(await response.arrayBuffer());
      // PNG magic header + IHDR 1200x630 dimensions
      expect(Array.from(bytes.slice(0, 8))).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
      const width =
        ((bytes[16]! << 24) | (bytes[17]! << 16) | (bytes[18]! << 8) | bytes[19]!) >>> 0;
      const height =
        ((bytes[20]! << 24) | (bytes[21]! << 16) | (bytes[22]! << 8) | bytes[23]!) >>> 0;
      expect(width).toBe(1200);
      expect(height).toBe(630);
    }

    for (const badSlug of ["nonexistent-beauty", "nonexistent-event", "__proto__", "constructor"]) {
      const notFoundRes = await UseCaseOgImage({ params: Promise.resolve({ slug: badSlug }) });
      expect(notFoundRes.status).toBe(404);
      expect(notFoundRes.headers.get("cache-control")).toContain("no-store");
      expect(notFoundRes.headers.get("x-content-type-options")).toBe("nosniff");
    }
  });

  test("pure SeoJsonLd for /features emits XSS-safe WebPage + BreadcrumbList + SoftwareApplication", async () => {
    const graph = buildSeoPageGraphJsonLd({
      path: "/features",
      name: "Features | GetAt.Me",
      description:
        "Explore GetAt.Me features across Free, Premium, Pro, and ProMax: custom links, booking forms, 30-day analytics, custom domains, appointment payment settings, referrals, and live chat.",
      dateModified: SEO_LAST_MODIFIED,
      breadcrumbs: [
        { name: "Home", path: "/" },
        { name: "Features", path: "/features" },
      ],
    });
    const html = renderToStaticMarkup(createElement(SeoJsonLd, { data: graph }));
    const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(match?.[1]).toBeTruthy();
    const parsed = JSON.parse(match![1]!) as {
      "@context": string;
      "@graph": Array<Record<string, unknown>>;
    };
    expect(parsed["@context"]).toBe("https://schema.org");
    const types = parsed["@graph"].map((node) => node["@type"]);
    expect(types).toEqual(["WebPage", "BreadcrumbList", "SoftwareApplication"]);

    const webPage = parsed["@graph"][0]!;
    expect(webPage.url).toBe(`${SITE_URL}/features`);
    expect(webPage.dateModified).toBe(SEO_LAST_MODIFIED);

    // XSS serialization guard
    expect(serializeJsonLd({ text: "</script><!--\u2028\u2029" })).not.toContain("</script>");
  });

  test("new pure modules and client components obey static, zero-Convex-egress, line-1 use-client, and zero-theme-trap invariants", async () => {
    for (const pureLib of ["lib/seo/theme-previewer.ts", "lib/seo/migration-checklist.ts"]) {
      const src = await Bun.file(`${rootDir}/${pureLib}`).text();
      expect(src).not.toContain('"@/');
      expect(src).not.toContain("'@/");
      expect(src).not.toMatch(/from\s+["'](react|convex|next|posthog)/);
      expect(src).not.toContain("./templates");
      expect(src).not.toContain("./comparisons");
      expect(src).not.toMatch(/\$[0-9]/);
    }

    for (const clientComp of [
      "components/invites/signed-out-referral-sync.tsx",
      "components/seo/live-theme-previewer.tsx",
      "components/seo/migration-readiness-checklist.tsx",
    ]) {
      const src = await Bun.file(`${rootDir}/${clientComp}`).text();
      expect(src.startsWith('"use client";\n'), `${clientComp} must start with "use client";`).toBe(
        true,
      );
      expect(src).not.toContain("useEffectivePlan");
      expect(src).not.toContain("useSearchParams");
      expect(src).not.toContain("dangerouslySetInnerHTML");
      expect(src).not.toMatch(/\.theme-[a-z]/);
      expect(src).not.toMatch(/\$[0-9]/);
    }

    const previewerSrc = await Bun.file(
      `${rootDir}/components/seo/live-theme-previewer.tsx`,
    ).text();
    expect(previewerSrc).toContain('id="live-theme-previewer"');
    expect(previewerSrc).toContain('role="tablist"');
    expect(previewerSrc).toContain('role="tabpanel"');
    expect(previewerSrc).toContain('rel="nofollow"');
    expect(previewerSrc).toContain("prefetch={false}");
    expect(previewerSrc).not.toContain("color: activeTheme.previewSecondary");

    const checklistSrc = await Bun.file(
      `${rootDir}/components/seo/migration-readiness-checklist.tsx`,
    ).text();
    expect(checklistSrc).toContain('id="migration-checklist"');
    expect(checklistSrc).toContain('role="progressbar"');
    expect(checklistSrc).toContain("aria-valuetext");
    expect(checklistSrc).toContain("bg-popover");
    expect(checklistSrc).not.toContain("opacity-50");
    expect(checklistSrc).not.toContain("opacity-60");
    expect(checklistSrc).toContain('rel="nofollow"');
    expect(checklistSrc).toContain("prefetch={false}");

    const featuresSrc = await Bun.file(`${rootDir}/app/features/page.tsx`).text();
    expect(featuresSrc).toContain("<SeoJsonLd data={featuresJsonLd} />");
    expect(featuresSrc).toContain("buildSeoPageGraphJsonLd");
    expect(featuresSrc).not.toContain("dangerouslySetInnerHTML");
  });
});
