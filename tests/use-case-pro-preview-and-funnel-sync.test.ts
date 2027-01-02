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
  trackUseCaseProPreviewCtaClicked,
  trackUseCaseProPreviewInteracted,
} from "../lib/analytics";
import { LINK_TEMPLATE_BY_ID } from "../lib/link-templates";
import {
  PLAN_FIT_BILLING_INTERVALS,
  computePlanAnnualSavings,
  formatCentsUsd,
} from "../lib/plan-fit-estimator";
import { PLAN_CATALOG, validateCustomDomain } from "../lib/plans";
import { COMPARISON_PAGES, getComparisonBySlug } from "../lib/seo/comparisons";
import { SEO_HUB_OG_SUBTITLES } from "../lib/seo/registry";
import { TEMPLATE_PAGES, getTemplateBySlug } from "../lib/seo/templates";
import { formatPreviewCustomDomain } from "../lib/seo/theme-previewer";
import { USE_CASE_SLUGS } from "../lib/seo/types";
import { getUseCaseBySlug } from "../lib/seo/use-cases";
import {
  DEFAULT_USE_CASE_PRO_PREVIEW_STATE,
  DEFAULT_USE_CASE_VOLUME_INDEX,
  USE_CASE_PREVIEW_SLOTS,
  USE_CASE_PREVIEW_VOLUME_STEPS,
  USE_CASE_PREVIEW_VOLUME_TIERS,
  USE_CASE_PRO_PREVIEW_ACTIONS,
  USE_CASE_PRO_PREVIEW_CTA_ACTIONS,
  USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
  USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
  USE_CASE_PRO_PREVIEW_MODES,
  USE_CASE_PRO_PREVIEW_MODE_TABS,
  USE_CASE_PRO_PREVIEW_SLUGS,
  buildUseCaseProPreviewPricingHref,
  clampUseCaseSlotIndex,
  clampUseCaseVolumeIndex,
  evaluateUseCaseProPreview,
  getUseCaseProPreviewProfile,
  resolveUseCaseVolumeTier,
} from "../lib/seo/use-case-pro-preview";
import {
  STACK_CALCULATOR_SURFACES,
  STACK_SAVINGS_CTA_CLICKED_EVENT,
  STACK_SAVINGS_INTERACTED_EVENT,
} from "../lib/stack-savings-calculator";

const rootDir = `${import.meta.dir}/..`;

const FORBIDDEN_COMPETITOR_AND_CLIENT_TOKENS = [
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
];

afterEach(() => {
  resetAnalyticsStateForTesting();
});

describe("lib/seo/use-case-pro-preview.ts pure logic, PLAN_CATALOG math & all 12 use-case profiles", () => {
  test("covers all 12 USE_CASE_SLUGS with valid .example domains, bounded quote lengths, and exact integer-cent math", () => {
    expect([...USE_CASE_PRO_PREVIEW_SLUGS]).toEqual([...USE_CASE_SLUGS]);
    expect(USE_CASE_PRO_PREVIEW_MODES).toEqual(["combined", "booking", "reviews"]);
    expect(USE_CASE_PRO_PREVIEW_MODE_TABS.map((t) => t.id)).toEqual([
      ...USE_CASE_PRO_PREVIEW_MODES,
    ]);
    expect(USE_CASE_PREVIEW_VOLUME_STEPS).toEqual([2, 4, 8, 12, 20, 30]);
    expect(USE_CASE_PREVIEW_SLOTS).toHaveLength(3);

    const proSavings = computePlanAnnualSavings("pro");

    for (const slug of USE_CASE_SLUGS) {
      const profile = getUseCaseProPreviewProfile(slug);
      expect(profile.slug).toBe(slug);
      expect(profile.sampleHandle.startsWith("getat.me/sample_")).toBe(true);
      expect(profile.sampleCustomDomain.endsWith(".example")).toBe(true);
      expect(validateCustomDomain(profile.sampleCustomDomain)).toEqual({
        valid: true,
        normalized: profile.sampleCustomDomain,
      });
      expect(profile.reviewQuote.length).toBeLessThanOrEqual(95);
      expect(profile.reviewAttribution.toLowerCase()).toContain("illustrative");

      // Evaluate across every billing interval x every bounded volume step
      for (const billingInterval of PLAN_FIT_BILLING_INTERVALS) {
        const expectedMonthlyCents =
          billingInterval === "annual" ? proSavings.annualMonthlyCents : proSavings.monthlyCents;
        const expectedPriceDisplay =
          billingInterval === "annual"
            ? PLAN_CATALOG.pro.price.annual
            : PLAN_CATALOG.pro.price.month;

        for (
          let volumeIndex = 0;
          volumeIndex < USE_CASE_PREVIEW_VOLUME_STEPS.length;
          volumeIndex++
        ) {
          const step = USE_CASE_PREVIEW_VOLUME_STEPS[volumeIndex]!;
          const result = evaluateUseCaseProPreview({
            useCaseSlug: slug,
            mode: "combined",
            billingInterval,
            volumeIndex,
            selectedSlotIndex: 1,
          });
          expect(result.monthlyVolume).toBe(step);
          expect(result.annualVolume).toBe(step * 12);
          expect(result.activePriceDisplay).toBe(expectedPriceDisplay);
          expect(result.activeMonthlyCents).toBe(expectedMonthlyCents);
          const expectedCostCents = Math.max(1, Math.round(expectedMonthlyCents / step));
          expect(result.costPerInquiryCents).toBe(expectedCostCents);
          expect(result.costPerInquiryDisplay).toBe(`~${formatCentsUsd(expectedCostCents)}`);
          expect(result.valueSummaryHeadline).toContain(result.costPerInquiryDisplay);
          expect(result.valueSummaryBody).toContain(expectedPriceDisplay);
          expect(result.valueSummaryBody).toContain("zero GetAt.Me booking commissions");
          expect(result.cadenceDetailText).toContain(proSavings.annualSavingsDisplay);
          expect(result.cadenceDetailText).toContain(`${proSavings.savingsPercent}%`);
        }
      }
    }
  });

  test("clamps adversarial volume/slot indices, maps closed volume tiers, and sanitizes pricing cross-links", () => {
    expect(clampUseCaseVolumeIndex(Number.NaN)).toBe(DEFAULT_USE_CASE_VOLUME_INDEX);
    expect(clampUseCaseVolumeIndex(Number.POSITIVE_INFINITY)).toBe(DEFAULT_USE_CASE_VOLUME_INDEX);
    expect(clampUseCaseVolumeIndex(Number.NEGATIVE_INFINITY)).toBe(DEFAULT_USE_CASE_VOLUME_INDEX);
    expect(clampUseCaseVolumeIndex(-10)).toBe(0);
    expect(clampUseCaseVolumeIndex(999)).toBe(USE_CASE_PREVIEW_VOLUME_STEPS.length - 1);
    expect(clampUseCaseVolumeIndex(2.4)).toBe(2);

    expect(clampUseCaseSlotIndex(Number.NaN)).toBe(0);
    expect(clampUseCaseSlotIndex(-5)).toBe(0);
    expect(clampUseCaseSlotIndex(99)).toBe(USE_CASE_PREVIEW_SLOTS.length - 1);

    expect(resolveUseCaseVolumeTier(2)).toBe("low");
    expect(resolveUseCaseVolumeTier(4)).toBe("low");
    expect(resolveUseCaseVolumeTier(8)).toBe("medium");
    expect(resolveUseCaseVolumeTier(12)).toBe("medium");
    expect(resolveUseCaseVolumeTier(20)).toBe("high");
    expect(resolveUseCaseVolumeTier(30)).toBe("high");

    expect(
      buildUseCaseProPreviewPricingHref("use_case_consultants", "stack-savings-calculator"),
    ).toBe("/pricing?source=use_case_consultants#stack-savings-calculator");
    expect(buildUseCaseProPreviewPricingHref("use_case_coaches", "plan-fit-estimator")).toBe(
      "/pricing?source=use_case_coaches#plan-fit-estimator",
    );
    expect(buildUseCaseProPreviewPricingHref("https://evil.com", "stack-savings-calculator")).toBe(
      "/pricing#stack-savings-calculator",
    );
    expect(buildUseCaseProPreviewPricingHref("", "plan-fit-estimator")).toBe(
      "/pricing#plan-fit-estimator",
    );
    expect(
      buildUseCaseProPreviewPricingHref(null as unknown as string, "stack-savings-calculator"),
    ).toBe("/pricing#stack-savings-calculator");
    expect(buildUseCaseProPreviewPricingHref(42 as unknown as string, "plan-fit-estimator")).toBe(
      "/pricing#plan-fit-estimator",
    );

    // Prototype-pollution keys fall back cleanly to the default consultants profile
    for (const badSlug of [
      "__proto__",
      "constructor",
      "prototype",
      "toString",
      "valueOf",
      "hasOwnProperty",
      "unknown-use-case",
    ]) {
      expect(getUseCaseProPreviewProfile(badSlug as never).slug).toBe("consultants");
    }

    // Beauty & grooming vertical profile checks
    const beautyProfile = getUseCaseProPreviewProfile("beauty-and-grooming-pros");
    expect(beautyProfile.slug).toBe("beauty-and-grooming-pros");
    expect(beautyProfile.sampleHandle).toBe("getat.me/sample_beauty");
    expect(beautyProfile.sampleCustomDomain).toBe("beauty-booking.example");
    expect(beautyProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(beautyProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(beautyProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(beautyProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Event & wedding pros vertical profile checks
    const eventsProfile = getUseCaseProPreviewProfile("event-and-wedding-pros");
    expect(eventsProfile.slug).toBe("event-and-wedding-pros");
    expect(eventsProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(eventsProfile.sampleHandle).toBe("getat.me/sample_events");
    expect(eventsProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(eventsProfile.sampleCustomDomain).toBe("event-booking.example");
    expect(eventsProfile.sampleCustomDomain.length).toBeLessThanOrEqual(22);
    expect(eventsProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(eventsProfile.reviewQuote.length).toBeLessThanOrEqual(95);
    expect(eventsProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(eventsProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(eventsProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(eventsProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(eventsProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Fitness & wellness coaches vertical profile checks
    const fitnessProfile = getUseCaseProPreviewProfile("fitness-and-wellness-coaches");
    expect(fitnessProfile.slug).toBe("fitness-and-wellness-coaches");
    expect(fitnessProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(fitnessProfile.sampleHandle).toBe("getat.me/sample_fitpro");
    expect(fitnessProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(fitnessProfile.sampleCustomDomain).toBe("fit-wellness.example");
    expect(fitnessProfile.sampleCustomDomain.length).toBeLessThanOrEqual(22);
    expect(fitnessProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(fitnessProfile.reviewQuote.length).toBeLessThanOrEqual(95);
    expect(fitnessProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(fitnessProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(fitnessProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(fitnessProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(fitnessProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Home & design pros vertical profile checks
    const homeDesignProfile = getUseCaseProPreviewProfile("home-and-design-pros");
    expect(homeDesignProfile.slug).toBe("home-and-design-pros");
    expect(homeDesignProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(homeDesignProfile.sampleHandle).toBe("getat.me/sample_home");
    expect(homeDesignProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(homeDesignProfile.sampleCustomDomain).toBe("home-design.example");
    expect(homeDesignProfile.sampleCustomDomain.length).toBeLessThanOrEqual(22);
    expect(homeDesignProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(homeDesignProfile.reviewQuote.length).toBeLessThanOrEqual(95);
    expect(homeDesignProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(homeDesignProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(homeDesignProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(homeDesignProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(homeDesignProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Educators & tutors vertical profile checks
    const educatorsProfile = getUseCaseProPreviewProfile("educators-and-tutors");
    expect(educatorsProfile.slug).toBe("educators-and-tutors");
    expect(educatorsProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(educatorsProfile.sampleHandle).toBe("getat.me/sample_tutor");
    expect(educatorsProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(educatorsProfile.sampleCustomDomain).toBe("educators-tutors.example");
    expect(educatorsProfile.sampleCustomDomain.length).toBeLessThanOrEqual(24);
    expect(educatorsProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(educatorsProfile.reviewQuote.length).toBeLessThanOrEqual(95);
    expect(educatorsProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(educatorsProfile.reviewAttribution.toLowerCase()).toContain("parent");
    expect(educatorsProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(educatorsProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(educatorsProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(educatorsProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Pet & animal pros vertical profile checks
    const petProsProfile = getUseCaseProPreviewProfile("pet-and-animal-pros");
    expect(petProsProfile.slug).toBe("pet-and-animal-pros");
    expect(petProsProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(petProsProfile.sampleHandle).toBe("getat.me/sample_petpro");
    expect(petProsProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(petProsProfile.sampleCustomDomain).toBe("pet-care-pros.example");
    expect(petProsProfile.sampleCustomDomain.length).toBeLessThanOrEqual(24);
    expect(petProsProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(petProsProfile.reviewQuote.length).toBeLessThanOrEqual(95);
    expect(petProsProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(petProsProfile.reviewAttribution.toLowerCase()).toContain("pet parent");
    expect(petProsProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(petProsProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(petProsProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(petProsProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Auto & mobile pros vertical profile checks
    const autoProsProfile = getUseCaseProPreviewProfile("auto-and-mobile-pros");
    expect(autoProsProfile.slug).toBe("auto-and-mobile-pros");
    expect(autoProsProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(autoProsProfile.sampleHandle).toBe("getat.me/sample_detail");
    expect(autoProsProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(autoProsProfile.sampleCustomDomain).toBe("auto-pros.example");
    expect(autoProsProfile.sampleCustomDomain.length).toBeLessThanOrEqual(24);
    expect(autoProsProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(autoProsProfile.reviewQuote.length).toBeLessThanOrEqual(95);
    expect(autoProsProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(autoProsProfile.reviewAttribution.toLowerCase()).toContain("car owner");
    expect(autoProsProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(autoProsProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(autoProsProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(autoProsProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Trades & home-service pros vertical profile checks
    const tradesProsProfile = getUseCaseProPreviewProfile("trades-and-home-service-pros");
    expect(tradesProsProfile.slug).toBe("trades-and-home-service-pros");
    expect(tradesProsProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(tradesProsProfile.sampleHandle).toBe("getat.me/sample_trades");
    expect(tradesProsProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(tradesProsProfile.sampleCustomDomain).toBe("trades-pros.example");
    expect(tradesProsProfile.sampleCustomDomain.length).toBeLessThanOrEqual(22);
    expect(tradesProsProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(tradesProsProfile.reviewQuote.length).toBeLessThanOrEqual(93);
    expect(tradesProsProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(tradesProsProfile.reviewAttribution.toLowerCase()).toContain("homeowner");
    expect(tradesProsProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(tradesProsProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(tradesProsProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(tradesProsProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Lawn care & landscaping pros vertical profile checks
    const lawnProsProfile = getUseCaseProPreviewProfile("lawn-care-and-landscaping-pros");
    expect(lawnProsProfile.slug).toBe("lawn-care-and-landscaping-pros");
    expect(lawnProsProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(lawnProsProfile.sampleHandle).toBe("getat.me/sample_lawn");
    expect(lawnProsProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(lawnProsProfile.sampleCustomDomain).toBe("lawn-pros.example");
    expect(lawnProsProfile.sampleCustomDomain.length).toBeLessThanOrEqual(22);
    expect(lawnProsProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(lawnProsProfile.reviewQuote.length).toBeLessThanOrEqual(93);
    expect(lawnProsProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(lawnProsProfile.reviewAttribution.toLowerCase()).toContain("homeowner");
    expect(lawnProsProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(lawnProsProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(lawnProsProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(lawnProsProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Cleaning & home organization pros vertical profile checks
    const cleaningProsProfile = getUseCaseProPreviewProfile("cleaning-and-home-organization-pros");
    expect(cleaningProsProfile.slug).toBe("cleaning-and-home-organization-pros");
    expect(cleaningProsProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(cleaningProsProfile.sampleHandle).toBe("getat.me/sample_clean");
    expect(cleaningProsProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(cleaningProsProfile.sampleCustomDomain).toBe("sparkle-clean.example");
    expect(cleaningProsProfile.sampleCustomDomain.length).toBeLessThanOrEqual(22);
    expect(cleaningProsProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(cleaningProsProfile.reviewQuote.length).toBeLessThanOrEqual(93);
    expect(cleaningProsProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(cleaningProsProfile.reviewAttribution.toLowerCase()).toContain("homeowner");
    expect(cleaningProsProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(cleaningProsProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(cleaningProsProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(cleaningProsProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Home maintenance & recurring service pros vertical profile checks
    const homeMaintProfile = getUseCaseProPreviewProfile(
      "home-maintenance-and-recurring-service-pros",
    );
    expect(homeMaintProfile.slug).toBe("home-maintenance-and-recurring-service-pros");
    expect(homeMaintProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(homeMaintProfile.sampleHandle).toBe("getat.me/sample_care");
    expect(homeMaintProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(homeMaintProfile.sampleCustomDomain).toBe("home-care-pro.example");
    expect(homeMaintProfile.sampleCustomDomain.length).toBeLessThanOrEqual(22);
    expect(homeMaintProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(homeMaintProfile.reviewQuote.length).toBeLessThanOrEqual(93);
    expect(homeMaintProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(homeMaintProfile.reviewAttribution.toLowerCase()).toContain("homeowner");
    expect(homeMaintProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(homeMaintProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(homeMaintProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(homeMaintProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Mobile & field service pros vertical profile checks
    const mobileFieldProfile = getUseCaseProPreviewProfile("mobile-and-field-service-pros");
    expect(mobileFieldProfile.slug).toBe("mobile-and-field-service-pros");
    expect(mobileFieldProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(mobileFieldProfile.sampleHandle).toBe("getat.me/sample_field");
    expect(mobileFieldProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(mobileFieldProfile.sampleCustomDomain).toBe("field-route.example");
    expect(mobileFieldProfile.sampleCustomDomain.length).toBeLessThanOrEqual(22);
    expect(mobileFieldProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(mobileFieldProfile.reviewQuote.length).toBeLessThanOrEqual(93);
    expect(mobileFieldProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(mobileFieldProfile.reviewAttribution.toLowerCase()).toContain("homeowner");
    expect(mobileFieldProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(mobileFieldProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(mobileFieldProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(mobileFieldProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Moving, hauling & delivery pros vertical profile checks
    const movingHaulingProfile = getUseCaseProPreviewProfile("moving-hauling-and-delivery-pros");
    expect(movingHaulingProfile.slug).toBe("moving-hauling-and-delivery-pros");
    expect(movingHaulingProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(movingHaulingProfile.sampleHandle).toBe("getat.me/sample_hauler");
    expect(movingHaulingProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(movingHaulingProfile.sampleCustomDomain).toBe("local-haul-pro.example");
    expect(movingHaulingProfile.sampleCustomDomain.length).toBeLessThanOrEqual(22);
    expect(movingHaulingProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(movingHaulingProfile.reviewQuote.length).toBeLessThanOrEqual(93);
    expect(movingHaulingProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(movingHaulingProfile.reviewAttribution.toLowerCase()).toContain("homeowner");
    expect(movingHaulingProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(movingHaulingProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(movingHaulingProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(movingHaulingProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Notaries & mobile signing pros vertical profile checks
    const notaryProfile = getUseCaseProPreviewProfile("notaries-and-mobile-signing-pros");
    expect(notaryProfile.slug).toBe("notaries-and-mobile-signing-pros");
    expect(notaryProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(notaryProfile.sampleHandle).toBe("getat.me/sample_notary");
    expect(notaryProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(notaryProfile.sampleCustomDomain).toBe("mobile-notary.example");
    expect(notaryProfile.sampleCustomDomain.length).toBeLessThanOrEqual(22);
    expect(notaryProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(notaryProfile.reviewQuote.length).toBeLessThanOrEqual(93);
    expect(notaryProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(notaryProfile.reviewAttribution.toLowerCase()).toContain("escrow");
    expect(notaryProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(notaryProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(notaryProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(notaryProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Bookkeepers & tax pros vertical profile checks
    const bookkeeperProfile = getUseCaseProPreviewProfile("bookkeepers-and-tax-pros");
    expect(bookkeeperProfile.slug).toBe("bookkeepers-and-tax-pros");
    expect(bookkeeperProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(bookkeeperProfile.sampleHandle).toBe("getat.me/sample_taxpro");
    expect(bookkeeperProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(bookkeeperProfile.sampleCustomDomain).toBe("clearbooks-tax.example");
    expect(bookkeeperProfile.sampleCustomDomain.length).toBeLessThanOrEqual(22);
    expect(bookkeeperProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(bookkeeperProfile.reviewQuote.length).toBeLessThanOrEqual(93);
    expect(bookkeeperProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(bookkeeperProfile.reviewAttribution.toLowerCase()).toContain("business owner");
    expect(bookkeeperProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(bookkeeperProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(bookkeeperProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(bookkeeperProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Insurance & financial pros vertical profile checks
    const insuranceProfile = getUseCaseProPreviewProfile("insurance-and-financial-pros");
    expect(insuranceProfile.slug).toBe("insurance-and-financial-pros");
    expect(insuranceProfile.audienceLabel.length).toBeLessThanOrEqual(26);
    expect(insuranceProfile.sampleHandle).toBe("getat.me/sample_inspro");
    expect(insuranceProfile.sampleHandle.length).toBeLessThanOrEqual(23);
    expect(insuranceProfile.sampleCustomDomain).toBe("harborview-ins.example");
    expect(insuranceProfile.sampleCustomDomain.length).toBeLessThanOrEqual(22);
    expect(insuranceProfile.bookingHeading.length).toBeLessThanOrEqual(32);
    expect(insuranceProfile.reviewQuote.length).toBeLessThanOrEqual(93);
    expect(insuranceProfile.reviewAttribution.toLowerCase()).toContain("illustrative");
    expect(insuranceProfile.reviewAttribution.toLowerCase()).toContain("advisory client");
    expect(insuranceProfile.reviewAttribution.length).toBeLessThanOrEqual(44);
    expect(insuranceProfile.inquiryUnitSingular.length).toBeLessThanOrEqual(18);
    expect(insuranceProfile.inquiryUnitPlural.length).toBeLessThanOrEqual(18);
    expect(insuranceProfile.trustSignalNote.length).toBeLessThanOrEqual(106);

    // Default state checks
    const defaultEval = evaluateUseCaseProPreview({
      useCaseSlug: "consultants",
      ...DEFAULT_USE_CASE_PRO_PREVIEW_STATE,
    });
    expect(defaultEval.mode).toBe("combined");
    expect(defaultEval.billingInterval).toBe("annual");
    expect(defaultEval.monthlyVolume).toBe(8);
    expect(defaultEval.volumeTier).toBe("medium");
  });
});

describe("Closed-allowlist zero-PII PostHog telemetry for #use-case-pro-preview", () => {
  test("emits strictly 6-key snake_case allowlisted payloads and rejects cross-event actions, prototype pollution, and non-boolean hasRef", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    // Ensure interaction and CTA action allowlists are strictly disjoint
    const interactionSet = new Set<string>(USE_CASE_PRO_PREVIEW_ACTIONS);
    for (const ctaAction of USE_CASE_PRO_PREVIEW_CTA_ACTIONS) {
      expect(interactionSet.has(ctaAction)).toBe(false);
    }

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "coaches",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "slot_selected",
        hasRef: true,
        // Extra PII/numeric keys must never leak into captured payload
        ...({ monthlyVolume: 8, email: "coach@example.com", handle: "secret" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "local-businesses",
        mode: "reviews",
        billingInterval: "month",
        volumeTier: "high",
        action: "cta_stack_calculator",
        hasRef: false,
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "beauty-and-grooming-pros",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({ clientEmail: "salon@example.com", phone: "555-0100" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "beauty-and-grooming-pros",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_salon_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "event-and-wedding-pros",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({ clientEmail: "events-pro@example.com", phone: "555-0144" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "event-and-wedding-pros",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_events_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "fitness-and-wellness-coaches",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({ clientEmail: "fitness-coach@example.com", phone: "555-0148" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "fitness-and-wellness-coaches",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_fitness_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "home-and-design-pros",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({ clientEmail: "home-designer@example.com", phone: "555-0192" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "home-and-design-pros",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_home_design_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "educators-and-tutors",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({ parentEmail: "music-parent@example.com", phone: "555-0195" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "educators-and-tutors",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_tutor_studio_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "pet-and-animal-pros",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({ petParentEmail: "pet-parent@example.com", gateCode: "9876#" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "pet-and-animal-pros",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_pet_grooming_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "auto-and-mobile-pros",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({ vinNumber: "1HGCM82633A004352", gateCode: "4321#" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "auto-and-mobile-pros",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_auto_detail_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "trades-and-home-service-pros",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({ alarmCode: "9876#", lockboxPin: "5544" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "trades-and-home-service-pros",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_trades_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "lawn-care-and-landscaping-pros",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({ gateCode: "4321#", hoaPin: "9988" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "lawn-care-and-landscaping-pros",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_lawn_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "cleaning-and-home-organization-pros",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({ keyCode: "8844#", alarmPin: "2468" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "cleaning-and-home-organization-pros",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_cleaning_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "home-maintenance-and-recurring-service-pros",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({ lockboxCode: "9911#", panelCode: "4321" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "home-maintenance-and-recurring-service-pros",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_homecare_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "mobile-and-field-service-pros",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({ gateCode: "8844#", alarmCode: "1357" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "mobile-and-field-service-pros",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_fieldroute_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "moving-hauling-and-delivery-pros",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({ gateCode: "7741#", freightDockPin: "9920" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "moving-hauling-and-delivery-pros",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_localhaul_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "notaries-and-mobile-signing-pros",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({ ssn: "000-00-0000", hospitalRoomCode: "412B" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "notaries-and-mobile-signing-pros",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_notary_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "bookkeepers-and-tax-pros",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({
          ssn: "000-00-0000",
          ein: "00-0000000",
          accountingPassword: "secret-qb-login",
        } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "bookkeepers-and-tax-pros",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_taxpro_handle" } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "insurance-and-financial-pros",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "high",
        action: "volume_adjusted",
        hasRef: false,
        ...({
          ssn: "000-00-0000",
          policyNumber: "POL-999999",
          brokerageAccount: "ACCT-000123",
          carrierLogin: "secret-carrier-pw",
        } as object),
      }),
    ).toBe(true);

    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "insurance-and-financial-pros",
        mode: "booking",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_register",
        hasRef: true,
        ...({ handle: "secret_inspro_handle" } as object),
      }),
    ).toBe(true);

    // Reject cross-event action leakage
    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "consultants",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "low",
        action: "cta_register",
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "consultants",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "low",
        action: "mode_selected",
        hasRef: false,
      }),
    ).toBe(false);

    // Reject prototype-inherited payload, arrays, null, unknown slug, non-boolean hasRef
    const protoPayload = Object.create({
      useCaseSlug: "consultants",
      mode: "combined",
      billingInterval: "annual",
      volumeTier: "medium",
      action: "mode_selected",
      hasRef: false,
    });
    expect(trackUseCaseProPreviewInteracted(protoPayload)).toBe(false);
    expect(trackUseCaseProPreviewCtaClicked(protoPayload)).toBe(false);
    expect(trackUseCaseProPreviewInteracted(null as never)).toBe(false);
    expect(trackUseCaseProPreviewInteracted([] as never)).toBe(false);
    expect(
      trackUseCaseProPreviewInteracted({
        useCaseSlug: "unknown-slug",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "mode_selected",
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackUseCaseProPreviewCtaClicked({
        useCaseSlug: "creators",
        mode: "combined",
        billingInterval: "annual",
        volumeTier: "medium",
        action: "cta_plan_fit",
        hasRef: "true" as unknown as boolean,
      }),
    ).toBe(false);

    expect(captured).toEqual([
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "coaches",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "slot_selected",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "local-businesses",
          mode: "reviews",
          billing_interval: "month",
          volume_tier: "high",
          action: "cta_stack_calculator",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "beauty-and-grooming-pros",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "beauty-and-grooming-pros",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "event-and-wedding-pros",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "event-and-wedding-pros",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "fitness-and-wellness-coaches",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "fitness-and-wellness-coaches",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "home-and-design-pros",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "home-and-design-pros",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "educators-and-tutors",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "educators-and-tutors",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "pet-and-animal-pros",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "pet-and-animal-pros",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "auto-and-mobile-pros",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "auto-and-mobile-pros",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "trades-and-home-service-pros",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "trades-and-home-service-pros",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "lawn-care-and-landscaping-pros",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "lawn-care-and-landscaping-pros",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "cleaning-and-home-organization-pros",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "cleaning-and-home-organization-pros",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "home-maintenance-and-recurring-service-pros",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "home-maintenance-and-recurring-service-pros",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "mobile-and-field-service-pros",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "mobile-and-field-service-pros",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "moving-hauling-and-delivery-pros",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "moving-hauling-and-delivery-pros",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "notaries-and-mobile-signing-pros",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "notaries-and-mobile-signing-pros",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "bookkeepers-and-tax-pros",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "bookkeepers-and-tax-pros",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
        props: {
          use_case_slug: "insurance-and-financial-pros",
          mode: "combined",
          billing_interval: "annual",
          volume_tier: "high",
          action: "volume_adjusted",
          has_ref: false,
        },
      },
      {
        event: USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
        props: {
          use_case_slug: "insurance-and-financial-pros",
          mode: "booking",
          billing_interval: "annual",
          volume_tier: "medium",
          action: "cta_register",
          has_ref: true,
        },
      },
    ]);

    for (const entry of captured) {
      expect(Object.keys(entry.props ?? {}).sort()).toEqual([
        "action",
        "billing_interval",
        "has_ref",
        "mode",
        "use_case_slug",
        "volume_tier",
      ]);
    }
  });
});

describe("Pure-module hygiene, +2 SEO pages (/compare/shorby & /templates/fitness-trainer-booking-bio) & 1200x630 OG PNGs", () => {
  test("lib/seo/use-case-pro-preview.ts and components/seo/use-case-pro-preview-strip.tsx obey purity, static, and zero-competitor invariants", async () => {
    const libSrc = await Bun.file(`${rootDir}/lib/seo/use-case-pro-preview.ts`).text();
    expect(libSrc).not.toContain('"@/');
    expect(libSrc).not.toContain("'@/");
    expect(libSrc).not.toContain("./use-cases");
    expect(libSrc).not.toContain("./types");
    expect(libSrc).not.toContain("Bun.");
    expect(libSrc).not.toMatch(/from\s+["'](react|convex|next|posthog)/);
    expect(libSrc).not.toMatch(/\$[0-9]/);

    const compSrc = await Bun.file(
      `${rootDir}/components/seo/use-case-pro-preview-strip.tsx`,
    ).text();
    expect(compSrc.startsWith('"use client";\n')).toBe(true);
    expect(compSrc).not.toContain("useEffectivePlan");
    expect(compSrc).not.toContain("convex/react");
    expect(compSrc).not.toContain("useSearchParams");
    expect(compSrc).not.toContain("TrackedCheckoutButton");
    expect(compSrc).not.toContain("dangerouslySetInnerHTML");
    expect(compSrc).not.toMatch(/\$[0-9]/);
    expect(compSrc).toContain('id="use-case-pro-preview"');
    expect(compSrc).toContain('role="tablist"');
    expect(compSrc).toContain('role="tabpanel"');
    expect(compSrc).toContain('rel="nofollow"');
    expect(compSrc).toContain("prefetch={false}");
    expect(compSrc).toContain("SignedOutReferralSync");
    expect(compSrc).toContain("focus-visible:ring-primary");

    const combinedLower = `${libSrc}\n${compSrc}`.toLowerCase();
    for (const token of FORBIDDEN_COMPETITOR_AND_CLIENT_TOKENS) {
      expect(combinedLower, `#use-case-pro-preview must not contain "${token}"`).not.toContain(
        token,
      );
    }
  });

  test("shorby & fitness-trainer-booking-bio satisfy bidirectional cross-links, OG budgets, and render valid 1200x630 PNGs", async () => {
    expect(COMPARISON_PAGES).toHaveLength(35);
    expect(TEMPLATE_PAGES).toHaveLength(33);
    expect(compareOgParams().map((p) => p.slug)).toContain("shorby");
    expect(templateOgParams().map((p) => p.slug)).toContain("fitness-trainer-booking-bio");

    const shorby = getComparisonBySlug("shorby");
    expect(shorby).not.toBeNull();
    expect(shorby?.source).toBe("compare_shorby");
    expect(shorby?.migrationSteps).toHaveLength(3);
    expect(shorby?.verdictHeadline.length ?? 999).toBeLessThanOrEqual(148);
    expect(shorby?.relatedTemplateSlugs).toContain("fitness-trainer-booking-bio");
    expect(shorby?.relatedUseCaseSlugs).toContain("coaches");
    expect(shorby?.relatedUseCaseSlugs).toContain("local-businesses");

    const fitnessTpl = getTemplateBySlug("fitness-trainer-booking-bio");
    expect(fitnessTpl).not.toBeNull();
    expect(fitnessTpl?.source).toBe("template_fitness_trainer_booking");
    expect(fitnessTpl?.shortName.endsWith(" Blueprint")).toBe(true);
    expect(fitnessTpl?.shortSummary.length ?? 999).toBeLessThanOrEqual(148);
    expect(fitnessTpl?.mockBio.length ?? 999).toBeLessThanOrEqual(64);
    expect(fitnessTpl?.primaryTheme).toBe("monokai");
    expect(fitnessTpl?.alternateTheme).toBe("macchiato");
    expect(fitnessTpl?.recommendedLinkTemplateIds).toHaveLength(6);
    for (const id of fitnessTpl?.recommendedLinkTemplateIds ?? []) {
      expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
    }
    const previewDomain = formatPreviewCustomDomain(fitnessTpl?.mockHandle ?? "");
    expect(previewDomain).toBe("peak-training.example");
    expect(validateCustomDomain(previewDomain)).toEqual({
      valid: true,
      normalized: "peak-training.example",
    });

    // Bidirectional pairing with coaches & local-businesses use cases + shorby
    const coachesUc = getUseCaseBySlug("coaches");
    const localUc = getUseCaseBySlug("local-businesses");
    expect(coachesUc?.relatedTemplateSlugs).toContain("fitness-trainer-booking-bio");
    expect(coachesUc?.relatedComparisonSlugs).toContain("shorby");
    expect(localUc?.relatedTemplateSlugs).toContain("fitness-trainer-booking-bio");
    expect(localUc?.relatedComparisonSlugs).toContain("shorby");
    expect(fitnessTpl?.relatedUseCaseSlugs).toContain("coaches");
    expect(fitnessTpl?.relatedUseCaseSlugs).toContain("local-businesses");
    expect(fitnessTpl?.relatedComparisonSlugs).toContain("shorby");

    // Verify compare hub OG subtitle uses scalable registry copy fitting cleanly without truncation (<= 148 chars)
    const compareOgSrc = await Bun.file(`${rootDir}/app/compare/opengraph-image.tsx`).text();
    expect(compareOgSrc).toContain("SEO_HUB_OG_SUBTITLES.compare");
    expect(SEO_HUB_OG_SUBTITLES.compare).toContain(`${COMPARISON_PAGES.length}`);
    expect(SEO_HUB_OG_SUBTITLES.compare.length).toBeLessThanOrEqual(148);

    // Real 1200x630 PNG rendering for both new OG routes + 404 guard
    for (const response of [
      await CompareOgImage({ params: Promise.resolve({ slug: "shorby" }) }),
      await TemplateOgImage({
        params: Promise.resolve({ slug: "fitness-trainer-booking-bio" }),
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
      params: Promise.resolve({ slug: "unknown-competitor" }),
    });
    expect(notFoundCompareOg.status).toBe(404);
    const notFoundTemplateOg = await TemplateOgImage({
      params: Promise.resolve({ slug: "unknown-template" }),
    });
    expect(notFoundTemplateOg.status).toBe(404);
  });
});

describe("PostHog funnel dashboard JSON validity & interactive-tool event parity", () => {
  test("seo-conversion-funnel.dashboard.json parses cleanly without comments and matches stack_savings_calculator_* + use_case_pro_preview_* contracts", async () => {
    const raw = await Bun.file(
      `${rootDir}/docs/posthog/seo-conversion-funnel.dashboard.json`,
    ).text();
    expect(stripComments(raw)).toBe(raw);

    const dashboard = JSON.parse(raw) as {
      schemaVersion: string;
      interactiveToolEvents: {
        stackSavingsCalculator: string[];
        useCaseProPreview: string[];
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
    expect(dashboard.interactiveToolEvents.stackSavingsCalculator).toEqual([
      STACK_SAVINGS_INTERACTED_EVENT,
      STACK_SAVINGS_CTA_CLICKED_EVENT,
    ]);
    expect(dashboard.interactiveToolEvents.useCaseProPreview).toEqual([
      USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
      USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
    ]);

    const bySlug = new Map(dashboard.insights.map((tile) => [tile.slug, tile]));
    expect(dashboard.insights).toHaveLength(17);

    // 1. Stack Savings Calculator 4-step funnel
    const stackFunnel = bySlug.get("stack-savings-calculator-conversion-funnel");
    expect(stackFunnel?.query.kind).toBe("InsightVizNode");
    expect(stackFunnel?.query.source.kind).toBe("FunnelsQuery");
    expect(stackFunnel?.query.source.series.map((s) => s.event)).toEqual([
      STACK_SAVINGS_INTERACTED_EVENT,
      STACK_SAVINGS_CTA_CLICKED_EVENT,
      "checkout_started",
      "subscribed",
    ]);
    expect(stackFunnel?.query.source.series[0]?.properties?.[0]?.key).toBe("surface");
    expect(stackFunnel?.query.source.series[0]?.properties?.[0]?.value).toEqual([
      ...STACK_CALCULATOR_SURFACES,
    ]);
    expect(stackFunnel?.query.source.funnelsFilter?.funnelVizType).toBe("steps");
    expect(stackFunnel?.query.source.funnelsFilter?.funnelOrderType).toBe("ordered");
    expect(stackFunnel?.query.source.funnelsFilter?.breakdownAttributionType).toBe("step");
    expect(stackFunnel?.query.source.funnelsFilter?.breakdownAttributionValue).toBe(0);
    expect(stackFunnel?.query.source.breakdownFilter?.breakdown).toBe("surface");

    // 2. Stack Savings Calculator weekly trend
    const stackTrend = bySlug.get("stack-savings-calculator-engagement-trend");
    expect(stackTrend?.query.source.kind).toBe("TrendsQuery");
    expect(stackTrend?.query.source.interval).toBe("week");
    expect(stackTrend?.query.source.series.map((s) => s.event)).toEqual([
      STACK_SAVINGS_INTERACTED_EVENT,
      STACK_SAVINGS_CTA_CLICKED_EVENT,
    ]);
    expect(stackTrend?.query.source.series.every((s) => s.math === "dau")).toBe(true);
    expect(stackTrend?.query.source.breakdownFilter?.breakdown).toBe("recommended_tier");

    // 3. Use-Case Pro Preview 4-step funnel
    const useCaseFunnel = bySlug.get("use-case-pro-preview-conversion-funnel");
    expect(useCaseFunnel?.query.kind).toBe("InsightVizNode");
    expect(useCaseFunnel?.query.source.kind).toBe("FunnelsQuery");
    expect(useCaseFunnel?.query.source.series.map((s) => s.event)).toEqual([
      USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
      USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
      "checkout_started",
      "subscribed",
    ]);
    expect(useCaseFunnel?.query.source.series[0]?.properties?.[0]?.key).toBe("use_case_slug");
    expect(useCaseFunnel?.query.source.series[0]?.properties?.[0]?.value).toEqual([
      ...USE_CASE_SLUGS,
    ]);
    expect(useCaseFunnel?.query.source.funnelsFilter?.funnelVizType).toBe("steps");
    expect(useCaseFunnel?.query.source.funnelsFilter?.funnelOrderType).toBe("ordered");
    expect(useCaseFunnel?.query.source.funnelsFilter?.breakdownAttributionType).toBe("step");
    expect(useCaseFunnel?.query.source.funnelsFilter?.breakdownAttributionValue).toBe(0);
    expect(useCaseFunnel?.query.source.breakdownFilter?.breakdown).toBe("use_case_slug");

    // 4. Use-Case Pro Preview weekly trend
    const useCaseTrend = bySlug.get("use-case-pro-preview-engagement-trend");
    expect(useCaseTrend?.query.source.kind).toBe("TrendsQuery");
    expect(useCaseTrend?.query.source.interval).toBe("week");
    expect(useCaseTrend?.query.source.series.map((s) => s.event)).toEqual([
      USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
      USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
    ]);
    expect(useCaseTrend?.query.source.series.every((s) => s.math === "dau")).toBe(true);
    expect(useCaseTrend?.query.source.breakdownFilter?.breakdown).toBe("mode");

    // 5. Markdown companion doc parity
    const docMd = await Bun.file(`${rootDir}/docs/posthog/seo-conversion-funnel.md`).text();
    for (const token of [
      "94 static",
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
      "compare_shorby",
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
      "template_fitness_trainer_booking",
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
      STACK_SAVINGS_INTERACTED_EVENT,
      STACK_SAVINGS_CTA_CLICKED_EVENT,
      USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
      USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
      "stack-savings-calculator-conversion-funnel",
      "use-case-pro-preview-conversion-funnel",
      ...USE_CASE_PREVIEW_VOLUME_TIERS,
    ]) {
      expect(docMd, `seo-conversion-funnel.md must mention "${token}"`).toContain(token);
    }
  });
});
