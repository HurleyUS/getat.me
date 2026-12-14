import { afterEach, describe, expect, test } from "bun:test";
import {
  resetAnalyticsStateForTesting,
  setAnalyticsClientForTesting,
  trackFirstViewMilestoneClicked,
  trackFirstViewMilestoneViewed,
  trackOnboardingCompleted,
  type StorageLike,
} from "../lib/analytics";
import {
  FIRST_VIEW_MILESTONE_EVENTS,
  FIRST_VIEW_MILESTONE_SURFACE,
  FIRST_VIEW_MILESTONE_TARGETS,
  FIRST_VIEW_MILESTONE_UPSELL_SOURCE_BY_TARGET,
  markFirstViewMilestoneDismissed,
  readFirstViewMilestoneDismissed,
  resetFirstViewMilestoneStateForTesting,
  resolveFirstViewMilestoneState,
  type FirstViewMilestoneInput,
} from "../lib/first-view-milestone";
import { LIMIT_UPSELL_SOURCES, resolveUpsellGateState } from "../lib/limit-upsell";

const rootDir = `${import.meta.dir}/..`;

function createMemoryStorage(): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

function createThrowingStorage(mode: "all" | "set-only" = "all"): StorageLike {
  return {
    getItem: () => {
      if (mode === "all") throw new Error("SecurityError: storage blocked");
      return null;
    },
    setItem: () => {
      throw new Error("QuotaExceededError: Safari Private Mode");
    },
    removeItem: () => {
      if (mode === "all") throw new Error("SecurityError: storage blocked");
    },
  };
}

function makeBaseInput(overrides: Partial<FirstViewMilestoneInput> = {}): FirstViewMilestoneInput {
  return {
    isOwner: true,
    isSignedIn: true,
    userId: "user_free_1",
    effectivePlan: "free",
    isPlanLoaded: true,
    isLegacyPlanChecked: true,
    activeLegacyPlan: null,
    hasUnlimitedLinks: false,
    bypassGates: false,
    proGateState: resolveUpsellGateState({
      requiredPlan: "pro",
      effectivePlan: "free",
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: null,
      bypassGates: false,
    }),
    shareNudgeActive: false,
    pageViews: 1,
    linkClicks: 0,
    linkCount: 3,
    isStorageHydrated: true,
    isDismissed: false,
    ...overrides,
  };
}

afterEach(() => {
  resetAnalyticsStateForTesting();
  resetFirstViewMilestoneStateForTesting();
});

describe("resolveFirstViewMilestoneState fail-closed state machine", () => {
  test("activates for Free owners once pageViews >= 1 (both exact first view and returning multi-view) and hides at 0 or invalid values", () => {
    const first = resolveFirstViewMilestoneState(makeBaseInput({ pageViews: 1, linkClicks: 0 }));
    expect(first).toEqual({
      kind: "active",
      pageViews: 1,
      linkClicks: 0,
      linkCount: 3,
      isExactFirstView: true,
    });

    const multi = resolveFirstViewMilestoneState(
      makeBaseInput({ pageViews: 14, linkClicks: 5, linkCount: 2 }),
    );
    expect(multi).toEqual({
      kind: "active",
      pageViews: 14,
      linkClicks: 5,
      linkCount: 2,
      isExactFirstView: false,
    });

    // Works for Free owners with 0..2 links too once they receive a view
    expect(resolveFirstViewMilestoneState(makeBaseInput({ linkCount: 1, pageViews: 1 })).kind).toBe(
      "active",
    );

    // Invalid linkClicks/linkCount normalize cleanly to 0 while valid pageViews activates
    expect(
      resolveFirstViewMilestoneState(
        makeBaseInput({ pageViews: 2, linkClicks: -3, linkCount: null }),
      ),
    ).toEqual({
      kind: "active",
      pageViews: 2,
      linkClicks: 0,
      linkCount: 0,
      isExactFirstView: false,
    });

    for (const badViews of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, null, undefined]) {
      expect(
        resolveFirstViewMilestoneState(makeBaseInput({ pageViews: badViews as number | null })),
      ).toEqual({ kind: "hidden" });
    }
  });

  test("never shows to Pro, ProMax, Premium, unlimited_links, legacy Stripe, bypassGates, non-owners, loading, unhydrated, dismissed, or active share nudge", () => {
    const hiddenCases: Array<[string, Partial<FirstViewMilestoneInput>]> = [
      ["non-owner", { isOwner: false }],
      ["signed-out", { isSignedIn: false }],
      ["empty userId", { userId: "   " }],
      ["bypassGates", { bypassGates: true }],
      ["plan loading", { isPlanLoaded: false }],
      ["legacy check pending", { isLegacyPlanChecked: false }],
      ["storage unhydrated", { isStorageHydrated: false }],
      ["dismissed", { isDismissed: true }],
      ["share nudge active (prevents stacking)", { shareNudgeActive: true }],
      [
        "Pro subscriber",
        {
          effectivePlan: "pro",
          proGateState: { kind: "unlocked" },
        },
      ],
      [
        "ProMax subscriber",
        {
          effectivePlan: "promax",
          proGateState: { kind: "unlocked" },
        },
      ],
      ["Premium subscriber", { effectivePlan: "premium" }],
      ["unlimited_links entitlement", { hasUnlimitedLinks: true }],
      [
        "legacy Stripe Pro",
        {
          activeLegacyPlan: "pro",
          proGateState: { kind: "legacy_plan" },
        },
      ],
      [
        "legacy unmapped Stripe",
        {
          activeLegacyPlan: "legacy",
          proGateState: { kind: "legacy_plan" },
        },
      ],
      ["proGateState unlocked", { proGateState: { kind: "unlocked" } }],
      ["proGateState loading", { proGateState: { kind: "loading" } }],
      ["proGateState legacy_plan", { proGateState: { kind: "legacy_plan" } }],
    ];

    for (const [label, overrides] of hiddenCases) {
      expect(resolveFirstViewMilestoneState(makeBaseInput(overrides)), label).toEqual({
        kind: "hidden",
      });
    }
  });
});

describe("First-view milestone dismissal persistence & shared-browser isolation", () => {
  test("isolates User A dismissal from User B and fails closed on empty userId", () => {
    const local = createMemoryStorage();
    const session = createMemoryStorage();

    expect(readFirstViewMilestoneDismissed("", local, session)).toBe(false);
    expect(readFirstViewMilestoneDismissed("   ", local, session)).toBe(false);
    markFirstViewMilestoneDismissed("   ", local, session);
    expect(local.store.size).toBe(0);

    expect(readFirstViewMilestoneDismissed("user_a", local, session)).toBe(false);
    expect(readFirstViewMilestoneDismissed("user_b", local, session)).toBe(false);

    markFirstViewMilestoneDismissed("user_a", local, session);
    expect(readFirstViewMilestoneDismissed("user_a", local, session)).toBe(true);
    expect(readFirstViewMilestoneDismissed("user_b", local, session)).toBe(false);

    // Persists across in-memory reset via localStorage
    resetFirstViewMilestoneStateForTesting();
    expect(readFirstViewMilestoneDismissed("user_a", local, session)).toBe(true);
    expect(readFirstViewMilestoneDismissed("user_b", local, session)).toBe(false);
  });

  test("falls back cleanly from throwing localStorage to sessionStorage, and to memory Set when all storage is blocked", () => {
    const throwingLocal = createThrowingStorage("all");
    const session = createMemoryStorage();

    markFirstViewMilestoneDismissed("user_fallback", throwingLocal, session);
    resetFirstViewMilestoneStateForTesting();
    expect(readFirstViewMilestoneDismissed("user_fallback", throwingLocal, session)).toBe(true);

    const throwingSession = createThrowingStorage("all");
    markFirstViewMilestoneDismissed("user_mem_only", throwingLocal, throwingSession);
    expect(readFirstViewMilestoneDismissed("user_mem_only", throwingLocal, throwingSession)).toBe(
      true,
    );
  });
});

describe("first_view_milestone_viewed & first_view_milestone_clicked telemetry contract", () => {
  test("emits viewed once per userId with zero PII and zero source key, and carries same-browser activation context", () => {
    const events: Array<{ name: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (name, props) => events.push({ name, props }),
    });
    const local = createMemoryStorage();
    const session = createMemoryStorage();

    trackOnboardingCompleted({
      userId: "user_free_1",
      isSignedIn: true,
      effectivePlan: "free",
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      wasReferred: true,
      bonusLinksEarned: 1,
      now: 1_700_000_000_000,
      storage: local,
      fallbackStorage: session,
    });
    events.length = 0;

    const firstEmit = trackFirstViewMilestoneViewed({
      isOwner: true,
      userId: "user_free_1",
      isSignedIn: true,
      effectivePlan: "free",
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      pageViews: 3,
      linkClicks: 2,
      linkCount: 3,
      now: 1_700_000_120_000,
      storage: local,
      fallbackStorage: session,
    });
    expect(firstEmit).toBe(true);

    // Second call for the same user is deduplicated
    const secondEmit = trackFirstViewMilestoneViewed({
      isOwner: true,
      userId: "user_free_1",
      isSignedIn: true,
      effectivePlan: "free",
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      pageViews: 4,
      linkClicks: 2,
      linkCount: 3,
      now: 1_700_000_180_000,
      storage: local,
      fallbackStorage: session,
    });
    expect(secondEmit).toBe(false);
    expect(events).toHaveLength(1);

    const emitted = events[0];
    expect(emitted.name).toBe(FIRST_VIEW_MILESTONE_EVENTS.viewed);
    expect(emitted.props).toEqual({
      current_plan: "free",
      is_signed_in: true,
      surface: FIRST_VIEW_MILESTONE_SURFACE,
      page_views: 3,
      link_clicks: 2,
      has_link_clicks: true,
      link_count: 3,
      seconds_since_onboarding: 120,
      was_referred: true,
    });

    // Strict zero-PII and zero-source-collision check
    for (const forbiddenKey of ["source", "handle", "url", "email", "name", "userId", "user_id"]) {
      expect(emitted.props).not.toHaveProperty(forbiddenKey);
    }

    // Distinct userId in same browser is isolated
    expect(
      trackFirstViewMilestoneViewed({
        isOwner: true,
        userId: "user_free_2",
        isSignedIn: true,
        effectivePlan: "free",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        pageViews: 1,
        linkClicks: 0,
        linkCount: 2,
        storage: local,
        fallbackStorage: session,
      }),
    ).toBe(true);
    expect(events).toHaveLength(2);
    expect(events[1].props?.has_link_clicks).toBe(false);
  });

  test("clicked validates closed target enum BEFORE emitting viewed, guarantees viewed -> clicked ordering, and allows both targets", () => {
    const events: Array<{ name: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (name, props) => events.push({ name, props }),
    });
    const local = createMemoryStorage();
    const session = createMemoryStorage();

    // Invalid target fails closed WITHOUT emitting a spurious viewed event
    expect(
      trackFirstViewMilestoneClicked({
        isOwner: true,
        target: "dismiss",
        userId: "user_click_1",
        isSignedIn: true,
        effectivePlan: "free",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        pageViews: 2,
        linkClicks: 1,
        linkCount: 3,
        storage: local,
        fallbackStorage: session,
      }),
    ).toBe(false);
    expect(events).toHaveLength(0);

    // Valid bookings click fires viewed first (idempotent), then clicked
    expect(
      trackFirstViewMilestoneClicked({
        isOwner: true,
        target: "bookings",
        userId: "user_click_1",
        isSignedIn: true,
        effectivePlan: "free",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        pageViews: 2,
        linkClicks: 1,
        linkCount: 3,
        storage: local,
        fallbackStorage: session,
      }),
    ).toBe(true);

    // Subsequent analytics click does NOT duplicate viewed, emits analytics clicked
    expect(
      trackFirstViewMilestoneClicked({
        isOwner: true,
        target: "analytics",
        userId: "user_click_1",
        isSignedIn: true,
        effectivePlan: "free",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        pageViews: 2,
        linkClicks: 1,
        linkCount: 3,
        storage: local,
        fallbackStorage: session,
      }),
    ).toBe(true);

    expect(events.map((e) => e.name)).toEqual([
      FIRST_VIEW_MILESTONE_EVENTS.viewed,
      FIRST_VIEW_MILESTONE_EVENTS.clicked,
      FIRST_VIEW_MILESTONE_EVENTS.clicked,
    ]);
    expect(events[1].props?.target).toBe("bookings");
    expect(events[1].props?.target_upsell_source).toBe(LIMIT_UPSELL_SOURCES.dashboardBooking);
    expect(events[1].props).not.toHaveProperty("source");
    expect(events[2].props?.target).toBe("analytics");
    expect(events[2].props?.target_upsell_source).toBe(LIMIT_UPSELL_SOURCES.dashboardAnalytics);
    expect(events[2].props).not.toHaveProperty("source");
  });

  test("defense-in-depth blocks Pro, Premium, Legacy, non-owner, and invalid pageViews in analytics helpers", () => {
    const events: Array<{ name: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (name, props) => events.push({ name, props }),
    });

    const base = {
      isOwner: true,
      userId: "user_1",
      isSignedIn: true,
      effectivePlan: "free" as const,
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: null as string | null,
      hasUnlimitedLinks: false,
      pageViews: 1,
      linkClicks: 0,
      linkCount: 3,
    };

    const blocked = [
      { ...base, isOwner: false },
      { ...base, effectivePlan: "pro" as const },
      { ...base, effectivePlan: "promax" as const },
      { ...base, effectivePlan: "premium" as const },
      { ...base, hasUnlimitedLinks: true },
      { ...base, activeLegacyPlan: "pro" },
      { ...base, activeLegacyPlan: "legacy" },
      { ...base, isPlanLoaded: false },
      { ...base, isLegacyPlanChecked: false },
      { ...base, pageViews: 0 },
      { ...base, pageViews: -2 },
      { ...base, pageViews: 1.2 },
      { ...base, pageViews: Number.NaN },
    ];

    for (const candidate of blocked) {
      expect(trackFirstViewMilestoneViewed(candidate)).toBe(false);
      expect(trackFirstViewMilestoneClicked({ ...candidate, target: "bookings" })).toBe(false);
    }
    expect(events).toHaveLength(0);
  });
});

describe("First-view milestone structural, UX, accessibility & doc contracts", () => {
  test("DashboardPage mounts callout directly below Performance Overview & above Quick Stats/Pro upsells with zero new Convex queries", async () => {
    const dashboardSrc = await Bun.file(`${rootDir}/app/[handle]/dashboard/page.tsx`).text();
    const calloutSrc = await Bun.file(
      `${rootDir}/components/activation/first-view-milestone-callout.tsx`,
    ).text();
    const hookSrc = await Bun.file(`${rootDir}/hooks/use-first-view-milestone.ts`).text();
    const docMd = await Bun.file(`${rootDir}/docs/posthog/free-activation-funnel.md`).text();

    // Exact 3 Convex queries preserved on dashboard
    expect((dashboardSrc.match(/\buseQuery\(/g) ?? []).length).toBe(3);

    // Ordering: Performance Overview -> FirstViewMilestoneCallout -> Quick Stats -> Quick Actions/Bookings -> Analytics
    const perfIdx = dashboardSrc.indexOf('id="performance-overview-heading"');
    const milestoneIdx = dashboardSrc.indexOf("<FirstViewMilestoneCallout");
    const quickStatsIdx = dashboardSrc.indexOf('id="quick-stats-heading"');
    const bookingUpsellIdx = dashboardSrc.indexOf('id="dashboard-booking-upsell"');
    const analyticsUpsellIdx = dashboardSrc.indexOf('id="dashboard-analytics-upsell"');
    expect(perfIdx).toBeGreaterThan(-1);
    expect(milestoneIdx).toBeGreaterThan(perfIdx);
    expect(quickStatsIdx).toBeGreaterThan(milestoneIdx);
    expect(bookingUpsellIdx).toBeGreaterThan(quickStatsIdx);
    expect(analyticsUpsellIdx).toBeGreaterThan(bookingUpsellIdx);

    // Mutual exclusivity with active share nudge + focus target on dismiss
    expect(dashboardSrc).toContain('shareNudgeActive: shareNudgeState.kind === "active"');
    expect(dashboardSrc).toContain("quickStatsSectionRef");
    expect(dashboardSrc).toContain("handleDismissFirstViewMilestone");

    // Hook enforces userId-scoped hydration tuple & cleans up rAF on unmount
    expect(hookSrc).toContain("hydrated?.userId === normalizedUserId");
    expect(hookSrc).toContain("window.cancelAnimationFrame");

    // Callout UX, mobile 375px wrapping, honest labels, contrast & a11y
    expect(calloutSrc).toContain("useViewportImpression");
    expect(calloutSrc).toContain("Preview Bookings");
    expect(calloutSrc).toContain("Preview 30-Day Analytics");
    expect(calloutSrc).not.toContain("Enable Bookings");
    expect(calloutSrc).toContain("in the last 30 days");
    expect(calloutSrc).toContain("border-emerald-500/40 bg-card");
    expect(calloutSrc).toContain("bg-emerald-500/5");
    expect(calloutSrc).toContain("text-emerald-400");
    expect(calloutSrc).toContain("whitespace-normal");
    expect(calloutSrc).toContain("min-h-11");
    expect(calloutSrc).toContain("tabular-nums");
    expect(calloutSrc).not.toContain("aria-live");
    expect(calloutSrc).not.toMatch(/\$\d/);

    // PostHog documentation covers both events and closed targets
    expect(docMd).toContain(FIRST_VIEW_MILESTONE_EVENTS.viewed);
    expect(docMd).toContain(FIRST_VIEW_MILESTONE_EVENTS.clicked);
    for (const target of FIRST_VIEW_MILESTONE_TARGETS) {
      expect(docMd).toContain(`"${target}"`);
      expect(FIRST_VIEW_MILESTONE_UPSELL_SOURCE_BY_TARGET[target]).toBeTruthy();
    }
  });
});
