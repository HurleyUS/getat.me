import { afterEach, describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { metadata as accountMetadata } from "../app/account/layout";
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
import { metadata as loginMetadata } from "../app/login/layout";
import PrivacyOg, {
  alt as privacyOgAlt,
  contentType as privacyOgContentType,
  dynamic as privacyOgDynamic,
  size as privacyOgSize,
} from "../app/privacy/opengraph-image";
import { metadata as privacyMetadata } from "../app/privacy/page";
import robots from "../app/robots";
import TermsOg, {
  alt as termsOgAlt,
  contentType as termsOgContentType,
  dynamic as termsOgDynamic,
  size as termsOgSize,
} from "../app/terms/opengraph-image";
import { metadata as termsMetadata } from "../app/terms/page";
import { metadata as thanksMetadata } from "../app/thanks/page";
import { metadata as uploadMetadata } from "../app/upload/layout";
import { DashboardProUnlockSummary } from "../components/activation/dashboard-pro-unlock-summary";
import {
  AnalyticsProPreview,
  BookingProPreview,
  CustomDomainProPreview,
  MessagingProPreview,
  SocialProofProPreview,
} from "../components/activation/pro-upsell-previews";
import {
  resetAnalyticsStateForTesting,
  setAnalyticsClientForTesting,
  trackProPreviewInteracted,
  trackProSummaryBillingToggled,
} from "../lib/analytics";
import { computePlanAnnualSavings } from "../lib/plan-fit-estimator";
import { FREE_LINK_LIMIT, PLAN_CATALOG, formatPlanPriceSummary } from "../lib/plans";
import {
  ANALYTICS_PREVIEW_VIEWS,
  BOOKING_PREVIEW_DAYS,
  BOOKING_PREVIEW_FALLBACK_PATH,
  CUSTOM_DOMAIN_PREVIEW_HOST,
  CUSTOM_DOMAIN_PREVIEW_STATES,
  DASHBOARD_PRO_SUMMARY_SOURCE,
  MESSAGING_PREVIEW_VIEWS,
  PRO_PREVIEW_INTERACTED_EVENT,
  PRO_PREVIEW_LABEL,
  PRO_PREVIEW_SURFACES,
  PRO_PREVIEW_TYPES,
  PRO_SUMMARY_BILLING_PLANS,
  PRO_SUMMARY_BILLING_SURFACES,
  PRO_SUMMARY_BILLING_TOGGLED_EVENT,
  SOCIAL_PROOF_PREVIEW_VIEWS,
  buildProPreviewValueStrip,
  buildProSummaryBillingViews,
  formatPreviewProfilePath,
  getAnalyticsPreviewView,
  getBookingPreviewDay,
  getCustomDomainPreviewState,
  getMessagingPreviewView,
  getSocialProofPreviewView,
  markDashboardProSummaryDismissed,
  readDashboardProSummaryDismissed,
  resetDashboardProSummaryStateForTesting,
  resolveDashboardProUnlockSummaryState,
  resolveInviteFriendsProNote,
  resolveProSummaryBillingView,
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
  resetDashboardProSummaryStateForTesting();
});

describe("lib/pro-upsell-previews.ts pure helpers, PLAN_CATALOG parity, and legacy_plan suppression", () => {
  test("static preview fixtures across all 5 Pro preview types match shipped features and look up safely", () => {
    expect(PRO_PREVIEW_LABEL).toBe("Example Pro preview");
    expect(PRO_PREVIEW_INTERACTED_EVENT).toBe("pro_preview_interacted");
    expect(PRO_PREVIEW_TYPES).toEqual([
      "bookings",
      "analytics",
      "custom_domain",
      "messaging",
      "social_proof",
    ]);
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

    expect(CUSTOM_DOMAIN_PREVIEW_HOST).toBe("studio.example.com");
    expect(CUSTOM_DOMAIN_PREVIEW_STATES).toHaveLength(2);
    for (const state of CUSTOM_DOMAIN_PREVIEW_STATES) {
      expect(state.records).toHaveLength(3);
      expect(state.disclaimer.toLowerCase()).toContain("illustrative");
      expect(state.srSummary.length).toBeGreaterThan(40);
      expect(getCustomDomainPreviewState(state.id)).toEqual(state);
    }
    expect(getCustomDomainPreviewState("nonexistent" as "dns")).toEqual(
      CUSTOM_DOMAIN_PREVIEW_STATES[0]!,
    );

    expect(MESSAGING_PREVIEW_VIEWS).toHaveLength(2);
    for (const view of MESSAGING_PREVIEW_VIEWS) {
      expect(view.disclaimer.toLowerCase()).toContain("sample");
      expect(view.srSummary.length).toBeGreaterThan(40);
      expect(getMessagingPreviewView(view.id)).toEqual(view);
    }
    expect(getMessagingPreviewView("nonexistent" as "visitor_chat")).toEqual(
      MESSAGING_PREVIEW_VIEWS[0]!,
    );

    expect(SOCIAL_PROOF_PREVIEW_VIEWS).toHaveLength(2);
    for (const view of SOCIAL_PROOF_PREVIEW_VIEWS) {
      expect(view.disclaimer.toLowerCase()).toContain("sample");
      expect(view.srSummary.length).toBeGreaterThan(40);
      expect(getSocialProofPreviewView(view.id)).toEqual(view);
    }
    expect(getSocialProofPreviewView("nonexistent" as "summary")).toEqual(
      SOCIAL_PROOF_PREVIEW_VIEWS[0]!,
    );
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

    // All branches cover all 5 Pro capabilities consistently
    for (const strip of [
      freeStrip,
      premiumStrip,
      proStrip,
      legacyPremiumStrip,
      legacyUnmappedStrip,
    ]) {
      expect(strip.proSummary).toContain("bookings");
      expect(strip.proSummary).toContain("analytics");
      expect(strip.proSummary).toContain("custom domain");
      expect(strip.proSummary).toContain("live chat");
      expect(strip.proSummary).toContain("reviews");
    }
    expect(premiumStrip.proSummary).not.toContain("Unlimited links");
    expect(legacyPremiumStrip.proSummary).not.toContain("Unlimited links");
  });

  test("resolveDashboardProUnlockSummaryState is strictly upsell-only, handles Free & Clerk Premium accurately, and persists 3-tier dismissal per userId", () => {
    const proSavings = computePlanAnnualSavings("pro");
    const base = {
      isOwner: true,
      isSignedIn: true,
      userId: "user_free_1",
      effectivePlan: "free" as const,
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: null,
      bypassGates: false,
      proGateState: { kind: "upsell" },
      hasActivePrimaryNudge: false,
      isStorageHydrated: true,
      isDismissed: false,
    };

    const freeState = resolveDashboardProUnlockSummaryState(base);
    expect(freeState.kind).toBe("active");
    if (freeState.kind === "active") {
      expect(freeState.currentPlan).toBe("free");
      expect(freeState.badgeLabel).toBe("Free -> Pro");
      expect(freeState.priceSummary).toBe(formatPlanPriceSummary("pro"));
      expect(freeState.savingsLabel).toContain(proSavings.annualSavingsDisplay);
      expect(freeState.pricingHref).toBe(`/pricing?source=${DASHBOARD_PRO_SUMMARY_SOURCE}`);
    }

    const premiumState = resolveDashboardProUnlockSummaryState({
      ...base,
      effectivePlan: "premium",
    });
    expect(premiumState.kind).toBe("active");
    if (premiumState.kind === "active") {
      expect(premiumState.currentPlan).toBe("premium");
      expect(premiumState.badgeLabel).toBe("Premium -> Pro");
      expect(premiumState.heading).not.toContain("Free");
      expect(premiumState.body).toContain("already includes unlimited links");
    }

    // Must fail closed on legacy_plan (mapped or unmapped), loading, unlocked, bypassGates, primary nudges, unhydrated, dismissed
    for (const override of [
      { isOwner: false },
      { isSignedIn: false },
      { userId: "" },
      { userId: "   " },
      { bypassGates: true },
      { isPlanLoaded: false },
      { isLegacyPlanChecked: false },
      { activeLegacyPlan: "legacy" },
      { activeLegacyPlan: "permium" },
      { activeLegacyPlan: "pro" },
      { proGateState: { kind: "legacy_plan" } },
      { proGateState: { kind: "loading" } },
      { proGateState: { kind: "unlocked" } },
      { effectivePlan: "pro" as const },
      { effectivePlan: "promax" as const },
      { hasActivePrimaryNudge: true },
      { isStorageHydrated: false },
      { isDismissed: true },
    ]) {
      expect(resolveDashboardProUnlockSummaryState({ ...base, ...override })).toEqual({
        kind: "hidden",
      });
    }

    // 3-tier dismiss persistence (throwing localStorage -> working sessionStorage -> memory) + shared-browser isolation
    const sessionMap = new Map<string, string>();
    const throwingLocal = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("quota");
      },
    };
    const workingSession = {
      getItem: (key: string) => sessionMap.get(key) ?? null,
      setItem: (key: string, value: string) => {
        sessionMap.set(key, value);
      },
    };

    expect(readDashboardProSummaryDismissed("user_a", throwingLocal, workingSession)).toBe(false);
    markDashboardProSummaryDismissed("user_a", throwingLocal, workingSession);
    expect(readDashboardProSummaryDismissed("user_a", throwingLocal, workingSession)).toBe(true);
    expect(readDashboardProSummaryDismissed("user_b", throwingLocal, workingSession)).toBe(false);
    expect(readDashboardProSummaryDismissed("   ", throwingLocal, workingSession)).toBe(false);

    // Reload simulation (clear memory Set, retain sessionStorage)
    resetDashboardProSummaryStateForTesting();
    expect(readDashboardProSummaryDismissed("user_a", throwingLocal, workingSession)).toBe(true);
    expect(readDashboardProSummaryDismissed("user_b", throwingLocal, workingSession)).toBe(false);
  });

  test("buildProSummaryBillingViews, resolveProSummaryBillingView & resolveInviteFriendsProNote derive exact PLAN_CATALOG prices & annual savings", () => {
    const proSavings = computePlanAnnualSavings("pro");
    const views = buildProSummaryBillingViews();

    expect(PRO_SUMMARY_BILLING_TOGGLED_EVENT).toBe("pro_summary_billing_toggled");
    expect(PRO_SUMMARY_BILLING_PLANS).toEqual(["free", "premium"]);
    expect(PRO_SUMMARY_BILLING_SURFACES).toEqual(["dashboard"]);

    expect(views.annual.period).toBe("annual");
    expect(views.annual.toggleLabel).toBe(`Annual · Save ${proSavings.savingsPercent}%`);
    expect(views.annual.priceDisplay).toBe(PLAN_CATALOG.pro.price.annual);
    expect(views.annual.detailText).toContain(proSavings.annualBilledTotalDisplay);
    expect(views.annual.detailText).toContain(proSavings.annualSavingsDisplay);
    expect(views.annual.detailText).toContain(`${proSavings.savingsPercent}%`);

    expect(views.month.period).toBe("month");
    expect(views.month.toggleLabel).toBe("Monthly");
    expect(views.month.priceDisplay).toBe(PLAN_CATALOG.pro.price.month);
    expect(views.month.detailText).toContain(proSavings.monthlyYearTotalDisplay);
    expect(views.month.detailText).toContain(proSavings.annualSavingsDisplay);
    expect(views.month.detailText).toContain(`${proSavings.savingsPercent}%`);

    expect(resolveProSummaryBillingView("annual")).toEqual(views.annual);
    expect(resolveProSummaryBillingView("month")).toEqual(views.month);
    expect(resolveProSummaryBillingView(undefined)).toEqual(views.annual);
    expect(resolveProSummaryBillingView("invalid")).toEqual(views.annual);

    const freeNote = resolveInviteFriendsProNote({ hasUnlimitedLinks: false });
    expect(freeNote.href).toBe("/pricing?source=referral_invite_card");
    expect(freeNote.leadText).toContain("Need unlimited links right now");
    expect(freeNote.linkLabel).toBe(
      `Upgrade to ${PLAN_CATALOG.pro.name} (${PLAN_CATALOG.pro.price.annual} billed annually)`,
    );
    expect(freeNote.savingsSuffix).toContain(`${proSavings.savingsPercent}%`);
    expect(freeNote.savingsSuffix).toContain(proSavings.annualSavingsDisplay);
    expect(freeNote.savingsSuffix).toContain(PLAN_CATALOG.pro.price.month);

    const premiumNote = resolveInviteFriendsProNote({ hasUnlimitedLinks: true });
    expect(premiumNote.href).toBe("/pricing?source=referral_invite_card");
    expect(premiumNote.leadText).toContain("Ready for bookings, 30-day analytics & custom domain?");
    expect(premiumNote.linkLabel).toBe(freeNote.linkLabel);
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
      createElement(CustomDomainProPreview, {
        surface: "dashboard",
        handle: "alice_one",
        compact: false,
        currentPlan: "free",
        isLegacyPlan: true,
        legacyPlan: null,
        trackingEnabled: false,
      }),
      createElement(CustomDomainProPreview, {
        surface: "profile",
        handle: "alice_one",
        compact: true,
        currentPlan: "premium",
        isLegacyPlan: true,
        legacyPlan: "premium",
        trackingEnabled: false,
      }),
      createElement(MessagingProPreview, {
        surface: "profile",
        handle: "alice_one",
        currentPlan: "free",
        isLegacyPlan: true,
        legacyPlan: null,
        trackingEnabled: false,
      }),
      createElement(SocialProofProPreview, {
        surface: "profile",
        compact: false,
        currentPlan: "free",
        isLegacyPlan: true,
        legacyPlan: null,
        trackingEnabled: false,
      }),
      createElement(SocialProofProPreview, {
        surface: "profile",
        compact: true,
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

  test("CustomDomainProPreview, MessagingProPreview, SocialProofProPreview & DashboardProUnlockSummary enforce truthful copy, 9-theme WCAG AA contrast, compact density & zero-PII markup", () => {
    // 1. CustomDomainProPreview (full-width dashboard vs compact profile sidebar)
    const domainFullHtml = renderToStaticMarkup(
      createElement(CustomDomainProPreview, {
        surface: "dashboard",
        handle: "@Studio_Owner",
        compact: false,
        currentPlan: "free",
        isLegacyPlan: false,
        trackingEnabled: true,
      }),
    );
    expect(domainFullHtml).toContain(PRO_PREVIEW_LABEL);
    expect(domainFullHtml).toContain("studio.example.com");
    expect(domainFullHtml).toContain("getat.me/studio_owner");
    expect(domainFullHtml).not.toContain('href="https://studio.example.com');
    expect(domainFullHtml).not.toContain('href="getat.me');
    expect(domainFullHtml).toContain("not live DNS records");
    expect(domainFullHtml).toContain("1. CNAME Setup");
    expect(domainFullHtml).toContain("2. HTTPS Active");
    expect(domainFullHtml).toContain(PLAN_CATALOG.pro.price.annual);
    expect(domainFullHtml).toContain("min-h-11");
    expect(domainFullHtml).toContain("hover:[filter:none]");
    expect(domainFullHtml).not.toContain("text-muted-foreground");
    expect(domainFullHtml).not.toContain("text-yellow-400");
    expect(domainFullHtml).not.toContain("<h2");
    expect(domainFullHtml).not.toContain("<h3");
    expect(domainFullHtml).not.toContain("<section");

    const domainCompactHtml = renderToStaticMarkup(
      createElement(CustomDomainProPreview, {
        surface: "profile",
        handle: "alice_one",
        compact: true,
        currentPlan: "free",
        isLegacyPlan: false,
        trackingEnabled: true,
      }),
    );
    expect(domainCompactHtml).toContain("studio.example.com");
    expect(domainCompactHtml).toContain("grid-cols-1");
    // Compact mode omits redundant PreviewValueStrip price block
    expect(domainCompactHtml).not.toContain("$");

    // 2. MessagingProPreview
    const messagingHtml = renderToStaticMarkup(
      createElement(MessagingProPreview, {
        surface: "profile",
        handle: "alice_one",
        currentPlan: "free",
        isLegacyPlan: false,
        trackingEnabled: true,
      }),
    );
    expect(messagingHtml).toContain(PRO_PREVIEW_LABEL);
    expect(messagingHtml).toContain("Sample conversation — not real visitor messages.");
    expect(messagingHtml).toContain("Visitor Chat Widget");
    expect(messagingHtml).toContain("Owner Inbox");
    expect(messagingHtml).toContain("getat.me/alice_one");
    expect(messagingHtml).toContain(PLAN_CATALOG.pro.price.annual);
    expect(messagingHtml).not.toContain("text-muted-foreground");
    expect(messagingHtml).not.toContain("bg-primary text-primary-foreground");
    expect(messagingHtml).not.toContain("<h2");
    expect(messagingHtml).not.toContain("<h3");

    // 3. SocialProofProPreview (compact sidebar & full width)
    const socialProofCompactHtml = renderToStaticMarkup(
      createElement(SocialProofProPreview, {
        surface: "profile",
        compact: true,
        currentPlan: "free",
        isLegacyPlan: false,
        trackingEnabled: true,
      }),
    );
    expect(socialProofCompactHtml).toContain(PRO_PREVIEW_LABEL);
    expect(socialProofCompactHtml).toContain("Sample data — not real reviews.");
    expect(socialProofCompactHtml).toContain("Rating Summary");
    expect(socialProofCompactHtml).toContain("Sample Review");
    expect(socialProofCompactHtml).toContain("4.9 / 5.0");
    expect(socialProofCompactHtml).toContain("18 sample reviews");
    expect(socialProofCompactHtml).not.toContain("text-yellow-400");
    expect(socialProofCompactHtml).not.toContain("text-muted-foreground");
    expect(socialProofCompactHtml).not.toContain("$");
    expect(socialProofCompactHtml).not.toContain("<h2");
    expect(socialProofCompactHtml).not.toContain("<h3");

    // 4. DashboardProUnlockSummary (Free & Clerk Premium)
    const freeSummaryState = resolveDashboardProUnlockSummaryState({
      isOwner: true,
      isSignedIn: true,
      userId: "user_free_1",
      effectivePlan: "free",
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: null,
      proGateState: { kind: "upsell" },
      hasActivePrimaryNudge: false,
      isStorageHydrated: true,
      isDismissed: false,
    });
    expect(freeSummaryState.kind).toBe("active");
    if (freeSummaryState.kind === "active") {
      const proSavings = computePlanAnnualSavings("pro");
      const summaryHtml = renderToStaticMarkup(
        createElement(DashboardProUnlockSummary, {
          state: freeSummaryState,
          bookingsTargetId: "dashboard-booking-upsell",
          customDomainTargetId: "dashboard-custom-domain",
          analyticsTargetId: "dashboard-analytics-upsell",
          trackingEnabled: true,
          onDismiss: () => {},
        }),
      );
      expect(summaryHtml).toContain('href="#dashboard-booking-upsell"');
      expect(summaryHtml).toContain('href="#dashboard-custom-domain"');
      expect(summaryHtml).toContain('href="#dashboard-analytics-upsell"');
      expect(summaryHtml).toContain(`href="/pricing?source=${DASHBOARD_PRO_SUMMARY_SOURCE}"`);
      expect(summaryHtml).toContain('role="group"');
      expect(summaryHtml).toContain('aria-label="Pro billing cadence"');
      expect(summaryHtml).toContain('data-active-cadence="annual"');
      expect(summaryHtml).toContain('aria-pressed="true"');
      expect(summaryHtml).toContain('aria-pressed="false"');
      expect(summaryHtml).toContain('aria-hidden="true"');
      expect(summaryHtml).toContain("col-start-1 row-start-1 min-w-0 mb-0");
      expect(summaryHtml).toContain(`Annual · Save ${proSavings.savingsPercent}%`);
      expect(summaryHtml).toContain("Monthly");
      expect(summaryHtml).toContain(PLAN_CATALOG.pro.price.annual);
      expect(summaryHtml).toContain(PLAN_CATALOG.pro.price.month);
      expect(summaryHtml).toContain(proSavings.annualSavingsDisplay);
      expect(summaryHtml).toContain('role="status"');
      expect(summaryHtml).toContain('aria-live="polite"');
      expect(summaryHtml).toContain("min-h-11");
      expect(summaryHtml).toContain("border-foreground/60");
      expect(summaryHtml).toContain("hover:[filter:none]");
      expect(summaryHtml).toContain("font-medium");
      expect(summaryHtml).not.toContain("text-muted-foreground");
      expect(summaryHtml).not.toContain("bg-primary text-primary-foreground");

      // SSR Monthly initial cadence flips active state cleanly with zero layout-class drift
      const monthlySummaryHtml = renderToStaticMarkup(
        createElement(DashboardProUnlockSummary, {
          state: freeSummaryState,
          bookingsTargetId: "dashboard-booking-upsell",
          customDomainTargetId: "dashboard-custom-domain",
          analyticsTargetId: "dashboard-analytics-upsell",
          initialBillingPeriod: "month",
          trackingEnabled: true,
          onDismiss: () => {},
        }),
      );
      expect(monthlySummaryHtml).toContain('data-active-cadence="month"');
      expect(monthlySummaryHtml).toContain('aria-pressed="true"');
      expect(monthlySummaryHtml).toContain('aria-pressed="false"');
      expect(monthlySummaryHtml).toContain("col-start-1 row-start-1 min-w-0 mb-0");
    }

    const premiumSummaryState = resolveDashboardProUnlockSummaryState({
      isOwner: true,
      isSignedIn: true,
      userId: "user_premium_1",
      effectivePlan: "premium",
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: null,
      proGateState: { kind: "upsell" },
      hasActivePrimaryNudge: false,
      isStorageHydrated: true,
      isDismissed: false,
    });
    expect(premiumSummaryState.kind).toBe("active");
    if (premiumSummaryState.kind === "active") {
      const premiumSummaryHtml = renderToStaticMarkup(
        createElement(DashboardProUnlockSummary, {
          state: premiumSummaryState,
          bookingsTargetId: "dashboard-booking-upsell",
          customDomainTargetId: "dashboard-custom-domain",
          analyticsTargetId: "dashboard-analytics-upsell",
          onDismiss: () => {},
        }),
      );
      expect(premiumSummaryHtml).toContain("Premium -&gt; Pro");
      expect(premiumSummaryHtml).toContain("already includes unlimited links");
      expect(premiumSummaryHtml).not.toContain("Free -&gt; Pro");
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
    expect(trackProPreviewInteracted({ preview: "custom_domain", surface: "dashboard" })).toBe(
      true,
    );
    expect(trackProPreviewInteracted({ preview: " CUSTOM_DOMAIN ", surface: " profile " })).toBe(
      true,
    );
    expect(trackProPreviewInteracted({ preview: "messaging", surface: "profile" })).toBe(true);
    expect(trackProPreviewInteracted({ preview: "social_proof", surface: "profile" })).toBe(true);

    const invalidInputs: unknown[] = [
      null,
      undefined,
      "bookings",
      { preview: "unknown", surface: "dashboard" },
      { preview: "bookings", surface: "pricing" },
      { preview: "studio.example.com", surface: "dashboard" },
      { preview: "https://studio.example.com", surface: "profile" },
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
      {
        event: PRO_PREVIEW_INTERACTED_EVENT,
        props: { preview: "custom_domain", surface: "dashboard" },
      },
      {
        event: PRO_PREVIEW_INTERACTED_EVENT,
        props: { preview: "custom_domain", surface: "profile" },
      },
      {
        event: PRO_PREVIEW_INTERACTED_EVENT,
        props: { preview: "messaging", surface: "profile" },
      },
      {
        event: PRO_PREVIEW_INTERACTED_EVENT,
        props: { preview: "social_proof", surface: "profile" },
      },
    ]);

    for (const entry of captured) {
      expect(Object.keys(entry.props ?? {}).sort()).toEqual(["preview", "surface"]);
    }
  });

  test("trackProSummaryBillingToggled captures strictly allowlisted 3-key payloads, strips extra PII keys, and rejects invalid/legacy/prototype inputs", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    expect(
      trackProSummaryBillingToggled({
        billingInterval: "month",
        currentPlan: "free",
        surface: "dashboard",
      }),
    ).toBe(true);
    expect(
      trackProSummaryBillingToggled({
        billingInterval: "  ANNUAL ",
        currentPlan: " PREMIUM ",
        surface: " DASHBOARD ",
      }),
    ).toBe(true);
    // Extra PII properties passed via loose cast must never be forwarded
    expect(
      trackProSummaryBillingToggled({
        billingInterval: "month",
        currentPlan: "premium",
        surface: "dashboard",
        email: "secret@example.com",
        handle: "alice_one",
        userId: "user_123",
      } as Parameters<typeof trackProSummaryBillingToggled>[0]),
    ).toBe(true);

    const inheritedProtoPayload = Object.create({
      billingInterval: "annual",
      currentPlan: "free",
      surface: "dashboard",
    });

    const invalidInputs: unknown[] = [
      null,
      undefined,
      "annual",
      ["annual", "free", "dashboard"],
      inheritedProtoPayload,
      { billingInterval: "yearly", currentPlan: "free", surface: "dashboard" },
      { billingInterval: "annual", currentPlan: "pro", surface: "dashboard" },
      { billingInterval: "annual", currentPlan: "promax", surface: "dashboard" },
      { billingInterval: "annual", currentPlan: "legacy", surface: "dashboard" },
      { billingInterval: "annual", currentPlan: "legacy_plan", surface: "dashboard" },
      { billingInterval: "annual", currentPlan: "free", surface: "profile" },
      { billingInterval: "annual", currentPlan: "free", surface: "pricing" },
      { billingInterval: "__proto__", currentPlan: "free", surface: "dashboard" },
      { billingInterval: "annual", currentPlan: "constructor", surface: "dashboard" },
      { billingInterval: "annual", currentPlan: "free", surface: "toString" },
      { billingInterval: "valueOf", currentPlan: "prototype", surface: "dashboard" },
      {
        billingInterval: { toString: () => "annual" },
        currentPlan: "free",
        surface: "dashboard",
      },
      { billingInterval: 12, currentPlan: "free", surface: "dashboard" },
    ];

    for (const bad of invalidInputs) {
      expect(
        trackProSummaryBillingToggled(bad as Parameters<typeof trackProSummaryBillingToggled>[0]),
        `Expected rejection for ${String(bad)}`,
      ).toBe(false);
    }

    expect(captured).toEqual([
      {
        event: PRO_SUMMARY_BILLING_TOGGLED_EVENT,
        props: { billing_interval: "month", current_plan: "free", surface: "dashboard" },
      },
      {
        event: PRO_SUMMARY_BILLING_TOGGLED_EVENT,
        props: { billing_interval: "annual", current_plan: "premium", surface: "dashboard" },
      },
      {
        event: PRO_SUMMARY_BILLING_TOGGLED_EVENT,
        props: { billing_interval: "month", current_plan: "premium", surface: "dashboard" },
      },
    ]);

    for (const entry of captured) {
      expect(Object.keys(entry.props ?? {}).sort()).toEqual([
        "billing_interval",
        "current_plan",
        "surface",
      ]);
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
    expect(dashboardSrc).toContain("DashboardProUnlockSummary");
    expect(dashboardSrc).toContain("useDashboardProUnlockSummary");
    expect(dashboardSrc).toContain('id="dashboard-custom-domain"');
    expect(dashboardSrc).toContain('surface="dashboard"');
    expect(dashboardSrc).toContain("handle={canonicalHandle}");
    expect(dashboardSrc).toContain("proUnlockSummary.isStorageHydrated");
    expect(dashboardSrc).toContain("shouldTrackUpsellImpression(proGateState)");
    expect((dashboardSrc.match(/\buseQuery\(/g) ?? []).length).toBe(3);

    const profileSrc = await Bun.file(`${rootDir}/app/[handle]/page.tsx`).text();
    expect(profileSrc).toContain("BookingProPreview");
    expect(profileSrc).toContain("MessagingProPreview");
    expect(profileSrc).toContain("SocialProofProPreview");
    expect(profileSrc).toContain('surface="profile"');
    expect(profileSrc).toContain("lg:col-span-3 min-w-0");
    expect(profileSrc).toContain("lg:col-span-9 min-w-0");
    expect(profileSrc).toContain("handle={canonicalHandle}");
    expect(profileSrc).toContain("shouldTrackUpsellImpression(gateState)");
    // Owner-only isolation: visitor-only LiveChatWidget must never import or render owner previews/upsells
    const liveChatSrc = await Bun.file(
      `${rootDir}/components/features/live-chat-widget.tsx`,
    ).text();
    expect(liveChatSrc).not.toContain("pro-upsell-previews");
    expect(liveChatSrc).not.toContain("FeatureGate");
    expect(liveChatSrc).not.toContain("UpgradeActionGroup");
    expect(liveChatSrc).not.toContain("trackProPreviewInteracted");

    const customDomainSrc = await Bun.file(
      `${rootDir}/components/features/custom-domain-card.tsx`,
    ).text();
    expect(customDomainSrc).toContain("CustomDomainProPreview");
    expect(customDomainSrc).toContain("shouldTrackUpsellImpression(gateState)");
    expect(customDomainSrc.indexOf("<CustomDomainProPreview")).toBeLessThan(
      customDomainSrc.indexOf("<form"),
    );

    const summaryUiSrc = await Bun.file(
      `${rootDir}/components/activation/dashboard-pro-unlock-summary.tsx`,
    ).text();
    expect(summaryUiSrc).not.toContain("convex");
    expect(summaryUiSrc).not.toContain("@clerk");
    expect(summaryUiSrc).not.toContain("TrackedCheckoutButton");
    expect(summaryUiSrc).not.toMatch(/\$[0-9]/);
    expect(summaryUiSrc).toContain("trackingEnabled = false");
    expect(summaryUiSrc).toContain("trackProSummaryBillingToggled");
    expect(summaryUiSrc).toContain("if (nextPeriod === billingPeriod) return;");
    expect(dashboardSrc).toContain("trackingEnabled={shouldTrackUpsellImpression(proGateState)}");

    const summaryHookSrc = await Bun.file(
      `${rootDir}/hooks/use-dashboard-pro-unlock-summary.ts`,
    ).text();
    expect(summaryHookSrc).not.toContain("useQuery");
    expect(summaryHookSrc).not.toContain("useEffectivePlan");
    expect(summaryHookSrc).toContain("hydrated?.userId === normalizedUserId");
    expect(summaryHookSrc).toContain("window.cancelAnimationFrame");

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

  test("disallowed utility routes (/login, /thanks, /account, /upload) export explicit noindex, nofollow metadata matching robots.ts", () => {
    const disallowedMetadataEntries = [
      { path: "/login", expectedTitle: "Sign In", metadata: loginMetadata },
      { path: "/thanks", expectedTitle: "Thank You", metadata: thanksMetadata },
      { path: "/account", expectedTitle: "Account", metadata: accountMetadata },
      { path: "/upload", expectedTitle: "Upload Avatar", metadata: uploadMetadata },
    ] as const;

    const robotsConfig = robots();
    const rules = Array.isArray(robotsConfig.rules) ? robotsConfig.rules : [robotsConfig.rules];
    const disallows = rules.flatMap((r) => (Array.isArray(r.disallow) ? r.disallow : []));

    for (const { path, expectedTitle, metadata } of disallowedMetadataEntries) {
      expect(metadata.title, `${path} title`).toBe(expectedTitle);
      expect(String(metadata.title), `${path} title no double brand`).not.toContain("GetAt.Me");
      const robotsMeta = metadata.robots as { index?: boolean; follow?: boolean } | undefined;
      expect(robotsMeta?.index, `${path} robots.index`).toBe(false);
      expect(robotsMeta?.follow, `${path} robots.follow`).toBe(false);

      const isDisallowedInRobots = disallows.some((rule) => {
        const cleanRule = rule.replace(/\$$/, "");
        return path === cleanRule || path.startsWith(`${cleanRule}/`);
      });
      expect(isDisallowedInRobots, `${path} must match app/robots.ts disallow`).toBe(true);
    }
  });
});
