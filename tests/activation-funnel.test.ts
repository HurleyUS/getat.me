import { afterEach, describe, expect, test } from "bun:test";
import { stripComments } from "jsonc-parser";
import {
  ACTIVATION_ENTRY_METHODS,
  ACTIVATION_EVENTS,
  ACTIVATION_STARTER_TEMPLATE_IDS,
  ACTIVATION_TARGET_LINK_COUNT,
  buildTemplatePrefill,
  isFreeActivationEligible,
  normalizeLinkHrefInput,
  resolveDashboardActivationNudgeState,
  resolveLinkActivationMilestones,
  resolveProfileActivationNudgeState,
  selectStarterTemplates,
  stripHttpProtocolForInput,
} from "../lib/activation";
import {
  resetAnalyticsStateForTesting,
  setAnalyticsClientForTesting,
  trackActivationLinkMilestone,
  trackOnboardingCompleted,
  type StorageLike,
} from "../lib/analytics";
import { LIMIT_UPSELL_SOURCES } from "../lib/limit-upsell";
import { LINK_TEMPLATES, LINK_TEMPLATE_BY_ID } from "../lib/link-templates";
import { FREE_LINK_LIMIT } from "../lib/plans";
import { PRO_PREVIEW_INTERACTED_EVENT, PRO_PREVIEW_TYPES } from "../lib/pro-upsell-previews";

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
});

describe("Free activation eligibility and milestone state machines", () => {
  test("isFreeActivationEligible fails closed on signed-out, loading, paid, unlimited-links, and legacy Stripe accounts", () => {
    const base = {
      isSignedIn: true,
      userId: "user_free_1",
      effectivePlan: "free" as const,
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: null,
      hasUnlimitedLinks: false,
    };

    expect(isFreeActivationEligible(base)).toBe(true);
    expect(isFreeActivationEligible({ ...base, activeLegacyPlan: "  FREE  " })).toBe(true);
    expect(isFreeActivationEligible({ ...base, activeLegacyPlan: "" })).toBe(true);

    // Must fail closed for all ineligible states
    expect(isFreeActivationEligible({ ...base, isSignedIn: false })).toBe(false);
    expect(isFreeActivationEligible({ ...base, userId: "" })).toBe(false);
    expect(isFreeActivationEligible({ ...base, userId: "   " })).toBe(false);
    expect(isFreeActivationEligible({ ...base, userId: null })).toBe(false);
    expect(isFreeActivationEligible({ ...base, isPlanLoaded: false })).toBe(false);
    expect(isFreeActivationEligible({ ...base, isLegacyPlanChecked: false })).toBe(false);
    expect(isFreeActivationEligible({ ...base, effectivePlan: "premium" })).toBe(false);
    expect(isFreeActivationEligible({ ...base, effectivePlan: "pro" })).toBe(false);
    expect(isFreeActivationEligible({ ...base, effectivePlan: "promax" })).toBe(false);
    expect(isFreeActivationEligible({ ...base, hasUnlimitedLinks: true })).toBe(false);
    expect(isFreeActivationEligible({ ...base, activeLegacyPlan: "pro" })).toBe(false);
    expect(isFreeActivationEligible({ ...base, activeLegacyPlan: "permium" })).toBe(false);
    expect(isFreeActivationEligible({ ...base, activeLegacyPlan: "legacy" })).toBe(false);
  });

  test("resolveLinkActivationMilestones detects 0->1 and <3->=3 crossings and rejects invalid counts", () => {
    expect(ACTIVATION_TARGET_LINK_COUNT).toBe(FREE_LINK_LIMIT);
    expect(resolveLinkActivationMilestones({ previousLinkCount: 0, nextLinkCount: 1 })).toEqual([
      ACTIVATION_EVENTS.firstLinkAdded,
    ]);
    expect(resolveLinkActivationMilestones({ previousLinkCount: 1, nextLinkCount: 2 })).toEqual([]);
    expect(resolveLinkActivationMilestones({ previousLinkCount: 2, nextLinkCount: 3 })).toEqual([
      ACTIVATION_EVENTS.threeLinksAdded,
    ]);
    expect(resolveLinkActivationMilestones({ previousLinkCount: 3, nextLinkCount: 4 })).toEqual([]);
    expect(resolveLinkActivationMilestones({ previousLinkCount: 0, nextLinkCount: 3 })).toEqual([
      ACTIVATION_EVENTS.firstLinkAdded,
      ACTIVATION_EVENTS.threeLinksAdded,
    ]);

    // Invalid / non-monotonic inputs fail closed
    expect(resolveLinkActivationMilestones({ previousLinkCount: -1, nextLinkCount: 1 })).toEqual(
      [],
    );
    expect(resolveLinkActivationMilestones({ previousLinkCount: 1, nextLinkCount: 1 })).toEqual([]);
    expect(resolveLinkActivationMilestones({ previousLinkCount: 2, nextLinkCount: 1 })).toEqual([]);
    expect(resolveLinkActivationMilestones({ previousLinkCount: 0.5, nextLinkCount: 1 })).toEqual(
      [],
    );
    expect(
      resolveLinkActivationMilestones({ previousLinkCount: Number.NaN, nextLinkCount: 1 }),
    ).toEqual([]);
  });

  test("profile and dashboard activation nudges stay non-overlapping with limit banners and honor legacy/paid guards", () => {
    const eligibleBase = {
      isOwner: true,
      isSignedIn: true,
      userId: "user_free_1",
      effectivePlan: "free" as const,
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: null,
      hasUnlimitedLinks: false,
      bonusLinkSlots: 0,
      proGateState: { kind: "upsell" },
    };

    // Profile at 0 links -> distraction-free empty state (showProFeatureLinks: false)
    expect(
      resolveProfileActivationNudgeState({
        ...eligibleBase,
        linkCount: 0,
        approachingLinkState: { kind: "hidden" },
        atLinkLimitState: { kind: "hidden" },
      }),
    ).toEqual({
      kind: "empty",
      linkCount: 0,
      targetLinks: 3,
      remainingLinks: 3,
      freeLinkLimit: 3,
      showProFeatureLinks: false,
    });

    // Profile at 1 link -> next_step with Pro preview links only when proGateState is "upsell"
    expect(
      resolveProfileActivationNudgeState({
        ...eligibleBase,
        linkCount: 1,
        approachingLinkState: { kind: "hidden" },
        atLinkLimitState: { kind: "hidden" },
      }),
    ).toEqual({
      kind: "next_step",
      linkCount: 1,
      targetLinks: 3,
      remainingLinks: 2,
      freeLinkLimit: 3,
      showProFeatureLinks: true,
    });

    // Profile at 2 links for standard Free (3-link cap) -> approaching banner is active -> nudge hides
    expect(
      resolveProfileActivationNudgeState({
        ...eligibleBase,
        linkCount: 2,
        approachingLinkState: { kind: "upsell" },
        atLinkLimitState: { kind: "hidden" },
      }),
    ).toEqual({ kind: "hidden" });

    // Profile at 2 links for referred Free (4-link cap, approaching banner still hidden) -> next_step with freeLinkLimit 4
    expect(
      resolveProfileActivationNudgeState({
        ...eligibleBase,
        bonusLinkSlots: 1,
        linkCount: 2,
        approachingLinkState: { kind: "hidden" },
        atLinkLimitState: { kind: "hidden" },
      }),
    ).toEqual({
      kind: "next_step",
      linkCount: 2,
      targetLinks: 3,
      remainingLinks: 1,
      freeLinkLimit: 4,
      showProFeatureLinks: true,
    });

    // Profile hides at 3 links, for non-owners, Premium unlimited-links, bypassGates, or legacy Stripe payers
    expect(
      resolveProfileActivationNudgeState({
        ...eligibleBase,
        bonusLinkSlots: 1,
        linkCount: 3,
        approachingLinkState: { kind: "hidden" },
        atLinkLimitState: { kind: "hidden" },
      }),
    ).toEqual({ kind: "hidden" });
    expect(
      resolveProfileActivationNudgeState({
        ...eligibleBase,
        isOwner: false,
        linkCount: 0,
        approachingLinkState: { kind: "hidden" },
        atLinkLimitState: { kind: "hidden" },
      }),
    ).toEqual({ kind: "hidden" });
    expect(
      resolveProfileActivationNudgeState({
        ...eligibleBase,
        hasUnlimitedLinks: true,
        linkCount: 0,
        approachingLinkState: { kind: "hidden" },
        atLinkLimitState: { kind: "hidden" },
      }),
    ).toEqual({ kind: "hidden" });
    expect(
      resolveProfileActivationNudgeState({
        ...eligibleBase,
        activeLegacyPlan: "legacy",
        linkCount: 0,
        approachingLinkState: { kind: "hidden" },
        atLinkLimitState: { kind: "hidden" },
      }),
    ).toEqual({ kind: "hidden" });
    expect(
      resolveProfileActivationNudgeState({
        ...eligibleBase,
        bypassGates: true,
        linkCount: 0,
        approachingLinkState: { kind: "hidden" },
        atLinkLimitState: { kind: "hidden" },
      }),
    ).toEqual({ kind: "hidden" });

    // Dashboard activation prompt: active at 0-1 links (organic) and 0-2 links (referred), hidden at limit/approaching/Premium/legacy
    expect(
      resolveDashboardActivationNudgeState({
        ...eligibleBase,
        linkCount: 0,
        linkLimitState: { kind: "hidden" },
        atLinkLimitState: { kind: "hidden" },
      }),
    ).toEqual({
      kind: "active",
      linkCount: 0,
      targetLinks: 3,
      remainingLinks: 3,
      freeLinkLimit: 3,
      showProFeatureLinks: true,
    });
    expect(
      resolveDashboardActivationNudgeState({
        ...eligibleBase,
        linkCount: 2,
        linkLimitState: { kind: "upsell" },
        atLinkLimitState: { kind: "hidden" },
      }),
    ).toEqual({ kind: "hidden" });
    expect(
      resolveDashboardActivationNudgeState({
        ...eligibleBase,
        bonusLinkSlots: 2,
        linkCount: 2,
        linkLimitState: { kind: "hidden" },
        atLinkLimitState: { kind: "hidden" },
      }),
    ).toEqual({
      kind: "active",
      linkCount: 2,
      targetLinks: 3,
      remainingLinks: 1,
      freeLinkLimit: 5,
      showProFeatureLinks: true,
    });
    // Paying Premium user (hasUnlimitedLinks=true, linkLimitState="hidden") MUST stay hidden
    expect(
      resolveDashboardActivationNudgeState({
        ...eligibleBase,
        effectivePlan: "premium",
        hasUnlimitedLinks: true,
        linkCount: 1,
        linkLimitState: { kind: "hidden" },
        atLinkLimitState: { kind: "hidden" },
      }),
    ).toEqual({ kind: "hidden" });
    // Legacy Stripe payer MUST stay hidden
    expect(
      resolveDashboardActivationNudgeState({
        ...eligibleBase,
        activeLegacyPlan: "pro",
        linkCount: 1,
        linkLimitState: { kind: "hidden" },
        atLinkLimitState: { kind: "hidden" },
      }),
    ).toEqual({ kind: "hidden" });
  });
});

describe("Starter templates, protocol stripping, and URL placeholder validation", () => {
  test("every starter template ID exists in LINK_TEMPLATES and builds clean non-submittable prefills", () => {
    for (const id of ACTIVATION_STARTER_TEMPLATE_IDS) {
      const tpl = LINK_TEMPLATE_BY_ID.get(id);
      expect(tpl, `Starter template ${id} must exist in LINK_TEMPLATES`).toBeDefined();
      expect(LINK_TEMPLATES.some((t) => t.id === id)).toBe(true);
    }

    expect(buildTemplatePrefill(LINK_TEMPLATE_BY_ID.get("website")!)).toEqual({
      anchor: "Website",
      icon: "🌐",
      hrefValue: "",
      hrefPlaceholder: "yourwebsite.com",
    });
    expect(buildTemplatePrefill(LINK_TEMPLATE_BY_ID.get("instagram")!)).toEqual({
      anchor: "Instagram",
      icon: "📸",
      hrefValue: "instagram.com/",
      hrefPlaceholder: "instagram.com/yourhandle",
    });
    expect(buildTemplatePrefill(LINK_TEMPLATE_BY_ID.get("linkedin")!)).toEqual({
      anchor: "LinkedIn",
      icon: "💼",
      hrefValue: "linkedin.com/in/",
      hrefPlaceholder: "linkedin.com/in/yourprofile",
    });
    expect(buildTemplatePrefill(LINK_TEMPLATE_BY_ID.get("youtube")!)).toEqual({
      anchor: "YouTube",
      icon: "▶️",
      hrefValue: "youtube.com/@",
      hrefPlaceholder: "youtube.com/@yourchannel",
    });
  });

  test("normalizeLinkHrefInput fixes httpbin.org/HTTPS:// and rejects bare prefixes, template placeholders, dotless hosts, and unsafe schemes", () => {
    expect(stripHttpProtocolForInput("  HTTPS://https://instagram.com/@alex  ")).toBe(
      "instagram.com/@alex",
    );

    expect(normalizeLinkHrefInput("httpbin.org/get")).toEqual({
      valid: true,
      normalizedHref: "https://httpbin.org/get",
    });
    expect(normalizeLinkHrefInput("HTTPS://Example.COM/path")).toEqual({
      valid: true,
      normalizedHref: "https://example.com/path",
    });
    expect(normalizeLinkHrefInput("http://legacy.example.com")).toEqual({
      valid: true,
      normalizedHref: "http://legacy.example.com/",
    });
    expect(normalizeLinkHrefInput("instagram.com/mhurley")).toEqual({
      valid: true,
      normalizedHref: "https://instagram.com/mhurley",
    });
    expect(normalizeLinkHrefInput("example.com:8080/demo")).toEqual({
      valid: true,
      normalizedHref: "https://example.com:8080/demo",
    });

    // Rejects bare starter prefixes, unchanged placeholders, dotless hosts, and non-HTTP(S) schemes
    for (const invalid of [
      "",
      "   ",
      "alex",
      "https://alex",
      "instagram.com/",
      "https://instagram.com/",
      "linkedin.com/in/",
      "youtube.com/@",
      "yourwebsite.com",
      "https://yourwebsite.com",
      "instagram.com/yourhandle",
      "https://linkedin.com/in/yourprofile",
      "youtube.com/@yourchannel",
      "javascript:alert(1)",
      "mailto:you@example.com",
      "tel:+1234567890",
      "tel:1234567890",
    ]) {
      expect(normalizeLinkHrefInput(invalid).valid, `Should reject "${invalid}"`).toBe(false);
    }
  });

  test("selectStarterTemplates hides already-added platforms by hostname even when links are renamed", () => {
    const remaining = selectStarterTemplates([
      { anchor: "My Reels", href: "https://www.instagram.com/creator_one" },
      { anchor: "Videos", href: "https://youtu.be/dQw4w9WgXcQ" },
      { anchor: "Website", href: "https://studio.example.com" },
    ]);
    expect(remaining.map((t) => t.id)).toEqual(["linkedin"]);
  });
});

describe("PostHog Free user activation funnel tracking, 3-tier storage cascade, and isolation", () => {
  test("emits onboarding_completed -> first_link_added -> three_links_added with consistent PII-free properties and time-to-limit", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });
    const storage = createMemoryStorage();
    const t0 = Date.UTC(2026, 11, 14, 10, 0, 0);

    const eligible = {
      userId: "user_free_organic",
      isSignedIn: true,
      effectivePlan: "free" as const,
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: null,
      hasUnlimitedLinks: false,
      storage,
    };

    expect(
      trackOnboardingCompleted({
        ...eligible,
        wasReferred: false,
        bonusLinksEarned: 0,
        now: t0,
      }),
    ).toBe(true);

    // Link 0 -> 1 via starter nudge
    expect(
      trackActivationLinkMilestone({
        ...eligible,
        previousLinkCount: 0,
        nextLinkCount: 1,
        bonusLinksEarned: 0,
        entryMethod: "starter_nudge",
        templateId: "instagram",
        now: t0 + 45_500,
      }),
    ).toEqual(["first_link_added"]);

    // Link 1 -> 2 emits nothing
    expect(
      trackActivationLinkMilestone({
        ...eligible,
        previousLinkCount: 1,
        nextLinkCount: 2,
        bonusLinksEarned: 0,
        entryMethod: "manual",
        templateId: "instagram", // ignored when entry_method is manual
        now: t0 + 90_000,
      }),
    ).toEqual([]);

    // Link 2 -> 3 via template modal with invalid templateId (must be stripped)
    expect(
      trackActivationLinkMilestone({
        ...eligible,
        previousLinkCount: 2,
        nextLinkCount: 3,
        bonusLinksEarned: 0,
        entryMethod: "template_modal",
        templateId: "user@secret.email",
        now: t0 + 180_000,
      }),
    ).toEqual(["three_links_added"]);

    expect(captured).toEqual([
      {
        event: "onboarding_completed",
        props: {
          current_plan: "free",
          is_signed_in: true,
          surface: "onboarding",
          link_count: 0,
          free_link_limit: 3,
          bonus_links_earned: 0,
          has_bonus_slots: false,
          at_free_limit: false,
          was_referred: false,
        },
      },
      {
        event: "first_link_added",
        props: {
          current_plan: "free",
          is_signed_in: true,
          surface: "profile_add_link",
          link_count: 1,
          free_link_limit: 3,
          bonus_links_earned: 0,
          has_bonus_slots: false,
          at_free_limit: false,
          entry_method: "starter_nudge",
          template_id: "instagram",
          seconds_since_onboarding: 45,
          was_referred: false,
        },
      },
      {
        event: "three_links_added",
        props: {
          current_plan: "free",
          is_signed_in: true,
          surface: "profile_add_link",
          link_count: 3,
          free_link_limit: 3,
          bonus_links_earned: 0,
          has_bonus_slots: false,
          at_free_limit: true,
          entry_method: "template_modal",
          seconds_since_onboarding: 180,
          was_referred: false,
        },
      },
    ]);

    // Never emit `source` on activation events (keeps SEO / limit-upsell source attribution pure)
    for (const item of captured) {
      expect(item.props).not.toHaveProperty("source");
    }
  });

  test("referred Free user emits consistent 4-link metadata with at_free_limit=false at 3 links", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });
    const storage = createMemoryStorage();
    const t0 = Date.UTC(2026, 11, 14, 11, 0, 0);

    const referred = {
      userId: "user_referred_1",
      isSignedIn: true,
      effectivePlan: "free" as const,
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: null,
      hasUnlimitedLinks: false,
      bonusLinksEarned: 1,
      storage,
    };

    expect(trackOnboardingCompleted({ ...referred, wasReferred: true, now: t0 })).toBe(true);
    expect(
      trackActivationLinkMilestone({
        ...referred,
        previousLinkCount: 2,
        nextLinkCount: 3,
        entryMethod: "manual",
        now: t0 + 120_000,
      }),
    ).toEqual(["three_links_added"]);

    expect(captured[0]?.props).toMatchObject({
      bonus_links_earned: 1,
      free_link_limit: 4,
      has_bonus_slots: true,
      at_free_limit: false,
      was_referred: true,
    });
    expect(captured[1]?.props).toMatchObject({
      link_count: 3,
      bonus_links_earned: 1,
      free_link_limit: 4,
      has_bonus_slots: true,
      at_free_limit: false,
      was_referred: true,
      seconds_since_onboarding: 120,
    });
  });

  test("deduplicates across delete/re-add and simulated reload, cascades throwing localStorage -> sessionStorage -> memory, and isolates shared-browser accounts", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    // 1. Throwing localStorage (QuotaExceededError on setItem) cascades cleanly to sessionStorage
    const throwingLocal = createThrowingStorage("set-only");
    const workingSession = createMemoryStorage();
    const t0 = Date.UTC(2026, 11, 14, 12, 0, 0);

    const userA = {
      userId: "user_a",
      isSignedIn: true,
      effectivePlan: "free" as const,
      isPlanLoaded: true,
      isLegacyPlanChecked: true,
      activeLegacyPlan: null,
      hasUnlimitedLinks: false,
      storage: throwingLocal,
      fallbackStorage: workingSession,
    };

    expect(
      trackOnboardingCompleted({ ...userA, wasReferred: true, bonusLinksEarned: 1, now: t0 }),
    ).toBe(true);
    expect(workingSession.store.size).toBe(2); // dedupe key + activation context persisted in sessionStorage

    // Simulate reload: clear memory state, retain workingSession -> onboarding does NOT re-fire, and context survives!
    resetAnalyticsStateForTesting();
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });
    expect(
      trackOnboardingCompleted({
        ...userA,
        wasReferred: true,
        bonusLinksEarned: 1,
        now: t0 + 1000,
      }),
    ).toBe(false);
    expect(
      trackActivationLinkMilestone({
        ...userA,
        previousLinkCount: 0,
        nextLinkCount: 1,
        bonusLinksEarned: 1,
        entryMethod: "starter_nudge",
        templateId: "website",
        now: t0 + 30_000,
      }),
    ).toEqual(["first_link_added"]);
    // Delete link and re-add 0->1: must NOT re-emit first_link_added
    expect(
      trackActivationLinkMilestone({
        ...userA,
        previousLinkCount: 0,
        nextLinkCount: 1,
        bonusLinksEarned: 1,
        entryMethod: "manual",
        now: t0 + 40_000,
      }),
    ).toEqual([]);

    // 2. Shared-browser isolation: User B signs in on same storage -> zero bleed from User A!
    const userB = {
      ...userA,
      userId: "user_b",
    };
    expect(
      trackActivationLinkMilestone({
        ...userB,
        previousLinkCount: 0,
        nextLinkCount: 1,
        bonusLinksEarned: 0,
        entryMethod: "manual",
        now: t0 + 50_000,
      }),
    ).toEqual(["first_link_added"]);
    const userBEvent = captured[captured.length - 1];
    expect(userBEvent?.event).toBe("first_link_added");
    expect(userBEvent?.props).not.toHaveProperty("seconds_since_onboarding");
    expect(userBEvent?.props).not.toHaveProperty("was_referred");

    // 3. Both storages throwing + PostHog client throwing still deduplicates via in-memory Set without throwing
    resetAnalyticsStateForTesting();
    setAnalyticsClientForTesting({
      capture: () => {
        throw new Error("PostHog blocked");
      },
    });
    const fullyBlocked = createThrowingStorage("all");
    expect(
      trackOnboardingCompleted({
        userId: "user_blocked",
        isSignedIn: true,
        effectivePlan: "free",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan: null,
        hasUnlimitedLinks: false,
        wasReferred: false,
        bonusLinksEarned: 0,
        storage: fullyBlocked,
        fallbackStorage: fullyBlocked,
        now: t0,
      }),
    ).toBe(true);
    expect(
      trackOnboardingCompleted({
        userId: "user_blocked",
        isSignedIn: true,
        effectivePlan: "free",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan: null,
        hasUnlimitedLinks: false,
        wasReferred: false,
        bonusLinksEarned: 0,
        storage: fullyBlocked,
        fallbackStorage: fullyBlocked,
        now: t0 + 1000,
      }),
    ).toBe(false);
  });

  test("handles corrupted JSON, cross-user poisoned context, future clock skew (>60s), and minor backward skew (0..60s)", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });
    const storage = createMemoryStorage();
    const t0 = Date.UTC(2026, 11, 14, 15, 0, 0);

    // Corrupted JSON -> deleted and omitted (never emits NaN)
    storage.store.set("getatme_activation_ctx_v1:user_corrupt", "{bad json");
    expect(
      trackActivationLinkMilestone({
        userId: "user_corrupt",
        isSignedIn: true,
        effectivePlan: "free",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan: null,
        previousLinkCount: 0,
        nextLinkCount: 1,
        bonusLinksEarned: 0,
        now: t0,
        storage,
      }),
    ).toEqual(["first_link_added"]);
    expect(storage.store.has("getatme_activation_ctx_v1:user_corrupt")).toBe(false);
    expect(captured[0]?.props).not.toHaveProperty("seconds_since_onboarding");

    // Cross-user poisoned payload stored under user_poison's key -> rejected & deleted
    storage.store.set(
      "getatme_activation_ctx_v1:user_poison",
      JSON.stringify({
        userId: "user_other",
        onboardingCompletedAtMs: t0 - 5000,
        wasReferred: true,
      }),
    );
    expect(
      trackActivationLinkMilestone({
        userId: "user_poison",
        isSignedIn: true,
        effectivePlan: "free",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan: null,
        previousLinkCount: 0,
        nextLinkCount: 1,
        bonusLinksEarned: 0,
        now: t0,
        storage,
      }),
    ).toEqual(["first_link_added"]);
    expect(storage.store.has("getatme_activation_ctx_v1:user_poison")).toBe(false);
    expect(captured[1]?.props).not.toHaveProperty("was_referred");

    // Future clock skew (>60s) -> deleted & omitted
    storage.store.set(
      "getatme_activation_ctx_v1:user_future",
      JSON.stringify({
        userId: "user_future",
        onboardingCompletedAtMs: t0 + 120_000,
        wasReferred: false,
      }),
    );
    expect(
      trackActivationLinkMilestone({
        userId: "user_future",
        isSignedIn: true,
        effectivePlan: "free",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan: null,
        previousLinkCount: 0,
        nextLinkCount: 1,
        bonusLinksEarned: 0,
        now: t0,
        storage,
      }),
    ).toEqual(["first_link_added"]);
    expect(storage.store.has("getatme_activation_ctx_v1:user_future")).toBe(false);
    expect(captured[2]?.props).not.toHaveProperty("seconds_since_onboarding");

    // Minor backward skew (30s ahead) -> clamps cleanly to 0
    storage.store.set(
      "getatme_activation_ctx_v1:user_skew",
      JSON.stringify({
        userId: "user_skew",
        onboardingCompletedAtMs: t0 + 30_000,
        wasReferred: false,
      }),
    );
    expect(
      trackActivationLinkMilestone({
        userId: "user_skew",
        isSignedIn: true,
        effectivePlan: "free",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan: null,
        previousLinkCount: 0,
        nextLinkCount: 1,
        bonusLinksEarned: 0,
        now: t0,
        storage,
      }),
    ).toEqual(["first_link_added"]);
    expect(captured[3]?.props?.seconds_since_onboarding).toBe(0);
  });

  test("suppresses all activation events for paid, legacy Stripe, or unchecked accounts", () => {
    const captured: string[] = [];
    setAnalyticsClientForTesting({ capture: (event) => captured.push(event) });
    const storage = createMemoryStorage();

    for (const override of [
      { effectivePlan: "pro" as const },
      { effectivePlan: "premium" as const, hasUnlimitedLinks: true },
      { activeLegacyPlan: "pro" },
      { activeLegacyPlan: "legacy" },
      { isPlanLoaded: false },
      { isLegacyPlanChecked: false },
      { isSignedIn: false },
    ]) {
      expect(
        trackOnboardingCompleted({
          userId: "user_ineligible",
          isSignedIn: true,
          effectivePlan: "free",
          isPlanLoaded: true,
          isLegacyPlanChecked: true,
          activeLegacyPlan: null,
          hasUnlimitedLinks: false,
          wasReferred: false,
          bonusLinksEarned: 0,
          storage,
          ...override,
        }),
      ).toBe(false);

      expect(
        trackActivationLinkMilestone({
          userId: "user_ineligible",
          isSignedIn: true,
          effectivePlan: "free",
          isPlanLoaded: true,
          isLegacyPlanChecked: true,
          activeLegacyPlan: null,
          hasUnlimitedLinks: false,
          previousLinkCount: 0,
          nextLinkCount: 1,
          bonusLinksEarned: 0,
          storage,
          ...override,
        }),
      ).toEqual([]);
    }
    expect(captured).toEqual([]);
  });
});

describe("PostHog activation dashboard contract and structural wiring invariants", () => {
  test("free-activation-funnel.dashboard.json parses cleanly through stripComments, matches all 3 events & limitUpsellSourcePattern, and defines valid FunnelsQuery/TrendsQuery tiles", async () => {
    const raw = await Bun.file(
      `${rootDir}/docs/posthog/free-activation-funnel.dashboard.json`,
    ).text();
    const cleaned = stripComments(raw);
    expect(cleaned).toBe(raw);

    const seoRaw = await Bun.file(
      `${rootDir}/docs/posthog/seo-conversion-funnel.dashboard.json`,
    ).text();
    const seoDashboard = JSON.parse(seoRaw) as { limitUpsellSourcePattern: string };

    const dashboard = JSON.parse(cleaned) as {
      schemaVersion: string;
      activationEvents: string[];
      proPreviewTypes: string[];
      limitUpsellSourcePattern: string;
      dashboard: { name: string };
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
              funnelVizType?: string;
              funnelFromStep?: number;
              funnelToStep?: number;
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

    const canonicalEvents = [
      ACTIVATION_EVENTS.onboardingCompleted,
      ACTIVATION_EVENTS.firstLinkAdded,
      ACTIVATION_EVENTS.threeLinksAdded,
    ];
    expect(dashboard.schemaVersion).toBe("1.0.0");
    expect(dashboard.activationEvents).toEqual(canonicalEvents);
    expect(dashboard.proPreviewTypes).toEqual([...PRO_PREVIEW_TYPES]);
    expect(dashboard.limitUpsellSourcePattern).toBe(seoDashboard.limitUpsellSourcePattern);
    expect(dashboard.limitUpsellSourcePattern).toBe(
      `^(${Object.values(LIMIT_UPSELL_SOURCES).join("|")})$`,
    );

    const bySlug = new Map(dashboard.insights.map((i) => [i.slug, i]));
    expect(dashboard.insights).toHaveLength(7);

    const primary = bySlug.get("free-activation-funnel-3-step");
    const timeToLimit = bySlug.get("free-activation-time-to-limit");
    const byReferral = bySlug.get("free-activation-funnel-by-referral-cohort");
    const byEntryMethod = bySlug.get("free-activation-funnel-by-first-link-entry-method");
    const bridgeToUpsell = bySlug.get("free-activation-to-limit-upsell-conversion");
    const weeklyTrend = bySlug.get("free-activation-weekly-milestones-trend");
    const previewToSubscribed = bySlug.get("pro-preview-to-subscribed-conversion");

    expect(primary?.query.source.series.map((s) => s.event)).toEqual(canonicalEvents);
    expect(primary?.query.source.funnelsFilter?.funnelVizType).toBe("steps");
    expect(primary?.query.source.funnelsFilter?.funnelOrderType).toBe("ordered");

    expect(timeToLimit?.query.source.series.map((s) => s.event)).toEqual(canonicalEvents);
    expect(timeToLimit?.query.source.funnelsFilter?.funnelVizType).toBe("time_to_convert");
    expect(timeToLimit?.query.source.funnelsFilter?.funnelFromStep).toBe(0);
    expect(timeToLimit?.query.source.funnelsFilter?.funnelToStep).toBe(2);

    expect(byReferral?.query.source.series.map((s) => s.event)).toEqual(canonicalEvents);
    expect(byReferral?.query.source.funnelsFilter?.breakdownAttributionType).toBe("step");
    expect(byReferral?.query.source.funnelsFilter?.breakdownAttributionValue).toBe(0);
    expect(byReferral?.query.source.breakdownFilter?.breakdown).toBe("was_referred");

    // 2-step funnel (first_link_added -> three_links_added) attributed to step 0 entry_method
    expect(byEntryMethod?.query.source.series.map((s) => s.event)).toEqual([
      ACTIVATION_EVENTS.firstLinkAdded,
      ACTIVATION_EVENTS.threeLinksAdded,
    ]);
    expect(byEntryMethod?.query.source.funnelsFilter?.breakdownAttributionType).toBe("step");
    expect(byEntryMethod?.query.source.funnelsFilter?.breakdownAttributionValue).toBe(0);
    expect(byEntryMethod?.query.source.breakdownFilter?.breakdown).toBe("entry_method");

    // 5-step bridge funnel to aa86d0f limit upsells
    expect(bridgeToUpsell?.query.source.series.map((s) => s.event)).toEqual([
      ...canonicalEvents,
      "upsell_viewed",
      "subscribed",
    ]);
    expect(String(bridgeToUpsell?.query.source.series[3]?.properties?.[0]?.key ?? "")).toContain(
      dashboard.limitUpsellSourcePattern,
    );
    expect(bridgeToUpsell?.query.source.series[4]?.properties).toBeUndefined();

    // Weekly trend uses dau math across all 3 events
    expect(weeklyTrend?.query.source.kind).toBe("TrendsQuery");
    expect(weeklyTrend?.query.source.interval).toBe("week");
    expect(weeklyTrend?.query.source.series.map((s) => s.event)).toEqual(canonicalEvents);
    expect(weeklyTrend?.query.source.series.every((s) => s.math === "dau")).toBe(true);

    // 3-step Pro Preview conversion funnel (pro_preview_interacted -> checkout_started -> subscribed)
    expect(previewToSubscribed?.query.kind).toBe("InsightVizNode");
    expect(previewToSubscribed?.query.source.kind).toBe("FunnelsQuery");
    expect(previewToSubscribed?.query.source.series.map((s) => s.event)).toEqual([
      PRO_PREVIEW_INTERACTED_EVENT,
      "checkout_started",
      "subscribed",
    ]);
    expect(previewToSubscribed?.query.source.series[0]?.properties).toEqual([
      {
        type: "event",
        key: "preview",
        operator: "exact",
        value: [...PRO_PREVIEW_TYPES],
      },
    ]);
    expect(previewToSubscribed?.query.source.series[1]?.properties).toBeUndefined();
    expect(previewToSubscribed?.query.source.series[2]?.properties).toBeUndefined();
    expect(previewToSubscribed?.query.source.funnelsFilter?.funnelVizType).toBe("steps");
    expect(previewToSubscribed?.query.source.funnelsFilter?.funnelOrderType).toBe("ordered");
    expect(previewToSubscribed?.query.source.funnelsFilter?.breakdownAttributionType).toBe("step");
    expect(previewToSubscribed?.query.source.funnelsFilter?.breakdownAttributionValue).toBe(0);
    expect(previewToSubscribed?.query.source.breakdownFilter).toEqual({
      breakdown_type: "event",
      breakdown: "preview",
    });

    // Every activation EventsNode across all tiles filters current_plan=["free"] & is_signed_in=["true"]
    for (const insight of dashboard.insights) {
      expect(insight.query.kind).toBe("InsightVizNode");
      for (const node of insight.query.source.series) {
        if (!canonicalEvents.includes(node.event as (typeof canonicalEvents)[number])) continue;
        expect(node.properties).toEqual([
          { type: "event", key: "current_plan", operator: "exact", value: ["free"] },
          { type: "event", key: "is_signed_in", operator: "exact", value: ["true"] },
        ]);
      }
    }

    const docMd = await Bun.file(`${rootDir}/docs/posthog/free-activation-funnel.md`).text();
    for (const token of [
      ...canonicalEvents,
      ...ACTIVATION_ENTRY_METHODS,
      ...PRO_PREVIEW_TYPES,
      PRO_PREVIEW_INTERACTED_EVENT,
      "pro-preview-to-subscribed-conversion",
      "printf '%s\\n'",
      "time_to_convert",
      "was_referred",
      "at_free_limit",
      "seconds_since_onboarding",
      "https://us.posthog.com/settings/user-api-keys",
    ]) {
      expect(docMd).toContain(token);
    }
  });

  test("lib/activation.ts stays pure (no @/ aliases and no react/convex/next imports) and UI wiring preserves all invariants", async () => {
    const activationSrc = await Bun.file(`${rootDir}/lib/activation.ts`).text();
    expect(activationSrc).not.toContain('"@/');
    expect(activationSrc).not.toContain("'@/");
    expect(activationSrc).not.toMatch(/from\s+["'](react|convex|next)/);

    const onboardingSrc = await Bun.file(`${rootDir}/app/onboarding/page.tsx`).text();
    expect(onboardingSrc).toContain("useEffectivePlan");
    expect(onboardingSrc).toContain("trackOnboardingCompleted");
    expect(onboardingSrc).toContain("api.users.getCurrentUserProfile");
    expect(onboardingSrc).toContain("#add-link");
    expect(onboardingSrc).toContain('aria-label="Setup steps"');
    expect(onboardingSrc).toContain("<h1");

    const addLinkSrc = await Bun.file(`${rootDir}/components/forms/user/add-link.tsx`).text();
    expect(addLinkSrc).toContain("trackActivationLinkMilestone");
    expect(addLinkSrc).toContain("normalizeLinkHrefInput");
    expect(addLinkSrc).toContain("buildTemplatePrefill");
    expect(addLinkSrc).toContain('setEntryMethod("manual")');
    expect(addLinkSrc).toContain("setTemplateId(undefined)");
    expect(addLinkSrc).not.toContain("currentLinkCount = 0");

    const profileSrc = await Bun.file(`${rootDir}/app/[handle]/page.tsx`).text();
    expect(profileSrc).toContain("resolveProfileActivationNudgeState");
    expect(profileSrc).toContain("ProfileActivationNudge");
    expect(profileSrc).toContain("hasHandledAddLinkHashRef");
    expect(profileSrc).toContain("approachingLinksRef");
    expect(profileSrc).toContain('rel="nofollow"');
    expect(profileSrc).toContain("prefetch={false}");

    const proFeaturesSrc = await Bun.file(`${rootDir}/components/features/pro-features.tsx`).text();
    expect(proFeaturesSrc).toContain('id="analytics"');

    const dashboardSrc = await Bun.file(`${rootDir}/app/[handle]/dashboard/page.tsx`).text();
    expect(dashboardSrc).toContain("resolveDashboardActivationNudgeState");
    expect(dashboardSrc).toContain("dashboard-activation-heading");

    const navbarSrc = await Bun.file(`${rootDir}/components/navbar.tsx`).text();
    expect(navbarSrc).toContain("Finish Setup");
    expect(navbarSrc).toContain("isAuthenticated");
    expect(navbarSrc).toContain("userProfile !== undefined");
    expect(navbarSrc).toContain('pathname !== "/onboarding"');
  });
});
