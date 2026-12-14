import { beforeEach, describe, expect, test } from "bun:test";
import plans from "../.config/plans";
import {
  resetAnalyticsStateForTesting,
  setAnalyticsClientForTesting,
  trackCheckoutStarted,
  trackOnboardingCompleted,
  trackPricingViewed,
  trackProfileTractionPromptClicked,
  trackProfileTractionPromptDismissed,
  trackProfileTractionPromptViewed,
  type StorageLike,
} from "../lib/analytics";
import { LIMIT_UPSELL_SOURCES } from "../lib/limit-upsell";
import { PLAN_CATALOG, resolvePricingCardSelection } from "../lib/plans";
import {
  resolveClerkFrontendOrigin,
  resolvePricingSourceContext,
  shouldAutoScrollToProPlan,
} from "../lib/pricing-cta";
import {
  PROFILE_TRACTION_MIN_LINK_CLICKS,
  PROFILE_TRACTION_MIN_PAGE_VIEWS,
  PROFILE_TRACTION_PROMPT_EVENTS,
  PROFILE_TRACTION_PROMPT_SURFACE,
  PROFILE_TRACTION_PROMPT_TARGETS,
  PROFILE_TRACTION_PROMPT_UPSELL_SOURCE_BY_TARGET,
  markProfileTractionPromptDismissed,
  readProfileTractionPromptDismissed,
  resetProfileTractionPromptStateForTesting,
  resolveProfileTractionPromptState,
  resolveProfileTractionTriggerReason,
  type ProfileTractionPromptInput,
} from "../lib/profile-traction-prompt";

const rootDir = `${import.meta.dir}/..`;

function createMemoryStorage(options?: {
  throwOnGet?: boolean;
  throwOnSet?: boolean;
}): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem(key) {
      if (options?.throwOnGet) throw new Error("Storage read blocked");
      return map.get(key) ?? null;
    },
    setItem(key, value) {
      if (options?.throwOnSet) throw new Error("QuotaExceededError");
      map.set(key, value);
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

function encodeClerkHost(hostWithDollar: string): string {
  return Buffer.from(hostWithDollar, "utf8").toString("base64");
}

beforeEach(() => {
  resetAnalyticsStateForTesting();
  resetProfileTractionPromptStateForTesting();
});

describe("Pricing mobile upgrade flow: source context, preconnect origin, and Clerk switch period resolution", () => {
  test("resolvePricingSourceContext & shouldAutoScrollToProPlan match booking/analytics upsell sources and ignore untrusted values", () => {
    for (const source of [
      LIMIT_UPSELL_SOURCES.dashboardBooking,
      LIMIT_UPSELL_SOURCES.dashboardAnalytics,
      LIMIT_UPSELL_SOURCES.profileBooking,
      LIMIT_UPSELL_SOURCES.profileAnalytics,
    ]) {
      const ctx = resolvePricingSourceContext(source);
      expect(ctx).not.toBeNull();
      expect(ctx?.source).toBe(source);
      expect(ctx?.shouldAnchorPro).toBe(true);
      expect(ctx?.badge).not.toMatch(/\$\d/);
      expect(ctx?.jumpLabel).not.toMatch(/\$\d/);
      expect(shouldAutoScrollToProPlan(source)).toBe(true);
    }

    // Handles uppercase/whitespace and query-param array unwrapping
    expect(resolvePricingSourceContext("  DASHBOARD_BOOKING ")?.source).toBe("dashboard_booking");
    expect(resolvePricingSourceContext(["dashboard_analytics", "other"])?.source).toBe(
      "dashboard_analytics",
    );
    expect(shouldAutoScrollToProPlan(["profile_booking"])).toBe(true);

    // Rejects direct, SEO, unknown, and adversarial query strings
    for (const ignored of [
      null,
      undefined,
      "",
      "   ",
      "direct",
      "pricing_page",
      "compare_linktree",
      "dashboard_link_limit",
      "dashboard_booking_extra",
      "<script>alert(1)</script>",
      ["", "dashboard_booking"],
    ]) {
      expect(resolvePricingSourceContext(ignored)).toBeNull();
      expect(shouldAutoScrollToProPlan(ignored)).toBe(false);
    }
  });

  test("resolveClerkFrontendOrigin validates live/test publishable keys safely and rejects secrets or placeholders", () => {
    const liveKey = `pk_live_${encodeClerkHost("clerk.getat.me$").replace(/=+$/, "")}`;
    const testKey = `pk_test_${encodeClerkHost("hip-jawfish-10.clerk.accounts.dev$")}`;
    const urlSafeKey = `pk_live_${encodeClerkHost("clerk.getat.me$").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;

    expect(resolveClerkFrontendOrigin(liveKey)).toBe("https://clerk.getat.me");
    expect(resolveClerkFrontendOrigin(`  ${testKey}  `)).toBe(
      "https://hip-jawfish-10.clerk.accounts.dev",
    );
    expect(resolveClerkFrontendOrigin(urlSafeKey)).toBe("https://clerk.getat.me");

    // Must fail closed on secret keys, placeholder keys, IPs, local domains, missing '$', or URL injection
    const rejectedKeys = [
      null,
      undefined,
      "",
      "pk_test_Y2xlcmsuZ2V0YXQubWUuZXhhbXBsZSQ", // context/convex.tsx RFC 2606 placeholder
      `sk_live_${encodeClerkHost("clerk.getat.me$")}`,
      `sk_test_${encodeClerkHost("clerk.getat.me$")}`,
      `pk_live_${encodeClerkHost("clerk.getat.me")}`, // missing trailing $
      `pk_live_${encodeClerkHost("clerk.getat.me$$")}`, // double $
      `pk_live_${encodeClerkHost("https://clerk.getat.me$")}`, // scheme inside payload
      `pk_live_${encodeClerkHost("user@clerk.getat.me$")}`, // userinfo
      `pk_live_${encodeClerkHost("clerk.getat.me:8443$")}`, // port
      `pk_live_${encodeClerkHost("clerk.getat.me/path$")}`, // path
      `pk_live_${encodeClerkHost("127.0.0.1$")}`,
      `pk_live_${encodeClerkHost("localhost$")}`,
      `pk_live_${encodeClerkHost("app.localhost$")}`,
      `pk_live_${encodeClerkHost("clerk.test$")}`,
      `pk_live_${encodeClerkHost("clerk.invalid$")}`,
      `pk_live_${encodeClerkHost("clerk.local$")}`,
      `pk_live_${encodeClerkHost("clerk.internal$")}`,
      "pk_live_!!!invalid_base64!!!",
      "pk_live_a", // invalid base64 length mod 4 === 1
    ];

    for (const key of rejectedKeys) {
      expect(resolveClerkFrontendOrigin(key), `Key ${String(key)} must fail closed`).toBeNull();
    }
  });

  test("resolvePricingCardSelection honors live annualSwitchChecked even when fee period text is 'Month'", () => {
    // Live Clerk v5.59 DOM renders `.cl-pricingTableCardFeePeriod` as "Month" even when billed annually
    expect(
      resolvePricingCardSelection({
        classNames: ["cl-pricingTableCard", "cl-pricingTableCard__pro"],
        titleText: "Pro",
        periodText: "Month",
        annualSwitchChecked: true,
      }),
    ).toEqual({ planKey: "pro", planPeriod: "annual" });

    // Toggling the "Billed annually" switch OFF must resolve to "month" even though label text says "Billed annually"
    expect(
      resolvePricingCardSelection({
        classNames: ["cl-pricingTableCard", "cl-pricingTableCard__pro"],
        titleText: "Pro",
        periodText: "Billed annually",
        annualSwitchChecked: false,
      }),
    ).toEqual({ planKey: "pro", planPeriod: "month" });

    // When switch is absent (`null` / `undefined`), text fallback continues working cleanly
    expect(
      resolvePricingCardSelection({
        classNames: ["cl-pricingTableCard", "cl-pricingTableCard__permium"],
        titleText: "Permium",
        periodText: "Billed annually",
        annualSwitchChecked: null,
      }),
    ).toEqual({ planKey: "premium", planPeriod: "annual" });
  });

  test("pricing_viewed and checkout_started carry dashboard_booking and dashboard_analytics sources with exact annual/monthly pricing", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    for (const source of [
      LIMIT_UPSELL_SOURCES.dashboardBooking,
      LIMIT_UPSELL_SOURCES.dashboardAnalytics,
    ]) {
      trackPricingViewed({
        source,
        currentPlan: "free",
        isSignedIn: true,
      });
      trackCheckoutStarted({
        plan: "pro",
        planId: PLAN_CATALOG.pro.id,
        planPeriod: "annual",
        source,
        currentPlan: "free",
        isSignedIn: true,
        attemptId: `att_${source}`,
      });
    }

    expect(captured.map((e) => e.event)).toEqual([
      "pricing_viewed",
      "checkout_started",
      "pricing_viewed",
      "checkout_started",
    ]);
    expect(captured[0]?.props).toMatchObject({
      source: "dashboard_booking",
      current_plan: "free",
      is_signed_in: true,
    });
    expect(captured[1]?.props).toMatchObject({
      source: "dashboard_booking",
      plan: "pro",
      plan_id: plans.pro.id,
      plan_period: "annual",
      price: PLAN_CATALOG.pro.annualMonthlyPrice,
      price_display: plans.pro.price.annual,
    });
    expect(captured[2]?.props).toMatchObject({
      source: "dashboard_analytics",
      current_plan: "free",
      is_signed_in: true,
    });
    expect(captured[3]?.props).toMatchObject({
      source: "dashboard_analytics",
      plan: "pro",
      plan_id: plans.pro.id,
      plan_period: "annual",
      price: PLAN_CATALOG.pro.annualMonthlyPrice,
      price_display: plans.pro.price.annual,
    });
  });
});

describe("Owner-only /[handle] contextual traction prompt state machine & persistence", () => {
  function baseInput(
    overrides: Partial<ProfileTractionPromptInput> = {},
  ): ProfileTractionPromptInput {
    return {
      isOwner: true,
      isWaitingForOwnerAuth: false,
      isSignedIn: true,
      userId: "user_free_owner_1",
      effectivePlan: "free",
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: null,
      hasUnlimitedLinks: false,
      bypassGates: false,
      proGateState: { kind: "upsell" },
      shareNudgeActive: false,
      isShareNudgeStorageHydrated: true,
      pageViews: 5,
      linkClicks: 0,
      linkCount: 1,
      isStorageHydrated: true,
      isDismissed: false,
      ...overrides,
    };
  }

  test("activates strictly on pageViews >= 5 || linkClicks >= 1 with accurate triggerReason across 1..6 links", () => {
    expect(PROFILE_TRACTION_MIN_PAGE_VIEWS).toBe(5);
    expect(PROFILE_TRACTION_MIN_LINK_CLICKS).toBe(1);

    // Below both thresholds -> hidden
    expect(resolveProfileTractionPromptState(baseInput({ pageViews: 0, linkClicks: 0 }))).toEqual({
      kind: "hidden",
    });
    expect(resolveProfileTractionPromptState(baseInput({ pageViews: 4, linkClicks: 0 }))).toEqual({
      kind: "hidden",
    });

    // Views threshold met (pageViews >= 5, linkClicks === 0)
    expect(
      resolveProfileTractionPromptState(baseInput({ pageViews: 5, linkClicks: 0, linkCount: 1 })),
    ).toEqual({
      kind: "active",
      pageViews: 5,
      linkClicks: 0,
      linkCount: 1,
      triggerReason: "page_views",
    });

    // Clicks threshold met (pageViews < 5, linkClicks >= 1) — including 0 pageViews + 1 click
    expect(
      resolveProfileTractionPromptState(baseInput({ pageViews: 0, linkClicks: 1, linkCount: 2 })),
    ).toEqual({
      kind: "active",
      pageViews: 0,
      linkClicks: 1,
      linkCount: 2,
      triggerReason: "link_clicks",
    });

    // Both thresholds met
    expect(
      resolveProfileTractionPromptState(baseInput({ pageViews: 12, linkClicks: 3, linkCount: 3 })),
    ).toEqual({
      kind: "active",
      pageViews: 12,
      linkClicks: 3,
      linkCount: 3,
      triggerReason: "views_and_clicks",
    });

    expect(resolveProfileTractionTriggerReason(4, 0)).toBeNull();
  });

  test("fails closed on visitors, non-owners, pending auth, paid/legacy plans, 0 links, active share nudge, and partial/invalid metrics", () => {
    const blockedCases: Array<Partial<ProfileTractionPromptInput>> = [
      { isOwner: false },
      { isWaitingForOwnerAuth: true },
      { isSignedIn: false },
      { userId: null },
      { userId: "   " },
      { bypassGates: true },
      { effectivePlan: "premium" },
      { effectivePlan: "pro" },
      { effectivePlan: "promax" },
      { hasUnlimitedLinks: true },
      { activeLegacyPlan: "pro" },
      { activeLegacyPlan: "legacy" },
      { isPlanLoaded: false },
      { isLegacyPlanChecked: false },
      { proGateState: { kind: "unlocked" } },
      { proGateState: { kind: "legacy_plan" } },
      { proGateState: { kind: "loading" } },
      { shareNudgeActive: true },
      { isShareNudgeStorageHydrated: false },
      { isStorageHydrated: false },
      { isDismissed: true },
      { linkCount: 0 },
      { linkCount: null },
      { linkCount: -1 },
      { linkCount: 1.5 },
      // Strict dual-metric validation: BOTH pageViews and linkClicks must be valid non-negative integers
      { pageViews: null, linkClicks: 2 },
      { pageViews: 10, linkClicks: null },
      { pageViews: undefined, linkClicks: 1 },
      { pageViews: 10, linkClicks: Number.NaN },
      { pageViews: 5.5, linkClicks: 1 },
      { pageViews: 5, linkClicks: -1 },
      { pageViews: -1, linkClicks: 1 },
    ];

    for (const override of blockedCases) {
      expect(
        resolveProfileTractionPromptState(baseInput(override)),
        `Override ${JSON.stringify(override)} must stay hidden`,
      ).toEqual({ kind: "hidden" });
    }
  });

  test("dismissal persistence isolates userIds and cascades localStorage -> sessionStorage -> memory Set", () => {
    const local = createMemoryStorage();
    const session = createMemoryStorage();

    expect(readProfileTractionPromptDismissed("", local, session)).toBe(false);
    expect(readProfileTractionPromptDismissed("   ", local, session)).toBe(false);
    expect(readProfileTractionPromptDismissed("user_a", local, session)).toBe(false);

    markProfileTractionPromptDismissed("user_a", local, session);
    expect(readProfileTractionPromptDismissed("user_a", local, session)).toBe(true);
    expect(readProfileTractionPromptDismissed("user_b", local, session)).toBe(false);

    // Clear memory Set to verify localStorage persistence across reload
    resetProfileTractionPromptStateForTesting();
    expect(readProfileTractionPromptDismissed("user_a", local, session)).toBe(true);

    // localStorage throwing falls through cleanly to sessionStorage
    const brokenLocal = createMemoryStorage({ throwOnGet: true, throwOnSet: true });
    markProfileTractionPromptDismissed("user_b", brokenLocal, session);
    resetProfileTractionPromptStateForTesting();
    expect(readProfileTractionPromptDismissed("user_b", brokenLocal, session)).toBe(true);

    // All storage blocked falls through cleanly to memory Set
    const brokenSession = createMemoryStorage({ throwOnGet: true, throwOnSet: true });
    markProfileTractionPromptDismissed("user_c", brokenLocal, brokenSession);
    expect(readProfileTractionPromptDismissed("user_c", brokenLocal, brokenSession)).toBe(true);
  });
});

describe("Owner /[handle] traction prompt PostHog telemetry (zero PII, ordered funnel, defense-in-depth)", () => {
  test("emits zero-PII viewed, clicked, and dismissed events with ordered funnel guarantees and dedupe", () => {
    const events: Array<{ name: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (name, props) => events.push({ name, props }),
    });

    const local = createMemoryStorage();
    const session = createMemoryStorage();
    const t0 = 1_765_000_000_000;

    // Seed same-browser activation context to verify non-PII enrichment
    trackOnboardingCompleted({
      userId: "user_owner_1",
      isSignedIn: true,
      effectivePlan: "free",
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      wasReferred: true,
      bonusLinksEarned: 1,
      now: t0,
      storage: local,
      fallbackStorage: session,
    });
    events.length = 0;

    const base = {
      isOwner: true,
      userId: "user_owner_1",
      isSignedIn: true,
      effectivePlan: "free" as const,
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      pageViews: 7,
      linkClicks: 2,
      linkCount: 2,
      now: t0 + 90_000,
      storage: local,
      fallbackStorage: session,
    };

    // Invalid target is rejected BEFORE firing viewed
    expect(trackProfileTractionPromptClicked({ ...base, target: "unknown_target" })).toBe(false);
    expect(events).toHaveLength(0);

    // Valid bookings click fires viewed first (ordered funnel), then clicked
    expect(trackProfileTractionPromptClicked({ ...base, target: "bookings" })).toBe(true);
    // Subsequent analytics click does not duplicate viewed
    expect(trackProfileTractionPromptClicked({ ...base, target: "analytics" })).toBe(true);
    // Direct viewed call is deduplicated
    expect(trackProfileTractionPromptViewed(base)).toBe(false);
    // Dismiss emits once; second rapid click is deduplicated
    expect(trackProfileTractionPromptDismissed(base)).toBe(true);
    expect(trackProfileTractionPromptDismissed(base)).toBe(false);

    expect(events.map((e) => e.name)).toEqual([
      PROFILE_TRACTION_PROMPT_EVENTS.viewed,
      PROFILE_TRACTION_PROMPT_EVENTS.clicked,
      PROFILE_TRACTION_PROMPT_EVENTS.clicked,
      PROFILE_TRACTION_PROMPT_EVENTS.dismissed,
    ]);

    for (const evt of events) {
      expect(evt.props).toMatchObject({
        current_plan: "free",
        is_signed_in: true,
        surface: PROFILE_TRACTION_PROMPT_SURFACE,
        trigger_reason: "views_and_clicks",
        page_views: 7,
        link_clicks: 2,
        has_link_clicks: true,
        link_count: 2,
        seconds_since_onboarding: 90,
        was_referred: true,
      });
      // Strictly zero PII and zero source collision
      for (const forbidden of ["source", "handle", "url", "email", "name", "userId", "user_id"]) {
        expect(evt.props).not.toHaveProperty(forbidden);
      }
    }

    expect(events[1]?.props?.target).toBe("bookings");
    expect(events[1]?.props?.target_upsell_source).toBe(LIMIT_UPSELL_SOURCES.profileBooking);
    expect(events[2]?.props?.target).toBe("analytics");
    expect(events[2]?.props?.target_upsell_source).toBe(LIMIT_UPSELL_SOURCES.profileAnalytics);

    // Dismissing before viewport impression still emits viewed before dismissed for another user
    events.length = 0;
    expect(
      trackProfileTractionPromptDismissed({
        ...base,
        userId: "user_owner_2",
        pageViews: 0,
        linkClicks: 1,
      }),
    ).toBe(true);
    expect(events.map((e) => e.name)).toEqual([
      PROFILE_TRACTION_PROMPT_EVENTS.viewed,
      PROFILE_TRACTION_PROMPT_EVENTS.dismissed,
    ]);
    expect(events[0]?.props?.trigger_reason).toBe("link_clicks");
  });

  test("defense-in-depth blocks visitors, paid/legacy accounts, 0 links, and invalid/below-threshold metrics", () => {
    const events: Array<{ name: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (name, props) => events.push({ name, props }),
    });

    const base = {
      isOwner: true,
      userId: "user_owner_guard",
      isSignedIn: true,
      effectivePlan: "free" as const,
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: null as string | null,
      hasUnlimitedLinks: false,
      pageViews: 5,
      linkClicks: 0,
      linkCount: 1,
    };

    const blocked = [
      { ...base, isOwner: false },
      { ...base, effectivePlan: "premium" as const },
      { ...base, effectivePlan: "pro" as const },
      { ...base, effectivePlan: "promax" as const },
      { ...base, hasUnlimitedLinks: true },
      { ...base, activeLegacyPlan: "pro" },
      { ...base, activeLegacyPlan: "legacy" },
      { ...base, isPlanLoaded: false },
      { ...base, isLegacyPlanChecked: false },
      { ...base, linkCount: 0 },
      { ...base, pageViews: 4, linkClicks: 0 },
      { ...base, pageViews: -1, linkClicks: 2 },
      { ...base, pageViews: 6, linkClicks: -1 },
      { ...base, pageViews: 5.5, linkClicks: 0 },
      { ...base, pageViews: Number.NaN, linkClicks: 1 },
    ];

    for (const candidate of blocked) {
      expect(trackProfileTractionPromptViewed(candidate)).toBe(false);
      expect(trackProfileTractionPromptClicked({ ...candidate, target: "bookings" })).toBe(false);
      expect(trackProfileTractionPromptDismissed(candidate)).toBe(false);
    }
    expect(events).toHaveLength(0);
  });
});

describe("Structural contracts: static /pricing, dual preconnect, 9-theme a11y contrast & owner-only wiring", () => {
  test("app/pricing/page.tsx stays static with dual preconnect, accessible headings, and zero-CLS hero Suspense slots", async () => {
    const pricingPageSrc = await Bun.file(`${rootDir}/app/pricing/page.tsx`).text();
    const pricingClientSrc = await Bun.file(
      `${rootDir}/components/pricing/pricing-page-client.tsx`,
    ).text();
    const pricingCtaSrc = await Bun.file(`${rootDir}/lib/pricing-cta.ts`).text();

    // Static page (no dynamic searchParams prop) + dual Clerk preconnect (anonymous + credentialed)
    expect(pricingPageSrc).not.toContain("searchParams");
    expect(pricingPageSrc).toContain("resolveClerkFrontendOrigin");
    expect(pricingPageSrc).toContain('rel="preconnect" href={clerkOrigin} crossOrigin="anonymous"');
    expect(pricingPageSrc).toContain('rel="preconnect" href={clerkOrigin} />');
    expect(pricingPageSrc).toContain('rel="dns-prefetch" href={clerkOrigin} />');
    expect(pricingPageSrc).toContain("<PricingHeroSourceHeader />");
    expect(pricingPageSrc).toContain("<PricingHeroSourceHeaderFallback />");
    expect(pricingPageSrc).toContain('id="subscription-plans-heading"');
    expect(pricingPageSrc).toContain("motion-safe:animate-fade-in-up");

    // Pure lib/pricing-cta.ts (zero @/ aliases, zero posthog-js, zero Buffer)
    expect(pricingCtaSrc).not.toContain('"@/');
    expect(pricingCtaSrc).not.toContain("'@/");
    expect(pricingCtaSrc).not.toContain("posthog");
    expect(pricingCtaSrc).not.toContain("Buffer.");

    // Client pricing protections: legacy-safe PricingViewTracker, switch detection, rAF auto-scroll, 44px touch targets
    expect(pricingClientSrc).toContain("if (!isPlanLoaded || !isLegacyPlanChecked) return;");
    expect(pricingClientSrc).toContain("trackedSourceRef");
    expect(pricingClientSrc).toContain("readAnnualBillingSwitchState");
    expect(pricingClientSrc).toContain("annualSwitchChecked");
    expect(pricingClientSrc).toContain("scroll-mt-[84px]");
    expect(pricingClientSrc).toContain("userCancelledScrollRef");
    expect(pricingClientSrc).toContain('"Tab"');
    expect(pricingClientSrc).toContain('!hasPlanAccess(effectivePlan, "pro")');
    expect(pricingClientSrc).toContain("min-h-11 min-w-11");
    expect(pricingClientSrc).toContain("w-full sm:w-fit sm:ml-auto");
    expect(pricingClientSrc).toContain("PRO_PLAN_ANCHOR_ID");
  });

  test("ProfileTractionPrompt, hook, ProfilePage wiring, and PostHog docs satisfy 9-theme a11y, zero-PII, and isolation contracts", async () => {
    const libSrc = await Bun.file(`${rootDir}/lib/profile-traction-prompt.ts`).text();
    const hookSrc = await Bun.file(`${rootDir}/hooks/use-profile-traction-prompt.ts`).text();
    const compSrc = await Bun.file(
      `${rootDir}/components/activation/profile-traction-prompt.tsx`,
    ).text();
    const loaderSrc = await Bun.file(
      `${rootDir}/components/activation/owner-basic-analytics-loader.tsx`,
    ).text();
    const profileSrc = await Bun.file(`${rootDir}/app/[handle]/page.tsx`).text();
    const docMd = await Bun.file(`${rootDir}/docs/posthog/free-activation-funnel.md`).text();

    // Pure lib
    expect(libSrc).not.toContain('"@/');
    expect(libSrc).not.toContain("'@/");
    expect(libSrc).not.toMatch(/from\s+["'](react|convex|next)/);

    // Hook safety
    expect(hookSrc).toContain("hydrated?.userId === normalizedUserId");
    expect(hookSrc).toContain("window.cancelAnimationFrame");
    expect(hookSrc).toContain("preventScroll: true");

    // 9-theme WCAG AA contrast, zero price literals, zero checkout CTA, 44px touch targets
    expect(compSrc).toContain("useViewportImpression");
    expect(compSrc).toContain("text-card-foreground");
    expect(compSrc).toContain("text-emerald-300");
    expect(compSrc).toContain("focus-visible:ring-foreground");
    expect(compSrc).toContain("min-h-11 min-w-11");
    expect(compSrc).toContain("whitespace-normal");
    expect(compSrc).toContain("tabular-nums");
    expect(compSrc).not.toContain("text-muted-foreground");
    expect(compSrc).not.toContain("TrackedCheckoutButton");
    expect(compSrc).not.toContain("aria-live");
    expect(compSrc).not.toMatch(/\$\d/);

    // Owner-scoped metrics + smart Convex subscription gating + landmark ARIA on #add-link
    expect(loaderSrc).toContain("readonly userId: string;");
    expect(profileSrc).toContain("scopedOwnerAnalytics");
    expect(profileSrc).toContain("useProfileTractionPrompt");
    expect(profileSrc).toContain("<ProfileTractionPrompt");
    expect(profileSrc).toContain('role="region"');
    expect(profileSrc).toContain('aria-label="Manage links"');
    expect(profileSrc).toContain(
      'hideProFeatureLinks={profileTractionPrompt.state.kind === "active"}',
    );

    // PostHog documentation covers all 3 events and closed targets
    expect(docMd).toContain(PROFILE_TRACTION_PROMPT_EVENTS.viewed);
    expect(docMd).toContain(PROFILE_TRACTION_PROMPT_EVENTS.clicked);
    expect(docMd).toContain(PROFILE_TRACTION_PROMPT_EVENTS.dismissed);
    for (const target of PROFILE_TRACTION_PROMPT_TARGETS) {
      expect(docMd).toContain(`"${target}"`);
      expect(PROFILE_TRACTION_PROMPT_UPSELL_SOURCE_BY_TARGET[target]).toBeTruthy();
    }
  });
});
