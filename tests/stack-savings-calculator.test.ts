import { afterEach, describe, expect, test } from "bun:test";
import {
  resetAnalyticsStateForTesting,
  setAnalyticsClientForTesting,
  trackStackSavingsCalculatorCtaClicked,
  trackStackSavingsCalculatorInteracted,
} from "../lib/analytics";
import { LINK_TEMPLATE_BY_ID } from "../lib/link-templates";
import {
  PLAN_ANCHOR_IDS,
  PLAN_FIT_BILLING_INTERVALS,
  computePlanAnnualSavings,
  evaluatePlanFit,
  formatCentsUsd,
} from "../lib/plan-fit-estimator";
import { PLAN_CATALOG, validateCustomDomain } from "../lib/plans";
import { COMPARISON_PAGES, getComparisonBySlug } from "../lib/seo/comparisons";
import { SEO_HUB_OG_SUBTITLES } from "../lib/seo/registry";
import { TEMPLATE_PAGES, getTemplateBySlug } from "../lib/seo/templates";
import { formatPreviewCustomDomain } from "../lib/seo/theme-previewer";
import { getUseCaseBySlug } from "../lib/seo/use-cases";
import {
  DEFAULT_STACK_SAVINGS_STATE,
  MAX_SEPARATE_TOOL_BUDGET_USD,
  MIN_SEPARATE_TOOL_BUDGET_USD,
  STACK_BUDGET_ROWS,
  STACK_CALCULATOR_ACTIONS,
  STACK_CALCULATOR_CTA_ACTIONS,
  STACK_CALCULATOR_SURFACES,
  STACK_CAPABILITY_ITEMS,
  STACK_COMPARISON_OUTCOMES,
  STACK_PRESETS,
  STACK_PRESET_IDS,
  STACK_SAVINGS_CTA_CLICKED_EVENT,
  STACK_SAVINGS_INTERACTED_EVENT,
  STACK_TELEMETRY_PRESETS,
  applyBudgetAdjustment,
  buildStackSavingsTierHref,
  buildStackStateForPreset,
  clampBudgetUsd,
  evaluateStackSavings,
  toPlanFitNeeds,
  type StackSavingsState,
} from "../lib/stack-savings-calculator";

const rootDir = `${import.meta.dir}/..`;

const FORBIDDEN_COMPETITOR_BRANDS = [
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
  "mailchimp",
  "substack",
];

afterEach(() => {
  resetAnalyticsStateForTesting();
});

describe("lib/stack-savings-calculator.ts parity, apples-to-apples gating & cent math", () => {
  test("matches evaluatePlanFit() across all 16 capability combinations x 2 billing intervals with zero contradictions", () => {
    const booleans = [false, true] as const;
    let casesChecked = 0;

    for (const unlimitedLinks of booleans) {
      for (const bookingForm of booleans) {
        for (const growthStack of booleans) {
          for (const proMaxSuite of booleans) {
            for (const billingInterval of PLAN_FIT_BILLING_INTERVALS) {
              const state: StackSavingsState = {
                preset: "custom",
                unlimitedLinks,
                bookingForm,
                growthStack,
                proMaxSuite,
                billingInterval,
                linkInBioMonthlyUsd: 10,
                bookingMonthlyUsd: 12,
                growthAddOnsMonthlyUsd: 8,
              };

              const expectedFit = evaluatePlanFit(toPlanFitNeeds(state));
              const evalResult = evaluateStackSavings(state);
              casesChecked += 1;

              expect(evalResult.recommendedTier).toBe(expectedFit.recommendedTier);
              expect(evalResult.planName).toBe(expectedFit.planName);
              expect(evalResult.planPriceDisplay).toBe(expectedFit.priceDisplay);
              expect(evalResult.planAlternatePriceDisplay).toBe(expectedFit.alternatePriceDisplay);
              expect(evalResult.planAnchorId).toBe(expectedFit.anchorId);
              expect(evalResult.planAnnualSavings).toEqual(expectedFit.savings);

              // Apples-to-apples budget gating: Free and Premium never count booking/growth budgets
              if (
                evalResult.recommendedTier === "free" ||
                evalResult.recommendedTier === "premium"
              ) {
                expect(evalResult.isBookingBudgetIncluded).toBe(false);
                expect(evalResult.isGrowthAddOnsBudgetIncluded).toBe(false);
                expect(evalResult.effectiveBookingMonthlyUsd).toBe(0);
                expect(evalResult.effectiveGrowthAddOnsMonthlyUsd).toBe(0);
                expect(evalResult.separateMonthlyCents).toBe(1000);
              } else {
                expect(evalResult.isBookingBudgetIncluded).toBe(bookingForm);
                expect(evalResult.isGrowthAddOnsBudgetIncluded).toBe(growthStack || proMaxSuite);
              }
            }
          }
        }
      }
    }

    expect(casesChecked).toBe(32);
  });

  test("evaluates all 4 presets, proMaxSuite-only growth inclusion, and honest 3-way outcomes without negative-clamp bugs", () => {
    expect(STACK_PRESETS).toHaveLength(4);
    expect(STACK_PRESET_IDS).toHaveLength(4);
    expect(STACK_CAPABILITY_ITEMS).toHaveLength(4);
    expect(STACK_BUDGET_ROWS).toHaveLength(3);

    const solo = evaluateStackSavings(buildStackStateForPreset("solo-creator", "annual"));
    expect(solo.recommendedTier).toBe("premium");
    expect(solo.isBookingBudgetIncluded).toBe(false);
    expect(solo.isGrowthAddOnsBudgetIncluded).toBe(false);
    expect(solo.effectiveBookingMonthlyUsd).toBe(0);
    expect(solo.effectiveGrowthAddOnsMonthlyUsd).toBe(0);
    expect(solo.separateMonthlyCents).toBe(800);
    expect(solo.getAtMeMonthlyCents).toBe(
      Math.round(PLAN_CATALOG.premium.annualMonthlyPrice * 100),
    );
    expect(solo.comparisonOutcome).toBe("getatme_lower");

    const consultant = evaluateStackSavings(DEFAULT_STACK_SAVINGS_STATE);
    expect(consultant.preset).toBe("consultant-coach");
    expect(consultant.recommendedTier).toBe("pro");
    expect(consultant.separateMonthlyCents).toBe(2900);
    expect(consultant.separateAnnualCents).toBe(34800);
    expect(consultant.getAtMeMonthlyCents).toBe(
      Math.round(PLAN_CATALOG.pro.annualMonthlyPrice * 100),
    );
    expect(consultant.getAtMeAnnualCents).toBe(consultant.getAtMeMonthlyCents * 12);
    expect(consultant.comparisonOutcome).toBe("getatme_lower");
    expect(consultant.absMonthlyDeltaDisplay).toBe(
      `${formatCentsUsd(2900 - consultant.getAtMeMonthlyCents)}/mo`,
    );
    expect(consultant.absAnnualDeltaDisplay).toBe(
      `${formatCentsUsd(34800 - consultant.getAtMeAnnualCents)}/yr`,
    );
    // Annual billing discount is distinct (never double-counted on top of separate-tool delta)
    expect(consultant.planCadenceNote).toContain(
      computePlanAnnualSavings("pro").annualSavingsDisplay,
    );

    const localBiz = evaluateStackSavings(buildStackStateForPreset("local-business", "month"));
    expect(localBiz.recommendedTier).toBe("pro");
    expect(localBiz.billingInterval).toBe("month");
    expect(localBiz.getAtMeMonthlyCents).toBe(Math.round(PLAN_CATALOG.pro.monthlyPrice * 100));
    expect(localBiz.comparisonOutcome).toBe("getatme_lower");

    const promax = evaluateStackSavings(buildStackStateForPreset("full-stack-promax", "annual"));
    expect(promax.recommendedTier).toBe("promax");
    expect(promax.separateMonthlyCents).toBe(4500);
    expect(promax.getAtMeMonthlyCents).toBe(
      Math.round(PLAN_CATALOG.promax.annualMonthlyPrice * 100),
    );
    expect(promax.comparisonOutcome).toBe("getatme_lower");

    // proMaxSuite === true && growthStack === false still includes growth add-ons budget (ProMax includes all Pro tools)
    const proMaxOnly = evaluateStackSavings({
      preset: "custom",
      unlimitedLinks: false,
      bookingForm: false,
      growthStack: false,
      proMaxSuite: true,
      billingInterval: "annual",
      linkInBioMonthlyUsd: 5,
      bookingMonthlyUsd: 15,
      growthAddOnsMonthlyUsd: 12,
    });
    expect(proMaxOnly.recommendedTier).toBe("promax");
    expect(proMaxOnly.isBookingBudgetIncluded).toBe(false);
    expect(proMaxOnly.isGrowthAddOnsBudgetIncluded).toBe(true);
    expect(proMaxOnly.separateMonthlyCents).toBe(1700);

    // Exact parity outcome on Free ($0 vs $0)
    const freeParity = evaluateStackSavings({
      preset: "custom",
      unlimitedLinks: false,
      bookingForm: false,
      growthStack: false,
      proMaxSuite: false,
      billingInterval: "annual",
      linkInBioMonthlyUsd: 0,
      bookingMonthlyUsd: 25, // excluded because bookingForm is false
      growthAddOnsMonthlyUsd: 25, // excluded because growthStack & proMaxSuite are false
    });
    expect(freeParity.recommendedTier).toBe("free");
    expect(freeParity.separateMonthlyCents).toBe(0);
    expect(freeParity.getAtMeMonthlyCents).toBe(0);
    expect(freeParity.comparisonOutcome).toBe("parity");
    expect(freeParity.planAnchorId).toBeNull();
    expect(freeParity.absMonthlyDeltaDisplay).toBe("$0/mo");

    // Honest separate_tools_lower outcome (must use Math.abs on negative delta, never "$0")
    const separateLower = evaluateStackSavings({
      preset: "custom",
      unlimitedLinks: true,
      bookingForm: true,
      growthStack: true,
      proMaxSuite: false,
      billingInterval: "month",
      linkInBioMonthlyUsd: 3,
      bookingMonthlyUsd: 2,
      growthAddOnsMonthlyUsd: 0,
    });
    expect(separateLower.recommendedTier).toBe("pro");
    expect(separateLower.separateMonthlyCents).toBe(500);
    const proMonthlyCents = Math.round(PLAN_CATALOG.pro.monthlyPrice * 100);
    expect(separateLower.monthlyDeltaCents).toBe(500 - proMonthlyCents);
    expect(separateLower.monthlyDeltaCents).toBeLessThan(0);
    expect(separateLower.comparisonOutcome).toBe("separate_tools_lower");
    expect(separateLower.absMonthlyDeltaDisplay).toBe(
      `${formatCentsUsd(proMonthlyCents - 500)}/mo`,
    );
    expect(separateLower.absAnnualDeltaDisplay).toBe(
      `${formatCentsUsd((proMonthlyCents - 500) * 12)}/yr`,
    );
    expect(separateLower.verdictHeadline).toContain(separateLower.absMonthlyDeltaDisplay);
    expect(separateLower.verdictBody).toContain(separateLower.absAnnualDeltaDisplay);
  });

  test("clamps adversarial budget inputs safely, auto-enables gated capabilities, and never emits #free-plan", () => {
    expect(clampBudgetUsd(Number.NaN)).toBe(0);
    expect(clampBudgetUsd(Number.POSITIVE_INFINITY)).toBe(0);
    expect(clampBudgetUsd(Number.NEGATIVE_INFINITY)).toBe(0);
    expect(clampBudgetUsd(-0)).toBe(0);
    expect(Object.is(clampBudgetUsd(-0), 0)).toBe(true);
    expect(clampBudgetUsd(-12)).toBe(MIN_SEPARATE_TOOL_BUDGET_USD);
    expect(clampBudgetUsd(999)).toBe(MAX_SEPARATE_TOOL_BUDGET_USD);
    expect(clampBudgetUsd(12.6)).toBe(13);

    // Raising booking budget while bookingForm is off enables bookingForm & transitions preset -> "custom"
    const soloBase = buildStackStateForPreset("solo-creator", "annual");
    const withBookingBudget = applyBudgetAdjustment(soloBase, "bookingMonthlyUsd", 14);
    expect(withBookingBudget.preset).toBe("custom");
    expect(withBookingBudget.bookingForm).toBe(true);
    expect(withBookingBudget.bookingMonthlyUsd).toBe(14);
    expect(evaluateStackSavings(withBookingBudget).recommendedTier).toBe("pro");

    // Raising growth add-ons budget while growthStack & proMaxSuite are off enables growthStack
    const withGrowthBudget = applyBudgetAdjustment(soloBase, "growthAddOnsMonthlyUsd", 9);
    expect(withGrowthBudget.preset).toBe("custom");
    expect(withGrowthBudget.growthStack).toBe(true);
    expect(withGrowthBudget.growthAddOnsMonthlyUsd).toBe(9);
    expect(evaluateStackSavings(withGrowthBudget).recommendedTier).toBe("pro");

    // Tier href builder never emits #free-plan
    expect(buildStackSavingsTierHref("pricing", "free", false)).toBe(`#${PLAN_ANCHOR_IDS.pro}`);
    expect(buildStackSavingsTierHref("pricing", "premium", false)).toBe(
      `#${PLAN_ANCHOR_IDS.premium}`,
    );
    expect(buildStackSavingsTierHref("pricing", "pro", true)).toBe("#legacy-plan-notice-heading");
    expect(buildStackSavingsTierHref("compare_hub", "free", false)).toBe(
      `/pricing?source=compare_hub#${PLAN_ANCHOR_IDS.pro}`,
    );
    expect(buildStackSavingsTierHref("compare_hub", "promax", false)).toBe(
      `/pricing?source=compare_hub#${PLAN_ANCHOR_IDS.promax}`,
    );
  });
});

describe("Closed-allowlist zero-PII PostHog telemetry for Stack Savings Calculator", () => {
  test("emits strictly allowlisted 7-key snake_case payloads and rejects prototype pollution, invalid enums, and non-boolean hasRef", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    expect(STACK_CALCULATOR_SURFACES).toEqual(["pricing", "compare_hub"]);
    expect(STACK_CALCULATOR_ACTIONS).toEqual([
      "preset_selected",
      "capability_toggled",
      "billing_toggled",
      "budget_adjusted",
    ]);
    expect(STACK_CALCULATOR_CTA_ACTIONS).toEqual([
      "cta_register",
      "cta_plan_tier",
      "cta_dashboard",
    ]);
    expect(STACK_TELEMETRY_PRESETS).toContain("custom");
    expect(STACK_COMPARISON_OUTCOMES).toEqual(["getatme_lower", "parity", "separate_tools_lower"]);

    expect(
      trackStackSavingsCalculatorInteracted({
        surface: "pricing",
        action: "preset_selected",
        preset: "consultant-coach",
        recommendedTier: "pro",
        billingInterval: "annual",
        comparisonOutcome: "getatme_lower",
        hasRef: true,
        // Extra PII/numeric fields must never leak
        ...({ budgetUsd: 29, handle: "secret_handle", email: "user@example.com" } as object),
      }),
    ).toBe(true);

    expect(
      trackStackSavingsCalculatorCtaClicked({
        surface: "compare_hub",
        action: "cta_register",
        preset: "custom",
        recommendedTier: "free",
        billingInterval: "month",
        comparisonOutcome: "parity",
        hasRef: false,
      }),
    ).toBe(true);

    // Reject prototype-inherited properties, arrays, primitives, invalid enums, non-boolean hasRef
    const protoPayload = Object.create({
      surface: "pricing",
      action: "preset_selected",
      preset: "solo-creator",
      recommendedTier: "premium",
      billingInterval: "annual",
      comparisonOutcome: "getatme_lower",
      hasRef: false,
    });
    expect(trackStackSavingsCalculatorInteracted(protoPayload)).toBe(false);
    expect(trackStackSavingsCalculatorCtaClicked(protoPayload)).toBe(false);
    expect(trackStackSavingsCalculatorInteracted(null as never)).toBe(false);
    expect(trackStackSavingsCalculatorInteracted([] as never)).toBe(false);
    expect(
      trackStackSavingsCalculatorInteracted({
        surface: "evil_surface",
        action: "preset_selected",
        preset: "solo-creator",
        recommendedTier: "pro",
        billingInterval: "annual",
        comparisonOutcome: "getatme_lower",
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackStackSavingsCalculatorInteracted({
        surface: "pricing",
        action: "preset_selected",
        preset: "solo-creator",
        recommendedTier: "pro",
        billingInterval: "annual",
        comparisonOutcome: "getatme_lower",
        hasRef: "true" as unknown as boolean,
      }),
    ).toBe(false);
    expect(
      trackStackSavingsCalculatorCtaClicked({
        surface: "compare_hub",
        action: "cta_unknown",
        preset: "solo-creator",
        recommendedTier: "pro",
        billingInterval: "annual",
        comparisonOutcome: "separate_tools_lower",
        hasRef: false,
      }),
    ).toBe(false);

    expect(captured).toEqual([
      {
        event: STACK_SAVINGS_INTERACTED_EVENT,
        props: {
          surface: "pricing",
          action: "preset_selected",
          preset: "consultant-coach",
          recommended_tier: "pro",
          billing_interval: "annual",
          comparison_outcome: "getatme_lower",
          has_ref: true,
        },
      },
      {
        event: STACK_SAVINGS_CTA_CLICKED_EVENT,
        props: {
          surface: "compare_hub",
          action: "cta_register",
          preset: "custom",
          recommended_tier: "free",
          billing_interval: "month",
          comparison_outcome: "parity",
          has_ref: false,
        },
      },
    ]);

    for (const entry of captured) {
      expect(Object.keys(entry.props ?? {}).sort()).toEqual([
        "action",
        "billing_interval",
        "comparison_outcome",
        "has_ref",
        "preset",
        "recommended_tier",
        "surface",
      ]);
    }
  });
});

describe("Pure-module hygiene, bundle isolation & +2 SEO page contracts (later-linkinbio & podcast-newsletter-bio)", () => {
  test("pure libs stay framework-free; calculator stays decoupled from Convex/pricing-page-client & zero competitor names", async () => {
    for (const pureLib of [
      "lib/abortable-fetch.ts",
      "lib/pricing-tier-scroll.ts",
      "lib/stack-savings-calculator.ts",
    ]) {
      const src = await Bun.file(`${rootDir}/${pureLib}`).text();
      expect(src, `${pureLib} must not use @/ alias`).not.toContain('"@/');
      expect(src, `${pureLib} must not use @/ alias`).not.toContain("'@/");
      expect(src, `${pureLib} must stay framework-free`).not.toMatch(
        /from\s+["'](react|convex|next|posthog)/,
      );
      expect(src, `${pureLib} must not hardcode dollar figures`).not.toMatch(/\$[0-9]/);
    }

    const calcSrc = await Bun.file(
      `${rootDir}/components/pricing/stack-savings-calculator.tsx`,
    ).text();
    const calcLibSrc = await Bun.file(`${rootDir}/lib/stack-savings-calculator.ts`).text();
    expect(calcSrc.startsWith('"use client";\n')).toBe(true);
    expect(calcSrc).not.toContain("pricing-page-client");
    expect(calcSrc).not.toContain("useEffectivePlan");
    expect(calcSrc).not.toContain("convex/react");
    expect(calcSrc).not.toContain("useSearchParams");
    expect(calcSrc).not.toContain("dangerouslySetInnerHTML");
    expect(calcSrc).not.toMatch(/\$[0-9]/);
    expect(calcSrc).toContain("SignedOutReferralSync");
    expect(calcSrc).toContain('rel="nofollow"');
    expect(calcSrc).toContain("prefetch={false}");
    expect(calcSrc).toContain('id="stack-savings-calculator"');

    // Strictly zero competitor brand names inside the stack-savings calculator code
    const combinedLower = `${calcLibSrc}\n${calcSrc}`.toLowerCase();
    for (const brand of FORBIDDEN_COMPETITOR_BRANDS) {
      expect(
        combinedLower,
        `Stack savings calculator must never mention competitor "${brand}"`,
      ).not.toContain(brand);
    }

    // Thin /pricing wrapper keeps "use client" on line 1
    const pricingWrapperSrc = await Bun.file(
      `${rootDir}/components/pricing/pricing-stack-savings-section.tsx`,
    ).text();
    expect(pricingWrapperSrc.startsWith('"use client";\n')).toBe(true);
    expect(pricingWrapperSrc).not.toMatch(/\$[0-9]/);

    // Cross-links wired on /pricing, /compare, /use-cases, and /features without breaking #plan-fit-estimator
    const pricingPageSrc = await Bun.file(`${rootDir}/app/pricing/page.tsx`).text();
    expect(pricingPageSrc).toContain("<PlanFitEstimator />");
    expect(pricingPageSrc).toContain("<PricingStackSavingsSection />");
    expect(pricingPageSrc).toContain("#plan-fit-estimator");
    expect(pricingPageSrc).toContain("#stack-savings-calculator");

    const comparePageSrc = await Bun.file(`${rootDir}/app/compare/page.tsx`).text();
    expect(comparePageSrc).toContain('<StackSavingsCalculator surface="compare_hub" />');

    const useCasesPageSrc = await Bun.file(`${rootDir}/app/use-cases/page.tsx`).text();
    expect(useCasesPageSrc).toContain("/pricing#stack-savings-calculator");

    const featuresPageSrc = await Bun.file(`${rootDir}/app/features/page.tsx`).text();
    expect(featuresPageSrc).toContain("/pricing#plan-fit-estimator");
    expect(featuresPageSrc).toContain("/pricing#stack-savings-calculator");
  });

  test("later-linkinbio & podcast-newsletter-bio satisfy bidirectional linking, template IDs, domain normalization & OG budgets", async () => {
    const later = getComparisonBySlug("later-linkinbio");
    expect(later).not.toBeNull();
    expect(later?.source).toBe("compare_later_linkinbio");
    expect(later?.migrationSteps).toHaveLength(3);
    expect(later?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(later?.relatedTemplateSlugs).toContain("podcast-newsletter-bio");

    const podcastTpl = getTemplateBySlug("podcast-newsletter-bio");
    expect(podcastTpl).not.toBeNull();
    expect(podcastTpl?.source).toBe("template_podcast_newsletter");
    expect(podcastTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(podcastTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(podcastTpl?.primaryTheme).toBe("tokyo");
    expect(podcastTpl?.alternateTheme).toBe("tomorrow");
    expect(podcastTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of podcastTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const previewDomain = formatPreviewCustomDomain(podcastTpl?.mockHandle ?? "");
    expect(previewDomain).toBe("signal-weekly.example");
    expect(validateCustomDomain(previewDomain)).toEqual({
      valid: true,
      normalized: "signal-weekly.example",
    });

    // Bidirectional pairing with podcasters-and-newsletter-writers use case
    const podcastersUc = getUseCaseBySlug("podcasters-and-newsletter-writers");
    expect(podcastersUc?.relatedTemplateSlugs).toContain("podcast-newsletter-bio");
    expect(podcastersUc?.relatedComparisonSlugs).toContain("later-linkinbio");
    expect(podcastTpl?.relatedUseCaseSlugs).toContain("podcasters-and-newsletter-writers");
    expect(podcastTpl?.relatedComparisonSlugs).toContain("later-linkinbio");

    // Verify compare hub OG subtitle uses scalable registry copy fitting cleanly without truncation (<= 148 chars)
    const compareOgSrc = await Bun.file(`${rootDir}/app/compare/opengraph-image.tsx`).text();
    expect(compareOgSrc).toContain("SEO_HUB_OG_SUBTITLES.compare");
    expect(SEO_HUB_OG_SUBTITLES.compare).toContain(`${COMPARISON_PAGES.length}`);
    expect(SEO_HUB_OG_SUBTITLES.compare.length).toBeLessThanOrEqual(148);

    expect(COMPARISON_PAGES).toHaveLength(35);
    expect(TEMPLATE_PAGES).toHaveLength(33);
  });
});
