import { afterEach, describe, expect, test } from "bun:test";
import plans from "../.config/plans";
import FaqOg, {
  alt as faqOgAlt,
  contentType as faqOgContentType,
  dynamic as faqOgDynamic,
  size as faqOgSize,
} from "../app/faq/opengraph-image";
import { metadata as faqMetadata } from "../app/faq/page";
import {
  resetAnalyticsStateForTesting,
  sanitizeAnalyticsSource,
  setAnalyticsClientForTesting,
  trackPricingEstimatorCtaClicked,
  trackPricingEstimatorInteracted,
  trackProfileViralClaimSubmitted,
  trackUnclaimedHandleCtaClicked,
  type StorageLike,
} from "../lib/analytics";
import {
  checkHandleAvailabilityOnce,
  resetHandleAvailabilityCacheForTesting,
} from "../lib/handle-availability-cache";
import {
  clearStoredReferralHandle,
  persistReferralHandle,
  readStoredReferralHandle,
  resetReferralStorageForTesting,
  type CookieAdapter,
} from "../lib/invite-referral-storage";
import {
  clearPendingHandle,
  persistPendingHandle,
  readPendingHandle,
  resetPendingHandleStorageForTesting,
} from "../lib/pending-handle";
import {
  DEFAULT_PLAN_FIT_NEEDS,
  PLAN_ANCHOR_IDS,
  PLAN_FIT_BILLING_INTERVALS,
  PLAN_FIT_LINK_VOLUMES,
  computePlanAnnualSavings,
  evaluatePlanFit,
  formatCentsUsd,
  getClerkCardSelectorsForTier,
  resolvePlanAnchorId,
  type PlanFitNeeds,
} from "../lib/plan-fit-estimator";
import { FREE_LINK_LIMIT, PAID_PLAN_ORDER, PLAN_CATALOG, type PlanTier } from "../lib/plans";
import {
  resolveHomeFallbackHref,
  resolveProfileViralBannerConfig,
  resolveProfileViralClaimAction,
  resolveRouteHandleState,
  resolveSafeCanonicalProfilePath,
} from "../lib/profile-claim-cta";

const rootDir = `${import.meta.dir}/..`;

function createThrowingStorage(): StorageLike {
  return {
    getItem: () => {
      throw new Error("SecurityError");
    },
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
    removeItem: () => {
      throw new Error("SecurityError");
    },
  };
}

function createThrowingCookie(): CookieAdapter {
  return {
    read: () => {
      throw new Error("Cookie blocked");
    },
    write: () => {
      throw new Error("Cookie blocked");
    },
  };
}

afterEach(() => {
  resetAnalyticsStateForTesting();
  resetPendingHandleStorageForTesting();
  resetReferralStorageForTesting();
  resetHandleAvailabilityCacheForTesting();
});

describe("lib/plan-fit-estimator.ts tier recommendations, PLAN_CATALOG parity, and annual-savings math", () => {
  test("computes exact integer-cent annual savings strictly from PLAN_CATALOG across all tiers", () => {
    const freeSavings = computePlanAnnualSavings("free");
    expect(freeSavings.annualSavingsCents).toBe(0);
    expect(freeSavings.savingsPercent).toBe(0);
    expect(freeSavings.annualSavingsDisplay).toBe("$0");

    for (const tier of PAID_PLAN_ORDER) {
      const plan = PLAN_CATALOG[tier];
      const expectedMonthlyCents = Math.round(plan.monthlyPrice * 100);
      const expectedAnnualMonthlyCents = Math.round(plan.annualMonthlyPrice * 100);
      const expectedMonthlyYear = expectedMonthlyCents * 12;
      const expectedAnnualYear = expectedAnnualMonthlyCents * 12;
      const expectedSavings = Math.max(0, expectedMonthlyYear - expectedAnnualYear);
      const expectedPercent = Math.round(
        ((expectedMonthlyCents - expectedAnnualMonthlyCents) / expectedMonthlyCents) * 100,
      );

      const summary = computePlanAnnualSavings(tier);
      expect(summary.monthlyCents).toBe(expectedMonthlyCents);
      expect(summary.annualMonthlyCents).toBe(expectedAnnualMonthlyCents);
      expect(summary.monthlyYearTotalCents).toBe(expectedMonthlyYear);
      expect(summary.annualBilledTotalCents).toBe(expectedAnnualYear);
      expect(summary.annualSavingsCents).toBe(expectedSavings);
      expect(summary.savingsPercent).toBe(expectedPercent);
      expect(summary.annualSavingsDisplay).toBe(formatCentsUsd(expectedSavings));
      expect(summary.annualBilledTotalDisplay).toBe(formatCentsUsd(expectedAnnualYear));
      expect(summary.monthlyYearTotalDisplay).toBe(formatCentsUsd(expectedMonthlyYear));
    }

    // formatCentsUsd handles edge inputs safely without floating-point drift
    expect(formatCentsUsd(0)).toBe("$0");
    expect(formatCentsUsd(-100)).toBe("$0");
    expect(formatCentsUsd(Number.NaN)).toBe("$0");
    expect(formatCentsUsd(2400)).toBe("$24");
    expect(formatCentsUsd(9588)).toBe("$95.88");
    expect(formatCentsUsd(105)).toBe("$1.05");
  });

  test("evaluates all 32 feature combinations x 2 billing intervals with exact tier precedence and PLAN_CATALOG prices", () => {
    const booleans = [false, true] as const;
    let casesChecked = 0;

    for (const linkVolume of PLAN_FIT_LINK_VOLUMES) {
      for (const customDomain of booleans) {
        for (const bookingForm of booleans) {
          for (const liveMessagingReferrals of booleans) {
            for (const paymentSettingsMedia of booleans) {
              for (const billingInterval of PLAN_FIT_BILLING_INTERVALS) {
                const needs: PlanFitNeeds = {
                  linkVolume,
                  customDomain,
                  bookingForm,
                  liveMessagingReferrals,
                  paymentSettingsMedia,
                  billingInterval,
                };
                const result = evaluatePlanFit(needs);
                casesChecked += 1;

                const expectedTier: PlanTier = paymentSettingsMedia
                  ? "promax"
                  : customDomain || bookingForm || liveMessagingReferrals
                    ? "pro"
                    : linkVolume === "unlimited"
                      ? "premium"
                      : "free";

                expect(result.recommendedTier).toBe(expectedTier);
                expect(result.billingInterval).toBe(billingInterval);

                if (expectedTier === "free") {
                  expect(result.priceDisplay).toBe("$0/mo");
                  expect(result.alternatePriceDisplay).toBeNull();
                  expect(result.anchorId).toBeNull();
                  expect(result.savings.annualSavingsCents).toBe(0);
                  expect(result.matchedReasons[0]).toContain(`${FREE_LINK_LIMIT} base links`);
                } else {
                  const catalogPlan = PLAN_CATALOG[expectedTier];
                  const altInterval = billingInterval === "annual" ? "month" : "annual";
                  expect(result.priceDisplay).toBe(catalogPlan.price[billingInterval]);
                  expect(result.alternatePriceDisplay).toBe(catalogPlan.price[altInterval]);
                  expect(result.anchorId).toBe(PLAN_ANCHOR_IDS[expectedTier]);
                  expect(result.savings).toEqual(computePlanAnnualSavings(expectedTier));
                }
              }
            }
          }
        }
      }
    }

    expect(casesChecked).toBe(64);
    expect(evaluatePlanFit(DEFAULT_PLAN_FIT_NEEDS).recommendedTier).toBe("free");
  });

  test("resolves Clerk PricingTable selectors for historical permium slug and never targets hidden free card", () => {
    expect(resolvePlanAnchorId("free")).toBeNull();
    expect(resolvePlanAnchorId("premium")).toBe("premium-plan");
    expect(resolvePlanAnchorId("pro")).toBe("pro-plan");
    expect(resolvePlanAnchorId("promax")).toBe("promax-plan");

    expect(getClerkCardSelectorsForTier("premium")).toEqual([
      `.cl-pricingTableCard__${plans.premium.slug}`,
      ".cl-pricingTableCard__premium",
    ]);
    expect(getClerkCardSelectorsForTier("pro")).toEqual([".cl-pricingTableCard__pro"]);
    expect(getClerkCardSelectorsForTier("promax")).toEqual([".cl-pricingTableCard__promax"]);
  });
});

describe("lib/profile-claim-cta.ts route decoding, viral banner trust boundaries, and redirect URL construction", () => {
  test("resolveRouteHandleState distinguishes canonical, non-canonical candidates, and rejects unsafe/reserved/malformed params", () => {
    // Exact canonical lowercase handles
    expect(resolveRouteHandleState("sarah_dev")).toEqual({
      kind: "canonical",
      handle: "sarah_dev",
    });
    expect(resolveRouteHandleState("studio-01")).toEqual({
      kind: "canonical",
      handle: "studio-01",
    });

    // Non-canonical valid candidates (mixed-case or single leading @ / %40)
    expect(resolveRouteHandleState("Alex")).toEqual({
      kind: "non_canonical_candidate",
      handle: "alex",
    });
    expect(resolveRouteHandleState("@Alice_1")).toEqual({
      kind: "non_canonical_candidate",
      handle: "alice_1",
    });
    expect(resolveRouteHandleState("%40Sarah_Dev")).toEqual({
      kind: "non_canonical_candidate",
      handle: "sarah_dev",
    });

    // Rejects arrays, undefined, null, oversized, malformed URI, double-encoding, whitespace/control/BiDi, reserved, XSS
    const invalidInputs: unknown[] = [
      undefined,
      null,
      "",
      "ab",
      "a".repeat(33),
      "a".repeat(129),
      ["alice"],
      "%E0%A4%A",
      "%ZZ",
      "%2540alice",
      "%0aalex",
      "%0d%0aalex",
      "%20alex",
      "alex\n",
      "alex\t",
      "alex\u202e",
      "alex\u200f",
      "../admin",
      "foo/bar",
      "foo?bar=1",
      "foo#hash",
      "pricing",
      "PRICING",
      "@pricing",
      "%40pricing",
      "compare",
      "use-cases",
      "templates",
      "sentry-example-page",
      "opengraph-image",
      "twitter-image",
      "<script>alert(1)</script>",
      "@@double",
      "user@example.com",
    ];
    for (const bad of invalidInputs) {
      expect(resolveRouteHandleState(bad), `Input ${String(bad)} must be invalid`).toEqual({
        kind: "invalid",
      });
    }

    // Prototype-pollution strings do not crash or throw
    for (const protoKey of ["__proto__", "constructor", "prototype", "toString"]) {
      const state = resolveRouteHandleState(protoKey);
      expect(["canonical", "non_canonical_candidate", "invalid"]).toContain(state.kind);
    }
  });

  test("resolveSafeCanonicalProfilePath and resolveHomeFallbackHref enforce strict canonical/referral safety", () => {
    expect(resolveSafeCanonicalProfilePath("alice_1")).toBe("/alice_1");
    expect(resolveSafeCanonicalProfilePath("Alice_1")).toBeNull();
    expect(resolveSafeCanonicalProfilePath("pricing")).toBeNull();
    expect(resolveSafeCanonicalProfilePath("//evil.com")).toBeNull();

    expect(resolveHomeFallbackHref(null)).toBe("/");
    expect(resolveHomeFallbackHref("pricing")).toBe("/");
    expect(resolveHomeFallbackHref("@Alice_1")).toBe("/?ref=alice_1");
    expect(resolveHomeFallbackHref("https://evil.com")).toBe("/");
  });

  test("resolveProfileViralBannerConfig enforces demo_*, owner, auth, and referral-handle trust boundaries + Free vs Paid copy", () => {
    const validFree = resolveProfileViralBannerConfig({
      isOwner: false,
      authLoaded: true,
      isSignedIn: false,
      userId: "user_real_1",
      handle: "alice_free",
      subscriptionPlan: "free",
    });
    expect(validFree).toEqual({
      ownerHandle: "alice_free",
      ownerIsPaid: false,
      rewardLeadText: "and you both unlock ",
      exploreHref: "/?ref=alice_free",
      directRegisterHref: "/register?ref=alice_free",
    });

    const validPaid = resolveProfileViralBannerConfig({
      isOwner: false,
      authLoaded: true,
      isSignedIn: false,
      userId: "user_real_2",
      handle: "bob_pro",
      subscriptionPlan: "pro",
    });
    expect(validPaid).toEqual({
      ownerHandle: "bob_pro",
      ownerIsPaid: true,
      rewardLeadText: "and start with ",
      exploreHref: "/?ref=bob_pro",
      directRegisterHref: "/register?ref=bob_pro",
    });

    // Blocked cases
    const blockedInputs = [
      { isOwner: true, authLoaded: true, isSignedIn: false, userId: "user_1", handle: "alice" },
      { isOwner: false, authLoaded: false, isSignedIn: false, userId: "user_1", handle: "alice" },
      { isOwner: false, authLoaded: true, isSignedIn: true, userId: "user_1", handle: "alice" },
      { isOwner: false, authLoaded: true, isSignedIn: false, userId: "", handle: "alice" },
      {
        isOwner: false,
        authLoaded: true,
        isSignedIn: false,
        userId: "demo_luna_photo",
        handle: "lunalens",
      },
      { isOwner: false, authLoaded: true, isSignedIn: false, userId: "user_1", handle: "pricing" },
      { isOwner: false, authLoaded: true, isSignedIn: false, userId: "user_1", handle: "ab" },
      { isOwner: false, authLoaded: true, isSignedIn: false, userId: "user_1", handle: null },
    ];
    for (const input of blockedInputs) {
      expect(resolveProfileViralBannerConfig(input)).toBeNull();
    }
  });

  test("resolveProfileViralClaimAction builds /register?handle=&ref= URLs, blocks owner self-claim and reserved handles, and supports empty direct signup", () => {
    expect(
      resolveProfileViralClaimAction({ draft: "  @New_Creator ", ownerHandle: "alice_1" }),
    ).toEqual({
      kind: "claim_handle",
      handle: "new_creator",
      ref: "alice_1",
      href: "/register?handle=new_creator&ref=alice_1",
    });

    expect(resolveProfileViralClaimAction({ draft: "   ", ownerHandle: "alice_1" })).toEqual({
      kind: "direct_signup",
      ref: "alice_1",
      href: "/register?ref=alice_1",
      clearPending: true,
    });

    const selfClaim = resolveProfileViralClaimAction({
      draft: "@ALICE_1",
      ownerHandle: "alice_1",
    });
    expect(selfClaim.kind).toBe("taken_owner");
    if (selfClaim.kind === "taken_owner") {
      expect(selfClaim.error).not.toContain("alice_1");
    }

    for (const badDraft of ["pricing", "ab", "a".repeat(33), "<script>alert(1)</script>"]) {
      const res = resolveProfileViralClaimAction({ draft: badDraft, ownerHandle: "alice_1" });
      expect(res.kind, badDraft).toBe("invalid");
      if (res.kind === "invalid") {
        expect(res.error).not.toContain(badDraft);
      }
    }

    expect(resolveProfileViralClaimAction({ draft: "valid_user", ownerHandle: "pricing" })).toEqual(
      { kind: "blocked" },
    );
  });

  test("pending handle + referral storage survive Safari Private Mode throwing adapters cleanly", () => {
    const throwingStore = createThrowingStorage();
    const throwingCookie = createThrowingCookie();
    const now = Date.UTC(2026, 11, 18, 12, 0, 0);

    expect(persistPendingHandle("fresh_creator", { storage: throwingStore, now })).toBe(
      "fresh_creator",
    );
    expect(
      persistReferralHandle("alice_1", {
        localStorage: throwingStore,
        sessionStorage: throwingStore,
        cookie: throwingCookie,
        now,
      }),
    ).toBe("alice_1");

    expect(readPendingHandle({ storage: throwingStore, now: now + 1000 })).toBe("fresh_creator");
    expect(
      readStoredReferralHandle({
        localStorage: throwingStore,
        sessionStorage: throwingStore,
        cookie: throwingCookie,
        now: now + 1000,
      }),
    ).toBe("alice_1");

    clearPendingHandle({ storage: throwingStore });
    clearStoredReferralHandle({
      localStorage: throwingStore,
      sessionStorage: throwingStore,
      cookie: throwingCookie,
    });
    expect(readPendingHandle({ storage: throwingStore, now: now + 1000 })).toBeNull();
    expect(
      readStoredReferralHandle({
        localStorage: throwingStore,
        sessionStorage: throwingStore,
        cookie: throwingCookie,
        now: now + 1000,
      }),
    ).toBeNull();
  });
});

describe("Closed-allowlist zero-PII PostHog telemetry for estimator and viral handle claims", () => {
  test("emits strictly allowlisted payloads and drops unknown tiers, intervals, or raw handle strings", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    expect(
      trackPricingEstimatorInteracted({
        recommendedTier: "pro",
        billingInterval: "annual",
        hasRef: true,
      }),
    ).toBe(true);
    expect(
      trackPricingEstimatorCtaClicked({
        recommendedTier: "promax",
        billingInterval: "month",
        hasRef: false,
      }),
    ).toBe(true);
    expect(
      trackUnclaimedHandleCtaClicked({
        surface: "unclaimed_handle",
        hasRef: true,
      }),
    ).toBe(true);
    expect(
      trackProfileViralClaimSubmitted({
        surface: "profile_viral_banner",
        hasRef: true,
      }),
    ).toBe(true);

    // Runtime allowlists reject arbitrary/PII values without calling PostHog
    expect(
      trackPricingEstimatorInteracted({
        recommendedTier: "enterprise",
        billingInterval: "annual",
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackPricingEstimatorCtaClicked({
        recommendedTier: "pro",
        billingInterval: "weekly",
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackUnclaimedHandleCtaClicked({
        surface: "alice_secret_handle",
        hasRef: false,
      }),
    ).toBe(false);
    expect(
      trackProfileViralClaimSubmitted({
        surface: "<script>",
        hasRef: false,
      }),
    ).toBe(false);

    expect(captured).toEqual([
      {
        event: "pricing_estimator_interacted",
        props: { recommended_tier: "pro", billing_interval: "annual", has_ref: true },
      },
      {
        event: "pricing_estimator_cta_clicked",
        props: { recommended_tier: "promax", billing_interval: "month", has_ref: false },
      },
      {
        event: "unclaimed_handle_cta_clicked",
        props: { surface: "unclaimed_handle", has_ref: true },
      },
      {
        event: "profile_viral_claim_submitted",
        props: { surface: "profile_viral_banner", has_ref: true },
      },
    ]);

    for (const entry of captured) {
      for (const forbidden of ["source", "handle", "ref_handle", "url", "email", "userId"]) {
        expect(entry.props).not.toHaveProperty(forbidden);
      }
    }
  });
});

describe("FAQ static OG card, metadata parity, and static-route/wiring contracts", () => {
  test("app/faq/opengraph-image.tsx is force-static 1200x630 PNG with clean headers and wired into faq metadata", async () => {
    expect(faqOgDynamic).toBe("force-static");
    expect(faqOgContentType).toBe("image/png");
    expect(faqOgSize).toEqual({ width: 1200, height: 630 });
    expect(faqOgAlt.length).toBeGreaterThan(10);

    const res = await FaqOg();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    const cc = res.headers.get("cache-control") ?? "";
    expect(cc).toContain("s-maxage=86400");
    expect(cc).not.toContain("immutable");

    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(bytes[0]).toBe(0x89);
    expect(bytes[1]).toBe(0x50);
    expect(bytes[2]).toBe(0x4e);
    expect(bytes[3]).toBe(0x47);
    const width = ((bytes[16]! << 24) | (bytes[17]! << 16) | (bytes[18]! << 8) | bytes[19]!) >>> 0;
    const height = ((bytes[20]! << 24) | (bytes[21]! << 16) | (bytes[22]! << 8) | bytes[23]!) >>> 0;
    expect(width).toBe(1200);
    expect(height).toBe(630);

    const ogImages = faqMetadata.openGraph?.images as Array<{ url?: string }> | undefined;
    const twImages = faqMetadata.twitter?.images as Array<{ url?: string }> | undefined;
    expect(ogImages?.[0]?.url).toBe("/faq/opengraph-image");
    expect(twImages?.[0]?.url).toBe("/faq/opengraph-image");
  });

  test("pure libs stay framework-free; marketing & blog routes stay static; handle-claim surfaces & /[handle] guards stay wired", async () => {
    for (const pureLib of ["lib/plan-fit-estimator.ts", "lib/profile-claim-cta.ts"]) {
      const src = await Bun.file(`${rootDir}/${pureLib}`).text();
      expect(src).not.toContain('"@/');
      expect(src).not.toContain("'@/");
      expect(src).not.toMatch(/from\s+["'](react|convex|next|posthog)/);
    }

    const staticPages = [
      "app/pricing/page.tsx",
      "app/features/page.tsx",
      "app/faq/page.tsx",
      "app/blog/page.tsx",
      "app/blog/best-link-in-bio-alternatives-2026/page.tsx",
      "app/blog/link-in-bio-for-consultants/page.tsx",
      "app/blog/linktree-vs-getat-me/page.tsx",
    ] as const;

    for (const relPath of staticPages) {
      const src = await Bun.file(`${rootDir}/${relPath}`).text();
      expect(src, `${relPath} must not import @clerk/nextjs`).not.toContain("@clerk/nextjs");
      expect(src, `${relPath} must not read searchParams`).not.toContain("searchParams");
      expect(src, `${relPath} must not call cookies()`).not.toContain("cookies(");
      expect(src, `${relPath} must not call headers()`).not.toContain("headers(");
      expect(src, `${relPath} must not call useSearchParams`).not.toContain("useSearchParams");
    }

    // Embedded HandleClaimCtaBox surfaces pass sanitizeAnalyticsSource cleanly (no silent "home" fallback)
    const surfacePairs = [
      ["app/features/page.tsx", "features"],
      ["app/blog/page.tsx", "blog"],
      ["app/blog/best-link-in-bio-alternatives-2026/page.tsx", "blog_alternatives_2026"],
      ["app/blog/link-in-bio-for-consultants/page.tsx", "blog_consultants"],
      ["app/blog/linktree-vs-getat-me/page.tsx", "blog_linktree_vs_getatme"],
    ] as const;

    for (const [relPath, expectedSurface] of surfacePairs) {
      const src = await Bun.file(`${rootDir}/${relPath}`).text();
      expect(src).toContain("HandleClaimCtaBox");
      expect(src).toContain(`surface="${expectedSurface}"`);
      expect(sanitizeAnalyticsSource(expectedSurface, "home")).toBe(expectedSurface);
      if (relPath.startsWith("app/blog/") && relPath !== "app/blog/page.tsx") {
        expect(src).toContain("not-prose");
      }
    }

    const featuresSrc = await Bun.file(`${rootDir}/app/features/page.tsx`).text();
    expect(featuresSrc).toContain("/pricing#plan-fit-estimator");
    expect(featuresSrc).not.toContain("min-w-dvw");

    const pricingSrc = await Bun.file(`${rootDir}/app/pricing/page.tsx`).text();
    expect(pricingSrc).toContain("<PlanFitEstimator />");
    expect(pricingSrc).toContain("#plan-fit-estimator");

    const blogLayoutSrc = await Bun.file(`${rootDir}/app/blog/layout.tsx`).text();
    expect(blogLayoutSrc).toContain("w-full min-w-0");

    const profilePageSrc = await Bun.file(`${rootDir}/app/[handle]/page.tsx`).text();
    expect(profilePageSrc).not.toContain("SignUpButton");
    expect(profilePageSrc).toContain("resolveRouteHandleState");
    expect(profilePageSrc).toContain("resolveProfileViralBannerConfig");
    expect(profilePageSrc).toContain("UnclaimedHandleCard");
    expect(profilePageSrc).toContain("ProfileViralClaimBannerForm");
    expect(profilePageSrc).toContain("if (!canonicalRouteHandle)");
    expect(profilePageSrc).toContain("!canonicalRouteHandle || !userByHandle ||");
    expect(profilePageSrc).toContain('rel="nofollow"');
    expect(profilePageSrc).toContain("prefetch={false}");
    expect(profilePageSrc).toContain("<SignedOut>");
    expect(profilePageSrc).toContain("<aside");

    // Verify component-level reliability, purity, contrast, and egress guards
    const estimatorSrc = await Bun.file(
      `${rootDir}/components/pricing/plan-fit-estimator.tsx`,
    ).text();
    expect(estimatorSrc).toContain("needsRef.current = next");
    expect(estimatorSrc).not.toMatch(/setNeeds\(\(prev\)\s*=>\s*\{[\s\S]*?setHasInteracted/);
    expect(estimatorSrc).toContain('id="plan-fit-estimator"');
    expect(estimatorSrc).toContain("tabIndex={-1}");
    expect(estimatorSrc).toContain("#legacy-plan-notice-heading");
    expect(estimatorSrc).not.toContain("bg-muted text-muted-foreground");

    const unclaimedSrc = await Bun.file(
      `${rootDir}/components/acquisition/unclaimed-handle-card.tsx`,
    ).text();
    expect(unclaimedSrc).toContain("NON_CANONICAL_LOOKUP_TIMEOUT_MS");
    expect(unclaimedSrc).toContain(".catch(() =>");

    const ctaBoxSrc = await Bun.file(
      `${rootDir}/components/acquisition/handle-claim-cta-box.tsx`,
    ).text();
    expect(ctaBoxSrc).toContain("referralSyncEnabled={authLoaded && !isSignedIn}");
    expect(ctaBoxSrc).toContain("min-h-[154px] sm:min-h-[80px]");
    expect(ctaBoxSrc).not.toContain("Compare Plans");
  });

  test("checkHandleAvailabilityOnce catches synchronous convex.query throws without unhandled rejections", async () => {
    const syncThrowConvex = {
      query: () => {
        throw new Error("Sync client failure");
      },
    } as unknown as Parameters<typeof checkHandleAvailabilityOnce>[0];

    const result = await checkHandleAvailabilityOnce(syncThrowConvex, "sync_throw_user");
    expect(result).toBeNull();
  });
});
