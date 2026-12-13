import { afterEach, describe, expect, test } from "bun:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import plans from "../.config/plans";
import {
  clearPendingCheckout,
  createCheckoutAttempt,
  evaluateUpgradedConversion,
  readPendingCheckout,
  resetAnalyticsStateForTesting,
  resolvePostHogIdentityAction,
  sanitizeAnalyticsSource,
  setAnalyticsClientForTesting,
  trackCheckoutStarted,
  trackPricingViewed,
  trackSubscribed,
  trackUpsellViewed,
  type StorageLike,
} from "../lib/analytics";
import {
  buildContactEmail,
  contactRequestSchema,
  createRateLimiter,
  escapeHtml,
  getClientIp,
  isAllowedOrigin,
  renderResendTemplate,
  resendTemplateSchema,
  sanitizeEmailSubject,
} from "../lib/contact";
import {
  buildCustomDomainContactHref,
  resolvePricingCardSelection,
  validateCustomDomain,
} from "../lib/plans";
import { rehypeSanitizeTiptap, sanitizeHastTree } from "../lib/sanitize-markdown";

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

function createThrowingStorage(): StorageLike {
  return {
    getItem: () => {
      throw new Error("SecurityError: storage blocked");
    },
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
    removeItem: () => {
      throw new Error("SecurityError");
    },
  };
}

afterEach(() => {
  resetAnalyticsStateForTesting();
});

describe("PostHog conversion funnel tracking and deduplication", () => {
  test("emits pricing_viewed, upsell_viewed, checkout_started, and subscribed with clean numeric USD properties", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    const dedupeStorage = createMemoryStorage();
    const pendingStorage = createMemoryStorage();

    trackPricingViewed({
      source: "Blog_Alternatives_2026",
      currentPlan: "free",
      isSignedIn: false,
    });
    trackUpsellViewed({ surface: "limit_banner_links", requiredPlan: "pro", currentPlan: "free" });
    trackCheckoutStarted({
      plan: "pro",
      planPeriod: "annual",
      source: "limit_banner_links",
      currentPlan: "free",
      isSignedIn: true,
      attemptId: "att_1",
    });
    const fired = trackSubscribed({
      plan: "pro",
      planPeriod: "annual",
      source: "limit_banner_links",
      previousPlan: "free",
      userId: "user_123",
      attemptId: "att_1",
      storage: dedupeStorage,
      pendingStorage,
    });

    expect(fired).toBe(true);
    expect(captured).toEqual([
      {
        event: "pricing_viewed",
        props: {
          source: "blog_alternatives_2026",
          current_plan: "free",
          is_signed_in: false,
        },
      },
      {
        event: "upsell_viewed",
        props: {
          surface: "limit_banner_links",
          source: "limit_banner_links",
          required_plan: "pro",
          current_plan: "free",
        },
      },
      {
        event: "checkout_started",
        props: {
          plan: "pro",
          plan_id: plans.pro.id,
          plan_period: "annual",
          price: 7.99,
          price_display: plans.pro.price.annual,
          currency: "USD",
          source: "limit_banner_links",
          current_plan: "free",
          is_signed_in: true,
          attempt_id: "att_1",
        },
      },
      {
        event: "subscribed",
        props: {
          plan: "pro",
          plan_id: plans.pro.id,
          plan_period: "annual",
          price: 7.99,
          price_display: plans.pro.price.annual,
          currency: "USD",
          source: "limit_banner_links",
          previous_plan: "free",
          attempt_id: "att_1",
        },
      },
    ]);
  });

  test("deduplicates onSubscriptionComplete (attemptId only) followed by /upgraded (attemptId + subscriptionItemId)", () => {
    const captured: string[] = [];
    setAnalyticsClientForTesting({ capture: (e) => captured.push(e) });
    const dedupeStorage = createMemoryStorage();
    const pendingStorage = createMemoryStorage();

    // 1. In-drawer callback has attemptId, no subscriptionItemId
    expect(
      trackSubscribed({
        plan: "pro",
        planPeriod: "annual",
        userId: "user_1",
        attemptId: "att_abc",
        source: "limit_banner_links",
        storage: dedupeStorage,
        pendingStorage,
      }),
    ).toBe(true);

    // 2. Redirect to /upgraded has BOTH attemptId AND Clerk subscriptionItemId -> must NOT double-count
    expect(
      trackSubscribed({
        plan: "pro",
        planPeriod: "annual",
        userId: "user_1",
        attemptId: "att_abc",
        subscriptionItemId: "csub_item_99",
        source: "limit_banner_links",
        storage: dedupeStorage,
        pendingStorage,
      }),
    ).toBe(false);

    // 3. Subsequent upgrade attempt (rotated attemptId) to ProMax fires again
    expect(
      trackSubscribed({
        plan: "promax",
        planPeriod: "month",
        userId: "user_1",
        attemptId: "att_def",
        subscriptionItemId: "csub_item_100",
        source: "profile_plan_info",
        storage: dedupeStorage,
        pendingStorage,
      }),
    ).toBe(true);

    expect(captured).toEqual(["subscribed", "subscribed"]);
  });

  test("rejects free/empty conversions and survives throwing client or blocked Safari Private storage", () => {
    setAnalyticsClientForTesting({
      capture: () => {
        throw new Error("PostHog blocked by adblocker");
      },
    });
    const blockedStorage = createThrowingStorage();

    expect(() =>
      trackPricingViewed({ source: "direct", currentPlan: "free", isSignedIn: false }),
    ).not.toThrow();

    // Invalid userId or free plan returns false
    expect(
      trackSubscribed({ plan: "free", userId: "user_1", attemptId: "a1", storage: blockedStorage }),
    ).toBe(false);
    expect(
      trackSubscribed({ plan: "pro", userId: "", attemptId: "a1", storage: blockedStorage }),
    ).toBe(false);

    // Blocked storage degrades to in-memory dedupe Set without throwing
    expect(
      trackSubscribed({ plan: "pro", userId: "user_1", attemptId: "a2", storage: blockedStorage }),
    ).toBe(true);
    expect(
      trackSubscribed({ plan: "pro", userId: "user_1", attemptId: "a2", storage: blockedStorage }),
    ).toBe(false);
  });

  test("evaluateUpgradedConversion handles PricingTable Premium->Pro, rejects bookmarked /upgraded, and guarantees USD monthly unit parity", () => {
    const now = Date.UTC(2026, 11, 6, 15, 0, 0);
    const pendingStorage = createMemoryStorage();
    const pending = createCheckoutAttempt({
      attemptId: "att_upgrade",
      userId: "user_1",
      targetPlan: "pro",
      planPeriod: "annual",
      previousPlan: "premium",
      source: "pricing_page",
      now,
      storage: pendingStorage,
    });

    // Stale Clerk session still reports Premium on PricingTable upgrade (no ?plan= param) -> wait, do NOT fire
    const staleUpgrade = evaluateUpgradedConversion({
      userId: "user_1",
      confirmedPlan: "premium",
      querySource: "pricing_page",
      pendingCheckout: pending,
      now: now + 5000,
    });
    expect(staleUpgrade.shouldTrack).toBe(false);
    expect(staleUpgrade.waitingForExpectedPlan).toBe(true);

    // Once Clerk confirms Pro, decision fires with Pro + monthly-equivalent annual price (7.99, never cents 9588)
    const confirmedUpgrade = evaluateUpgradedConversion({
      userId: "user_1",
      confirmedPlan: "pro",
      querySource: "pricing_page",
      pendingCheckout: pending,
      activeSubscriptionItem: {
        id: "item_pro_1",
        planKey: "pro",
        planId: plans.pro.id,
        planPeriod: "annual",
        createdAtMs: now + 4000,
      },
      now: now + 5000,
    });
    expect(confirmedUpgrade.shouldTrack).toBe(true);
    expect(confirmedUpgrade.confirmedPaidPlan).toBe("pro");
    expect(confirmedUpgrade.planPeriod).toBe("annual");
    expect(confirmedUpgrade.previousPlan).toBe("premium");
    expect(confirmedUpgrade.attemptId).toBe("att_upgrade");

    // Wire decision directly into trackSubscribed to prove USD monthly unit parity
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({ capture: (event, props) => captured.push({ event, props }) });
    const dedupeStorage = createMemoryStorage();
    expect(
      trackSubscribed({
        plan: confirmedUpgrade.confirmedPaidPlan!,
        planId: confirmedUpgrade.planId,
        planPeriod: confirmedUpgrade.planPeriod,
        source: confirmedUpgrade.source,
        previousPlan: confirmedUpgrade.previousPlan,
        userId: "user_1",
        attemptId: confirmedUpgrade.attemptId,
        subscriptionItemId: confirmedUpgrade.subscriptionItemId,
        storage: dedupeStorage,
      }),
    ).toBe(true);
    expect(captured[0]?.props?.price).toBe(7.99);
    expect(captured[0]?.props?.currency).toBe("USD");
    expect(captured[0]?.props?.plan_id).toBe(plans.pro.id);

    // Skew direction 1: useSubscription() updates to Pro BEFORE Clerk JWT has() refreshes from Premium
    const subAheadOfJwt = evaluateUpgradedConversion({
      userId: "user_1",
      confirmedPlan: "premium",
      querySource: "pricing_page",
      pendingCheckout: pending,
      activeSubscriptionItem: {
        id: "item_pro_2",
        planKey: "pro",
        planId: plans.pro.id,
        planPeriod: "month",
        createdAtMs: now + 4000,
      },
      now: now + 5000,
    });
    expect(subAheadOfJwt.shouldTrack).toBe(true);
    expect(subAheadOfJwt.confirmedPaidPlan).toBe("pro");
    expect(subAheadOfJwt.planId).toBe(plans.pro.id);
    expect(subAheadOfJwt.planPeriod).toBe("month");

    // Skew direction 2: Clerk JWT has() updates to Pro BEFORE useSubscription() refreshes from stale Premium
    const jwtAheadOfSub = evaluateUpgradedConversion({
      userId: "user_1",
      confirmedPlan: "pro",
      querySource: "pricing_page",
      pendingCheckout: pending,
      activeSubscriptionItem: {
        id: "item_old_premium",
        planKey: "premium",
        planId: plans.premium.id,
        planPeriod: "month",
        createdAtMs: now - 86_400_000,
      },
      now: now + 5000,
    });
    expect(jwtAheadOfSub.shouldTrack).toBe(true);
    expect(jwtAheadOfSub.confirmedPaidPlan).toBe("pro");
    // Must NOT leak stale premium item ID, planId, or period into the Pro conversion
    expect(jwtAheadOfSub.planId).toBe(plans.pro.id);
    expect(jwtAheadOfSub.subscriptionItemId).toBeUndefined();
    expect(jwtAheadOfSub.planPeriod).toBe("annual");

    // Free -> Pro via useSubscription() alone (JWT still "free") with recent redirect fallback (pendingCheckout: null)
    const recentFallback = evaluateUpgradedConversion({
      userId: "user_1",
      confirmedPlan: "free",
      querySource: "pricing_page",
      pendingCheckout: null,
      activeSubscriptionItem: {
        id: "item_fresh",
        planKey: "pro",
        planId: plans.pro.id,
        planPeriod: "annual",
        createdAtMs: now - 30_000,
      },
      now,
    });
    expect(recentFallback.shouldTrack).toBe(true);
    expect(recentFallback.confirmedPaidPlan).toBe("pro");

    // Cross-user pending checkout is ignored
    const crossUser = evaluateUpgradedConversion({
      userId: "user_other",
      confirmedPlan: "pro",
      pendingCheckout: pending,
      now: now + 5000,
    });
    expect(crossUser.shouldTrack).toBe(false);

    // Same-tier period switch (Pro Monthly -> Pro Annual): abandoned checkout does NOT log false conversion
    const periodSwitchPending = createCheckoutAttempt({
      attemptId: "att_period",
      userId: "user_1",
      targetPlan: "pro",
      planPeriod: "annual",
      previousPlan: "pro",
      source: "pricing_page",
      now,
      storage: createMemoryStorage(),
    });
    const abandonedPeriodSwitch = evaluateUpgradedConversion({
      userId: "user_1",
      confirmedPlan: "pro",
      pendingCheckout: periodSwitchPending,
      activeSubscriptionItem: {
        id: "item_pro_old",
        planKey: "pro",
        planId: plans.pro.id,
        planPeriod: "month",
        createdAtMs: now - 86_400_000,
      },
      now: now + 10_000,
    });
    expect(abandonedPeriodSwitch.shouldTrack).toBe(false);

    // Completed same-tier period switch (recent annual item) DOES track
    const completedPeriodSwitch = evaluateUpgradedConversion({
      userId: "user_1",
      confirmedPlan: "pro",
      pendingCheckout: periodSwitchPending,
      activeSubscriptionItem: {
        id: "item_pro_annual",
        planKey: "pro",
        planId: plans.pro.id,
        planPeriod: "annual",
        createdAtMs: now + 5000,
      },
      now: now + 10_000,
    });
    expect(completedPeriodSwitch.shouldTrack).toBe(true);
    expect(completedPeriodSwitch.planPeriod).toBe("annual");

    // Bookmarked `/upgraded?source=pricing_page` opened later in a fresh tab (no pending checkout, old item) -> suppressed
    clearPendingCheckout(pendingStorage);
    const bookmarked = evaluateUpgradedConversion({
      userId: "user_1",
      confirmedPlan: "pro",
      querySource: "pricing_page",
      pendingCheckout: readPendingCheckout(pendingStorage, now + 60 * 60_000),
      activeSubscriptionItem: {
        id: "item_pro_1",
        planKey: "pro",
        planId: plans.pro.id,
        planPeriod: "annual",
        createdAtMs: now,
      },
      now: now + 60 * 60_000,
    });
    expect(bookmarked.shouldTrack).toBe(false);

    // Untrusted `?plan=pro` when Clerk confirms free -> rejected
    const spoofed = evaluateUpgradedConversion({
      userId: "user_1",
      confirmedPlan: "free",
      expectedPlanParam: "pro",
      querySource: "pricing_page",
      pendingCheckout: null,
      now,
    });
    expect(spoofed.shouldTrack).toBe(false);
    expect(spoofed.confirmedPaidPlan).toBeNull();

    // Expired pending checkout (>30 min) returns null
    const expiredStorage = createMemoryStorage();
    createCheckoutAttempt({
      attemptId: "att_old",
      userId: "user_1",
      targetPlan: "pro",
      planPeriod: "month",
      previousPlan: "free",
      source: "pricing_page",
      now,
      storage: expiredStorage,
    });
    expect(readPendingCheckout(expiredStorage, now + 31 * 60 * 1000)).toBeNull();
  });

  test("trackSubscribed backfills secondaryItemKey on dedupe hit and persists across simulated page reload", () => {
    const events: string[] = [];
    setAnalyticsClientForTesting({ capture: (name) => events.push(name) });
    const persistentStorage = createMemoryStorage();

    // 1) onSubscriptionComplete fires with attemptId only
    expect(
      trackSubscribed({
        plan: "pro",
        planPeriod: "annual",
        userId: "user_reload",
        attemptId: "att_reload_1",
        storage: persistentStorage,
      }),
    ).toBe(true);

    // 2) /upgraded arrives with attemptId + subscriptionItemId -> deduped AND backfills secondaryItemKey
    expect(
      trackSubscribed({
        plan: "pro",
        planPeriod: "annual",
        userId: "user_reload",
        attemptId: "att_reload_1",
        subscriptionItemId: "csubi_reload_1",
        storage: persistentStorage,
      }),
    ).toBe(false);

    // 3) Simulate full page reload (clears in-memory dedupe set, keeps localStorage) + arrival with itemId ONLY
    resetAnalyticsStateForTesting();
    setAnalyticsClientForTesting({ capture: (name) => events.push(name) });
    expect(
      trackSubscribed({
        plan: "pro",
        planPeriod: "annual",
        userId: "user_reload",
        subscriptionItemId: "csubi_reload_1",
        storage: persistentStorage,
      }),
    ).toBe(false);

    // 4) Fallback key #3 (planId only) deduplicates across reload too
    expect(
      trackSubscribed({
        plan: "promax",
        planId: plans.promax.id,
        userId: "user_plan_fallback",
        storage: persistentStorage,
      }),
    ).toBe(true);
    resetAnalyticsStateForTesting();
    setAnalyticsClientForTesting({ capture: (name) => events.push(name) });
    expect(
      trackSubscribed({
        plan: "promax",
        planId: plans.promax.id,
        userId: "user_plan_fallback",
        storage: persistentStorage,
      }),
    ).toBe(false);

    expect(events).toHaveLength(2);
  });
});

describe("PostHog identity transitions & PricingTable card resolution", () => {
  test("resolvePostHogIdentityAction preserves anonymous sessions and resets on sign-out / account switch", () => {
    expect(resolvePostHogIdentityAction(null, null, false)).toBe("noop");
    expect(resolvePostHogIdentityAction(null, null, true)).toBe("noop");
    expect(resolvePostHogIdentityAction(null, "user_a", true)).toBe("identify");
    expect(resolvePostHogIdentityAction("user_a", "user_a", true)).toBe("noop");
    expect(resolvePostHogIdentityAction("user_a", "user_b", true)).toBe("reset_and_identify");
    expect(resolvePostHogIdentityAction("user_a", null, true)).toBe("reset");
  });

  test("resolvePricingCardSelection maps permium typo, avoids pro/promax collision, and rejects free/disabled", () => {
    expect(
      resolvePricingCardSelection({
        classNames: ["cl-pricingTableCard", "cl-pricingTableCard__permium"],
        titleText: "Premium",
        periodText: "Billed annually",
      }),
    ).toEqual({ planKey: "premium", planPeriod: "annual" });

    expect(
      resolvePricingCardSelection({
        classNames: ["cl-pricingTableCard", "cl-pricingTableCard__promax"],
        titleText: "ProMax",
        periodText: "Billed monthly",
      }),
    ).toEqual({ planKey: "promax", planPeriod: "month" });

    expect(
      resolvePricingCardSelection({
        classNames: ["cl-pricingTableCard", "cl-pricingTableCard__pro"],
        titleText: "Pro",
        periodText: "Billed annually",
      }),
    ).toEqual({ planKey: "pro", planPeriod: "annual" });

    expect(
      resolvePricingCardSelection({
        classNames: ["cl-pricingTableCard", "cl-pricingTableCard__free_user"],
        titleText: "Free",
      }),
    ).toBeNull();

    expect(
      resolvePricingCardSelection({
        classNames: ["cl-pricingTableCard", "cl-pricingTableCard__pro"],
        titleText: "Pro",
        disabled: true,
      }),
    ).toBeNull();
  });
});

describe("Custom domain validation, contact escaping, and TipTap HAST sanitization", () => {
  test("validateCustomDomain & sanitizeAnalyticsSource reject unsafe values", () => {
    expect(validateCustomDomain("  HTTPS://Links.Example.com/  ")).toEqual({
      valid: true,
      normalized: "links.example.com",
    });
    expect(validateCustomDomain("").valid).toBe(false);
    expect(validateCustomDomain("localhost").valid).toBe(false);
    expect(validateCustomDomain("app.localhost").valid).toBe(false);
    expect(validateCustomDomain("getat.me").valid).toBe(false);
    expect(validateCustomDomain("sub.getat.me").valid).toBe(false);
    expect(validateCustomDomain("foo.local").valid).toBe(false);
    expect(validateCustomDomain("javascript:alert(1)").valid).toBe(false);
    expect(validateCustomDomain("foo..bar.com").valid).toBe(false);
    expect(validateCustomDomain("example.com/path").valid).toBe(false);
    expect(validateCustomDomain("example.com:8080").valid).toBe(false);
    expect(validateCustomDomain("127.0.0.1").valid).toBe(false);

    expect(buildCustomDomainContactHref("links.example.com", "studio_one")).toBe(
      "/contact?topic=custom-domain&domain=links.example.com&handle=studio_one",
    );

    expect(sanitizeAnalyticsSource("dashboard_analytics")).toBe("dashboard_analytics");
    expect(sanitizeAnalyticsSource("user@email.com")).toBe("direct");
    expect(sanitizeAnalyticsSource("<script>alert(1)</script>")).toBe("direct");
  });

  test("lib/contact escapes HTML, strips CR/LF from subjects, and builds handle-derived links", () => {
    expect(escapeHtml(`<script>"a"&'b'</script>`)).toBe(
      "&lt;script&gt;&quot;a&quot;&amp;&#39;b&#39;&lt;/script&gt;",
    );
    expect(sanitizeEmailSubject("Hello\r\nBcc: evil@test.com")).toBe("Hello Bcc: evil@test.com");

    const contactEmail = buildContactEmail(
      {
        name: "<b>Mallory</b>",
        email: "mallory@example.com",
        subject: "Setup\r\nInjected",
        message: "Connect <img src=x onerror=alert(1)>",
        topic: "custom-domain",
        domain: "brand.example.com",
        handle: "spoofed_handle",
      },
      { userId: "user_verified_1", handle: "studio_one" },
    );
    expect(contactEmail.to).toBe("contact@getatme.com");
    expect(contactEmail.subject).not.toContain("\r");
    expect(contactEmail.subject).not.toContain("\n");
    expect(contactEmail.html).not.toContain("<img");
    expect(contactEmail.html).toContain("&lt;b&gt;Mallory&lt;/b&gt;");
    expect(contactEmail.html).toContain("brand.example.com");
    expect(contactEmail.html).toContain("user_verified_1");
    expect(contactEmail.html).toContain("https://getat.me/studio_one");
    expect(contactEmail.html).not.toContain("spoofed_handle");

    // General contact inquiry defaults subject cleanly
    const generalEmail = buildContactEmail({
      name: "Alex",
      email: "alex@example.com",
      message: "Hello there",
      topic: "general",
    });
    expect(generalEmail.subject).toBe("New contact from Alex");

    // Zod schemas reject open-relay HTML payloads and unsafe handles
    expect(
      resendTemplateSchema.safeParse({
        email: "victim@example.com",
        subject: "Phish",
        html: "<a href='https://evil.test'>Click</a>",
      }).success,
    ).toBe(false);
    expect(contactRequestSchema.safeParse({ name: "", email: "bad", message: "" }).success).toBe(
      false,
    );
    expect(
      resendTemplateSchema.safeParse({
        template: "referral_referee",
        to: "friend@example.com",
        firstName: "Sam",
        referrerHandle: "bad\r\nhandle",
        targetHandle: "studio_one",
      }).success,
    ).toBe(false);

    // All 4 closed Resend templates + reserved handle fallback
    const refEmail = renderResendTemplate({
      template: "referral_referee",
      to: "friend@example.com",
      firstName: "<script>x</script>",
      referrerHandle: "alice",
      targetHandle: "studio_one",
      message: "Great <b>consultant</b>",
    });
    expect(refEmail.html).toContain("https://getat.me/studio_one");
    expect(refEmail.html).not.toContain("<script>");

    const ownerEmail = renderResendTemplate({
      template: "referral_owner",
      to: "owner@example.com",
      targetHandle: "studio_one",
      referrerHandle: "alice",
      firstName: "Sam",
      refereeEmail: "sam@example.com",
      phone: "555-1234",
      message: "Intro <i>note</i>",
    });
    expect(ownerEmail.html).toContain("555-1234");
    expect(ownerEmail.html).toContain("&lt;i&gt;note&lt;/i&gt;");

    const rescheduledReserved = renderResendTemplate({
      template: "appointment_rescheduled",
      to: "client@example.com",
      bookerName: "Client",
      ownerHandle: "pricing", // reserved route falls back safely to root SITE_URL
      appointmentDateTime: "Mon 10:00 AM",
    });
    expect(rescheduledReserved.html).toContain('href="https://getat.me"');

    const cancelled = renderResendTemplate({
      template: "appointment_cancelled",
      to: "client@example.com",
      bookerName: "<b>Client</b>",
      appointmentDateTime: "Mon 10:00 AM",
    });
    expect(cancelled.subject).toBe("Appointment Cancelled");
    expect(cancelled.html).toContain("&lt;b&gt;Client&lt;/b&gt;");

    // Origin check, IP extraction, and bounded rate limiter
    expect(
      isAllowedOrigin(
        new Headers({
          host: "getat.me",
          origin: "https://getat.me",
          "sec-fetch-site": "same-origin",
        }),
        true,
      ),
    ).toBe(true);
    expect(
      isAllowedOrigin(
        new Headers({
          host: "getat.me",
          origin: "http://getat.me",
          "sec-fetch-site": "same-origin",
        }),
        true,
      ),
    ).toBe(false);
    expect(
      isAllowedOrigin(
        new Headers({
          host: "getat.me",
          origin: "https://evil.test",
          "sec-fetch-site": "cross-site",
        }),
        true,
      ),
    ).toBe(false);
    expect(
      getClientIp(
        new Headers({
          "x-forwarded-for": "1.1.1.1, 2.2.2.2",
          "x-vercel-forwarded-for": "9.9.9.9",
        }),
      ),
    ).toBe("9.9.9.9");

    const limiter = createRateLimiter({ windowMs: 1000, maxRequests: 2, maxBuckets: 2 });
    expect(limiter.isLimited("ip1", 100)).toBe(false);
    expect(limiter.isLimited("ip1", 200)).toBe(false);
    expect(limiter.isLimited("ip1", 300)).toBe(true);
    expect(limiter.isLimited("ip1", 1200)).toBe(false); // window slid
    expect(limiter.isLimited("ip2", 1200)).toBe(false);
    expect(limiter.isLimited("ip3", 1200)).toBe(false); // oldest bucket evicted safely
  });

  test("sanitizeHastTree keeps safe TipTap formatting and drops scripts/handlers/unsafe URLs", () => {
    const tree = {
      type: "root",
      children: [
        {
          type: "element",
          tagName: "p",
          properties: { onclick: "alert(1)", style: "color:red" },
          children: [
            {
              type: "element",
              tagName: "strong",
              properties: {},
              children: [{ type: "text", value: "Hello" }],
            },
            {
              type: "element",
              tagName: "a",
              properties: { href: "https://getat.me/pricing", onclick: "evil()" },
              children: [{ type: "text", value: "Pricing" }],
            },
            {
              type: "element",
              tagName: "a",
              properties: { href: "javascript:alert(1)" },
              children: [{ type: "text", value: "Bad Link" }],
            },
          ],
        },
        {
          type: "element",
          tagName: "script",
          properties: {},
          children: [{ type: "text", value: "alert('xss')" }],
        },
        {
          type: "element",
          tagName: "img",
          properties: { src: "javascript:alert(1)", alt: "bad" },
          children: [],
        },
        {
          type: "element",
          tagName: "img",
          properties: { src: "https://example.com/photo.png", alt: "ok", onerror: "evil()" },
          children: [],
        },
      ],
    };

    const sanitized = sanitizeHastTree(tree);
    expect(sanitized.children?.map((c) => c.tagName)).toEqual(["p", "img"]);
    const p = sanitized.children?.[0];
    expect(p?.properties).toEqual({});
    const goodLink = p?.children?.[1];
    expect(goodLink?.properties?.href).toBe("https://getat.me/pricing");
    expect(goodLink?.properties?.onclick).toBeUndefined();
    const badLink = p?.children?.[2];
    expect(badLink?.properties?.href).toBeUndefined();
    const goodImg = sanitized.children?.[1];
    expect(goodImg?.properties).toEqual({ src: "https://example.com/photo.png", alt: "ok" });
    expect(goodLink?.properties?.rel).toBe("noopener noreferrer nofollow");
    expect(goodLink?.properties?.target).toBe("_blank");

    // End-to-end ReactMarkdown + rehype-raw + rehypeSanitizeTiptap test on real malicious HTML payloads
    const maliciousTipTap = [
      `<div><p onclick="alert(1)"><strong>Safe</strong> <a href="&#106;avascript:alert(1)">Bad</a></p></div>`,
      `<a href="https://getat.me/pricing" rel="opener" target="_self">Good</a>`,
      `<img src="https://example.com/a.png" onerror="alert(2)" alt="pic" />`,
      `<img src="data:image/svg+xml,<svg onload=alert(3)>" />`,
      `<svg onload="alert(4)"><script>alert(5)</script></svg>`,
      `<iframe srcdoc="<script>alert(6)</script>"></iframe>`,
      `<template><script>alert(7)</script></template>`,
      `<style>body{display:none}</style>`,
    ].join("");

    const rendered = renderToStaticMarkup(
      React.createElement(
        ReactMarkdown,
        { rehypePlugins: [rehypeRaw, rehypeSanitizeTiptap] },
        maliciousTipTap,
      ),
    );
    expect(rendered).toContain("<strong>Safe</strong>");
    expect(rendered).toContain('href="https://getat.me/pricing"');
    expect(rendered).toContain('rel="noopener noreferrer nofollow"');
    expect(rendered).toContain('target="_blank"');
    expect(rendered).toContain('src="https://example.com/a.png"');
    expect(rendered).not.toContain("javascript:");
    expect(rendered).not.toContain("onerror");
    expect(rendered).not.toContain("onclick");
    expect(rendered).not.toContain("<script");
    expect(rendered).not.toContain("<svg");
    expect(rendered).not.toContain("<iframe");
    expect(rendered).not.toContain("<template");
    expect(rendered).not.toContain("<style");
    expect(rendered).not.toContain("data:image");
  });
});
