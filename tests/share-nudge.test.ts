import { afterEach, describe, expect, test } from "bun:test";
import {
  ACTIVATION_TARGET_LINK_COUNT,
  resolveDashboardActivationNudgeState,
  resolveProfileActivationNudgeState,
} from "../lib/activation";
import {
  resetAnalyticsStateForTesting,
  setAnalyticsClientForTesting,
  trackOnboardingCompleted,
  trackProfileShared,
  type StorageLike,
} from "../lib/analytics";
import { resolveLinkLimitUpsellState, resolveUpsellGateState } from "../lib/limit-upsell";
import { FREE_LINK_LIMIT } from "../lib/plans";
import {
  POST_ACTIVATION_SHARE_NUDGE_SURFACES,
  PROFILE_SHARE_CHANNELS,
  PROFILE_SHARED_EVENT,
  buildProfileShareUrl,
  formatDisplayProfileUrl,
  isShareAbortError,
  markShareNudgeDismissed,
  markShareNudgeShared,
  readShareNudgePersistence,
  resetShareNudgeStateForTesting,
  resolvePostActivationShareNudgeState,
} from "../lib/share-nudge";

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

afterEach(() => {
  resetAnalyticsStateForTesting();
  resetShareNudgeStateForTesting();
});

describe("Profile share URL builder and AbortError guard", () => {
  test("buildProfileShareUrl and formatDisplayProfileUrl emit canonical /handle routes (never 404-ing /@handle) and fail closed on invalid handles or untrusted origins", () => {
    expect(buildProfileShareUrl("alex")).toBe("https://getat.me/alex");
    expect(buildProfileShareUrl("@Alex_Dev-1")).toBe("https://getat.me/alex_dev-1");
    expect(buildProfileShareUrl("  @creator99  ")).toBe("https://getat.me/creator99");
    expect(formatDisplayProfileUrl("@Alex_Dev-1")).toBe("getat.me/alex_dev-1");

    // Origin allowlist: getat.me, www.getat.me, localhost, 127.0.0.1 only
    expect(buildProfileShareUrl("alex", "https://getat.me")).toBe("https://getat.me/alex");
    expect(buildProfileShareUrl("alex", "https://www.getat.me")).toBe("https://www.getat.me/alex");
    expect(buildProfileShareUrl("alex", "http://localhost:3000")).toBe(
      "http://localhost:3000/alex",
    );
    expect(buildProfileShareUrl("alex", "http://127.0.0.1:3000")).toBe(
      "http://127.0.0.1:3000/alex",
    );
    expect(buildProfileShareUrl("alex", "https://evil.example")).toBe("https://getat.me/alex");
    expect(buildProfileShareUrl("alex", "https://preview-123.vercel.app")).toBe(
      "https://getat.me/alex",
    );
    expect(buildProfileShareUrl("alex", "javascript:alert(1)")).toBe("https://getat.me/alex");
    expect(buildProfileShareUrl("alex", "data:text/html,hi")).toBe("https://getat.me/alex");
    expect(buildProfileShareUrl("alex", "not a url")).toBe("https://getat.me/alex");

    // Reserved, short, or malformed handles return null (never throw)
    for (const bad of [
      "",
      "   ",
      null,
      undefined,
      "@",
      "ab",
      "pricing",
      "dashboard",
      "onboarding",
      "compare",
      "alex/../../admin",
      "alex?x=1",
      "javascript:alert(1)",
      "bad handle",
    ]) {
      expect(buildProfileShareUrl(bad)).toBeNull();
      expect(formatDisplayProfileUrl(bad)).toBeNull();
    }
  });

  test("isShareAbortError detects DOMException, Error, and cross-realm plain objects while ignoring non-abort errors", () => {
    expect(isShareAbortError(new DOMException("User cancelled", "AbortError"))).toBe(true);
    const err = new Error("Aborted");
    err.name = "AbortError";
    expect(isShareAbortError(err)).toBe(true);
    expect(isShareAbortError({ name: "AbortError" })).toBe(true);

    expect(isShareAbortError(new DOMException("Busy", "InvalidStateError"))).toBe(false);
    expect(isShareAbortError(new TypeError("Not allowed"))).toBe(false);
    expect(isShareAbortError({ name: "NotAllowedError" })).toBe(false);
    expect(isShareAbortError(null)).toBe(false);
    expect(isShareAbortError(undefined)).toBe(false);
    expect(isShareAbortError("AbortError")).toBe(false);
    expect(isShareAbortError(42)).toBe(false);
  });
});

describe("resolvePostActivationShareNudgeState state machine", () => {
  const baseParams = {
    surface: "profile" as const,
    isOwner: true,
    isSignedIn: true,
    userId: "user_free_1",
    effectivePlan: "free" as const,
    isPlanLoaded: true,
    isLegacyPlanChecked: true,
    activeLegacyPlan: null,
    hasUnlimitedLinks: false,
    bypassGates: false,
    handle: "alex",
    linkCount: 3,
    pageViews: 0,
    linkClicks: 0,
    triggeredByThirdLink: true,
    isStorageHydrated: true,
    isDismissed: false,
    hasSharedPrior: false,
    sharedInSession: false,
    proGateState: { kind: "upsell" as const },
  };

  test("profile surface activates for organic (3/3) and referred (3/4..6) Free owners on 3rd-link crossing and hides when untriggered or below 3 links", () => {
    expect(resolvePostActivationShareNudgeState(baseParams)).toEqual({
      kind: "active",
      surface: "profile",
      handle: "alex",
      linkCount: 3,
      pageViews: 0,
      linkClicks: 0,
      showProUpsellLinks: true,
    });

    // Profile surface tolerates loading analytics (null) and non-zero views right after crossing 3rd link
    expect(
      resolvePostActivationShareNudgeState({
        ...baseParams,
        linkCount: 4,
        pageViews: null,
        linkClicks: null,
      }),
    ).toEqual({
      kind: "active",
      surface: "profile",
      handle: "alex",
      linkCount: 4,
      pageViews: null,
      linkClicks: null,
      showProUpsellLinks: true,
    });

    expect(
      resolvePostActivationShareNudgeState({
        ...baseParams,
        pageViews: 5,
        linkClicks: 2,
      }),
    ).toEqual({
      kind: "active",
      surface: "profile",
      handle: "alex",
      linkCount: 3,
      pageViews: 5,
      linkClicks: 2,
      showProUpsellLinks: true,
    });

    // Returning profile editors (not triggered by 3rd-link crossing) stay hidden
    expect(
      resolvePostActivationShareNudgeState({
        ...baseParams,
        triggeredByThirdLink: false,
      }),
    ).toEqual({ kind: "hidden" });

    // Deleting link #3 back to 2 links immediately hides the share nudge
    for (const count of [0, 1, 2, -1, 2.5, Number.NaN]) {
      expect(
        resolvePostActivationShareNudgeState({
          ...baseParams,
          linkCount: count,
        }),
      ).toEqual({ kind: "hidden" });
    }
  });

  test("dashboard surface enforces strict pageViews === 0 fail-closed matrix and preserves confirmation state via sharedInSession", () => {
    const dashboardBase = {
      ...baseParams,
      surface: "dashboard" as const,
      triggeredByThirdLink: false,
    };

    expect(resolvePostActivationShareNudgeState(dashboardBase)).toEqual({
      kind: "active",
      surface: "dashboard",
      handle: "alex",
      linkCount: 3,
      pageViews: 0,
      linkClicks: 0,
      showProUpsellLinks: true,
    });

    // 4+ links with 0 views also activates
    expect(
      resolvePostActivationShareNudgeState({
        ...dashboardBase,
        linkCount: 5,
      }).kind,
    ).toBe("active");

    // Fail-closed on undefined, null, NaN, Infinity, negative, non-integer, or >= 1 pageViews
    for (const badPageViews of [
      undefined,
      null,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      -1,
      0.5,
      1,
      42,
    ]) {
      expect(
        resolvePostActivationShareNudgeState({
          ...dashboardBase,
          pageViews: badPageViews,
        }),
      ).toEqual({ kind: "hidden" });
    }

    // Sharing in current mount keeps confirmation visible even after hasSharedPrior flips true or view lands
    expect(
      resolvePostActivationShareNudgeState({
        ...dashboardBase,
        hasSharedPrior: true,
        sharedInSession: true,
        pageViews: 1,
        linkClicks: 1,
      }),
    ).toEqual({
      kind: "active",
      surface: "dashboard",
      handle: "alex",
      linkCount: 3,
      pageViews: 1,
      linkClicks: 1,
      showProUpsellLinks: true,
    });

    // Explicit dismiss ALWAYS hides immediately, even if sharedInSession is true
    expect(
      resolvePostActivationShareNudgeState({
        ...dashboardBase,
        isDismissed: true,
        hasSharedPrior: true,
        sharedInSession: true,
      }),
    ).toEqual({ kind: "hidden" });

    // Prior share on a previous visit or other surface suppresses the prompt
    expect(
      resolvePostActivationShareNudgeState({
        ...dashboardBase,
        hasSharedPrior: true,
        sharedInSession: false,
      }),
    ).toEqual({ kind: "hidden" });
  });

  test("fails closed on non-owner, bypassGates, loading, unhydrated storage, paid tiers, unlimited_links, active legacy Stripe, and gates showProUpsellLinks strictly on upsell", () => {
    for (const surface of ["profile", "dashboard"] as const) {
      const surfaceBase = {
        ...baseParams,
        surface,
        triggeredByThirdLink: surface === "profile",
      };

      const ineligibleCases = [
        { isOwner: false },
        { bypassGates: true },
        { isSignedIn: false },
        { userId: "" },
        { userId: "   " },
        { userId: null },
        { isPlanLoaded: false },
        { isLegacyPlanChecked: false },
        { isStorageHydrated: false },
        { effectivePlan: "premium" as const },
        { effectivePlan: "pro" as const },
        { effectivePlan: "promax" as const },
        { hasUnlimitedLinks: true },
        { activeLegacyPlan: "pro" },
        { activeLegacyPlan: "permium" },
        { activeLegacyPlan: "legacy" },
        { handle: "pricing" },
        { handle: "" },
        { isDismissed: true },
        { hasSharedPrior: true },
      ];

      for (const override of ineligibleCases) {
        expect(resolvePostActivationShareNudgeState({ ...surfaceBase, ...override })).toEqual({
          kind: "hidden",
        });
      }

      // showProUpsellLinks must be false whenever proGateState is not "upsell"
      for (const gateKind of ["legacy_plan", "loading", "unlocked"] as const) {
        const res = resolvePostActivationShareNudgeState({
          ...surfaceBase,
          proGateState: { kind: gateKind },
        });
        expect(res.kind).toBe("active");
        if (res.kind === "active") {
          expect(res.showProUpsellLinks).toBe(false);
        }
      }
    }
  });

  test("is strictly mutually exclusive with 0-2 link activation nudges across link counts 0..6 for both organic and referred Free accounts", () => {
    for (const bonusLinkSlots of [0, 1, 2, 3]) {
      const effectiveLimit = FREE_LINK_LIMIT + bonusLinkSlots;
      for (let linkCount = 0; linkCount <= 6; linkCount++) {
        const proGateState = resolveUpsellGateState({
          requiredPlan: "pro",
          effectivePlan: "free",
          isPlanLoaded: true,
          isLegacyPlanChecked: true,
          activeLegacyPlan: null,
        });
        const atLinkLimitState = resolveLinkLimitUpsellState({
          linkCount,
          threshold: effectiveLimit,
          hasUnlimitedLinks: false,
          isPlanLoaded: true,
          isLegacyPlanChecked: true,
          activeLegacyPlan: null,
        });
        const approachingLinkState = resolveLinkLimitUpsellState({
          linkCount,
          threshold: effectiveLimit - 1,
          maxExclusive: effectiveLimit,
          hasUnlimitedLinks: false,
          isPlanLoaded: true,
          isLegacyPlanChecked: true,
          activeLegacyPlan: null,
        });
        const dashboardLinkLimitState = resolveLinkLimitUpsellState({
          linkCount,
          threshold: effectiveLimit - 1,
          hasUnlimitedLinks: false,
          isPlanLoaded: true,
          isLegacyPlanChecked: true,
          activeLegacyPlan: null,
        });

        const profileActivation = resolveProfileActivationNudgeState({
          isOwner: true,
          isSignedIn: true,
          userId: "user_free_1",
          effectivePlan: "free",
          isPlanLoaded: true,
          isLegacyPlanChecked: true,
          activeLegacyPlan: null,
          hasUnlimitedLinks: false,
          linkCount,
          bonusLinkSlots,
          approachingLinkState,
          atLinkLimitState,
          proGateState,
        });
        const profileShare = resolvePostActivationShareNudgeState({
          ...baseParams,
          surface: "profile",
          linkCount,
          proGateState,
        });

        const dashboardActivation = resolveDashboardActivationNudgeState({
          isOwner: true,
          isSignedIn: true,
          userId: "user_free_1",
          effectivePlan: "free",
          isPlanLoaded: true,
          isLegacyPlanChecked: true,
          activeLegacyPlan: null,
          hasUnlimitedLinks: false,
          linkCount,
          bonusLinkSlots,
          linkLimitState: dashboardLinkLimitState,
          atLinkLimitState,
          proGateState,
        });
        const dashboardShare = resolvePostActivationShareNudgeState({
          ...baseParams,
          surface: "dashboard",
          triggeredByThirdLink: false,
          linkCount,
          pageViews: 0,
          proGateState,
        });

        // Never active simultaneously on either surface
        expect(profileActivation.kind !== "hidden" && profileShare.kind !== "hidden").toBe(false);
        expect(dashboardActivation.kind !== "hidden" && dashboardShare.kind !== "hidden").toBe(
          false,
        );
        // Share nudge activates at >= 3 links regardless of bonusLinkSlots (organic 3/3 and referred 3/4..6)
        expect(profileShare.kind).toBe(
          linkCount >= ACTIVATION_TARGET_LINK_COUNT ? "active" : "hidden",
        );
        expect(dashboardShare.kind).toBe(
          linkCount >= ACTIVATION_TARGET_LINK_COUNT ? "active" : "hidden",
        );
      }
    }
  });
});

describe("Share nudge persistence cascade & shared-browser isolation", () => {
  test("fails closed on empty/whitespace userId and isolates User A from User B across profile and dashboard", () => {
    const local = createMemoryStorage();
    const session = createMemoryStorage();

    // Empty / whitespace userId never writes or reads
    markShareNudgeDismissed("", local, session);
    markShareNudgeDismissed("   ", local, session);
    markShareNudgeShared(null, local, session);
    expect(local.store.size).toBe(0);
    expect(session.store.size).toBe(0);
    expect(readShareNudgePersistence("", local, session)).toEqual({
      isDismissed: false,
      hasSharedPrior: false,
    });

    // User A dismisses on profile -> dashboard sees dismissed; User B remains unaffected
    markShareNudgeDismissed("user_a", local, session);
    expect(readShareNudgePersistence("user_a", local, session)).toEqual({
      isDismissed: true,
      hasSharedPrior: false,
    });
    expect(readShareNudgePersistence("user_b", local, session)).toEqual({
      isDismissed: false,
      hasSharedPrior: false,
    });

    // User B shares -> persisted independently from User A
    markShareNudgeShared("user_b", local, session);
    expect(readShareNudgePersistence("user_b", local, session)).toEqual({
      isDismissed: false,
      hasSharedPrior: true,
    });
    expect(readShareNudgePersistence("user_a", local, session)).toEqual({
      isDismissed: true,
      hasSharedPrior: false,
    });
  });

  test("falls back cleanly from throwing localStorage to sessionStorage across reload, and to memory Set when all storage is blocked", () => {
    const quotaLocal = createThrowingStorage("set-only");
    const workingSession = createMemoryStorage();

    markShareNudgeDismissed("user_safari", quotaLocal, workingSession);
    expect(workingSession.store.size).toBe(1);

    // Simulate page reload (clear memory Set, preserve sessionStorage)
    resetShareNudgeStateForTesting();
    expect(readShareNudgePersistence("user_safari", quotaLocal, workingSession)).toEqual({
      isDismissed: true,
      hasSharedPrior: false,
    });

    // Both storages throwing SecurityError -> falls back to in-memory Set without throwing
    resetShareNudgeStateForTesting();
    const blocked = createThrowingStorage("all");
    markShareNudgeShared("user_private", blocked, blocked);
    expect(readShareNudgePersistence("user_private", blocked, blocked)).toEqual({
      isDismissed: false,
      hasSharedPrior: true,
    });
  });
});

describe("trackProfileShared telemetry contract, privacy, identity & legacy guards", () => {
  test("emits profile_shared across all closed channels with zero PII and zero source key", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    for (const channel of PROFILE_SHARE_CHANNELS) {
      expect(
        trackProfileShared({
          channel,
          surface: POST_ACTIVATION_SHARE_NUDGE_SURFACES.profile,
          currentPlan: "free",
          isSignedIn: true,
          isOwner: true,
          userId: "user_owner_1",
          isPlanLoaded: true,
          isLegacyPlanChecked: true,
          activeLegacyPlan: null,
          linkCount: 3,
          pageViews: 0,
          linkClicks: 0,
        }),
      ).toBe(true);
    }

    expect(captured).toHaveLength(PROFILE_SHARE_CHANNELS.length);
    for (let i = 0; i < PROFILE_SHARE_CHANNELS.length; i++) {
      const entry = captured[i]!;
      expect(entry.event).toBe(PROFILE_SHARED_EVENT);
      expect(entry.props?.channel).toBe(PROFILE_SHARE_CHANNELS[i]);
      expect(entry.props?.surface).toBe("profile_share_nudge");
      expect(entry.props?.current_plan).toBe("free");
      expect(entry.props?.is_signed_in).toBe(true);
      expect(entry.props?.is_owner).toBe(true);
      expect(entry.props?.link_count).toBe(3);
      expect(entry.props?.page_views).toBe(0);
      expect(entry.props?.link_clicks).toBe(0);
      expect(entry.props?.has_views).toBe(false);
      for (const forbidden of ["source", "handle", "url", "profile_url", "email", "user_id"]) {
        expect(entry.props).not.toHaveProperty(forbidden);
      }
    }
  });

  test("normalizes channel/surface inputs, sanitizes unknown values, and omits invalid metrics", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    trackProfileShared({
      channel: "  NATIVE_SHARE  ",
      surface: "dashboard_share_nudge",
      currentPlan: "free",
      isSignedIn: true,
      isOwner: true,
      userId: "user_owner_1",
      pageViews: 7,
      linkClicks: 3,
    });
    trackProfileShared({
      channel: "twitter",
      surface: "bad surface!!!",
      currentPlan: "pro",
      isSignedIn: true,
      isOwner: true,
      userId: "user_owner_1",
      pageViews: -5,
      linkClicks: Number.NaN,
    });

    expect(captured[0]?.props?.channel).toBe("native_share");
    expect(captured[0]?.props?.surface).toBe("dashboard_share_nudge");
    expect(captured[0]?.props?.page_views).toBe(7);
    expect(captured[0]?.props?.has_views).toBe(true);

    expect(captured[1]?.props?.channel).toBe("copy_link");
    expect(captured[1]?.props?.surface).toBe("profile_share_nudge");
    expect(captured[1]?.props).not.toHaveProperty("page_views");
    expect(captured[1]?.props).not.toHaveProperty("link_clicks");
    expect(captured[1]?.props).not.toHaveProperty("has_views");
  });

  test("carries owner activation context and isolates non-owner & signed-out visitors", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });
    const storage = createMemoryStorage();
    const t0 = Date.UTC(2026, 11, 14, 16, 0, 0);

    expect(
      trackOnboardingCompleted({
        userId: "user_owner_ctx",
        isSignedIn: true,
        effectivePlan: "free",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan: null,
        hasUnlimitedLinks: false,
        wasReferred: true,
        bonusLinksEarned: 1,
        now: t0,
        storage,
      }),
    ).toBe(true);

    captured.length = 0;

    trackProfileShared({
      channel: "copy_link",
      surface: "profile_share_nudge",
      currentPlan: "free",
      isSignedIn: true,
      isOwner: true,
      userId: "user_owner_ctx",
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: null,
      now: t0 + 45_000,
      storage,
    });
    expect(captured[0]?.props?.seconds_since_onboarding).toBe(45);
    expect(captured[0]?.props?.was_referred).toBe(true);

    trackProfileShared({
      channel: "x",
      surface: "profile_share_modal",
      currentPlan: "free",
      isSignedIn: true,
      isOwner: false,
      userId: "user_owner_ctx",
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      pageViews: 99,
      linkClicks: 12,
      now: t0 + 60_000,
      storage,
    });
    expect(captured[1]?.props?.is_owner).toBe(false);
    expect(captured[1]?.props).not.toHaveProperty("seconds_since_onboarding");
    expect(captured[1]?.props).not.toHaveProperty("was_referred");
    expect(captured[1]?.props).not.toHaveProperty("page_views");
    expect(captured[1]?.props).not.toHaveProperty("link_clicks");
    expect(captured[1]?.props).not.toHaveProperty("has_views");

    trackProfileShared({
      channel: "copy_link",
      surface: "profile_share_modal",
      currentPlan: "free",
      isSignedIn: false,
      isOwner: true,
      userId: "user_owner_ctx",
      pageViews: 10,
      linkClicks: 4,
      now: t0 + 70_000,
      storage,
    });
    expect(captured[2]?.props?.is_signed_in).toBe(false);
    expect(captured[2]?.props?.is_owner).toBe(false);
    expect(captured[2]?.props).not.toHaveProperty("current_plan");
    expect(captured[2]?.props).not.toHaveProperty("page_views");
    expect(captured[2]?.props).not.toHaveProperty("seconds_since_onboarding");
  });

  test("guards legacy/unloaded plans, strips corrupted/skewed activation context, and survives throwing clients", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });
    const storage = createMemoryStorage();
    const t0 = Date.UTC(2026, 11, 14, 16, 0, 0);

    trackProfileShared({
      channel: "copy_link",
      surface: "dashboard_share_modal",
      currentPlan: "free",
      isSignedIn: true,
      isOwner: true,
      userId: "user_loading",
      isPlanLoaded: false,
      isLegacyPlanChecked: true,
    });
    trackProfileShared({
      channel: "copy_link",
      surface: "dashboard_share_modal",
      currentPlan: "free",
      isSignedIn: true,
      isOwner: true,
      userId: "user_legacy",
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: "legacy",
    });
    expect(captured[0]?.props).not.toHaveProperty("current_plan");
    expect(captured[1]?.props?.current_plan).toBe("legacy");

    storage.store.set("getatme_activation_ctx_v1:user_corrupt", "{bad");
    trackProfileShared({
      channel: "copy_link",
      surface: "profile_share_nudge",
      currentPlan: "free",
      isSignedIn: true,
      isOwner: true,
      userId: "user_corrupt",
      now: t0,
      storage,
    });
    expect(storage.store.has("getatme_activation_ctx_v1:user_corrupt")).toBe(false);
    expect(captured[2]?.props).not.toHaveProperty("seconds_since_onboarding");

    storage.store.set(
      "getatme_activation_ctx_v1:user_future",
      JSON.stringify({
        userId: "user_future",
        onboardingCompletedAtMs: t0 + 120_000,
        wasReferred: false,
      }),
    );
    trackProfileShared({
      channel: "copy_link",
      surface: "profile_share_nudge",
      currentPlan: "free",
      isSignedIn: true,
      isOwner: true,
      userId: "user_future",
      now: t0,
      storage,
    });
    expect(captured[3]?.props).not.toHaveProperty("seconds_since_onboarding");

    setAnalyticsClientForTesting({
      capture: () => {
        throw new Error("PostHog blocked");
      },
    });
    expect(
      trackProfileShared({
        channel: "copy_link",
        surface: "profile_share_nudge",
        currentPlan: "free",
        isSignedIn: true,
        isOwner: true,
        userId: "user_owner_1",
      }),
    ).toBe(true);
  });
});

describe("Structural wiring, bounded Convex query, activeLegacyPlan & zero-automation invariants", () => {
  test("lib/share-nudge.ts stays pure and wraps browser storage getters safely", async () => {
    const src = await Bun.file(`${rootDir}/lib/share-nudge.ts`).text();
    expect(src).not.toContain('"@/');
    expect(src).not.toContain("'@/");
    expect(src).not.toMatch(/from\s+["'](react|convex|next)/);
    expect(src).toContain("localStorage");
    expect(src).toContain("sessionStorage");
  });

  test("PostActivationShareNudge and shared share hooks enforce user-initiated copy/share only, a11y, timer cleanup, and zero checkout CTAs", async () => {
    const src = await Bun.file(
      `${rootDir}/components/activation/post-activation-share-nudge.tsx`,
    ).text();
    const helpersSrc = await Bun.file(`${rootDir}/hooks/use-share-ui-helpers.ts`).text();
    expect(src).toContain("Copy page link");
    expect(src).toContain("copyTextPreservingFocus");
    expect(src).toContain("useNativeShare");
    expect(src).toContain("useLiveAnnouncement");
    expect(src).toContain("window.clearTimeout");
    expect(src).toContain("trackProfileShared");
    expect(src).toContain('aria-label="Dismiss share prompt"');
    expect(src).toContain('aria-live="polite"');
    expect(src).not.toContain("TrackedCheckoutButton");
    expect(src).not.toContain("fetch(");
    expect(src).not.toContain("mailto:");

    expect(helpersSrc).toContain("navigator.share");
    expect(helpersSrc).toContain("isShareAbortError");
    expect(helpersSrc).toContain("shareInFlightRef");
    expect(helpersSrc).toContain("window.cancelAnimationFrame");
  });

  test("OwnerBasicAnalyticsLoader isolates bounded getBasicAnalytics behind InviteErrorBoundary and resets on unmount", async () => {
    const src = await Bun.file(
      `${rootDir}/components/activation/owner-basic-analytics-loader.tsx`,
    ).text();
    expect(src).toContain("api.analytics.getBasicAnalytics");
    expect(src).toContain("InviteErrorBoundary");
    expect(src).toContain("onChange(undefined)");
  });

  test("ProfilePage, DashboardPage, FeatureGate, ProFeatures, ShareProfile, and PostHog docs preserve all contracts", async () => {
    const profileSrc = await Bun.file(`${rootDir}/app/[handle]/page.tsx`).text();
    expect(profileSrc).toContain("usePostActivationShareNudge");
    expect(profileSrc).toContain("PostActivationShareNudge");
    expect(profileSrc).toContain("OwnerBasicAnalyticsLoader");
    expect(profileSrc).toContain("LiveTrafficContext");
    expect(profileSrc).toContain("ownerLinkCountRef");
    expect(profileSrc).toContain("dashboardLinks.length");
    expect(profileSrc).toContain('proGateState.kind === "upsell"');
    expect(profileSrc).toContain("shareNudgeWillActivate");
    expect(profileSrc).toContain('surface="profile_share_modal"');

    const dashboardSrc = await Bun.file(`${rootDir}/app/[handle]/dashboard/page.tsx`).text();
    expect(dashboardSrc).toContain("usePostActivationShareNudge");
    expect(dashboardSrc).toContain("PostActivationShareNudge");
    expect(dashboardSrc).toContain("LiveTrafficContext");
    expect(dashboardSrc).toContain("analytics?.pageViews ?? null");
    expect(dashboardSrc).toContain("setLinkLimitRefs");
    expect(dashboardSrc).toContain("performanceOverviewHeadingRef");
    expect(dashboardSrc).toContain('surface="dashboard_share_modal"');
    // Dashboard adds zero new Convex useQuery calls (still only userByHandle, analytics, links)
    const dashboardUseQueryCount = (dashboardSrc.match(/\buseQuery\(/g) ?? []).length;
    expect(dashboardUseQueryCount).toBe(3);

    const featureGateSrc = await Bun.file(`${rootDir}/components/features/feature-gate.tsx`).text();
    expect(featureGateSrc).toContain("contextSlot");

    const proFeaturesSrc = await Bun.file(`${rootDir}/components/features/pro-features.tsx`).text();
    expect(proFeaturesSrc).toContain("LiveTrafficContext");
    expect(proFeaturesSrc).toContain("basicAnalytics");
    // Only the Analytics FeatureGate receives contextSlot (never Notifications)
    expect((proFeaturesSrc.match(/contextSlot=/g) ?? []).length).toBe(1);

    const shareProfileSrc = await Bun.file(
      `${rootDir}/components/features/share-profile.tsx`,
    ).text();
    expect(shareProfileSrc).toContain("buildProfileShareUrl");
    expect(shareProfileSrc).toContain("copyTextPreservingFocus");
    expect(shareProfileSrc).toContain("useNativeShare");
    expect(shareProfileSrc).toContain("useLiveAnnouncement");
    expect(shareProfileSrc).toContain("trackProfileShared");
    expect(shareProfileSrc).toContain("canNativeShare");
    expect(shareProfileSrc).toContain('role="dialog"');
    expect(shareProfileSrc).toContain('aria-modal="true"');
    expect(shareProfileSrc).toContain('event.key === "Escape"');
    expect(shareProfileSrc).toContain('channel: "x"');
    expect(shareProfileSrc).not.toContain('id: "twitter"');
    expect(shareProfileSrc).not.toContain("useEffectivePlan");

    const docMd = await Bun.file(`${rootDir}/docs/posthog/free-activation-funnel.md`).text();
    expect(docMd).toContain(PROFILE_SHARED_EVENT);
    for (const channel of PROFILE_SHARE_CHANNELS) {
      expect(docMd).toContain(`"${channel}"`);
    }
  });
});
