import { afterEach, beforeEach, describe, expect, setSystemTime, test } from "bun:test";
import { mkdtempSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
  type ClerkBillingSnapshotArgs,
} from "../lib/clerk-billing";
import {
  FREE_ONLY_CLOCK_SKEW_BUFFER_MS,
  MIN_CLERK_EPOCH_MS,
  assertFreeOnlyPlan,
  buildBaselineFreeSnapshot,
  buildClerkChildEnv,
  buildConvexChildEnv,
  buildRollbackSnapshot,
  extractFirstJsonValue,
  extractHttpStatusFromCliText,
  isFatalConvexCliError,
  isPausedConvexDeploymentError,
  isPayeeNotActiveError,
  isSystemicConvexCliError,
  normalizeClerkApiSubscription,
  parseBackfillCliArgs,
  planBackfillActions,
  projectExistingSnapshotRow,
  sanitizeCliStderrExcerpt,
  stripAnsiCodes,
} from "../lib/clerk-billing-backfill";
import { writeRollbackSnapshotExclusive } from "../scripts/backfill-clerk-billing";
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

describe("Clerk Billing backfill parser, decision planner, and idempotency", () => {
  const realUpdatedAt = 1_796_443_909_986;
  const realPeriodEnd = 1_796_703_109_772;
  const freePlanId = "cplan_34pOH0ULcg9CZ7y4uaS8h1tCwXm";

  test("normalizeClerkApiSubscription parses real subscription_items and items shapes and guards against invalid/org/unmapped payloads", () => {
    // Production ProMax shape (`subscription_items`, root payer user_id null)
    const prodProMax = normalizeClerkApiSubscription("user_promax", {
      id: "csub_prod_1",
      object: "commerce_subscription",
      updated_at: realUpdatedAt,
      created_at: realUpdatedAt - 10_000,
      payer: { user_id: null, organization_id: null },
      subscription_items: [
        {
          id: "csub_item_1",
          status: "active",
          plan_id: plans.promax.id,
          period_end: realPeriodEnd,
        },
      ],
    });
    expect(prodProMax).toEqual({
      userId: "user_promax",
      subscriptionId: "csub_prod_1",
      updatedAt: realUpdatedAt,
      items: [
        {
          id: "csub_item_1",
          planId: plans.promax.id,
          status: "active",
          periodEnd: realPeriodEnd,
        },
      ],
    });

    // `items` array + nested `plan.id` + `created_at` fallback + free_user slug alone (is_default false)
    const prodFreeUser = normalizeClerkApiSubscription("user_free", {
      id: "csub_free_1",
      object: "commerce_subscription",
      updated_at: null,
      created_at: MIN_CLERK_EPOCH_MS + 5000,
      items: [
        {
          id: "csub_item_free",
          status: "active",
          plan: { id: freePlanId, slug: "free_user", is_default: false },
          period_end: null,
        },
      ],
    });
    expect(prodFreeUser?.updatedAt).toBe(MIN_CLERK_EPOCH_MS + 5000);
    expect(prodFreeUser?.items[0]?.planId).toBe(freePlanId);
    expect(prodFreeUser?.items[0]?.periodEnd).toBeNull();

    // `plan.is_default === true` alone (non-free_user slug) also allowed as default free plan
    const defaultFlagFree = normalizeClerkApiSubscription("user_free_default_flag", {
      id: "csub_free_default",
      object: "commerce_subscription",
      updated_at: realUpdatedAt,
      subscription_items: [
        {
          id: "csub_item_default",
          status: "active",
          plan: { id: freePlanId, slug: "starter_default", is_default: true },
          period_end: null,
        },
      ],
    });
    expect(defaultFlagFree?.items[0]?.planId).toBe(freePlanId);

    // Unmapped historical ended/expired items are allowed without throwing
    const historicalUnmapped = normalizeClerkApiSubscription("user_hist", {
      id: "csub_hist",
      object: "commerce_subscription",
      updated_at: realUpdatedAt,
      subscription_items: [
        {
          id: "item_ended",
          status: "ended",
          plan_id: "cplan_old_legacy_retired",
          period_end: realUpdatedAt - 5000,
        },
        {
          id: "item_expired",
          status: "expired",
          plan_id: "cplan_old_legacy_retired_2",
          period_end: realUpdatedAt - 10_000,
        },
      ],
    });
    expect(historicalUnmapped?.items).toHaveLength(2);

    // Org-scoped payer at root or item level returns null (skipped)
    expect(
      normalizeClerkApiSubscription("user_org", {
        id: "csub_org",
        object: "commerce_subscription",
        updated_at: realUpdatedAt,
        payer: { user_id: null, organization_id: "org_123" },
        subscription_items: [],
      }),
    ).toBeNull();
    expect(
      normalizeClerkApiSubscription("user_org_item", {
        id: "csub_org_item",
        object: "commerce_subscription",
        updated_at: realUpdatedAt,
        subscription_items: [
          {
            id: "item_org",
            status: "active",
            plan_id: plans.pro.id,
            payer: { organization_id: "org_123" },
          },
        ],
      }),
    ).toBeNull();

    // Mismatched payer.user_id at root or item level throws
    expect(() =>
      normalizeClerkApiSubscription("user_expected", {
        id: "csub_bad_payer",
        object: "commerce_subscription",
        updated_at: realUpdatedAt,
        payer: { user_id: "user_other" },
        subscription_items: [],
      }),
    ).toThrow("payer.user_id mismatch");
    expect(() =>
      normalizeClerkApiSubscription("user_expected", {
        id: "csub_bad_item_payer",
        object: "commerce_subscription",
        updated_at: realUpdatedAt,
        subscription_items: [
          {
            id: "item_bad_payer",
            status: "active",
            plan_id: plans.pro.id,
            payer: { user_id: "user_other" },
          },
        ],
      }),
    ).toThrow("item payer.user_id mismatch");

    // Missing items array throws (never silently defaults to [])
    expect(() =>
      normalizeClerkApiSubscription("user_missing_items", {
        id: "csub_no_items",
        object: "commerce_subscription",
        updated_at: realUpdatedAt,
      }),
    ).toThrow("missing subscription_items/items");

    // Invalid / epoch-seconds timestamps throw
    for (const badTs of [0, 1, 1_700_000_000]) {
      expect(() =>
        normalizeClerkApiSubscription("user_bad_ts", {
          id: "csub_bad_ts",
          object: "commerce_subscription",
          updated_at: badTs,
          subscription_items: [],
        }),
      ).toThrow("epoch-ms");
    }

    // Unknown status throws
    expect(() =>
      normalizeClerkApiSubscription("user_bad_status", {
        id: "csub_bad_status",
        object: "commerce_subscription",
        updated_at: realUpdatedAt,
        subscription_items: [
          { id: "item_1", status: "trialing", plan_id: plans.pro.id, period_end: null },
        ],
      }),
    ).toThrow("Invalid Clerk billing subscription payload");

    // Missing plan_id AND plan.id throws
    expect(() =>
      normalizeClerkApiSubscription("user_no_plan", {
        id: "csub_no_plan",
        object: "commerce_subscription",
        updated_at: realUpdatedAt,
        subscription_items: [{ id: "item_1", status: "active", period_end: null }],
      }),
    ).toThrow("no plan ID");

    // Unmapped active OR canceled paid plan ID fails loud instead of silently downgrading to free
    for (const status of ["active", "canceled"] as const) {
      expect(() =>
        normalizeClerkApiSubscription("user_unmapped", {
          id: "csub_unmapped",
          object: "commerce_subscription",
          updated_at: realUpdatedAt,
          subscription_items: [
            {
              id: "item_1",
              status,
              plan_id: "cplan_unknown_paid_tier",
              plan: { id: "cplan_unknown_paid_tier", slug: "enterprise", is_default: false },
              period_end: realPeriodEnd,
            },
          ],
        }),
      ).toThrow("Unmapped paid Clerk plan ID");
    }
  });

  test("CLI JSON/status/stderr helpers survive ANSI codes, bracketed [404]/[ERROR] prefixes, trace IDs, and redact secrets/emails", () => {
    expect(stripAnsiCodes("\x1b[31mError\x1b[0m")).toBe("Error");

    const bracketedErr = `\x1b[31mError [404]:\x1b[0m {"errors":[{"code":"payee_not_active","meta":{"trace":"tr_500_401"}}]}\n[hint] see docs`;
    const parsedErr = extractFirstJsonValue(bracketedErr, { preferObject: true });
    expect(parsedErr).toEqual({
      errors: [{ code: "payee_not_active", meta: { trace: "tr_500_401" } }],
    });
    // Extracts explicit [404] from CLI preamble, NOT 500/401 from JSON trace payload
    const status = extractHttpStatusFromCliText("Error [404]:", parsedErr);
    expect(status).toBe(404);
    expect(isPayeeNotActiveError(parsedErr, status)).toBe(true);

    // Arbitrary 3-digit numbers in trace IDs do NOT fabricate an HTTP status
    expect(extractHttpStatusFromCliText("trace_id=req_500_401_429", parsedErr)).toBeUndefined();
    expect(extractHttpStatusFromCliText("HTTP/2 422 Unprocessable Entity")).toBe(422);
    expect(extractHttpStatusFromCliText("status_code: 503")).toBe(503);
    expect(extractHttpStatusFromCliText("", { status: 400, errors: [] })).toBe(400);

    // Balanced string-escaped JSON parsing ignores braces inside JSON string values
    const withTrailing = `[warn] notice\n[{"id":"user_1","note":"contains } and ]"}]\n[update] new CLI available`;
    expect(extractFirstJsonValue(withTrailing)).toEqual([
      { id: "user_1", note: "contains } and ]" },
    ]);

    // Sanitizer redacts Convex keys, secret keys, bearer tokens, and emails
    const syntheticApiKey = ["sk", "live", "redactiontest0001"].join("_");
    const sanitized = sanitizeCliStderrExcerpt(
      `Failed for alice@example.com with prod:quiet-elephant-218|supersecret ${syntheticApiKey} Bearer tok_xyz`,
    );
    expect(sanitized).not.toContain("alice@example.com");
    expect(sanitized).not.toContain("supersecret");
    expect(sanitized).not.toContain(syntheticApiKey);
    expect(sanitized).not.toContain("tok_xyz");
    expect(sanitized).toContain("[REDACTED_EMAIL]");
    expect(sanitized).toContain("[REDACTED_CONVEX_KEY]");
    expect(sanitized).toContain("[REDACTED_KEY]");
  });

  test("isPayeeNotActiveError strictly matches Clerk payee_not_active on 400/404/422 only", () => {
    const validErr = { errors: [{ code: "payee_not_active", message: "Payee not active" }] };
    expect(isPayeeNotActiveError(validErr)).toBe(true);
    expect(isPayeeNotActiveError(validErr, 400)).toBe(true);
    expect(isPayeeNotActiveError(validErr, 404)).toBe(true);
    expect(isPayeeNotActiveError(validErr, 422)).toBe(true);

    // Must reject transient/auth/server statuses even with matching body
    for (const status of [401, 403, 429, 500, 502, 503]) {
      expect(isPayeeNotActiveError(validErr, status)).toBe(false);
    }

    // Must reject other error codes, mixed arrays, empty arrays, and malformed payloads
    expect(isPayeeNotActiveError({ errors: [{ code: "resource_not_found" }] }, 404)).toBe(false);
    expect(
      isPayeeNotActiveError(
        { errors: [{ code: "payee_not_active" }, { code: "rate_limited" }] },
        404,
      ),
    ).toBe(false);
    expect(isPayeeNotActiveError({ errors: [] }, 404)).toBe(false);
    expect(isPayeeNotActiveError(null, 404)).toBe(false);
    expect(isPayeeNotActiveError("payee_not_active", 404)).toBe(false);
  });

  test("planBackfillActions enforces duplicate guards, ghost-user prevention, legacy/paid protections, and dry-run booking notices", () => {
    const proMaxSub = normalizeClerkApiSubscription("user_paid", {
      id: "csub_paid",
      object: "commerce_subscription",
      updated_at: realUpdatedAt,
      subscription_items: [
        { id: "item_pm", status: "active", plan_id: plans.promax.id, period_end: realPeriodEnd },
      ],
    })!;
    const clerkOnlyPaidSub = normalizeClerkApiSubscription("user_clerk_only_pro", {
      id: "csub_clerk_only_pro",
      object: "commerce_subscription",
      updated_at: realUpdatedAt,
      subscription_items: [
        { id: "item_pro", status: "active", plan_id: plans.pro.id, period_end: realPeriodEnd },
      ],
    })!;
    const clerkOnlyFreeSub = normalizeClerkApiSubscription("user_clerk_only_free", {
      id: "csub_clerk_only_free",
      object: "commerce_subscription",
      updated_at: realUpdatedAt,
      subscription_items: [
        {
          id: "item_free",
          status: "active",
          plan: { id: freePlanId, slug: "free_user", is_default: true },
          period_end: null,
        },
      ],
    })!;

    const convexFreeSub = normalizeClerkApiSubscription("user_convex_free_sub", {
      id: "csub_convex_free_sub",
      object: "commerce_subscription",
      updated_at: realUpdatedAt - 5000,
      subscription_items: [
        {
          id: "item_convex_free",
          status: "active",
          plan: { id: freePlanId, slug: "free_user", is_default: true },
          period_end: null,
        },
      ],
    })!;

    const plan = planBackfillActions({
      clerkUserIds: new Set([
        "user_paid",
        "user_up_to_date",
        "user_convex_free_sub",
        "user_free_convex",
        "user_free_convex_pass2",
        "user_org_payer",
        "user_missing_lookup",
        "user_legacy",
        "user_conflict_paid",
        "user_clerk_only_pro",
        "user_clerk_only_free",
        "user_clerk_only_inactive",
      ]),
      clerkSubscriptionsByUserId: new Map([
        ["user_paid", proMaxSub],
        ["user_up_to_date", { ...proMaxSub, userId: "user_up_to_date" }],
        ["user_convex_free_sub", convexFreeSub],
        ["user_clerk_only_pro", clerkOnlyPaidSub],
        ["user_clerk_only_free", clerkOnlyFreeSub],
      ]),
      payeeNotActiveUserIds: new Set([
        "user_free_convex",
        "user_free_convex_pass2",
        "user_legacy",
        "user_conflict_paid",
        "user_clerk_only_inactive",
      ]),
      orgScopedUserIds: new Set(["user_org_payer"]),
      convexUsers: [
        { userId: "demo_luna_photo" },
        { userId: "user_orphan_deleted" },
        { userId: "user_paid", subscriptionPlan: "promax" },
        { userId: "user_up_to_date", subscriptionPlan: "promax" },
        { userId: "user_convex_free_sub" },
        { userId: "user_free_convex" },
        { userId: "user_free_convex_pass2" },
        { userId: "user_org_payer" },
        { userId: "user_missing_lookup" },
        { userId: "user_legacy" },
        { userId: "user_conflict_paid", subscriptionPlan: "pro" },
      ],
      existingSnapshots: [
        { userId: "user_paid", updatedAt: realUpdatedAt - 10_000 },
        { userId: "user_up_to_date", updatedAt: realUpdatedAt },
        { userId: "user_free_convex_pass2", updatedAt: 1 },
      ],
      legacySubscriptionUserIds: new Set(["user_legacy"]),
      existingBookingAvailabilityUserIds: new Set(["user_paid"]),
      now: realUpdatedAt,
    });

    const byId = new Map(plan.actions.map((a) => [a.userId, a]));
    expect(byId.get("demo_luna_photo")?.kind).toBe("skip_demo_or_non_clerk");
    expect(byId.get("user_orphan_deleted")?.kind).toBe("skip_demo_or_non_clerk");
    expect(byId.get("user_paid")?.kind).toBe("apply_subscription");
    expect(byId.get("user_paid")?.willAutoInitBookingAvailability).toBe(false);
    expect(byId.get("user_convex_free_sub")?.kind).toBe("apply_subscription");
    expect(byId.get("user_convex_free_sub")?.derivedPlan).toBe("free");
    expect(byId.get("user_clerk_only_pro")?.kind).toBe("apply_subscription");
    expect(byId.get("user_clerk_only_pro")?.willAutoInitBookingAvailability).toBe(true);
    expect(byId.get("user_clerk_only_free")?.kind).toBe("skip_non_convex_free");
    expect(byId.get("user_clerk_only_inactive")?.kind).toBe("skip_non_convex_free");
    expect(byId.get("user_up_to_date")?.kind).toBe("skip_up_to_date");
    expect(byId.get("user_free_convex")?.kind).toBe("apply_baseline_free");
    expect(byId.get("user_free_convex")?.snapshot?.updatedAt).toBe(1);
    expect(byId.get("user_free_convex_pass2")?.kind).toBe("skip_up_to_date");
    expect(byId.get("user_org_payer")?.kind).toBe("skip_org_scoped");
    expect(byId.get("user_missing_lookup")?.kind).toBe("needs_manual_review");
    expect(byId.get("user_legacy")?.kind).toBe("skip_legacy_subscription");
    expect(byId.get("user_conflict_paid")?.kind).toBe("needs_manual_review");

    // Counts map matches exact action totals
    expect(plan.counts).toEqual({
      apply_subscription: 3,
      apply_baseline_free: 1,
      skip_up_to_date: 2,
      skip_demo_or_non_clerk: 2,
      skip_non_convex_free: 2,
      skip_legacy_subscription: 1,
      skip_org_scoped: 1,
      needs_manual_review: 2,
    });
    expect(Object.values(plan.counts).reduce((sum, n) => sum + n, 0)).toBe(plan.actions.length);

    // Duplicate userId in Convex users or snapshots aborts loudly
    expect(() =>
      planBackfillActions({
        clerkUserIds: new Set(["user_dup"]),
        clerkSubscriptionsByUserId: new Map(),
        payeeNotActiveUserIds: new Set(),
        convexUsers: [{ userId: "user_dup" }, { userId: "user_dup" }],
        existingSnapshots: [],
        legacySubscriptionUserIds: new Set(),
        existingBookingAvailabilityUserIds: new Set(),
      }),
    ).toThrow("Duplicate Convex users row");

    expect(() =>
      planBackfillActions({
        clerkUserIds: new Set(["user_dup"]),
        clerkSubscriptionsByUserId: new Map(),
        payeeNotActiveUserIds: new Set(),
        convexUsers: [{ userId: "user_dup" }],
        existingSnapshots: [
          { userId: "user_dup", updatedAt: 1 },
          { userId: "user_dup", updatedAt: 2 },
        ],
        legacySubscriptionUserIds: new Set(),
        existingBookingAvailabilityUserIds: new Set(),
      }),
    ).toThrow("Duplicate Convex clerkBillingSnapshots row");
  });

  test("baseline free snapshot is idempotent, activates all 4 Convex gates, preserves profile fields, and yields immediately to real Clerk webhooks", async () => {
    const t = convexTest(schema, modules);
    const owner = t.withIdentity({ subject: "owner" });

    await owner.mutation(api.users.setHandle, { handle: "backfilled_free" });
    await owner.mutation(api.users.updateUser, { userId: "owner", bio: "Keep my bio" });

    const baseline = buildBaselineFreeSnapshot("owner");
    expect(baseline.updatedAt).toBe(1);

    // Apply twice -> idempotent no-op on second run; preserves handle & bio
    await t.mutation(internal.subscriptions.applyClerkSnapshot, baseline);
    await t.mutation(internal.subscriptions.applyClerkSnapshot, baseline);

    const profile = await owner.query(api.users.getCurrentUserProfile, {});
    expect(profile?.handle).toBe("backfilled_free");
    expect(profile?.bio).toBe("Keep my bio");
    expect(profile?.hasAuthoritativeSnapshot).toBe(true);
    expect(profile?.subscriptionPlan).toBe("free");

    // Server-side gates now enforce immediately (3 links max, booking blocked, posts blocked, analytics stripped)
    await t.mutation(api.analytics.trackEvent, { userId: "owner", eventType: "page_view" });
    await t.mutation(api.analytics.trackEvent, { userId: "owner", eventType: "booking_request" });
    await t.mutation(api.analytics.trackEvent, { userId: "owner", eventType: "message" });
    const freeAnalytics = await owner.query(api.analytics.getAnalytics, {
      userId: "owner",
      days: 30,
    });
    expect(freeAnalytics.pageViews).toBe(1);
    expect(freeAnalytics.bookingRequests).toBe(0);
    expect(freeAnalytics.messages).toBe(0);
    expect(freeAnalytics.eventsByDay).toEqual([]);

    for (let i = 1; i <= FREE_LINK_LIMIT; i++) {
      await owner.mutation(api.links.createLink, {
        anchor: `Link ${i}`,
        href: `https://example.com/${i}`,
      });
    }
    await expect(
      owner.mutation(api.links.createLink, { anchor: "Link 4", href: "https://example.com/4" }),
    ).rejects.toThrow("limited to 3 links");
    await expect(
      owner.mutation(api.booking.updateBookingAvailability, { userId: "owner", enabled: true }),
    ).rejects.toThrow("Upgrade to Pro");
    await expect(
      owner.mutation(api.posts.createPost, { userId: "owner", content: "Blocked" }),
    ).rejects.toThrow("Upgrade to ProMax");

    // Real Clerk webhook (`updatedAt >> 1`) immediately supersedes baseline snapshot and unlocks Pro
    const webhookRes = await t.fetch("/clerk", {
      method: "POST",
      headers: signedRequest(event({ planId: plans.pro.id, updatedAt: realUpdatedAt })).headers,
      body: JSON.stringify(event({ planId: plans.pro.id, updatedAt: realUpdatedAt })),
    });
    expect(webhookRes.status).toBe(200);

    // Re-running baseline after real upgrade is a strict no-op (cannot downgrade paid user!)
    await t.mutation(internal.subscriptions.applyClerkSnapshot, baseline);

    const upgraded = await owner.query(api.users.getCurrentUserProfile, {});
    expect(upgraded?.subscriptionPlan).toBe("pro");
    expect(upgraded?.hasAuthoritativeSnapshot).toBe(true);
    // 4th link and full Pro analytics now succeed
    await owner.mutation(api.links.createLink, { anchor: "Pro 4", href: "https://example.com/4" });
    const proAnalytics = await owner.query(api.analytics.getAnalytics, {
      userId: "owner",
      days: 30,
    });
    expect(proAnalytics.bookingRequests).toBe(1);
    expect(proAnalytics.messages).toBe(1);
    expect(proAnalytics.eventsByDay.length).toBeGreaterThan(0);
  });

  test("parseBackfillCliArgs, child env isolation, and Convex CLI error classifiers enforce safety guards", () => {
    expect(parseBackfillCliArgs(["--help"])).toEqual({ kind: "help" });

    // Defaults to dry-run and freeOnly=false
    expect(
      parseBackfillCliArgs([
        "--deployment",
        "prod:synthetic-test-123",
        "--clerk-app",
        "app_syntheticTest123",
      ]),
    ).toEqual({
      kind: "run",
      config: {
        mode: "dry-run",
        deployment: "prod:synthetic-test-123",
        deploymentSlug: "synthetic-test-123",
        clerkApp: "app_syntheticTest123",
        instance: "prod",
        freeOnly: false,
        rollbackOut: undefined,
      },
    });

    const parsed = parseBackfillCliArgs([
      "--deployment",
      "prod:synthetic-test-123",
      "--clerk-app",
      "app_syntheticTest123",
      "--apply",
      "--free-only",
      "--rollback-out",
      ".billing-snapshots/test.billing-rollback.json",
    ]);
    expect(parsed).toEqual({
      kind: "run",
      config: {
        mode: "apply",
        deployment: "prod:synthetic-test-123",
        deploymentSlug: "synthetic-test-123",
        clerkApp: "app_syntheticTest123",
        instance: "prod",
        freeOnly: true,
        rollbackOut: ".billing-snapshots/test.billing-rollback.json",
      },
    });

    expect(() =>
      parseBackfillCliArgs([
        "--deployment",
        "prod:synthetic-test-123",
        "--clerk-app",
        "app_syntheticTest123",
        "--dry-run",
        "--apply",
      ]),
    ).toThrow("Cannot combine --dry-run and --apply");

    expect(() =>
      parseBackfillCliArgs([
        "--deployment",
        "prod:third-oyster-960",
        "--clerk-app",
        "app_syntheticTest123",
      ]),
    ).toThrow("stale deployment");

    expect(() =>
      parseBackfillCliArgs([
        "--deployment",
        "prod:synthetic-test-123",
        "--clerk-app",
        "app_syntheticTest123",
        "--rollback-out",
        "   ",
      ]),
    ).toThrow("non-empty file path");

    expect(() =>
      parseBackfillCliArgs([
        "--deployment",
        "dev:synthetic-dev-123",
        "--clerk-app",
        "app_syntheticTest123",
      ]),
    ).toThrow("Invalid or missing --deployment");

    expect(() =>
      parseBackfillCliArgs([
        "--deployment",
        "prod:synthetic-test-123",
        "--clerk-app",
        "app_syntheticTest123",
        "--instance",
        "dev",
      ]),
    ).toThrow("Only --instance prod");

    expect(() =>
      parseBackfillCliArgs(["--deployment", "prod:synthetic-test-123", "--clerk-app", "invalid"]),
    ).toThrow("Invalid or missing --clerk-app");

    expect(() =>
      parseBackfillCliArgs([
        "--deployment",
        "prod:synthetic-test-123",
        "--clerk-app",
        "app_syntheticTest123",
        "--rollback-out",
        "bad\0path.json",
      ]),
    ).toThrow("NUL bytes");

    // Cross-tool env isolation: every scrubbed secret is explicitly populated so assertions are non-vacuous
    const baseEnv: Record<string, string> = {
      PATH: "/usr/bin",
      CLERK_SECRET_KEY: "synthetic_clerk_secret",
      CLERK_API_KEY: "synthetic_clerk_api",
      CLERK_PLATFORM_TOKEN: "synthetic_platform_tok",
      CLERK_WEBHOOK_SECRET: "synthetic_clerk_whsec",
      CLERK_CONVEX_WEBHOOK_SECRET: "synthetic_whsec",
      CONVEX_DEPLOY_KEY: "prod:synthetic-test-123|synthetic_secret_payload",
      CONVEX_DEPLOYMENT: "prod:synthetic-test-123",
      CONVEX_ADMIN_KEY: "synthetic_admin",
      CONVEX_SELF_HOSTED_ADMIN_KEY: "synthetic_self_hosted_admin",
    };

    const convexEnv = buildConvexChildEnv(baseEnv, "prod:synthetic-test-123");
    expect(convexEnv.CONVEX_DEPLOYMENT).toBe("prod:synthetic-test-123");
    expect(convexEnv.CONVEX_DEPLOY_KEY).toBe("prod:synthetic-test-123|synthetic_secret_payload");
    expect(convexEnv.CLERK_SECRET_KEY).toBeUndefined();
    expect(convexEnv.CLERK_API_KEY).toBeUndefined();
    expect(convexEnv.CLERK_PLATFORM_TOKEN).toBeUndefined();
    expect(convexEnv.CLERK_WEBHOOK_SECRET).toBeUndefined();
    expect(convexEnv.CLERK_CONVEX_WEBHOOK_SECRET).toBeUndefined();

    // Missing `|`, empty secret after `|`, or wrong deployment target all fail closed
    expect(() =>
      buildConvexChildEnv(
        { CONVEX_DEPLOY_KEY: "prod:synthetic-test-123" },
        "prod:synthetic-test-123",
      ),
    ).toThrow("does not match");
    expect(() =>
      buildConvexChildEnv(
        { CONVEX_DEPLOY_KEY: "prod:synthetic-test-123|   " },
        "prod:synthetic-test-123",
      ),
    ).toThrow("does not match");
    expect(() =>
      buildConvexChildEnv(
        { CONVEX_DEPLOY_KEY: "prod:other-deployment-999|synthetic_secret" },
        "prod:synthetic-test-123",
      ),
    ).toThrow("does not match");

    // Absent key sets empty string to block convex CLI dotenv fallback
    expect(
      buildConvexChildEnv({ PATH: "/usr/bin" }, "prod:synthetic-test-123").CONVEX_DEPLOY_KEY,
    ).toBe("");

    const clerkEnv = buildClerkChildEnv(baseEnv);
    expect(clerkEnv.CLERK_NO_UPDATE_CHECK).toBe("1");
    expect(clerkEnv.CONVEX_DEPLOY_KEY).toBeUndefined();
    expect(clerkEnv.CONVEX_DEPLOYMENT).toBeUndefined();
    expect(clerkEnv.CONVEX_ADMIN_KEY).toBeUndefined();
    expect(clerkEnv.CONVEX_SELF_HOSTED_ADMIN_KEY).toBeUndefined();

    // Error classifiers + multi-segment Convex deploy keys (preview/project/team) & JWT redaction
    expect(isPausedConvexDeploymentError("Error: deployment is paused")).toBe(true);
    expect(isSystemicConvexCliError("Failed to authenticate with Convex")).toBe(true);
    expect(isSystemicConvexCliError("Not logged in")).toBe(true);
    expect(isFatalConvexCliError("Legacy subscription reconciliation requires review")).toBe(true);
    expect(isFatalConvexCliError("Cannot specify both --prod and --deployment-name")).toBe(true);
    expect(isFatalConvexCliError("transient network timeout")).toBe(false);

    const syntheticJwt = [
      "eyJhbGciOiJIUzI1NiJ9",
      "eyJzdWIiOiJ1c2VyXzEifQ",
      "syntheticSigValue123",
    ].join(".");
    const redacted = sanitizeCliStderrExcerpt(
      `preview:team-a:proj-1|topsecret1 project:team-a:proj-2|topsecret2 team:team-a|topsecret3 ${syntheticJwt}`,
    );
    expect(redacted).not.toContain("topsecret1");
    expect(redacted).not.toContain("topsecret2");
    expect(redacted).not.toContain("topsecret3");
    expect(redacted).not.toContain(syntheticJwt);
    expect(redacted).toContain("[REDACTED_CONVEX_KEY]");
    expect(redacted).toContain("[REDACTED_JWT]");
  });

  test("assertFreeOnlyPlan permits safe free + updatedAt-only expired sync and fails closed on paid/legacy/raw-plan/skew risks", () => {
    const expiredPeriodEnd = realUpdatedAt - 86_400_000;
    const planNow = realUpdatedAt + 86_400_000;

    const expiredPaidItem = {
      id: "csub_item_expired_trial",
      planId: plans.promax.id,
      status: "active" as const,
      periodEnd: expiredPeriodEnd,
    };

    const updatedAtOnlySub = {
      userId: "user_expired_meta",
      subscriptionId: "csub_expired_trial",
      updatedAt: realUpdatedAt,
      items: [expiredPaidItem],
    };

    const freeSub = {
      userId: "user_free_sub",
      subscriptionId: "csub_free_plan",
      updatedAt: realUpdatedAt,
      items: [
        {
          id: "csub_item_free",
          planId: freePlanId,
          status: "active" as const,
          periodEnd: null,
        },
      ],
    };

    const existingSnapshots = [
      projectExistingSnapshotRow({
        userId: "user_expired_meta",
        subscriptionId: "csub_expired_trial",
        updatedAt: realUpdatedAt - 10_000,
        items: [expiredPaidItem],
      }),
    ];

    const convexUsers = [
      { userId: "user_expired_meta", subscriptionPlan: "free" },
      { userId: "user_free_sub" },
      { userId: "user_baseline_free" },
    ];

    const safePlan = planBackfillActions({
      clerkUserIds: new Set(["user_expired_meta", "user_free_sub", "user_baseline_free"]),
      clerkSubscriptionsByUserId: new Map<string, ClerkBillingSnapshotArgs>([
        ["user_expired_meta", updatedAtOnlySub],
        ["user_free_sub", freeSub],
      ]),
      payeeNotActiveUserIds: new Set(["user_baseline_free"]),
      convexUsers,
      existingSnapshots,
      legacySubscriptionUserIds: new Set(),
      existingBookingAvailabilityUserIds: new Set(),
      now: planNow,
    });

    // Safe set passes --free-only
    expect(() =>
      assertFreeOnlyPlan({
        plan: safePlan,
        convexUsers,
        existingSnapshots,
        legacySubscriptionUserIds: new Set(),
        now: planNow,
      }),
    ).not.toThrow();

    // Rejects unknown non-free raw users.subscriptionPlan strings that normalizePlanTier() treats as "free"
    expect(() =>
      assertFreeOnlyPlan({
        plan: safePlan,
        convexUsers: [
          { userId: "user_expired_meta", subscriptionPlan: "free" },
          { userId: "user_free_sub", subscriptionPlan: "legacy" },
          { userId: "user_baseline_free" },
        ],
        existingSnapshots,
        legacySubscriptionUserIds: new Set(),
        now: planNow,
      }),
    ).toThrow('non-free raw users.subscriptionPlan="legacy"');

    // Rejects user with legacy Stripe subscription row even on apply_subscription branch
    expect(() =>
      assertFreeOnlyPlan({
        plan: safePlan,
        convexUsers,
        existingSnapshots,
        legacySubscriptionUserIds: new Set(["user_free_sub"]),
        now: planNow,
      }),
    ).toThrow("legacy Stripe subscriptions row");

    // Rejects paid item when existingSnapshot is absent, has mismatched subscriptionId, or has modified items
    expect(() =>
      assertFreeOnlyPlan({
        plan: safePlan,
        convexUsers,
        existingSnapshots: [],
        legacySubscriptionUserIds: new Set(),
        now: planNow,
      }),
    ).toThrow("mapped paid-plan item");
    expect(() =>
      assertFreeOnlyPlan({
        plan: safePlan,
        convexUsers,
        existingSnapshots: [
          {
            userId: "user_expired_meta",
            subscriptionId: "csub_different_id",
            updatedAt: realUpdatedAt - 10_000,
            items: [expiredPaidItem],
          },
        ],
        legacySubscriptionUserIds: new Set(),
        now: planNow,
      }),
    ).toThrow("mapped paid-plan item");
    expect(() =>
      assertFreeOnlyPlan({
        plan: safePlan,
        convexUsers,
        existingSnapshots: [
          {
            userId: "user_expired_meta",
            subscriptionId: "csub_expired_trial",
            updatedAt: realUpdatedAt - 10_000,
            items: [{ ...expiredPaidItem, planId: plans.pro.id }],
          },
        ],
        legacySubscriptionUserIds: new Set(),
        now: planNow,
      }),
    ).toThrow("mapped paid-plan item");

    // Rejects incoming free snapshot attempting to overwrite an existing active OR past_due paid snapshot
    expect(() =>
      assertFreeOnlyPlan({
        plan: safePlan,
        convexUsers,
        existingSnapshots: [
          ...existingSnapshots,
          {
            userId: "user_free_sub",
            subscriptionId: "csub_existing_paid",
            updatedAt: realUpdatedAt - 10_000,
            items: [
              {
                id: "item_existing_active_pro",
                planId: plans.pro.id,
                status: "active",
                periodEnd: planNow + 86_400_000,
              },
            ],
          },
        ],
        legacySubscriptionUserIds: new Set(),
        now: planNow,
      }),
    ).toThrow("currently grants a paid plan");
    expect(() =>
      assertFreeOnlyPlan({
        plan: safePlan,
        convexUsers,
        existingSnapshots: [
          ...existingSnapshots,
          {
            userId: "user_free_sub",
            subscriptionId: "csub_existing_pd",
            updatedAt: realUpdatedAt - 10_000,
            items: [
              {
                id: "item_existing_pd_pro",
                planId: plans.pro.id,
                status: "past_due",
                periodEnd: expiredPeriodEnd,
              },
            ],
          },
        ],
        legacySubscriptionUserIds: new Set(),
        now: planNow,
      }),
    ).toThrow("mapped paid-plan item");

    // Rejects past_due paid item EVEN WHEN existingSnapshot has identical subscriptionId & items
    const pastDueItem = {
      id: "item_pd",
      planId: plans.pro.id,
      status: "past_due" as const,
      periodEnd: expiredPeriodEnd,
    };
    const pastDuePlan = planBackfillActions({
      clerkUserIds: new Set(["user_past_due"]),
      clerkSubscriptionsByUserId: new Map([
        [
          "user_past_due",
          {
            userId: "user_past_due",
            subscriptionId: "csub_past_due",
            updatedAt: realUpdatedAt,
            items: [pastDueItem],
          },
        ],
      ]),
      payeeNotActiveUserIds: new Set(),
      convexUsers: [{ userId: "user_past_due", subscriptionPlan: "free" }],
      existingSnapshots: [
        {
          userId: "user_past_due",
          subscriptionId: "csub_past_due",
          updatedAt: realUpdatedAt - 10_000,
          items: [pastDueItem],
        },
      ],
      legacySubscriptionUserIds: new Set(),
      existingBookingAvailabilityUserIds: new Set(),
      now: planNow,
    });
    expect(() =>
      assertFreeOnlyPlan({
        plan: pastDuePlan,
        convexUsers: [{ userId: "user_past_due", subscriptionPlan: "free" }],
        existingSnapshots: [
          {
            userId: "user_past_due",
            subscriptionId: "csub_past_due",
            updatedAt: realUpdatedAt - 10_000,
            items: [pastDueItem],
          },
        ],
        legacySubscriptionUserIds: new Set(),
        now: planNow,
      }),
    ).toThrow("mapped paid-plan item");

    // Permits up-to-date paid user (skip_up_to_date), rejects active paid write and non-finite now
    const activePaidPlan = planBackfillActions({
      clerkUserIds: new Set(["user_active_pro", "user_skipped_pro"]),
      clerkSubscriptionsByUserId: new Map([
        [
          "user_active_pro",
          {
            userId: "user_active_pro",
            subscriptionId: "csub_active_pro",
            updatedAt: realUpdatedAt,
            items: [
              {
                id: "item_act",
                planId: plans.pro.id,
                status: "active",
                periodEnd: planNow + 86_400_000,
              },
            ],
          },
        ],
        [
          "user_skipped_pro",
          {
            userId: "user_skipped_pro",
            subscriptionId: "csub_skipped_pro",
            updatedAt: realUpdatedAt,
            items: [
              {
                id: "item_skip",
                planId: plans.pro.id,
                status: "active",
                periodEnd: planNow + 86_400_000,
              },
            ],
          },
        ],
      ]),
      payeeNotActiveUserIds: new Set(),
      convexUsers: [
        { userId: "user_active_pro", subscriptionPlan: "pro" },
        { userId: "user_skipped_pro", subscriptionPlan: "pro" },
      ],
      existingSnapshots: [
        {
          userId: "user_skipped_pro",
          subscriptionId: "csub_skipped_pro",
          updatedAt: realUpdatedAt,
          items: [
            {
              id: "item_skip",
              planId: plans.pro.id,
              status: "active",
              periodEnd: planNow + 86_400_000,
            },
          ],
        },
      ],
      legacySubscriptionUserIds: new Set(),
      existingBookingAvailabilityUserIds: new Set(),
      now: planNow,
    });
    expect(() =>
      assertFreeOnlyPlan({
        plan: activePaidPlan,
        convexUsers: [
          { userId: "user_active_pro", subscriptionPlan: "pro" },
          { userId: "user_skipped_pro", subscriptionPlan: "pro" },
        ],
        existingSnapshots: [],
        legacySubscriptionUserIds: new Set(),
        now: planNow,
      }),
    ).toThrow("non-free derivedPlan=pro");

    // Skipped up-to-date paid user alone passes --free-only
    const skippedOnlyPaidPlan = planBackfillActions({
      clerkUserIds: new Set(["user_skipped_pro"]),
      clerkSubscriptionsByUserId: new Map([
        [
          "user_skipped_pro",
          {
            userId: "user_skipped_pro",
            subscriptionId: "csub_skipped_pro",
            updatedAt: realUpdatedAt,
            items: [
              {
                id: "item_skip",
                planId: plans.pro.id,
                status: "active",
                periodEnd: planNow + 86_400_000,
              },
            ],
          },
        ],
      ]),
      payeeNotActiveUserIds: new Set(),
      convexUsers: [{ userId: "user_skipped_pro", subscriptionPlan: "pro" }],
      existingSnapshots: [
        {
          userId: "user_skipped_pro",
          subscriptionId: "csub_skipped_pro",
          updatedAt: realUpdatedAt,
          items: [
            {
              id: "item_skip",
              planId: plans.pro.id,
              status: "active",
              periodEnd: planNow + 86_400_000,
            },
          ],
        },
      ],
      legacySubscriptionUserIds: new Set(),
      existingBookingAvailabilityUserIds: new Set(),
      now: planNow,
    });
    expect(() =>
      assertFreeOnlyPlan({
        plan: skippedOnlyPaidPlan,
        convexUsers: [{ userId: "user_skipped_pro", subscriptionPlan: "pro" }],
        existingSnapshots: [],
        legacySubscriptionUserIds: new Set(),
        now: planNow,
      }),
    ).not.toThrow();

    expect(() =>
      assertFreeOnlyPlan({
        plan: safePlan,
        convexUsers,
        existingSnapshots,
        legacySubscriptionUserIds: new Set(),
        now: Number.NaN,
      }),
    ).toThrow("valid finite timestamp");

    // Rejects paid item within the 5-minute clock-skew margin
    const skewEnd = planNow - Math.floor(FREE_ONLY_CLOCK_SKEW_BUFFER_MS / 2);
    const skewItem = {
      id: "item_skew",
      planId: plans.pro.id,
      status: "active" as const,
      periodEnd: skewEnd,
    };
    const skewPlan = planBackfillActions({
      clerkUserIds: new Set(["user_skew"]),
      clerkSubscriptionsByUserId: new Map([
        [
          "user_skew",
          {
            userId: "user_skew",
            subscriptionId: "csub_skew",
            updatedAt: realUpdatedAt,
            items: [skewItem],
          },
        ],
      ]),
      payeeNotActiveUserIds: new Set(),
      convexUsers: [{ userId: "user_skew", subscriptionPlan: "free" }],
      existingSnapshots: [
        {
          userId: "user_skew",
          subscriptionId: "csub_skew",
          updatedAt: realUpdatedAt - 1000,
          items: [skewItem],
        },
      ],
      legacySubscriptionUserIds: new Set(),
      existingBookingAvailabilityUserIds: new Set(),
      now: planNow,
    });
    expect(() =>
      assertFreeOnlyPlan({
        plan: skewPlan,
        convexUsers: [{ userId: "user_skew", subscriptionPlan: "free" }],
        existingSnapshots: [
          {
            userId: "user_skew",
            subscriptionId: "csub_skew",
            updatedAt: realUpdatedAt - 1000,
            items: [skewItem],
          },
        ],
        legacySubscriptionUserIds: new Set(),
        now: planNow,
      }),
    ).toThrow("clock-skew safety margin");

    // Rejects periodEnd within/after clock-skew margin even on free_user item (guarantees zero expireClerkPlan jobs)
    const futureFreePlan = planBackfillActions({
      clerkUserIds: new Set(["user_future_free"]),
      clerkSubscriptionsByUserId: new Map([
        [
          "user_future_free",
          {
            userId: "user_future_free",
            subscriptionId: "csub_future_free",
            updatedAt: realUpdatedAt,
            items: [
              {
                id: "item_ff",
                planId: freePlanId,
                status: "active",
                periodEnd: planNow - Math.floor(FREE_ONLY_CLOCK_SKEW_BUFFER_MS / 2),
              },
            ],
          },
        ],
      ]),
      payeeNotActiveUserIds: new Set(),
      convexUsers: [{ userId: "user_future_free" }],
      existingSnapshots: [],
      legacySubscriptionUserIds: new Set(),
      existingBookingAvailabilityUserIds: new Set(),
      now: planNow,
    });
    expect(() =>
      assertFreeOnlyPlan({
        plan: futureFreePlan,
        convexUsers: [{ userId: "user_future_free" }],
        existingSnapshots: [],
        legacySubscriptionUserIds: new Set(),
        now: planNow,
      }),
    ).toThrow("schedule expireClerkPlan");
  });

  test("buildRollbackSnapshot strips PII, scopes strictly to affected users, and writeRollbackSnapshotExclusive enforces 0o600 no-clobber & gitignore", async () => {
    const planNow = realUpdatedAt + 10_000;
    const plan = planBackfillActions({
      clerkUserIds: new Set([
        "user_affected_free",
        "user_affected_existing",
        "user_unaffected_paid",
      ]),
      clerkSubscriptionsByUserId: new Map([
        [
          "user_affected_existing",
          {
            userId: "user_affected_existing",
            subscriptionId: "csub_affected_existing",
            updatedAt: realUpdatedAt,
            items: [
              {
                id: "item_free_existing",
                planId: freePlanId,
                status: "active",
                periodEnd: null,
              },
            ],
          },
        ],
        [
          "user_unaffected_paid",
          {
            userId: "user_unaffected_paid",
            subscriptionId: "csub_unaffected",
            updatedAt: realUpdatedAt,
            items: [
              {
                id: "item_paid",
                planId: plans.pro.id,
                status: "active",
                periodEnd: realPeriodEnd,
              },
            ],
          },
        ],
      ]),
      payeeNotActiveUserIds: new Set(["user_affected_free"]),
      convexUsers: [
        { userId: "user_affected_free" },
        { userId: "user_affected_existing", subscriptionPlan: "free" },
        { userId: "user_unaffected_paid", subscriptionPlan: "pro" },
      ],
      existingSnapshots: [
        {
          userId: "user_affected_existing",
          subscriptionId: "csub_affected_existing",
          updatedAt: realUpdatedAt - 5000,
          items: [
            {
              id: "item_free_existing",
              planId: freePlanId,
              status: "active",
              periodEnd: null,
            },
          ],
        },
        {
          userId: "user_unaffected_paid",
          subscriptionId: "csub_unaffected",
          updatedAt: realUpdatedAt,
          items: [
            {
              id: "item_paid",
              planId: plans.pro.id,
              status: "active",
              periodEnd: realPeriodEnd,
            },
          ],
        },
      ],
      legacySubscriptionUserIds: new Set(),
      existingBookingAvailabilityUserIds: new Set(["user_affected_existing"]),
      now: planNow,
    });

    const rollback = buildRollbackSnapshot({
      capturedAtMs: planNow,
      mode: "dry-run",
      deployment: "prod:synthetic-test-123",
      clerkApp: "app_syntheticTest123",
      instance: "prod",
      plan,
      rawUsers: [
        {
          _id: "doc_affected_user",
          _creationTime: realUpdatedAt - 5000,
          userId: "user_affected_free",
          email: "private-pii@example.test",
          phone: "+15550100001",
          first: "SecretFirst",
          last: "SecretLast",
          handle: "secret_handle",
          bio: "Secret bio text",
        },
        {
          _id: "doc_affected_existing",
          _creationTime: realUpdatedAt - 5000,
          userId: "user_affected_existing",
          subscriptionPlan: "free",
          email: "existing-pii@example.test",
        },
        {
          _id: "doc_unaffected_user",
          _creationTime: realUpdatedAt - 5000,
          userId: "user_unaffected_paid",
          subscriptionPlan: "pro",
          email: "paid-pii@example.test",
        },
      ],
      rawSnapshots: [
        {
          _id: "doc_affected_snap",
          _creationTime: realUpdatedAt - 5000,
          userId: "user_affected_existing",
          subscriptionId: "csub_affected_existing",
          updatedAt: realUpdatedAt - 5000,
          items: [
            {
              id: "item_free_existing",
              planId: freePlanId,
              status: "active",
              periodEnd: null,
            },
          ],
        },
        {
          _id: "doc_unaffected_snap",
          _creationTime: realUpdatedAt,
          userId: "user_unaffected_paid",
          subscriptionId: "csub_unaffected",
          updatedAt: realUpdatedAt,
          items: [
            {
              id: "item_paid",
              planId: plans.pro.id,
              status: "active",
              periodEnd: realPeriodEnd,
            },
          ],
        },
      ],
      rawSubscriptions: [
        {
          _id: "doc_legacy_sub_affected",
          _creationTime: realUpdatedAt - 5000,
          userId: "user_affected_existing",
          subscriptionId: "sub_legacy_1",
          priceId: LEGACY_PLAN_IDS.pro,
          expires: realUpdatedAt - 10_000,
        },
      ],
      rawBookingAvailability: [
        {
          _id: "doc_booking_affected",
          _creationTime: realUpdatedAt - 5000,
          userId: "user_affected_existing",
          enabled: true,
        },
      ],
    });

    expect(rollback.affectedUserIds).toEqual(["user_affected_existing", "user_affected_free"]);
    expect(rollback.affectedUsers).toEqual([
      {
        _id: "doc_affected_existing",
        _creationTime: realUpdatedAt - 5000,
        userId: "user_affected_existing",
        hadSubscriptionPlanField: true,
        previousSubscriptionPlan: "free",
      },
      {
        _id: "doc_affected_user",
        _creationTime: realUpdatedAt - 5000,
        userId: "user_affected_free",
        hadSubscriptionPlanField: false,
        previousSubscriptionPlan: null,
      },
    ]);
    // Only affected user's existing snapshot, legacy sub, and bookingAvailability are included
    expect(rollback.existingSnapshots).toHaveLength(1);
    expect(rollback.existingSnapshots[0]?._id).toBe("doc_affected_snap");
    expect(rollback.existingSubscriptions).toHaveLength(1);
    expect(rollback.existingSubscriptions[0]?._id).toBe("doc_legacy_sub_affected");
    expect(rollback.existingBookingAvailability).toEqual([
      {
        _id: "doc_booking_affected",
        _creationTime: realUpdatedAt - 5000,
        userId: "user_affected_existing",
        enabled: true,
      },
    ]);
    expect(rollback.plannedActions).toHaveLength(2);
    expect(rollback.rollbackRunbook.length).toBeGreaterThanOrEqual(4);

    // Malformed snapshot rows (including invalid item status) fail loud
    expect(() =>
      projectExistingSnapshotRow({
        userId: "user_bad",
        subscriptionId: "csub_bad",
        updatedAt: 1,
        items: [{ id: "i1", planId: freePlanId, status: "bogus_status", periodEnd: null }],
      }),
    ).toThrow("invalid billing fields");

    // Zero PII leaks into serialized rollback JSON
    const serialized = JSON.stringify(rollback);
    for (const forbidden of [
      "private-pii@example.test",
      "existing-pii@example.test",
      "paid-pii@example.test",
      "+15550100001",
      "SecretFirst",
      "SecretLast",
      "secret_handle",
      "Secret bio text",
      "user_unaffected_paid",
      "doc_unaffected_snap",
    ]) {
      expect(serialized).not.toContain(forbidden);
    }

    // Exclusive 0o600 write outside git repo, no-clobber on retry, rejects symlinks, ..-prefixed names, & .git
    const realTmp = realpathSync(mkdtempSync(join(tmpdir(), "getatme-rollback-test-")));
    const gitignoredInRepoPath = `.billing-snapshots/unit-test-${Date.now()}-${Math.random().toString(16).slice(2)}.billing-rollback.json`;
    try {
      const outPath = join(realTmp, "snapshot.billing-rollback.json");
      const written = await writeRollbackSnapshotExclusive(outPath, rollback);
      expect(written).toBe(outPath);
      expect(statSync(outPath).mode & 0o777).toBe(0o600);
      expect(JSON.parse(readFileSync(outPath, "utf8")).affectedUserIds).toEqual([
        "user_affected_existing",
        "user_affected_free",
      ]);

      // Second write to same path MUST fail without clobbering or deleting the file
      await expect(writeRollbackSnapshotExclusive(outPath, rollback)).rejects.toThrow(
        "Refusing to overwrite",
      );
      expect(JSON.parse(readFileSync(outPath, "utf8")).affectedUserIds).toEqual([
        "user_affected_existing",
        "user_affected_free",
      ]);

      // Dangling symlink and symlinked parent directory MUST be rejected
      const danglingLink = join(realTmp, "dangling.billing-rollback.json");
      symlinkSync(join(realTmp, "nonexistent-target.json"), danglingLink);
      await expect(writeRollbackSnapshotExclusive(danglingLink, rollback)).rejects.toThrow(
        "Refusing to overwrite existing path or symlink",
      );

      const symlinkDir = join(realTmp, "symlink-parent");
      symlinkSync(realTmp, symlinkDir);
      await expect(
        writeRollbackSnapshotExclusive(join(symlinkDir, "sub", "out.json"), rollback),
      ).rejects.toThrow("symbolic link");

      // Unignored paths (including `..`-prefixed repo-root filenames) and real `.git/` directories MUST fail closed
      await expect(
        writeRollbackSnapshotExclusive("not-gitignored-rollback-test.json", rollback),
      ).rejects.toThrow("is not gitignored");
      await expect(
        writeRollbackSnapshotExclusive("..rollback-test.json", rollback),
      ).rejects.toThrow("is not gitignored");

      const tempGitRepo = join(realTmp, "temp-git-repo");
      const initProc = Bun.spawnSync(["git", "init", "-q", tempGitRepo]);
      expect(initProc.exitCode).toBe(0);
      await expect(
        writeRollbackSnapshotExclusive(join(tempGitRepo, ".git", "rollback-test.json"), rollback),
      ).rejects.toThrow("inside a .git directory");

      // Positive gitignored in-repo write succeeds with 0o600
      const writtenInRepo = await writeRollbackSnapshotExclusive(gitignoredInRepoPath, rollback);
      expect(statSync(writtenInRepo).mode & 0o777).toBe(0o600);
    } finally {
      rmSync(realTmp, { recursive: true, force: true });
      rmSync(gitignoredInRepoPath, { force: true });
    }
  });
});
