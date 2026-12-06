import { afterEach, beforeEach, describe, expect, setSystemTime, test } from "bun:test";
import { convexTest } from "convex-test";
import { Webhook } from "svix";
import plans from "../.config/plans";
import { api, internal } from "../convex/_generated/api";
import schema from "../convex/schema";
import {
  LEGACY_PLAN_IDS,
  highestClerkPlan,
  parseClerkSubscription,
  planFromId,
} from "../lib/clerk-billing";
import {
  FREE_LINK_LIMIT,
  formatPlanDisplayName,
  hasFeatureAccess,
  hasPlanAccess,
  hasUnlimitedLinksEntitlement,
  isPlanGateBypassed,
  normalizePlanTier,
  resolveClerkPlan,
  resolveEffectivePlan,
  type ClerkHasCheck,
} from "../lib/plans";

const modules = {
  "../convex/users.ts": () => import("../convex/users"),
  "../convex/subscriptions.ts": () => import("../convex/subscriptions"),
  "../convex/clerk.ts": () => import("../convex/clerk"),
  "../convex/http.ts": () => import("../convex/http"),
  "../convex/links.ts": () => import("../convex/links"),
  "../convex/analytics.ts": () => import("../convex/analytics"),
  "../convex/booking.ts": () => import("../convex/booking"),
  "../convex/posts.ts": () => import("../convex/posts"),
  "../convex/_generated/server.ts": () => import("../convex/_generated/server"),
};
const now = Date.UTC(2026, 8, 8);
const secret = `whsec_${Buffer.from("getatme-webhook-regression-test-only").toString("base64")}`;
const originalSecret = process.env.CLERK_CONVEX_WEBHOOK_SECRET;
const originalBypass = process.env.NEXT_PUBLIC_BYPASS_PLAN_GATES;
const originalNodeEnv = process.env.NODE_ENV;

// Minimum fields used from Clerk's documented webhook-specific JSON interface:
// https://github.com/clerk/javascript/blob/main/packages/backend/src/api/resources/JSON.ts
function event(
  options: {
    type?: string;
    status?: string;
    end?: number | null;
    updatedAt?: number;
    planId?: string;
    useNestedPlan?: boolean;
    omitPlanId?: boolean;
    items?: Array<{
      id: string;
      plan_id?: string | null;
      plan?: { id: string } | null;
      status: string;
      period_end: number | null;
    }>;
  } = {},
) {
  const defaultItem = options.omitPlanId
    ? {
        id: "item_test",
        status: options.status ?? "active",
        period_end: options.end === undefined ? now + 60_000 : options.end,
      }
    : options.useNestedPlan
      ? {
          id: "item_test",
          plan: { id: options.planId ?? plans.pro.id },
          status: options.status ?? "active",
          period_end: options.end === undefined ? now + 60_000 : options.end,
        }
      : {
          id: "item_test",
          plan_id: options.planId ?? plans.pro.id,
          status: options.status ?? "active",
          period_end: options.end === undefined ? now + 60_000 : options.end,
          is_free_trial: true,
        };

  return {
    type: options.type ?? "subscription.updated",
    data: {
      object: "commerce_subscription",
      id: "csub_test",
      updated_at: options.updatedAt ?? now,
      payer: { user_id: "owner" },
      items: options.items ?? [defaultItem],
    },
  };
}

function signedRequest(value: unknown, valid = true) {
  const payload = JSON.stringify(value);
  const id = "msg_billing_test";
  const signature = new Webhook(secret).sign(id, new Date(), payload);
  return new Request("https://test.convex.site/clerk", {
    method: "POST",
    headers: {
      "svix-id": id,
      "svix-timestamp": String(Math.floor(Date.now() / 1000)),
      "svix-signature": valid ? signature : "v1,invalid",
    },
    body: payload,
  });
}

beforeEach(() => {
  setSystemTime(now);
  process.env.CLERK_CONVEX_WEBHOOK_SECRET = secret;
});
afterEach(() => {
  setSystemTime();
  if (originalSecret === undefined) delete process.env.CLERK_CONVEX_WEBHOOK_SECRET;
  else process.env.CLERK_CONVEX_WEBHOOK_SECRET = originalSecret;
  if (originalBypass === undefined) delete process.env.NEXT_PUBLIC_BYPASS_PLAN_GATES;
  else process.env.NEXT_PUBLIC_BYPASS_PLAN_GATES = originalBypass;
  if (originalNodeEnv === undefined)
    delete (process.env as Record<string, string | undefined>).NODE_ENV;
  else (process.env as Record<string, string | undefined>).NODE_ENV = originalNodeEnv;
});

describe("verified Clerk billing fulfills the purchased plan", () => {
  test("a signed trial snapshot unlocks Pro and preserves an existing profile", async () => {
    const t = convexTest(schema, modules);
    const owner = t.withIdentity({ subject: "owner" });
    await owner.mutation(api.users.setHandle, { handle: "studio_one" });
    const request = signedRequest(event());
    const response = await t.fetch("/clerk", {
      method: request.method,
      headers: request.headers,
      body: await request.text(),
    });
    expect(response.status).toBe(200);
    const profile = await owner.query(api.users.getCurrentUserProfile, {});
    expect(profile?.handle).toBe("studio_one");
    expect(profile?.subscriptionPlan).toBe("pro");
  });

  test.each([
    [plans.premium.id, "premium"],
    [plans.pro.id, "pro"],
    [LEGACY_PLAN_IDS.pro, "pro"],
    [plans.promax.id, "promax"],
    [LEGACY_PLAN_IDS.promax, "promax"],
  ] as const)("maps every current and legacy cplan_ ID (%s -> %s)", async (planId, expected) => {
    expect(planFromId(planId)).toBe(expected);
    const t = convexTest(schema, modules);
    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ planId }))!,
    );
    const owner = t.withIdentity({ subject: "owner" });
    expect((await owner.query(api.users.getCurrentUserProfile, {}))?.subscriptionPlan).toBe(
      expected,
    );
    expect(
      await owner.query(api.users.userHasFeature, { userId: "owner", feature: "unlimited_links" }),
    ).toBe(true);
  });

  test.each([
    ["subscription.created", "active", "pro"],
    ["subscription.updated", "active", "pro"],
    ["subscription.active", "active", "pro"],
    ["subscription.pastDue", "past_due", "free"],
  ] as const)("accepts all 4 Clerk subscription webhook types (%s)", async (type, status, expected) => {
    const t = convexTest(schema, modules);
    const parsed = parseClerkSubscription(event({ type, status }));
    expect(parsed).not.toBeNull();
    await t.mutation(internal.subscriptions.applyClerkSnapshot, parsed!);
    expect(
      (await t.withIdentity({ subject: "owner" }).query(api.users.getCurrentUserProfile, {}))
        ?.subscriptionPlan,
    ).toBe(expected);
  });

  test("supports nested item.plan.id fallback and rejects missing plan IDs", () => {
    const nested = parseClerkSubscription(event({ useNestedPlan: true, planId: plans.premium.id }));
    expect(nested?.items[0].planId).toBe(plans.premium.id);
    expect(() => parseClerkSubscription(event({ omitPlanId: true }))).toThrow("no plan ID");
  });

  test("an invalid signature cannot create an account or grant a paid plan", async () => {
    const t = convexTest(schema, modules);
    const request = signedRequest(event(), false);
    const response = await t.fetch("/clerk", {
      method: request.method,
      headers: request.headers,
      body: await request.text(),
    });
    expect(response.status).toBe(400);
    expect(await t.run((ctx) => ctx.db.query("clerkBillingSnapshots").collect())).toHaveLength(0);
    expect(await t.run((ctx) => ctx.db.query("users").collect())).toHaveLength(0);
  });

  test("retries and older deliveries cannot undo a more recent upgrade", async () => {
    const t = convexTest(schema, modules);
    const newer = parseClerkSubscription(event({ planId: plans.promax.id, updatedAt: now + 2 }))!;
    await t.mutation(internal.subscriptions.applyClerkSnapshot, newer);
    await t.mutation(internal.subscriptions.applyClerkSnapshot, newer);
    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ status: "ended" }))!,
    );
    expect(await t.run((ctx) => ctx.db.query("clerkBillingSnapshots").collect())).toHaveLength(1);
    expect(
      (await t.withIdentity({ subject: "owner" }).query(api.users.getCurrentUserProfile, {}))
        ?.subscriptionPlan,
    ).toBe("promax");
  });

  test("cancellation keeps access until period end, then expires without another webhook", async () => {
    const t = convexTest(schema, modules);
    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ status: "canceled" }))!,
    );
    const owner = t.withIdentity({ subject: "owner" });
    expect((await owner.query(api.users.getCurrentUserProfile, {}))?.subscriptionPlan).toBe("pro");
    expect(
      await owner.query(api.users.userHasFeature, { userId: "owner", feature: "booking" }),
    ).toBe(true);
    setSystemTime(now + 60_001);
    // Even BEFORE expireClerkPlan runs, live reads revoke expired snapshot immediately
    expect(
      await owner.query(api.users.userHasFeature, { userId: "owner", feature: "booking" }),
    ).toBe(false);
    await t.mutation(internal.subscriptions.expireClerkPlan, { userId: "owner", updatedAt: now });
    expect((await owner.query(api.users.getCurrentUserProfile, {}))?.subscriptionPlan).toBe("free");
  });

  test("periodEnd null grants active but denies canceled; exact boundary periodEnd === now denies", () => {
    expect(
      highestClerkPlan([{ planId: plans.pro.id, status: "active", periodEnd: null }], now),
    ).toBe("pro");
    expect(
      highestClerkPlan([{ planId: plans.pro.id, status: "canceled", periodEnd: null }], now),
    ).toBe("free");
    expect(
      highestClerkPlan([{ planId: plans.pro.id, status: "active", periodEnd: now }], now),
    ).toBe("free");
  });

  test("staggered multi-item downgrade steps down from promax to pro instead of free", async () => {
    const t = convexTest(schema, modules);
    const parsed = parseClerkSubscription(
      event({
        items: [
          {
            id: "item_promax",
            plan_id: plans.promax.id,
            status: "canceled",
            period_end: now + 60_000,
          },
          {
            id: "item_pro",
            plan_id: plans.pro.id,
            status: "active",
            period_end: now + 120_000,
          },
        ],
      }),
    )!;
    await t.mutation(internal.subscriptions.applyClerkSnapshot, parsed);
    const owner = t.withIdentity({ subject: "owner" });
    expect((await owner.query(api.users.getCurrentUserProfile, {}))?.subscriptionPlan).toBe(
      "promax",
    );

    setSystemTime(now + 60_001);
    await t.mutation(internal.subscriptions.expireClerkPlan, { userId: "owner", updatedAt: now });
    expect((await owner.query(api.users.getCurrentUserProfile, {}))?.subscriptionPlan).toBe("pro");

    setSystemTime(now + 120_001);
    await t.mutation(internal.subscriptions.expireClerkPlan, { userId: "owner", updatedAt: now });
    expect((await owner.query(api.users.getCurrentUserProfile, {}))?.subscriptionPlan).toBe("free");
  });

  test("active legacy subscription with unknown priceId fails loudly in reconciliation", async () => {
    const t = convexTest(schema, modules);
    await t.run(async (ctx) => {
      await ctx.db.insert("subscriptions", {
        userId: "owner",
        subscriptionId: "legacy_unknown",
        priceId: "price_unknown_plan",
        expires: now + 60_000,
      });
    });
    await expect(
      t.mutation(
        internal.subscriptions.applyClerkSnapshot,
        parseClerkSubscription(event({ status: "ended" }))!,
      ),
    ).rejects.toThrow("explicit plan mapping");
  });

  test("a stale expiry job cannot revoke a renewed subscription", async () => {
    const t = convexTest(schema, modules);
    await t.mutation(internal.subscriptions.applyClerkSnapshot, parseClerkSubscription(event())!);
    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ updatedAt: now + 1, end: now + 120_000 }))!,
    );
    setSystemTime(now + 60_001);
    await t.mutation(internal.subscriptions.expireClerkPlan, { userId: "owner", updatedAt: now });
    expect(
      (await t.withIdentity({ subject: "owner" }).query(api.users.getCurrentUserProfile, {}))
        ?.subscriptionPlan,
    ).toBe("pro");
  });

  test("existing legacy subscriptions retain their paid period and expire live without stale escalation", async () => {
    const t = convexTest(schema, modules);
    const owner = t.withIdentity({ subject: "owner" });
    await owner.mutation(api.users.setHandle, { handle: "legacy_pro" });
    await t.run(async (ctx) => {
      const user = await ctx.db
        .query("users")
        .withIndex("by_userId", (q) => q.eq("userId", "owner"))
        .first();
      if (user) await ctx.db.patch(user._id, { subscriptionPlan: "pro" });
      await ctx.db.insert("subscriptions", {
        userId: "owner",
        subscriptionId: "legacy_sub",
        priceId: LEGACY_PLAN_IDS.promax,
        expires: now + 120_000,
      });
    });

    const activeProfile = await owner.query(api.users.getCurrentUserProfile, {});
    expect(activeProfile?.subscriptionPlan).toBe("promax");
    expect(activeProfile?.activeLegacyPlan).toBe("promax");
    expect(activeProfile?.hasAuthoritativeSnapshot).toBe(false);

    const publicProfile = await t.query(api.users.getUserByHandle, { handle: "legacy_pro" });
    expect(publicProfile?.subscriptionPlan).toBe("promax");
    expect((publicProfile as Record<string, unknown>)?.activeLegacyPlan).toBeUndefined();

    // Once expired, BOTH getCurrentUserProfile, getUserByHandle, and userHasFeature return free/false
    // even though raw users.subscriptionPlan was never overwritten.
    setSystemTime(now + 120_001);
    const expiredProfile = await owner.query(api.users.getCurrentUserProfile, {});
    expect(expiredProfile?.subscriptionPlan).toBe("free");
    expect(expiredProfile?.activeLegacyPlan).toBeUndefined();
    expect(
      (await t.query(api.users.getUserByHandle, { handle: "legacy_pro" }))?.subscriptionPlan,
    ).toBe("free");
    expect(
      await owner.query(api.users.userHasFeature, { userId: "owner", feature: "unlimited_links" }),
    ).toBe(false);
  });

  test("active legacy subscription unions with ended Clerk snapshot, unlocks gated mutations, and expires cleanly", async () => {
    const t = convexTest(schema, modules);
    const owner = t.withIdentity({ subject: "owner" });
    await owner.mutation(api.users.setHandle, { handle: "hybrid_pro" });
    await t.run(async (ctx) => {
      await ctx.db.insert("subscriptions", {
        userId: "owner",
        subscriptionId: "legacy_sub",
        priceId: LEGACY_PLAN_IDS.promax,
        expires: now + 120_000,
      });
    });

    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ status: "ended", updatedAt: now }))!,
    );

    const profile = await owner.query(api.users.getCurrentUserProfile, {});
    expect(profile?.subscriptionPlan).toBe("promax");
    expect(profile?.activeLegacyPlan).toBe("promax");
    expect(profile?.hasAuthoritativeSnapshot).toBe(true);
    expect((await t.run((ctx) => ctx.db.query("subscriptions").collect()))[0].subscriptionId).toBe(
      "legacy_sub",
    );

    // Gated mutations succeed while legacy ProMax is active even with ended Clerk snapshot
    await owner.mutation(api.booking.updateBookingAvailability, { userId: "owner", enabled: true });
    const postId = await owner.mutation(api.posts.createPost, {
      userId: "owner",
      content: "Legacy ProMax post",
    });
    expect(postId).toBeTruthy();

    // Once legacy expires, live reads and gated mutations immediately revoke to free
    setSystemTime(now + 120_001);
    const afterExpiry = await owner.query(api.users.getCurrentUserProfile, {});
    expect(afterExpiry?.subscriptionPlan).toBe("free");
    expect(afterExpiry?.activeLegacyPlan).toBeUndefined();
    await expect(
      owner.mutation(api.posts.createPost, { userId: "owner", content: "Expired post" }),
    ).rejects.toThrow("Upgrade to ProMax");

    await t.mutation(internal.subscriptions.expireClerkPlan, { userId: "owner", updatedAt: now });
    expect((await owner.query(api.users.getCurrentUserProfile, {}))?.subscriptionPlan).toBe("free");
  });

  test("parseClerkSubscription accepts omitted period_end and org-scoped payer.user_id: null", () => {
    const withoutPeriodEnd = {
      type: "subscription.updated",
      data: {
        id: "csub_opt",
        object: "commerce_subscription",
        updated_at: now,
        payer: { user_id: "owner", organization_id: null },
        items: [
          { id: "csubi_1", status: "active", plan_id: plans.pro.id, period_end: now + 60_000 },
          { id: "csubi_2", status: "upcoming", plan_id: plans.promax.id },
        ],
      },
    };
    const parsed = parseClerkSubscription(withoutPeriodEnd);
    expect(parsed?.items[1].periodEnd).toBeNull();

    const orgWithNullUser = {
      type: "subscription.updated",
      data: {
        id: "csub_org",
        object: "commerce_subscription",
        updated_at: now,
        payer: { user_id: null, organization_id: "org_123" },
        items: [{ id: "csubi_3", status: "active", plan_id: plans.pro.id }],
      },
    };
    expect(parseClerkSubscription(orgWithNullUser)).toBeNull();
  });

  test.each([
    "upcoming",
    "incomplete",
    "past_due",
    "ended",
    "expired",
    "abandoned",
  ])("%s cannot grant paid access", (status) => {
    expect(highestClerkPlan(parseClerkSubscription(event({ status }))!.items, now)).toBe("free");
  });

  test("a deferred downgrade keeps the higher current plan until its period ends", () => {
    const items = [
      { planId: plans.promax.id, status: "canceled", periodEnd: now + 60_000 },
      { planId: plans.pro.id, status: "upcoming", periodEnd: null },
    ];
    expect(highestClerkPlan(items, now)).toBe("promax");
    expect(highestClerkPlan(items, now + 60_000)).toBe("free");
  });

  test("malformed known events fail visibly; unrelated or organization events are ignored", () => {
    expect(() => parseClerkSubscription({ type: "subscription.updated", data: {} })).toThrow();
    expect(parseClerkSubscription({ type: "paymentAttempt.updated", data: {} })).toBeNull();
    const organization = event();
    organization.data.payer = { organization_id: "org_test" } as never;
    expect(parseClerkSubscription(organization)).toBeNull();
    expect(highestClerkPlan([{ planId: "unknown", status: "active", periodEnd: null }], now)).toBe(
      "free",
    );
  });
});

describe("Convex backend authorization & server-side plan enforcement", () => {
  test("userHasFeature and getUserSubscriptions enforce requireOwner and full tier/feature matrix", async () => {
    const t = convexTest(schema, modules);
    const owner = t.withIdentity({ subject: "owner" });
    const attacker = t.withIdentity({ subject: "attacker" });

    for (const actor of [t, attacker]) {
      await expect(
        actor.query(api.users.userHasFeature, { userId: "owner", feature: "unlimited_links" }),
      ).rejects.toThrow();
      await expect(
        actor.query(api.users.getUserSubscriptions, { userId: "owner" }),
      ).rejects.toThrow();
    }

    // Free user: denied all features
    expect(
      await owner.query(api.users.userHasFeature, { userId: "owner", feature: "unlimited_links" }),
    ).toBe(false);
    expect(
      await owner.query(api.users.userHasFeature, { userId: "owner", feature: "booking" }),
    ).toBe(false);

    // Premium: unlimited_links only
    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ planId: plans.premium.id, updatedAt: now + 1 }))!,
    );
    expect(
      await owner.query(api.users.userHasFeature, { userId: "owner", feature: "unlimited_links" }),
    ).toBe(true);
    expect(
      await owner.query(api.users.userHasFeature, { userId: "owner", feature: "booking" }),
    ).toBe(false);
    expect(
      await owner.query(api.users.userHasFeature, { userId: "owner", feature: "custom_domain" }),
    ).toBe(false);

    // Pro: Premium + all Pro features, denied ProMax
    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ planId: plans.pro.id, updatedAt: now + 2 }))!,
    );
    for (const feat of [
      "unlimited_links",
      "booking",
      "analytics",
      "custom_domain",
      "referrals",
      "social_proof",
      "live_messaging",
      "notifications",
    ]) {
      expect(await owner.query(api.users.userHasFeature, { userId: "owner", feature: feat })).toBe(
        true,
      );
    }
    for (const feat of [
      "payments",
      "custom_availability",
      "rich_posts",
      "verified_badge",
      "vetted_badge",
      "referral_commissions",
    ]) {
      expect(await owner.query(api.users.userHasFeature, { userId: "owner", feature: feat })).toBe(
        false,
      );
    }

    // ProMax: all known features allowed, unknown features fail closed; Clerk-only has no activeLegacyPlan
    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ planId: plans.promax.id, updatedAt: now + 3 }))!,
    );
    const clerkOnlyProfile = await owner.query(api.users.getCurrentUserProfile, {});
    expect(clerkOnlyProfile?.activeLegacyPlan).toBeUndefined();
    expect(clerkOnlyProfile?.hasAuthoritativeSnapshot).toBe(true);
    expect(await owner.query(api.users.getUserSubscriptions, { userId: "owner" })).toEqual([]);
    for (const feat of [
      "payments",
      "custom_availability",
      "rich_posts",
      "verified_badge",
      "vetted_badge",
      "referral_commissions",
    ]) {
      expect(await owner.query(api.users.userHasFeature, { userId: "owner", feature: feat })).toBe(
        true,
      );
    }
    expect(
      await owner.query(api.users.userHasFeature, { userId: "owner", feature: "unknown_feature" }),
    ).toBe(false);
  });

  test("links mutation validates http(s) protocols and enforces 3-link cap for snapshot-tracked free users without locking out pre-snapshot users", async () => {
    const t = convexTest(schema, modules);
    const owner = t.withIdentity({ subject: "owner" });

    // Protocol and malformed URL validation on createLink and updateLink
    await expect(
      owner.mutation(api.links.createLink, {
        anchor: "XSS",
        href: "javascript:alert(1)",
      }),
    ).rejects.toThrow("http:// or https://");
    await expect(
      owner.mutation(api.links.createLink, {
        anchor: "Malformed",
        href: "not-a-url",
      }),
    ).rejects.toThrow("valid http(s) URL");

    const firstId = await owner.mutation(api.links.createLink, {
      anchor: "Link 1",
      href: "https://example.com/1",
      publishAt: now + 86_400_000, // scheduled link still counts toward free cap
    });
    await expect(
      owner.mutation(api.links.updateLink, {
        id: firstId,
        href: "javascript:alert(2)",
      }),
    ).rejects.toThrow("http:// or https://");

    // Pre-snapshot legacy user (expired legacy row, no clerkBillingSnapshots) is NOT locked out pre-backfill
    await t.run(async (ctx) => {
      await ctx.db.insert("subscriptions", {
        userId: "owner",
        subscriptionId: "old_stripe",
        priceId: LEGACY_PLAN_IDS.pro,
        expires: now - 1000,
      });
    });
    for (let i = 2; i <= 4; i++) {
      await owner.mutation(api.links.createLink, {
        anchor: `Link ${i}`,
        href: `https://example.com/${i}`,
      });
    }

    // Snapshot-tracked free user IS blocked at 4th link (even with scheduled links)
    const freeUser = t.withIdentity({ subject: "free_snap" });
    await t.mutation(internal.subscriptions.applyClerkSnapshot, {
      userId: "free_snap",
      subscriptionId: "csub_free",
      updatedAt: now,
      items: [{ id: "item_1", planId: plans.pro.id, status: "ended", periodEnd: now - 1000 }],
    });
    for (let i = 1; i <= FREE_LINK_LIMIT; i++) {
      await freeUser.mutation(api.links.createLink, {
        anchor: `Free ${i}`,
        href: `https://example.com/f${i}`,
        publishAt: now + 86_400_000,
      });
    }
    await expect(
      freeUser.mutation(api.links.createLink, {
        anchor: "Free 4",
        href: "https://example.com/f4",
      }),
    ).rejects.toThrow("limited to 3 links");

    // Upgrading snapshot to Premium unlocks 4th link immediately
    await t.mutation(internal.subscriptions.applyClerkSnapshot, {
      userId: "free_snap",
      subscriptionId: "csub_free",
      updatedAt: now + 1,
      items: [
        { id: "item_2", planId: plans.premium.id, status: "active", periodEnd: now + 60_000 },
      ],
    });
    await freeUser.mutation(api.links.createLink, {
      anchor: "Premium 4",
      href: "https://example.com/f4",
    });
  });

  test("analytics queries enforce requireOwner, clamp days, preserve pre-snapshot grace, and strip Pro fields for snapshot-tracked non-Pro users", async () => {
    const t = convexTest(schema, modules);
    const owner = t.withIdentity({ subject: "owner" });
    const attacker = t.withIdentity({ subject: "attacker" });

    // Seed current events plus historical events at -2 days and -95 days to prove real day clamping
    await t.mutation(api.analytics.trackEvent, { userId: "owner", eventType: "page_view" });
    await t.mutation(api.analytics.trackEvent, { userId: "owner", eventType: "link_click" });
    await t.mutation(api.analytics.trackEvent, { userId: "owner", eventType: "booking_request" });
    await t.mutation(api.analytics.trackEvent, { userId: "owner", eventType: "message" });
    await t.run(async (ctx) => {
      await ctx.db.insert("analytics", {
        userId: "owner",
        eventType: "page_view",
        createdAt: now - 2 * 86_400_000,
      });
      await ctx.db.insert("analytics", {
        userId: "owner",
        eventType: "page_view",
        createdAt: now - 95 * 86_400_000,
      });
      // Expired legacy row without snapshot -> pre-snapshot migration grace (does not strip Pro)
      await ctx.db.insert("subscriptions", {
        userId: "owner",
        subscriptionId: "old_stripe_analytics",
        priceId: LEGACY_PLAN_IDS.pro,
        expires: now - 1000,
      });
    });

    for (const actor of [t, attacker]) {
      await expect(
        actor.query(api.analytics.getBasicAnalytics, { userId: "owner" }),
      ).rejects.toThrow();
      await expect(actor.query(api.analytics.getAnalytics, { userId: "owner" })).rejects.toThrow();
    }

    // days: 999 clamps to 90 -> includes -2d event, excludes -95d event (5 total)
    const clampedHigh = await owner.query(api.analytics.getBasicAnalytics, {
      userId: "owner",
      days: 999,
    });
    expect(clampedHigh).toEqual({ pageViews: 2, linkClicks: 1, totalEvents: 5 });

    // days: 0 and -5 clamp to 1 -> excludes -2d and -95d events (4 total)
    expect(
      await owner.query(api.analytics.getBasicAnalytics, { userId: "owner", days: 0 }),
    ).toEqual({ pageViews: 1, linkClicks: 1, totalEvents: 4 });
    expect(
      await owner.query(api.analytics.getBasicAnalytics, { userId: "owner", days: -5 }),
    ).toEqual({ pageViews: 1, linkClicks: 1, totalEvents: 4 });

    // NaN defaults to 30 -> includes -2d event, excludes -95d event
    expect(
      await owner.query(api.analytics.getBasicAnalytics, { userId: "owner", days: Number.NaN }),
    ).toEqual({ pageViews: 2, linkClicks: 1, totalEvents: 5 });

    // Pre-snapshot expired-legacy user retains Pro analytics until snapshot exists
    const graceAnalytics = await owner.query(api.analytics.getAnalytics, {
      userId: "owner",
      days: 30,
    });
    expect(graceAnalytics.bookingRequests).toBe(1);
    expect(graceAnalytics.messages).toBe(1);

    // Snapshot-tracked free user gets zeroed Pro analytics fields
    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ status: "ended" }))!,
    );
    const gated = await owner.query(api.analytics.getAnalytics, { userId: "owner", days: 30 });
    expect(gated.pageViews).toBe(2);
    expect(gated.linkClicks).toBe(1);
    expect(gated.bookingRequests).toBe(0);
    expect(gated.messages).toBe(0);
    expect(gated.eventsByDay).toEqual([]);

    // Snapshot-tracked Premium user ALSO gets zeroed Pro analytics fields (Pro required)
    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ planId: plans.premium.id, updatedAt: now + 1 }))!,
    );
    const gatedPremium = await owner.query(api.analytics.getAnalytics, {
      userId: "owner",
      days: 30,
    });
    expect(gatedPremium.bookingRequests).toBe(0);
    expect(gatedPremium.messages).toBe(0);
    expect(gatedPremium.eventsByDay).toEqual([]);

    // Pro snapshot unlocks full breakdown
    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ planId: plans.pro.id, updatedAt: now + 2 }))!,
    );
    const unlocked = await owner.query(api.analytics.getAnalytics, { userId: "owner", days: 30 });
    expect(unlocked.bookingRequests).toBe(1);
    expect(unlocked.messages).toBe(1);
    expect(unlocked.eventsByDay.length).toBeGreaterThanOrEqual(1);
  });

  test("booking and posts enforce Pro / ProMax across Free, Premium, Pro, ProMax while preserving expired-legacy pre-snapshot grace", async () => {
    const t = convexTest(schema, modules);
    const owner = t.withIdentity({ subject: "owner" });

    // Expired legacy row with NO clerkBillingSnapshots -> pre-snapshot grace allows booking, posts, repost
    await t.run(async (ctx) => {
      await ctx.db.insert("subscriptions", {
        userId: "owner",
        subscriptionId: "old_stripe_booking",
        priceId: LEGACY_PLAN_IDS.promax,
        expires: now - 1000,
      });
    });
    await owner.mutation(api.booking.updateBookingAvailability, { userId: "owner", enabled: true });
    await t.mutation(api.booking.createAppointment, {
      userId: "owner",
      name: "Grace Visitor",
      email: "grace@example.test",
      appointmentDate: "2026-10-01",
      appointmentTime: "09:30",
    });
    const seedPostId = await owner.mutation(api.posts.createPost, {
      userId: "owner",
      content: "Pre-snapshot post",
    });
    await owner.mutation(api.posts.repost, { userId: "owner", postId: seedPostId });

    // Snapshot-tracked free user is rejected on booking, createAppointment, createPost, and repost
    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ status: "ended", updatedAt: now + 1 }))!,
    );
    await expect(
      owner.mutation(api.booking.updateBookingAvailability, { userId: "owner", enabled: true }),
    ).rejects.toThrow("Upgrade to Pro");
    await expect(
      t.mutation(api.booking.createAppointment, {
        userId: "owner",
        name: "Visitor",
        email: "visitor@example.test",
        appointmentDate: "2026-10-01",
        appointmentTime: "10:00",
      }),
    ).rejects.toThrow("not accepting bookings");
    await expect(
      owner.mutation(api.posts.createPost, { userId: "owner", content: "Blocked post" }),
    ).rejects.toThrow("Upgrade to ProMax");
    await expect(
      owner.mutation(api.posts.repost, { userId: "owner", postId: seedPostId }),
    ).rejects.toThrow("Upgrade to ProMax");

    // Snapshot-tracked Premium user is ALSO rejected on booking & posts (Pro / ProMax required)
    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ planId: plans.premium.id, updatedAt: now + 2 }))!,
    );
    await expect(
      owner.mutation(api.booking.updateBookingAvailability, { userId: "owner", enabled: true }),
    ).rejects.toThrow("Upgrade to Pro");
    await expect(
      t.mutation(api.booking.createAppointment, {
        userId: "owner",
        name: "Visitor",
        email: "visitor@example.test",
        appointmentDate: "2026-10-01",
        appointmentTime: "10:30",
      }),
    ).rejects.toThrow("not accepting bookings");
    await expect(
      owner.mutation(api.posts.createPost, { userId: "owner", content: "Premium blocked post" }),
    ).rejects.toThrow("Upgrade to ProMax");
    await expect(
      owner.mutation(api.posts.repost, { userId: "owner", postId: seedPostId }),
    ).rejects.toThrow("Upgrade to ProMax");

    // Pro snapshot allows default booking toggle & public createAppointment, rejects custom availability, createPost, & repost
    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ planId: plans.pro.id, updatedAt: now + 3 }))!,
    );
    await owner.mutation(api.booking.updateBookingAvailability, {
      userId: "owner",
      enabled: true,
      defaultStartTime: "09:00",
      defaultEndTime: "17:00",
    });
    const bookedId = await t.mutation(api.booking.createAppointment, {
      userId: "owner",
      name: "Pro Visitor",
      email: "pro-visitor@example.test",
      appointmentDate: "2026-10-01",
      appointmentTime: "11:00",
    });
    expect(bookedId).toBeTruthy();
    await expect(
      owner.mutation(api.booking.updateBookingAvailability, {
        userId: "owner",
        saturday: true,
      }),
    ).rejects.toThrow("Upgrade to ProMax");
    await expect(
      owner.mutation(api.posts.createPost, { userId: "owner", content: "Pro blocked post" }),
    ).rejects.toThrow("Upgrade to ProMax");
    await expect(
      owner.mutation(api.posts.repost, { userId: "owner", postId: seedPostId }),
    ).rejects.toThrow("Upgrade to ProMax");

    // ProMax snapshot unlocks custom availability, createPost, and repost
    await t.mutation(
      internal.subscriptions.applyClerkSnapshot,
      parseClerkSubscription(event({ planId: plans.promax.id, updatedAt: now + 4 }))!,
    );
    await owner.mutation(api.booking.updateBookingAvailability, {
      userId: "owner",
      saturday: true,
    });
    const postId = await owner.mutation(api.posts.createPost, {
      userId: "owner",
      content: "ProMax post",
    });
    expect(postId).toBeTruthy();
    const repostId = await owner.mutation(api.posts.repost, {
      userId: "owner",
      postId,
      content: "Quote repost",
    });
    expect(repostId).toBeTruthy();
  });
});

describe("lib/plans.ts entitlement & slug unit rules", () => {
  test("recognizes Clerk's permium typo slug and premium fallback", () => {
    const hasPermium: ClerkHasCheck = (params) =>
      "plan" in params && params.plan === plans.premium.slug;
    const hasPremium: ClerkHasCheck = (params) => "plan" in params && params.plan === "premium";

    const hasNone: ClerkHasCheck = () => false;
    const hasFeatureUnlimited: ClerkHasCheck = (params) =>
      "feature" in params && params.feature === "unlimited_links";

    expect(plans.premium.slug).toBe("permium");
    expect(resolveClerkPlan(hasPermium)).toBe("premium");
    expect(resolveClerkPlan(hasPremium)).toBe("premium");
    expect(hasUnlimitedLinksEntitlement({ has: hasPermium })).toBe(true);
    expect(hasUnlimitedLinksEntitlement({ has: hasNone })).toBe(false);
    expect(hasUnlimitedLinksEntitlement({ has: hasFeatureUnlimited })).toBe(true);
    expect(hasUnlimitedLinksEntitlement({ has: hasNone, activeLegacyPlan: "pro" })).toBe(true);
    expect(normalizePlanTier("PERMIUM")).toBe("premium");
    expect(normalizePlanTier("enterprise")).toBe("free");
    expect(formatPlanDisplayName("promax")).toBe("ProMax");
  });

  test("resolveEffectivePlan honors Clerk downgrades and unions only unexpired activeLegacyPlan", () => {
    const hasNone: ClerkHasCheck = () => false;
    const hasPro: ClerkHasCheck = (params) => "plan" in params && params.plan === "pro";

    // Downgraded in Clerk with no active legacy subscription -> free
    expect(resolveEffectivePlan({ has: hasNone, activeLegacyPlan: null })).toBe("free");
    // Unexpired legacy Stripe ProMax still honored
    expect(resolveEffectivePlan({ has: hasNone, activeLegacyPlan: "promax" })).toBe("promax");
    // Corrupt legacy plan string ignored
    expect(resolveEffectivePlan({ has: hasNone, activeLegacyPlan: "bogus" })).toBe("free");
    // Live Clerk Pro wins over free legacy
    expect(resolveEffectivePlan({ has: hasPro, activeLegacyPlan: "free" })).toBe("pro");
    expect(hasPlanAccess("pro", "premium")).toBe(true);
    expect(hasPlanAccess("pro", "promax")).toBe(false);
    expect(hasFeatureAccess("promax", "nonexistent")).toBe(false);
  });

  test("isPlanGateBypassed requires BOTH NODE_ENV=development and NEXT_PUBLIC_BYPASS_PLAN_GATES=true", () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "development";
    delete process.env.NEXT_PUBLIC_BYPASS_PLAN_GATES;
    expect(isPlanGateBypassed()).toBe(false);

    process.env.NEXT_PUBLIC_BYPASS_PLAN_GATES = "true";
    expect(isPlanGateBypassed()).toBe(true);

    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    expect(isPlanGateBypassed()).toBe(false);
  });
});
