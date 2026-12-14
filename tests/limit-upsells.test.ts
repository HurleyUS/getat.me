import { afterEach, describe, expect, test } from "bun:test";
import plans from "../.config/plans";
import {
  createCheckoutAttempt,
  evaluateUpgradedConversion,
  resetAnalyticsStateForTesting,
  setAnalyticsClientForTesting,
  trackCheckoutStarted,
  trackPricingViewed,
  trackSubscribed,
  trackUpsellViewed,
  type StorageLike,
} from "../lib/analytics";
import {
  LIMIT_UPSELL_SOURCES,
  formatLegacyPlanLabel,
  resolveLegacyUpgradeActionState,
  resolveLinkLimitUpsellState,
  resolveUpsellGateState,
  shouldTrackUpsellImpression,
} from "../lib/limit-upsell";
import { PLAN_CATALOG } from "../lib/plans";

const rootDir = `${import.meta.dir}/..`;

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

afterEach(() => {
  resetAnalyticsStateForTesting();
});

describe("Limit upsell & legacy Stripe state machines", () => {
  test("resolveUpsellGateState unlocks entitled tiers first, fails closed while loading, and blocks legacy double-subscribe", () => {
    // Dev bypass unlocks immediately
    expect(
      resolveUpsellGateState({
        requiredPlan: "pro",
        effectivePlan: "free",
        isPlanLoaded: false,
        isLegacyPlanChecked: false,
        bypassGates: true,
      }),
    ).toEqual({ kind: "unlocked" });

    // Waiting on initial plan load fails closed
    expect(
      resolveUpsellGateState({
        requiredPlan: "pro",
        effectivePlan: "free",
        isPlanLoaded: false,
        isLegacyPlanChecked: false,
      }),
    ).toEqual({ kind: "loading" });

    // Clerk Pro stays unlocked on Pro gate even if Convex legacy check lags
    expect(
      resolveUpsellGateState({
        requiredPlan: "pro",
        effectivePlan: "pro",
        isPlanLoaded: true,
        isLegacyPlanChecked: false,
      }),
    ).toEqual({ kind: "unlocked" });

    // Legacy Stripe Pro stays unlocked on Pro features, but gets legacy_plan on ProMax gates
    expect(
      resolveUpsellGateState({
        requiredPlan: "pro",
        effectivePlan: "pro",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan: "pro",
      }),
    ).toEqual({ kind: "unlocked" });

    const legacyProOnProMax = resolveUpsellGateState({
      requiredPlan: "promax",
      effectivePlan: "pro",
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: "pro",
    });
    expect(legacyProOnProMax).toEqual({ kind: "legacy_plan", legacyPlan: "pro" });
    expect(shouldTrackUpsellImpression(legacyProOnProMax)).toBe(false);

    // Legacy Stripe Premium (including historical permium slug) on Pro gate -> legacy_plan
    const legacyPremiumOnPro = resolveUpsellGateState({
      requiredPlan: "pro",
      effectivePlan: "premium",
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: "permium",
    });
    expect(legacyPremiumOnPro).toEqual({ kind: "legacy_plan", legacyPlan: "premium" });
    expect(shouldTrackUpsellImpression(legacyPremiumOnPro)).toBe(false);

    // Unmapped active legacy Stripe sentinel fails closed without escalating access
    const unmappedLegacyOnPro = resolveUpsellGateState({
      requiredPlan: "pro",
      effectivePlan: "free",
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: "legacy",
    });
    expect(unmappedLegacyOnPro).toEqual({ kind: "legacy_plan", legacyPlan: null });
    expect(shouldTrackUpsellImpression(unmappedLegacyOnPro)).toBe(false);

    // Non-entitled user with isPlanLoaded=true but isLegacyPlanChecked=false MUST fail closed
    const uncheckedFree = resolveUpsellGateState({
      requiredPlan: "pro",
      effectivePlan: "free",
      isPlanLoaded: true,
      isLegacyPlanChecked: false,
      activeLegacyPlan: null,
    });
    expect(uncheckedFree).toEqual({ kind: "loading" });
    expect(shouldTrackUpsellImpression(uncheckedFree)).toBe(false);

    // Confirmed non-legacy Free & Premium (including whitespace/"FREE" legacy value) get upsell
    for (const activeLegacyPlan of [null, undefined, "", "   ", "  FREE  "]) {
      const state = resolveUpsellGateState({
        requiredPlan: "pro",
        effectivePlan: "free",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan,
      });
      expect(state).toEqual({ kind: "upsell" });
      expect(shouldTrackUpsellImpression(state)).toBe(true);
    }
  });

  test("resolveLinkLimitUpsellState enforces threshold, maxExclusive, bonus caps, downgraded accounts, and legacy guard", () => {
    // Approaching nudge (threshold = limit - 1, maxExclusive = limit) never collides with hard limit
    for (const freeLinkLimit of [3, 4, 5, 6]) {
      expect(
        resolveLinkLimitUpsellState({
          linkCount: freeLinkLimit - 2,
          threshold: freeLinkLimit - 1,
          maxExclusive: freeLinkLimit,
          hasUnlimitedLinks: false,
          isPlanLoaded: true,
          isLegacyPlanChecked: true,
          activeLegacyPlan: null,
        }),
      ).toEqual({ kind: "hidden" });

      const approaching = resolveLinkLimitUpsellState({
        linkCount: freeLinkLimit - 1,
        threshold: freeLinkLimit - 1,
        maxExclusive: freeLinkLimit,
        hasUnlimitedLinks: false,
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan: null,
      });
      expect(approaching).toEqual({ kind: "upsell" });
      expect(shouldTrackUpsellImpression(approaching)).toBe(true);

      // At hard limit -> approaching hides while hard limit shows
      expect(
        resolveLinkLimitUpsellState({
          linkCount: freeLinkLimit,
          threshold: freeLinkLimit - 1,
          maxExclusive: freeLinkLimit,
          hasUnlimitedLinks: false,
          isPlanLoaded: true,
          isLegacyPlanChecked: true,
          activeLegacyPlan: null,
        }),
      ).toEqual({ kind: "hidden" });

      expect(
        resolveLinkLimitUpsellState({
          linkCount: freeLinkLimit,
          threshold: freeLinkLimit,
          hasUnlimitedLinks: false,
          isPlanLoaded: true,
          isLegacyPlanChecked: true,
          activeLegacyPlan: null,
        }),
      ).toEqual({ kind: "upsell" });
    }

    // Downgraded Free user over cap (5/3 links) shows hard limit upsell cleanly
    expect(
      resolveLinkLimitUpsellState({
        linkCount: 5,
        threshold: 3,
        hasUnlimitedLinks: false,
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan: null,
      }),
    ).toEqual({ kind: "upsell" });

    // Unlimited links (Premium/Pro/ProMax) always hides
    expect(
      resolveLinkLimitUpsellState({
        linkCount: 10,
        threshold: 3,
        hasUnlimitedLinks: true,
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan: null,
      }),
    ).toEqual({ kind: "hidden" });

    // Unchecked legacy fails closed into loading
    expect(
      resolveLinkLimitUpsellState({
        linkCount: 3,
        threshold: 3,
        hasUnlimitedLinks: false,
        isPlanLoaded: true,
        isLegacyPlanChecked: false,
        activeLegacyPlan: null,
      }),
    ).toEqual({ kind: "loading" });

    // Unmapped active legacy payer at 3/3 links gets legacy_plan and suppresses upsell_viewed
    const legacyAtLimit = resolveLinkLimitUpsellState({
      linkCount: 3,
      threshold: 3,
      hasUnlimitedLinks: false,
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: "legacy",
    });
    expect(legacyAtLimit).toEqual({ kind: "legacy_plan", legacyPlan: null });
    expect(shouldTrackUpsellImpression(legacyAtLimit)).toBe(false);
  });

  test("resolveLegacyUpgradeActionState and formatLegacyPlanLabel never mislabel legacy subscriptions as Free", () => {
    expect(
      resolveLegacyUpgradeActionState({
        isPlanLoaded: true,
        isLegacyPlanChecked: false,
        activeLegacyPlan: null,
      }),
    ).toEqual({ kind: "loading" });

    expect(
      resolveLegacyUpgradeActionState({
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan: "legacy",
      }),
    ).toEqual({ kind: "legacy_plan", legacyPlan: null });

    expect(
      resolveLegacyUpgradeActionState({
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan: "  free  ",
      }),
    ).toEqual({ kind: "upsell" });

    expect(formatLegacyPlanLabel("premium")).toBe("Premium (Legacy)");
    expect(formatLegacyPlanLabel("pro", true)).toBe("Pro (Legacy)");
    expect(formatLegacyPlanLabel("promax")).toBe("ProMax (Legacy)");
    expect(formatLegacyPlanLabel(null)).toBe("Legacy Subscription");
    expect(formatLegacyPlanLabel(null, true)).toBe("Legacy");
  });
});

describe("End-to-end funnel attribution across all 9 Free-to-Pro limit sources", () => {
  const allLimitSources = Object.values(LIMIT_UPSELL_SOURCES);

  test("all 9 limit sources emit consistent direct-checkout 3-step funnels with Clerk Billing prices and /upgraded deduplication", () => {
    expect(allLimitSources).toHaveLength(9);
    const now = Date.UTC(2026, 11, 14, 12, 0, 0);

    for (const source of allLimitSources) {
      resetAnalyticsStateForTesting();
      const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
      setAnalyticsClientForTesting({
        capture: (event, props) => captured.push({ event, props }),
      });

      const dedupeStorage = createMemoryStorage();
      const pendingStorage = createMemoryStorage();
      const attemptId = `att_${source}`;

      trackUpsellViewed({
        surface: source,
        requiredPlan: "pro",
        currentPlan: "free",
        isSignedIn: true,
      });
      const pending = createCheckoutAttempt({
        attemptId,
        userId: "user_free_1",
        targetPlan: "pro",
        planPeriod: "annual",
        previousPlan: "free",
        source,
        now,
        storage: pendingStorage,
      });
      trackCheckoutStarted({
        plan: "pro",
        planId: PLAN_CATALOG.pro.id,
        planPeriod: "annual",
        source,
        currentPlan: "free",
        isSignedIn: true,
        attemptId,
      });

      expect(
        trackSubscribed({
          plan: "pro",
          planId: PLAN_CATALOG.pro.id,
          planPeriod: "annual",
          source,
          previousPlan: "free",
          userId: "user_free_1",
          attemptId,
          storage: dedupeStorage,
          pendingStorage,
        }),
      ).toBe(true);

      const decision = evaluateUpgradedConversion({
        userId: "user_free_1",
        confirmedPlan: "pro",
        expectedPlanParam: "pro",
        queryPeriod: "annual",
        querySource: source,
        queryAttempt: attemptId,
        pendingCheckout: pending,
        activeSubscriptionItem: {
          id: `csubi_${source}`,
          planKey: "pro",
          planId: plans.pro.id,
          planPeriod: "annual",
          createdAtMs: now + 2000,
        },
        now: now + 4000,
      });
      expect(decision.shouldTrack).toBe(true);
      expect(decision.source).toBe(source);
      expect(
        trackSubscribed({
          plan: decision.confirmedPaidPlan!,
          planId: decision.planId,
          planPeriod: decision.planPeriod,
          source: decision.source,
          previousPlan: decision.previousPlan,
          userId: "user_free_1",
          attemptId: decision.attemptId,
          subscriptionItemId: decision.subscriptionItemId,
          storage: dedupeStorage,
          pendingStorage,
        }),
      ).toBe(false);

      expect(captured.map((e) => e.event)).toEqual([
        "upsell_viewed",
        "checkout_started",
        "subscribed",
      ]);
      expect(captured.every((e) => e.props?.source === source)).toBe(true);
      expect(captured[0]?.props?.surface).toBe(source);
      expect(captured[0]?.props?.is_signed_in).toBe(true);
      expect(captured[1]?.props?.price).toBe(PLAN_CATALOG.pro.annualMonthlyPrice);
      expect(captured[1]?.props?.price_display).toBe(plans.pro.price.annual);
      expect(captured[2]?.props?.price).toBe(PLAN_CATALOG.pro.annualMonthlyPrice);
      expect(captured[2]?.props?.plan_id).toBe(plans.pro.id);
    }
  });

  test("all 9 limit sources emit consistent 4-step (/pricing?source=) funnels", () => {
    for (const source of allLimitSources) {
      resetAnalyticsStateForTesting();
      const events: Array<{ event: string; props?: Record<string, unknown> }> = [];
      setAnalyticsClientForTesting({
        capture: (event, props) => events.push({ event, props }),
      });

      trackUpsellViewed({
        surface: source,
        requiredPlan: "pro",
        currentPlan: "free",
        isSignedIn: true,
      });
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
        attemptId: `att_pricing_${source}`,
      });
      expect(
        trackSubscribed({
          plan: "pro",
          planId: PLAN_CATALOG.pro.id,
          planPeriod: "annual",
          source,
          previousPlan: "free",
          userId: "user_free_2",
          attemptId: `att_pricing_${source}`,
          storage: createMemoryStorage(),
          pendingStorage: createMemoryStorage(),
        }),
      ).toBe(true);

      expect(events.map((e) => e.event)).toEqual([
        "upsell_viewed",
        "pricing_viewed",
        "checkout_started",
        "subscribed",
      ]);
      expect(events.every((e) => e.props?.source === source)).toBe(true);
    }
  });
});

describe("Structural legacy-guard invariants, wrapper plumbing, and PostHog dashboard contract", () => {
  test("every TrackedCheckoutButton call site across app/ and components/ is in the guarded allowlist", async () => {
    const files = [
      ...Array.from(new Bun.Glob("**/*.{ts,tsx}").scanSync({ cwd: `${rootDir}/app` })).map(
        (f) => `app/${f}`,
      ),
      ...Array.from(new Bun.Glob("**/*.{ts,tsx}").scanSync({ cwd: `${rootDir}/components` })).map(
        (f) => `components/${f}`,
      ),
    ];

    const checkoutOccurrences: Record<string, number> = {};
    for (const relPath of files) {
      const src = await Bun.file(`${rootDir}/${relPath}`).text();
      const importsCheckout = src.includes("tracked-checkout-button");
      const tagMatches = src.match(/<(?:Lazy)?TrackedCheckoutButton\b/g) ?? [];
      if (importsCheckout || tagMatches.length > 0) {
        checkoutOccurrences[relPath] = tagMatches.length;
      }
    }

    // Strict allowlist: every file rendering TrackedCheckoutButton must guard against activeLegacyPlan
    expect(checkoutOccurrences).toEqual({
      "components/billing/upgrade-action-group.tsx": 1,
      "components/forms/user/plan-info.tsx": 1,
      "components/pricing/pricing-page-client.tsx": 1,
      "components/seo/seo-conversion-cta.tsx": 1,
    });

    // Verify each allowlisted caller enforces legacy gating
    const upgradeActionSrc = await Bun.file(
      `${rootDir}/components/billing/upgrade-action-group.tsx`,
    ).text();
    expect(upgradeActionSrc).toContain('state.kind === "legacy_plan"');

    const planInfoSrc = await Bun.file(`${rootDir}/components/forms/user/plan-info.tsx`).text();
    expect(planInfoSrc).toContain("resolveLegacyUpgradeActionState");
    expect(planInfoSrc).toContain('actionState.kind === "upsell"');
    expect(planInfoSrc).toContain('actionState.kind === "legacy_plan"');
    expect(planInfoSrc).toContain("useResolvedEffectivePlan");

    const pricingSrc = await Bun.file(
      `${rootDir}/components/pricing/pricing-page-client.tsx`,
    ).text();
    expect(pricingSrc).toContain("resolvePricingBottomCtaState");
    expect(pricingSrc).toContain("resolvePricingTableState");

    const seoCtaSrc = await Bun.file(`${rootDir}/components/seo/seo-conversion-cta.tsx`).text();
    expect(seoCtaSrc).toContain("hasActiveLegacySubscription");
    expect(seoCtaSrc).toContain("isLegacyPlanChecked");
  });

  test("all self-sufficient upsell components use atomic useResolvedEffectivePlan and all wrappers forward legacy props", async () => {
    const effectivePlanHookSrc = await Bun.file(`${rootDir}/hooks/use-effective-plan.ts`).text();
    expect(effectivePlanHookSrc).toContain("useResolvedEffectivePlan");
    expect(effectivePlanHookSrc).toContain("isLegacyPlanChecked !== undefined");
    expect(effectivePlanHookSrc).toContain("activeLegacyPlan !== undefined");

    for (const relPath of [
      "components/features/feature-gate.tsx",
      "components/features/custom-domain-card.tsx",
      "components/forms/user/limit-banner.tsx",
      "components/forms/user/plan-info.tsx",
    ]) {
      const src = await Bun.file(`${rootDir}/${relPath}`).text();
      expect(src, `${relPath} must use atomic useResolvedEffectivePlan`).toContain(
        "useResolvedEffectivePlan",
      );
    }

    for (const wrapper of [
      "components/features/pro-features.tsx",
      "components/features/promax-features.tsx",
      "components/features/booking-section.tsx",
      "components/features/booking-widget.tsx",
      "components/features/home-post-composer.tsx",
      "components/features/invite-friends-card.tsx",
    ]) {
      const src = await Bun.file(`${rootDir}/${wrapper}`).text();
      expect(src, `${wrapper} must forward activeLegacyPlan`).toContain("activeLegacyPlan");
      expect(src, `${wrapper} must forward isLegacyPlanChecked`).toContain("isLegacyPlanChecked");
    }

    // Dashboard & profile pages wire all 9 canonical limit sources and never leave dashboard_quick_action_links orphaned
    const dashboardSrc = await Bun.file(`${rootDir}/app/[handle]/dashboard/page.tsx`).text();
    const profileSrc = await Bun.file(`${rootDir}/app/[handle]/page.tsx`).text();
    const limitBannerSrc = await Bun.file(
      `${rootDir}/components/forms/user/limit-banner.tsx`,
    ).text();
    const proFeaturesSrc = await Bun.file(`${rootDir}/components/features/pro-features.tsx`).text();

    expect(dashboardSrc).not.toContain("dashboard_quick_action_links");
    expect(dashboardSrc).toContain("LIMIT_UPSELL_SOURCES.dashboardLinkLimit");
    expect(dashboardSrc).toContain("LIMIT_UPSELL_SOURCES.dashboardAnalytics");
    expect(dashboardSrc).toContain("LIMIT_UPSELL_SOURCES.dashboardCustomDomain");
    expect(dashboardSrc).toContain("LIMIT_UPSELL_SOURCES.dashboardBooking");
    expect(dashboardSrc).toContain("footerUpsellRef");
    expect(dashboardSrc).toContain("dashboard-booking-upsell");
    expect(dashboardSrc).toContain("dashboard-analytics-upsell");

    expect(profileSrc).toContain("LIMIT_UPSELL_SOURCES.profileLinksApproaching");
    expect(profileSrc).toContain("LIMIT_UPSELL_SOURCES.profileCustomDomain");
    expect(profileSrc).toContain("LIMIT_UPSELL_SOURCES.profileBooking");
    expect(profileSrc).toContain("approachingLinksRef");

    expect(limitBannerSrc).toContain("LIMIT_UPSELL_SOURCES.limitBannerLinks");
    expect(proFeaturesSrc).toContain("LIMIT_UPSELL_SOURCES.profileAnalytics");
  });

  test("PostHog dashboard JSON limitUpsellSourcePattern matches all 9 canonical sources and rejects non-limit sources", async () => {
    const raw = await Bun.file(
      `${rootDir}/docs/posthog/seo-conversion-funnel.dashboard.json`,
    ).text();
    const dashboard = JSON.parse(raw) as { limitUpsellSourcePattern: string };

    const allLimitSources = Object.values(LIMIT_UPSELL_SOURCES);
    const expectedPattern = `^(${allLimitSources.join("|")})$`;
    expect(dashboard.limitUpsellSourcePattern).toBe(expectedPattern);
    expect(dashboard.limitUpsellSourcePattern.startsWith("^")).toBe(true);
    expect(dashboard.limitUpsellSourcePattern.endsWith("$")).toBe(true);

    const regex = new RegExp(dashboard.limitUpsellSourcePattern);
    expect(allLimitSources.every((s) => regex.test(s))).toBe(true);

    const rejected = [
      "compare_linktree",
      "use_case_consultants",
      "template_consultant_booking",
      "dashboard_footer_cta",
      "dashboard_plan_card",
      "dashboard_quick_action_links",
      "booking_custom_availability",
      "profile_plan_info",
      "direct",
      "pricing_page",
      "foo_dashboard_analytics",
      "dashboard_analytics_extra",
      "",
    ];
    expect(rejected.every((s) => !regex.test(s))).toBe(true);
  });

  test("PostHog dashboard JSON & markdown define all 4 limit-upsell tiles with all_events attribution", async () => {
    const raw = await Bun.file(
      `${rootDir}/docs/posthog/seo-conversion-funnel.dashboard.json`,
    ).text();
    const dashboard = JSON.parse(raw) as {
      limitUpsellSourcePattern: string;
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
              properties?: Array<Record<string, unknown>>;
            }>;
            funnelsFilter?: {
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

    const allLimitSources = Object.values(LIMIT_UPSELL_SOURCES);
    const bySlug = new Map(dashboard.insights.map((i) => [i.slug, i]));
    const fourStep = bySlug.get("limit-upsell-funnel-by-source-4-step");
    const allPathThreeStep = bySlug.get("limit-upsell-direct-checkout-funnel-by-source");
    const byLimitType = bySlug.get("limit-upsell-funnel-by-limit-type");
    const subscribedTrend = bySlug.get("limit-upsell-subscribed-trend-by-source");

    expect(fourStep?.query.source.series.map((s) => s.event)).toEqual([
      "upsell_viewed",
      "pricing_viewed",
      "checkout_started",
      "subscribed",
    ]);
    expect(allPathThreeStep?.query.source.series.map((s) => s.event)).toEqual([
      "upsell_viewed",
      "checkout_started",
      "subscribed",
    ]);
    expect(byLimitType?.query.source.series.map((s) => s.event)).toEqual([
      "upsell_viewed",
      "checkout_started",
      "subscribed",
    ]);

    for (const tile of [fourStep, allPathThreeStep, byLimitType]) {
      expect(tile?.query.kind).toBe("InsightVizNode");
      expect(tile?.query.source.kind).toBe("FunnelsQuery");
      expect(tile?.query.source.funnelsFilter?.funnelOrderType).toBe("ordered");
      expect(tile?.query.source.funnelsFilter?.breakdownAttributionType).toBe("all_events");
      expect(tile?.query.source.funnelsFilter?.breakdownAttributionValue).toBeUndefined();
      expect(tile?.query.source.breakdownFilter?.breakdown_type).toBe("hogql");
      expect(String(tile?.query.source.series[0]?.properties?.[0]?.key ?? "")).toContain(
        dashboard.limitUpsellSourcePattern,
      );
    }

    const limitTypeBreakdown = byLimitType?.query.source.breakdownFilter?.breakdown ?? "";
    expect(allLimitSources.every((s) => limitTypeBreakdown.includes(`'${s}'`))).toBe(true);
    expect(
      ["'links'", "'analytics'", "'custom_domain'", "'booking'"].every((cat) =>
        limitTypeBreakdown.includes(cat),
      ),
    ).toBe(true);

    expect(subscribedTrend?.query.kind).toBe("InsightVizNode");
    expect(subscribedTrend?.query.source.kind).toBe("TrendsQuery");
    expect(subscribedTrend?.query.source.interval).toBe("week");
    expect(subscribedTrend?.query.source.series[0]?.event).toBe("subscribed");
    expect(subscribedTrend?.query.source.series[0]?.math).toBe("dau");
    expect(subscribedTrend?.query.source.series[0]?.properties?.[0]?.value).toBe(
      dashboard.limitUpsellSourcePattern,
    );

    const docMd = await Bun.file(`${rootDir}/docs/posthog/seo-conversion-funnel.md`).text();
    expect(
      [dashboard.limitUpsellSourcePattern, "all_events", ...allLimitSources].every((token) =>
        docMd.includes(token),
      ),
    ).toBe(true);
  });

  test("lib/limit-upsell.ts stays pure (no @/ aliases and no react/convex/next imports)", async () => {
    const src = await Bun.file(`${rootDir}/lib/limit-upsell.ts`).text();
    expect(src).not.toContain('"@/');
    expect(src).not.toContain("'@/");
    expect(src).not.toMatch(/from\s+["'](react|convex|next)/);
  });
});
