import { afterEach, describe, expect, setSystemTime, test } from "bun:test";
import { convexTest } from "convex-test";
import { api } from "../convex/_generated/api";
import schema from "../convex/schema";
import { hasActiveLegacySubscription, resolveEffectivePlan } from "../lib/plans";
import { resolvePricingBottomCtaState, resolvePricingTableState } from "../lib/pricing-cta";
import { COMPARISON_PAGES } from "../lib/seo/comparisons";
import { SEO_HUB_PAGES } from "../lib/seo/registry";
import { TEMPLATE_PAGES } from "../lib/seo/templates";
import { USE_CASE_PAGES } from "../lib/seo/use-cases";

const rootDir = `${import.meta.dir}/..`;

const modules = {
  "../convex/users.ts": () => import("../convex/users"),
  "../convex/recommendations.ts": () => import("../convex/recommendations"),
  "../convex/sections.ts": () => import("../convex/sections"),
  "../convex/subscriptions.ts": () => import("../convex/subscriptions"),
  "../convex/commissions.ts": () => import("../convex/commissions"),
  "../convex/referrals.ts": () => import("../convex/referrals"),
  "../convex/messages.ts": () => import("../convex/messages"),
  "../convex/links.ts": () => import("../convex/links"),
  "../convex/_generated/server.ts": () => import("../convex/_generated/server"),
};

afterEach(() => {
  setSystemTime();
});

describe("PricingBottomCta & PricingTableSection legacy guard state machine", () => {
  test("hasActiveLegacySubscription matches paid/legacy tokens and ignores empty/free values", () => {
    expect(hasActiveLegacySubscription(null)).toBe(false);
    expect(hasActiveLegacySubscription(undefined)).toBe(false);
    expect(hasActiveLegacySubscription("")).toBe(false);
    expect(hasActiveLegacySubscription("   ")).toBe(false);
    expect(hasActiveLegacySubscription("free")).toBe(false);
    expect(hasActiveLegacySubscription("  FREE  ")).toBe(false);

    expect(hasActiveLegacySubscription("premium")).toBe(true);
    expect(hasActiveLegacySubscription("permium")).toBe(true);
    expect(hasActiveLegacySubscription("pro")).toBe(true);
    expect(hasActiveLegacySubscription("promax")).toBe(true);
    expect(hasActiveLegacySubscription("legacy")).toBe(true);

    // Unmapped legacy sentinel never escalates entitlements
    expect(resolveEffectivePlan({ has: () => false, activeLegacyPlan: "legacy" })).toBe("free");
  });

  test("resolvePricingBottomCtaState & resolvePricingTableState cover all auth, loading, legacy, handle, and tier paths", () => {
    // Signed-out visitors see Get Started Free and immediate PricingTable
    expect(
      resolvePricingBottomCtaState({
        authLoaded: false,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: false,
        isLegacyPlanChecked: false,
        effectivePlan: "free",
      }),
    ).toEqual({
      kind: "signed_out",
      primaryHref: "/register",
      primaryLabel: "Get Started Free",
    });
    expect(
      resolvePricingTableState({
        authLoaded: true,
        isSignedIn: false,
        userId: null,
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
      }),
    ).toEqual({ kind: "table" });

    // Signed-in while Convex legacy check is incomplete fails closed (no checkout flash)
    expect(
      resolvePricingBottomCtaState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: true,
        isLegacyPlanChecked: false,
        effectivePlan: "free",
      }),
    ).toEqual({ kind: "loading_plan" });
    expect(
      resolvePricingTableState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: true,
        isLegacyPlanChecked: false,
      }),
    ).toEqual({ kind: "loading" });

    // Legacy Stripe Premium (Clerk Free) takes precedence and blocks checkout
    expect(
      resolvePricingBottomCtaState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        effectivePlan: "premium",
        activeLegacyPlan: "premium",
        userHandle: "  Alice_One ",
      }),
    ).toEqual({
      kind: "legacy_plan",
      legacyPlan: "premium",
      primaryHref: "/contact",
      primaryLabel: "Contact Billing Support",
      secondaryHref: "/alice_one/dashboard",
      secondaryLabel: "Go to Dashboard",
    });
    expect(
      resolvePricingTableState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        activeLegacyPlan: "permium",
      }),
    ).toEqual({ kind: "legacy_plan", legacyPlan: "premium" });

    // Legacy Stripe Pro/ProMax checked BEFORE `pro` branch
    expect(
      resolvePricingBottomCtaState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        effectivePlan: "pro",
        activeLegacyPlan: "pro",
        userHandle: "pricing", // reserved handle falls back safely to /onboarding
      }),
    ).toEqual({
      kind: "legacy_plan",
      legacyPlan: "pro",
      primaryHref: "/contact",
      primaryLabel: "Contact Billing Support",
      secondaryHref: "/onboarding",
      secondaryLabel: "Set Up Profile",
    });

    // Unmapped legacy sentinel fails closed with legacyPlan: null
    expect(
      resolvePricingBottomCtaState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        effectivePlan: "free",
        activeLegacyPlan: "legacy",
        userHandle: null,
      }),
    ).toEqual({
      kind: "legacy_plan",
      legacyPlan: null,
      primaryHref: "/contact",
      primaryLabel: "Contact Billing Support",
      secondaryHref: "/onboarding",
      secondaryLabel: "Set Up Profile",
    });

    // Non-legacy whitespace/"free" activeLegacyPlan does NOT block legitimate Clerk upgrades
    expect(
      resolvePricingBottomCtaState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        effectivePlan: "free",
        activeLegacyPlan: "  FREE  ",
      }),
    ).toEqual({ kind: "upgrade", currentPlan: "free" });
    expect(
      resolvePricingBottomCtaState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        effectivePlan: "premium",
        activeLegacyPlan: null,
      }),
    ).toEqual({ kind: "upgrade", currentPlan: "premium" });

    // Non-legacy Clerk Pro / ProMax navigates to validated dashboard or /onboarding
    expect(
      resolvePricingBottomCtaState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        effectivePlan: "pro",
        activeLegacyPlan: null,
        userHandle: "studio_pro",
      }),
    ).toEqual({
      kind: "pro",
      primaryHref: "/studio_pro/dashboard",
      primaryLabel: "Go to Dashboard",
    });
    expect(
      resolvePricingBottomCtaState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: true,
        isLegacyPlanChecked: true,
        effectivePlan: "promax",
        activeLegacyPlan: null,
        userHandle: "../evil",
      }),
    ).toEqual({
      kind: "pro",
      primaryHref: "/onboarding",
      primaryLabel: "Set Up Profile",
    });
  });
});

describe("Convex bounded queries, unmapped legacy entitlement safety, and Convex bundle hygiene", () => {
  test("getAllPublicHandles returns bounded, deduplicated, exact-lowercase, non-reserved handles with zero PII", async () => {
    const t = convexTest(schema, modules);
    await t.run(async (ctx) => {
      await ctx.db.insert("users", {
        userId: "u_valid_1",
        handle: "alice_one",
        email: "alice@example.com",
        phone: "555-0100",
      });
      await ctx.db.insert("users", {
        userId: "u_valid_dup",
        handle: "alice_one",
        email: "dup@example.com",
      });
      await ctx.db.insert("users", {
        userId: "u_mixed_case",
        handle: "MixedCase",
      });
      await ctx.db.insert("users", {
        userId: "u_reserved",
        handle: "pricing",
      });
      await ctx.db.insert("users", {
        userId: "u_empty",
        handle: "",
      });
      await ctx.db.insert("users", {
        userId: "u_missing",
      });
      await ctx.db.insert("users", {
        userId: "u_valid_2",
        handle: "bob_builder",
      });
    });

    const handles = await t.query(api.users.getAllPublicHandles, {});
    expect(handles.map((row) => row.handle)).toEqual(["alice_one", "bob_builder"]);
    for (const row of handles) {
      expect(Object.keys(row).sort()).toEqual(["_creationTime", "handle"]);
    }
  });

  test("unmapped unexpired legacy Stripe subscriptions fail closed as 'legacy' without privilege escalation, and clear upon expiry", async () => {
    const now = Date.UTC(2026, 11, 13, 12, 0, 0);
    setSystemTime(now);
    const t = convexTest(schema, modules);
    const owner = t.withIdentity({ subject: "legacy_unmapped" });
    await owner.mutation(api.users.setHandle, { handle: "legacy_unmapped" });
    await t.run(async (ctx) => {
      await ctx.db.insert("subscriptions", {
        userId: "legacy_unmapped",
        subscriptionId: "sub_stripe_legacy_raw",
        priceId: "price_unmapped_stripe_legacy_123",
        expires: now + 60_000,
      });
    });

    const active = await owner.query(api.users.getCurrentUserProfile, {});
    expect(active?.activeLegacyPlan).toBe("legacy");
    expect(active?.subscriptionPlan).toBe("free");
    expect(hasActiveLegacySubscription(active?.activeLegacyPlan)).toBe(true);

    // Once expired, unmapped legacy row no longer blocks upgrades
    setSystemTime(now + 60_001);
    const expired = await owner.query(api.users.getCurrentUserProfile, {});
    expect(expired?.activeLegacyPlan).toBeUndefined();
    expect(expired?.subscriptionPlan).toBe("free");
  });

  test("bounded public/owner queries cap recommendations, sections, subscriptions by priceId, and messages without cross-tenant leaks", async () => {
    const t = convexTest(schema, modules);
    const ownerA = t.withIdentity({ subject: "owner_a" });

    // Seed 110 recommendations for target user -> getRecommendations returns newest 100
    await t.run(async (ctx) => {
      for (let i = 0; i < 110; i++) {
        await ctx.db.insert("recommendations", {
          recommendedUserId: "target_user",
          recommenderUserId: `rec_${i}`,
          rating: 5,
          createdAt: 1_700_000_000_000 + i,
        });
      }
      // Subscriptions across two tenants sharing a priceId
      await ctx.db.insert("subscriptions", {
        userId: "owner_a",
        subscriptionId: "sub_a",
        priceId: "shared_price",
        expires: 2_000_000_000_000,
      });
      await ctx.db.insert("subscriptions", {
        userId: "owner_b",
        subscriptionId: "sub_b",
        priceId: "shared_price",
        expires: 2_000_000_000_000,
      });
      // Conversation messages where owner_a is receiver
      await ctx.db.insert("messages", {
        conversationId: "owner_a_owner_b",
        senderUserId: "owner_b",
        receiverUserId: "owner_a",
        content: "Unread hello",
        read: false,
        createdAt: 1_700_000_000_000,
      });
    });

    const recs = await t.query(api.recommendations.getRecommendations, { userId: "target_user" });
    expect(recs).toHaveLength(100);
    expect(recs[0]?.recommenderUserId).toBe("rec_109");

    const stats = await t.query(api.recommendations.getRecommendationStats, {
      userId: "target_user",
    });
    expect(stats).toEqual({ count: 110, averageRating: 5 });

    // `getSubscriptionsBy` `case "priceId"` returns only owner_a's row via by_userId index
    const ownerASubs = await ownerA.query(api.subscriptions.getSubscriptionsBy, {
      key: "priceId",
      value: "shared_price",
    });
    expect(Array.isArray(ownerASubs) && ownerASubs.map((s) => s.subscriptionId)).toEqual(["sub_a"]);

    // `markMessagesAsRead` marks unread messages for reader cleanly
    await ownerA.mutation(api.messages.markMessagesAsRead, {
      userId1: "owner_a",
      userId2: "owner_b",
      readerUserId: "owner_a",
    });
    const remainingUnread = await t.run(async (ctx) =>
      (await ctx.db.query("messages").collect()).filter((m) => !m.read),
    );
    expect(remainingUnread).toHaveLength(0);
  });

  test("zero unbounded .collect() calls in Convex query functions and zero @/ aliases in Convex-bundled files", async () => {
    const convexFiles = Array.from(new Bun.Glob("*.ts").scanSync({ cwd: `${rootDir}/convex` }));
    const queryFilesWithCollect: string[] = [];

    for (const file of convexFiles) {
      const src = await Bun.file(`${rootDir}/convex/${file}`).text();
      expect(src, `convex/${file} must not use @/ alias`).not.toContain('"@/');
      expect(src, `convex/${file} must not use @/ alias`).not.toContain("'@/");

      // Extract every `export const ... = query({ ... });` block and ensure zero `.collect(` calls in code
      const queryBlocks = src.match(/export const \w+ = query\(\{[\s\S]*?\n\}\);/g) ?? [];
      for (const block of queryBlocks) {
        const codeOnly = block.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
        if (codeOnly.includes(".collect(")) {
          queryFilesWithCollect.push(`convex/${file}`);
        }
      }
    }
    expect(queryFilesWithCollect).toEqual([]);

    // Shared lib modules imported by convex/ must never use @/ path aliases
    for (const libFile of [
      "lib/plans.ts",
      "lib/handles.ts",
      "lib/clerk-billing.ts",
      "lib/convex-auth.ts",
      "lib/convex-entitlements.ts",
      "lib/convex-invite-referrals.ts",
      "lib/invite-referrals.ts",
      "lib/pricing-cta.ts",
    ]) {
      const src = await Bun.file(`${rootDir}/${libFile}`).text();
      expect(src, `${libFile} must not use @/ alias`).not.toContain('"@/');
      expect(src, `${libFile} must not use @/ alias`).not.toContain("'@/");
    }
  });
});

describe("PostHog SEO conversion funnel dashboard definition", () => {
  test("dashboard JSON defines valid FunnelsQuery tiles and matches all 30 SEO sources while rejecting non-SEO sources", async () => {
    const raw = await Bun.file(
      `${rootDir}/docs/posthog/seo-conversion-funnel.dashboard.json`,
    ).text();
    const dashboard = JSON.parse(raw) as {
      sourcePattern: string;
      dashboard: { name: string };
      insights: Array<{
        slug: string;
        name: string;
        query: {
          kind: string;
          source: {
            kind: string;
            series: Array<{ event: string; properties?: Array<Record<string, unknown>> }>;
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

    expect(dashboard.dashboard.name).toContain("SEO Conversion Funnel");
    expect(dashboard.insights.length).toBeGreaterThanOrEqual(4);

    // Primary 4-step funnel invariant
    const primary = dashboard.insights.find((i) => i.slug === "seo-funnel-by-source-4-step");
    expect(primary).toBeDefined();
    expect(primary?.query.kind).toBe("InsightVizNode");
    expect(primary?.query.source.kind).toBe("FunnelsQuery");
    expect(primary?.query.source.series.map((s) => s.event)).toEqual([
      "upsell_viewed",
      "pricing_viewed",
      "checkout_started",
      "subscribed",
    ]);
    expect(primary?.query.source.funnelsFilter?.funnelOrderType).toBe("ordered");
    expect(primary?.query.source.funnelsFilter?.breakdownAttributionType).toBe("step");
    expect(primary?.query.source.funnelsFilter?.breakdownAttributionValue).toBe(0);
    expect(primary?.query.source.breakdownFilter?.breakdown_type).toBe("hogql");
    expect(primary?.query.source.breakdownFilter?.breakdown).toContain("properties.source");
    expect(primary?.query.source.breakdownFilter?.breakdown).toContain("properties.surface");

    // Companion direct-to-checkout and pricing-entry funnels exist
    const direct = dashboard.insights.find(
      (i) => i.slug === "seo-direct-checkout-funnel-by-source",
    );
    expect(direct?.query.source.series.map((s) => s.event)).toEqual([
      "upsell_viewed",
      "checkout_started",
      "subscribed",
    ]);
    const pricingEntry = dashboard.insights.find(
      (i) => i.slug === "seo-pricing-entry-funnel-by-source",
    );
    expect(pricingEntry?.query.source.series.map((s) => s.event)).toEqual([
      "pricing_viewed",
      "checkout_started",
      "subscribed",
    ]);

    // Compile and verify the actual anchored RE2 sourcePattern against all 26 real SEO page sources
    const regex = new RegExp(dashboard.sourcePattern);
    expect(dashboard.sourcePattern.startsWith("^")).toBe(true);

    const EXPECTED_SEO_PAGE_COUNT = 79;
    expect(COMPARISON_PAGES).toHaveLength(30);
    expect(USE_CASE_PAGES).toHaveLength(18);
    expect(TEMPLATE_PAGES).toHaveLength(28);

    const allSeoSources = [
      SEO_HUB_PAGES.compare.source,
      SEO_HUB_PAGES.useCases.source,
      SEO_HUB_PAGES.templates.source,
      ...COMPARISON_PAGES.map((p) => p.source),
      ...USE_CASE_PAGES.map((p) => p.source),
      ...TEMPLATE_PAGES.map((p) => p.source),
    ];
    expect(allSeoSources).toHaveLength(EXPECTED_SEO_PAGE_COUNT);
    for (const source of allSeoSources) {
      expect(
        regex.test(source),
        `SEO source "${source}" must match ${dashboard.sourcePattern}`,
      ).toBe(true);
    }
    // Aggregate detail-matrix pricing-entry sources roll into their silos
    expect(regex.test("compare_detail")).toBe(true);
    expect(regex.test("template_detail")).toBe(true);
    expect(regex.test("use_case_detail")).toBe(true);

    // Adversarial & non-SEO sources must be rejected
    for (const nonSeo of [
      "foo_compare_linktree",
      "x_use_case_consultants",
      "my_template_musician_epk",
      "pricing_bottom_cta",
      "pricing_page",
      "blog_linktree_vs_getatme",
      "direct",
      "dashboard_analytics",
      "limit_banner_links",
      "use_case",
      "template",
      "",
    ]) {
      expect(
        regex.test(nonSeo),
        `Non-SEO source "${nonSeo}" must not match ${dashboard.sourcePattern}`,
      ).toBe(false);
    }

    // Companion markdown doc exists and documents all 4 events + PostHog API key path
    const docMd = await Bun.file(`${rootDir}/docs/posthog/seo-conversion-funnel.md`).text();
    for (const token of [
      "upsell_viewed",
      "pricing_viewed",
      "checkout_started",
      "subscribed",
      "use_cases_hub",
      "templates_hub",
      dashboard.sourcePattern,
      "https://us.posthog.com/settings/user-api-keys",
    ]) {
      expect(docMd).toContain(token);
    }
  });
});
