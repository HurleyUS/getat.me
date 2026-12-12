import { afterEach, describe, expect, test } from "bun:test";
import { convexTest } from "convex-test";
import plans from "../.config/plans";
import robots from "../app/robots";
import { api, internal } from "../convex/_generated/api";
import schema from "../convex/schema";
import {
  resetAnalyticsStateForTesting,
  setAnalyticsClientForTesting,
  trackProfileCreated,
  trackReferralAttributed,
  trackReferralLandingViewed,
  trackReferralLinkCopied,
  trackReferralWidgetViewed,
  type StorageLike,
} from "../lib/analytics";
import {
  DEFAULT_INVITE_ORIGIN,
  MAX_REFERRAL_BONUS_LINKS,
  REFERRAL_TTL_MS,
  buildInviteShareUrl,
  buildInviteUrl,
  clampBonusLinkSlots,
  computeBonusLinkSlots,
  getEffectiveFreeLinkLimit,
  getRemainingBonusLinkSlots,
  normalizeReferralHandle,
  resolveReferralLandingSurface,
} from "../lib/invite-referrals";
import {
  REFERRAL_COOKIE_NAME,
  REFERRAL_STORAGE_KEY,
  clearStoredReferralHandle,
  persistReferralHandle,
  readStoredReferralHandle,
  resetReferralStorageForTesting,
  type CookieAdapter,
} from "../lib/invite-referral-storage";
import {
  resetReferrerValidationCacheForTesting,
  resolveValidatedReferrer,
  validateReferrerHandleOnce,
} from "../lib/invite-validation-cache";
import { FREE_LINK_LIMIT } from "../lib/plans";

const modules = {
  "../convex/users.ts": () => import("../convex/users"),
  "../convex/inviteReferrals.ts": () => import("../convex/inviteReferrals"),
  "../convex/links.ts": () => import("../convex/links"),
  "../convex/subscriptions.ts": () => import("../convex/subscriptions"),
  "../convex/referrals.ts": () => import("../convex/referrals"),
  "../convex/_generated/server.ts": () => import("../convex/_generated/server"),
};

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

function createThrowingStorage(): StorageLike {
  return {
    getItem: () => {
      throw new Error("SecurityError: storage blocked");
    },
    setItem: () => {
      throw new Error("QuotaExceededError: storage blocked");
    },
    removeItem: () => {
      throw new Error("SecurityError: storage blocked");
    },
  };
}

function createMockCookieAdapter(
  isHttps = true,
): CookieAdapter & { writes: string[]; current: string } {
  const adapter = {
    writes: [] as string[],
    current: "",
    isHttps: () => isHttps,
    read: () => adapter.current,
    write: (cookieStr: string) => {
      adapter.writes.push(cookieStr);
      const [pair] = cookieStr.split(";");
      if (cookieStr.includes("Max-Age=0")) {
        adapter.current = "";
      } else {
        adapter.current = pair ?? "";
      }
    },
  };
  return adapter;
}

afterEach(() => {
  resetAnalyticsStateForTesting();
  resetReferralStorageForTesting();
  resetReferrerValidationCacheForTesting();
});

describe("lib/invite-referrals.ts pure normalization, cap math, and URL helpers", () => {
  test("normalizeReferralHandle accepts valid handles, strips one leading @, and rejects reserved/malformed/XSS inputs", () => {
    expect(normalizeReferralHandle("  Alice_01  ")).toBe("alice_01");
    expect(normalizeReferralHandle("@Bob-Creator")).toBe("bob-creator");
    expect(normalizeReferralHandle("@@double_at")).toBeNull();
    expect(normalizeReferralHandle("ab")).toBeNull();
    expect(normalizeReferralHandle("a".repeat(33))).toBeNull();
    expect(normalizeReferralHandle("pricing")).toBeNull();
    expect(normalizeReferralHandle("onboarding")).toBeNull();
    expect(normalizeReferralHandle("register")).toBeNull();
    expect(normalizeReferralHandle("<script>alert(1)</script>")).toBeNull();
    expect(normalizeReferralHandle("alice; Path=/; Secure")).toBeNull();
    expect(normalizeReferralHandle("alice\r\nSet-Cookie: x=1")).toBeNull();
    expect(normalizeReferralHandle(null)).toBeNull();
    expect(normalizeReferralHandle(undefined)).toBeNull();
  });

  test("bonus slot math clamps safely into [0, 3] and [3, 6]", () => {
    expect(MAX_REFERRAL_BONUS_LINKS).toBe(3);
    expect(clampBonusLinkSlots(Number.NaN)).toBe(0);
    expect(clampBonusLinkSlots(-5)).toBe(0);
    expect(clampBonusLinkSlots(2.9)).toBe(2);
    expect(clampBonusLinkSlots(99)).toBe(3);

    expect(
      computeBonusLinkSlots({ awardedReferralsSentCount: 0, receivedAwardedReferral: false }),
    ).toBe(0);
    expect(
      computeBonusLinkSlots({ awardedReferralsSentCount: 0, receivedAwardedReferral: true }),
    ).toBe(1);
    expect(
      computeBonusLinkSlots({ awardedReferralsSentCount: 2, receivedAwardedReferral: true }),
    ).toBe(3);
    expect(
      computeBonusLinkSlots({ awardedReferralsSentCount: 5, receivedAwardedReferral: true }),
    ).toBe(3);
    expect(getEffectiveFreeLinkLimit(0)).toBe(FREE_LINK_LIMIT);
    expect(getEffectiveFreeLinkLimit(1)).toBe(FREE_LINK_LIMIT + 1);
    expect(getEffectiveFreeLinkLimit(10)).toBe(FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS);
    expect(getRemainingBonusLinkSlots(1)).toBe(2);
    expect(getRemainingBonusLinkSlots(5)).toBe(0);
  });

  test("buildInviteUrl generates canonical ?ref=<handle> (no @) and rejects unsafe origins", () => {
    expect(buildInviteUrl("@Alice_1")).toBe(`${DEFAULT_INVITE_ORIGIN}/?ref=alice_1`);
    expect(buildInviteUrl("alice_1", "https://getat.me")).toBe("https://getat.me/?ref=alice_1");
    expect(buildInviteUrl("alice_1", "http://localhost:3000")).toBe(
      "http://localhost:3000/?ref=alice_1",
    );
    expect(buildInviteUrl("alice_1", "javascript:alert(1)")).toBe("https://getat.me/?ref=alice_1");
    expect(buildInviteUrl("alice_1", "http://evil.example")).toBe("https://getat.me/?ref=alice_1");
    expect(() => buildInviteUrl("pricing")).toThrow();

    const inviteUrl = buildInviteUrl("alice_1");
    const xBoth = buildInviteShareUrl("x", inviteUrl);
    const xFriendOnly = buildInviteShareUrl("x", inviteUrl, false);
    expect(xBoth).toStartWith("https://x.com/intent/tweet?");
    expect(decodeURIComponent(xBoth)).toContain("we both unlock +1 bonus link slot");
    expect(decodeURIComponent(xFriendOnly)).toContain("start with +1 bonus link slot");
    expect(decodeURIComponent(xFriendOnly)).not.toContain("both unlock");
    expect(buildInviteShareUrl("linkedin", inviteUrl)).toStartWith(
      "https://www.linkedin.com/sharing/share-offsite/?",
    );
    expect(buildInviteShareUrl("whatsapp", inviteUrl)).toStartWith("https://wa.me/?text=");
  });

  test("resolveReferralLandingSurface maps pathnames to bounded PII-free labels", () => {
    expect(resolveReferralLandingSurface("/")).toBe("home");
    expect(resolveReferralLandingSurface("/register")).toBe("register");
    expect(resolveReferralLandingSurface("/pricing")).toBe("pricing");
    expect(resolveReferralLandingSurface("/onboarding")).toBe("onboarding");
    expect(resolveReferralLandingSurface("/compare")).toBe("compare");
    expect(resolveReferralLandingSurface("/compare/linktree?ref=alice")).toBe("compare");
    expect(resolveReferralLandingSurface("/use-cases")).toBe("use_cases");
    expect(resolveReferralLandingSurface("/use-cases/consultants#faq")).toBe("use_cases");
    expect(resolveReferralLandingSurface("/templates")).toBe("templates");
    expect(resolveReferralLandingSurface("/templates/consultant-booking-page")).toBe("templates");
    // Exact segment boundary: non-reserved handles starting with SEO prefixes remain profiles
    expect(resolveReferralLandingSurface("/compare_pro")).toBe("profile");
    expect(resolveReferralLandingSurface("/templates_hq")).toBe("profile");
    expect(resolveReferralLandingSurface("/mhurley")).toBe("profile");
    // Reserved single-segment routes do not leak into "profile"
    expect(resolveReferralLandingSurface("/privacy")).toBe("other");
    expect(resolveReferralLandingSurface("/monitoring")).toBe("other");
    expect(resolveReferralLandingSurface("/secret/deep/path")).toBe("other");
    // Reserved SEO/system segments rejected as referral handles
    expect(normalizeReferralHandle("compare")).toBeNull();
    expect(normalizeReferralHandle("use-cases")).toBeNull();
    expect(normalizeReferralHandle("templates")).toBeNull();
    expect(normalizeReferralHandle("monitoring")).toBeNull();
  });
});

describe("lib/invite-referral-storage.ts TTL, cookie hygiene, and Safari Private Mode resilience", () => {
  test("persists, enforces 14-day TTL, sets Path=/ SameSite=Lax Secure cookie, and clears every layer", () => {
    const localStorage = createMemoryStorage();
    const sessionStorage = createMemoryStorage();
    const cookie = createMockCookieAdapter(true);
    const t0 = Date.UTC(2026, 11, 1);

    expect(
      persistReferralHandle("@Alice_One", { localStorage, sessionStorage, cookie, now: t0 }),
    ).toBe("alice_one");
    expect(cookie.writes[0]).toContain(`${REFERRAL_COOKIE_NAME}=alice_one`);
    expect(cookie.writes[0]).toContain("Path=/");
    expect(cookie.writes[0]).toContain("SameSite=Lax");
    expect(cookie.writes[0]).toContain("Secure");

    expect(readStoredReferralHandle({ localStorage, sessionStorage, cookie, now: t0 + 1000 })).toBe(
      "alice_one",
    );

    // Expired localStorage + sessionStorage + memory falls back cleanly (cookie cleared separately)
    cookie.current = "";
    expect(
      readStoredReferralHandle({
        localStorage,
        sessionStorage,
        cookie,
        now: t0 + REFERRAL_TTL_MS + 1000,
      }),
    ).toBeNull();
    expect(localStorage.store.has(REFERRAL_STORAGE_KEY)).toBe(false);
    expect(sessionStorage.store.has(REFERRAL_STORAGE_KEY)).toBe(false);

    // Rejects invalid / XSS values before write and clears corrupted storage on read
    expect(
      persistReferralHandle("pricing", { localStorage, sessionStorage, cookie, now: t0 }),
    ).toBeNull();
    localStorage.store.set(REFERRAL_STORAGE_KEY, JSON.stringify({ handle: "<script>", ts: t0 }));
    expect(readStoredReferralHandle({ localStorage, sessionStorage, cookie, now: t0 })).toBeNull();
    expect(localStorage.store.has(REFERRAL_STORAGE_KEY)).toBe(false);

    // Clear removes all layers and expires cookie with matching attributes
    persistReferralHandle("alice_one", { localStorage, sessionStorage, cookie, now: t0 });
    clearStoredReferralHandle({ localStorage, sessionStorage, cookie });
    expect(readStoredReferralHandle({ localStorage, sessionStorage, cookie, now: t0 })).toBeNull();
    expect(cookie.writes[cookie.writes.length - 1]).toContain("Max-Age=0");
    expect(cookie.writes[cookie.writes.length - 1]).toContain("Path=/");
    expect(cookie.writes[cookie.writes.length - 1]).toContain("Secure");
  });

  test("survives throwing localStorage/sessionStorage/cookie via memory fallback", () => {
    const throwing = createThrowingStorage();
    const throwingCookie: CookieAdapter = {
      read: () => {
        throw new Error("blocked");
      },
      write: () => {
        throw new Error("blocked");
      },
    };
    const now = Date.UTC(2026, 11, 1);

    expect(
      persistReferralHandle("bob_creator", {
        localStorage: throwing,
        sessionStorage: throwing,
        cookie: throwingCookie,
        now,
      }),
    ).toBe("bob_creator");

    expect(
      readStoredReferralHandle({
        localStorage: throwing,
        sessionStorage: throwing,
        cookie: throwingCookie,
        now: now + 5000,
      }),
    ).toBe("bob_creator");

    clearStoredReferralHandle({
      localStorage: throwing,
      sessionStorage: throwing,
      cookie: throwingCookie,
    });
    expect(
      readStoredReferralHandle({
        localStorage: throwing,
        sessionStorage: throwing,
        cookie: throwingCookie,
        now: now + 5000,
      }),
    ).toBeNull();
  });

  test("recovers from cookie fallback, rejects poisoned/reserved/malformed cookies, and enforces memory TTL & clock-skew guards", () => {
    const emptyLocal = createMemoryStorage();
    const emptySession = createMemoryStorage();
    const cookie = createMockCookieAdapter(true);
    const t0 = Date.UTC(2026, 11, 1);

    // Multi-cookie recovery when web storages and memory are empty
    cookie.current = `theme=mocha; ${REFERRAL_COOKIE_NAME}=alice_cookie; other=1`;
    expect(
      readStoredReferralHandle({
        localStorage: emptyLocal,
        sessionStorage: emptySession,
        cookie,
        now: t0,
      }),
    ).toBe("alice_cookie");

    // Rejects reserved, XSS, and malformed URI cookie values
    for (const badCookie of [
      `foo=1; ${REFERRAL_COOKIE_NAME}=pricing`,
      `${REFERRAL_COOKIE_NAME}=%3Cscript%3Ealert(1)%3C%2Fscript%3E`,
      `${REFERRAL_COOKIE_NAME}=%E0%A4%A`,
    ]) {
      resetReferralStorageForTesting();
      cookie.current = badCookie;
      expect(
        readStoredReferralHandle({
          localStorage: emptyLocal,
          sessionStorage: emptySession,
          cookie,
          now: t0,
        }),
      ).toBeNull();
    }

    // Rejects future clock-skew (>60s ahead of now) in web storage
    resetReferralStorageForTesting();
    cookie.current = "";
    emptyLocal.store.set(
      REFERRAL_STORAGE_KEY,
      JSON.stringify({ handle: "future_ref", ts: t0 + 120_000 }),
    );
    expect(
      readStoredReferralHandle({
        localStorage: emptyLocal,
        sessionStorage: emptySession,
        cookie,
        now: t0,
      }),
    ).toBeNull();
    expect(emptyLocal.store.has(REFERRAL_STORAGE_KEY)).toBe(false);

    // Memory fallback expires cleanly after REFERRAL_TTL_MS
    const throwing = createThrowingStorage();
    persistReferralHandle("mem_creator", {
      localStorage: throwing,
      sessionStorage: throwing,
      cookie,
      now: t0,
    });
    cookie.current = "";
    expect(
      readStoredReferralHandle({
        localStorage: throwing,
        sessionStorage: throwing,
        cookie,
        now: t0 + REFERRAL_TTL_MS + 1000,
      }),
    ).toBeNull();
  });

  test("lib/invite-validation-cache.ts deduplicates inflight queries, caches for 30s, never poisons transient errors, and falls back from invalid URL ref to valid stored ref", async () => {
    let calls = 0;
    let nowMs = 1_000_000;
    const validHandles = new Set(["alice", "bob"]);
    let shouldFailNext = false;

    const fakeConvex = {
      query: async (_fn: unknown, args: { handle: string }) => {
        calls++;
        if (shouldFailNext) {
          shouldFailNext = false;
          throw new Error("network down");
        }
        await Promise.resolve();
        const ok = validHandles.has(args.handle);
        return { valid: ok, handle: ok ? args.handle : null };
      },
    } as unknown as Parameters<typeof validateReferrerHandleOnce>[0];

    // Invalid syntax makes 0 Convex calls
    expect(await validateReferrerHandleOnce(fakeConvex, "pricing", () => nowMs)).toEqual({
      valid: false,
      handle: null,
    });
    expect(calls).toBe(0);

    // Concurrent calls coalesce into 1 inflight query
    const [r1, r2] = await Promise.all([
      validateReferrerHandleOnce(fakeConvex, "@ALICE", () => nowMs),
      validateReferrerHandleOnce(fakeConvex, "alice", () => nowMs),
    ]);
    expect(r1).toEqual({ valid: true, handle: "alice" });
    expect(r2).toEqual({ valid: true, handle: "alice" });
    expect(calls).toBe(1);

    // Within 30s TTL hits resolvedCache (0 additional calls)
    nowMs += 15_000;
    expect(await validateReferrerHandleOnce(fakeConvex, "alice", () => nowMs)).toEqual({
      valid: true,
      handle: "alice",
    });
    expect(calls).toBe(1);

    // Past 30s TTL re-queries
    nowMs += 20_000;
    expect(await validateReferrerHandleOnce(fakeConvex, "alice", () => nowMs)).toEqual({
      valid: true,
      handle: "alice",
    });
    expect(calls).toBe(2);

    // Transient error returns null and does NOT poison cache on retry
    shouldFailNext = true;
    expect(await validateReferrerHandleOnce(fakeConvex, "bob", () => nowMs)).toBeNull();
    expect(await validateReferrerHandleOnce(fakeConvex, "bob", () => nowMs)).toEqual({
      valid: true,
      handle: "bob",
    });
    expect(calls).toBe(4);

    // Invalid/demo primary URL ref falls back to valid stored referrer instead of shadowing it
    const rescued = await resolveValidatedReferrer(fakeConvex, "lunalens", "alice", () => nowMs);
    expect(rescued).toEqual({ handle: "alice", confirmedInvalid: false });

    // Both primary and fallback invalid -> confirmedInvalid: true
    const bothInvalid = await resolveValidatedReferrer(
      fakeConvex,
      "typo_one",
      "typo_two",
      () => nowMs,
    );
    expect(bothInvalid).toEqual({ handle: null, confirmedInvalid: true });

    // Transient primary error does not mark confirmedInvalid
    shouldFailNext = true;
    const transient = await resolveValidatedReferrer(
      fakeConvex,
      "transient_ref",
      "alice",
      () => nowMs,
    );
    expect(transient).toEqual({ handle: null, confirmedInvalid: false });
  });
});

describe("Convex inviteReferrals loop: rewards, caps, >50 index stability, anti-fraud & privacy", () => {
  async function markSnapshotFree(t: ReturnType<typeof convexTest>, userId: string, updatedAt = 1) {
    await t.mutation(internal.subscriptions.applyClerkSnapshot, {
      userId,
      subscriptionId: `clerk_backfill_free:${userId}`,
      updatedAt,
      items: [],
    });
  }

  test("double-sided +1 award unlocks 4th link, enforces exact legacy error at 0 bonus, and caps referred-then-referring users at 3 bonus (6 links max)", async () => {
    const t = convexTest(schema, modules);
    const alice = t.withIdentity({ subject: "user_alice" });
    const bob = t.withIdentity({ subject: "user_bob" });
    const carol = t.withIdentity({ subject: "user_carol" });
    const dave = t.withIdentity({ subject: "user_dave" });
    const erin = t.withIdentity({ subject: "user_erin" });

    // Alice claims handle with no referral -> 0 bonus -> exact legacy 3-link error
    const aliceClaim = await alice.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "alice",
    });
    expect(aliceClaim.referralAttributed).toBe(false);
    expect(aliceClaim.inviteeBonusLinks).toBe(0);
    await markSnapshotFree(t, "user_alice");

    for (let i = 1; i <= FREE_LINK_LIMIT; i++) {
      await alice.mutation(api.links.createLink, {
        anchor: `Alice ${i}`,
        href: `https://example.com/a${i}`,
        publishAt: Date.now() + 86_400_000,
      });
    }
    await expect(
      alice.mutation(api.links.createLink, {
        anchor: "Alice 4",
        href: "https://example.com/a4",
      }),
    ).rejects.toThrow("Free accounts are limited to 3 links. Upgrade to add more links.");

    // Bob signs up via Alice -> BOTH Alice (+1) and Bob (+1) unlock 4th link
    const bobClaim = await bob.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "bob",
      referredByHandle: "@ALICE",
    });
    expect(bobClaim).toMatchObject({
      handle: "bob",
      referralAttributed: true,
      referrerHandle: "alice",
      inviteeBonusLinks: 1,
      referrerAwarded: true,
    });
    await markSnapshotFree(t, "user_bob");

    // Alice can now add her 4th link, blocked at 5th
    await alice.mutation(api.links.createLink, {
      anchor: "Alice 4",
      href: "https://example.com/a4",
    });
    await expect(
      alice.mutation(api.links.createLink, {
        anchor: "Alice 5",
        href: "https://example.com/a5",
      }),
    ).rejects.toThrow("limited to 4 links (3 free + 1 referral bonus)");

    // Bob (already +1 from being referred) refers Carol (+2) and Dave (+3 = cap!)
    const carolClaim = await carol.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "carol",
      referredByHandle: "bob",
    });
    expect(carolClaim.referrerAwarded).toBe(true);

    const daveClaim = await dave.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "dave",
      referredByHandle: "bob",
    });
    expect(daveClaim.referrerAwarded).toBe(true);

    // Bob's 3rd outgoing invite (Erin) MUST set referrerAwarded: false because Bob is already at cap 3 (1 received + 2 sent),
    // while Erin still gets her +1 starter bonus!
    const erinClaim = await erin.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "erin",
      referredByHandle: "bob",
    });
    expect(erinClaim).toMatchObject({
      referralAttributed: true,
      referrerHandle: "bob",
      inviteeBonusLinks: 1,
      referrerAwarded: false,
    });

    const bobStats = await bob.query(api.inviteReferrals.getMyInviteStats, {});
    expect(bobStats.bonusLinkSlots).toBe(3);
    expect(bobStats.remainingBonusSlots).toBe(0);
    expect(bobStats.effectiveFreeLinkLimit).toBe(6);
    expect(bobStats.wasReferred).toBe(true);
    expect(bobStats.referredByHandle).toBe("alice");
    expect(bobStats.qualifiedReferralsCount).toBe(3);

    // Bob can create 6 links total, blocked at 7th; deleting 1 frees a slot
    let sixthLinkId: Awaited<ReturnType<typeof bob.mutation<typeof api.links.createLink>>> | null =
      null;
    for (let i = 1; i <= 6; i++) {
      sixthLinkId = await bob.mutation(api.links.createLink, {
        anchor: `Bob ${i}`,
        href: `https://example.com/b${i}`,
      });
    }
    await expect(
      bob.mutation(api.links.createLink, { anchor: "Bob 7", href: "https://example.com/b7" }),
    ).rejects.toThrow("limited to 6 links");

    await bob.mutation(api.links.deleteLink, { id: sixthLinkId! });
    await bob.mutation(api.links.createLink, { anchor: "Bob 6b", href: "https://example.com/b6b" });

    // Upgrading Bob to Premium skips bonusLinkSlots on profile and allows 7+ links; downgrading back restores 6-link cap
    const futureEnd = Date.now() + 86_400_000;
    await t.mutation(internal.subscriptions.applyClerkSnapshot, {
      userId: "user_bob",
      subscriptionId: "csub_bob",
      updatedAt: 1_800_000_000_000,
      items: [{ id: "item_p", planId: plans.premium.id, status: "active", periodEnd: futureEnd }],
    });
    const bobPaidProfile = await bob.query(api.users.getCurrentUserProfile, {});
    expect(bobPaidProfile?.bonusLinkSlots).toBeUndefined();
    await bob.mutation(api.links.createLink, { anchor: "Bob 7", href: "https://example.com/b7" });

    // Downgrade back to Free -> 7 links >= 6 limit -> blocked on 8th
    await t.mutation(internal.subscriptions.applyClerkSnapshot, {
      userId: "user_bob",
      subscriptionId: "csub_bob",
      updatedAt: 1_800_000_000_001,
      items: [
        { id: "item_p", planId: plans.premium.id, status: "ended", periodEnd: Date.now() - 1000 },
      ],
    });
    const bobDowngraded = await bob.query(api.users.getCurrentUserProfile, {});
    expect(bobDowngraded?.bonusLinkSlots).toBe(3);
    await expect(
      bob.mutation(api.links.createLink, { anchor: "Bob 8", href: "https://example.com/b8" }),
    ).rejects.toThrow("limited to 6 links");
  });

  test("compound index by_referrerUserId_awarded retains all 3 bonus slots past >50 referrals and getMyInviteStats caps counts/recentInvitees safely", async () => {
    const t = convexTest(schema, modules);
    const whale = t.withIdentity({ subject: "user_whale" });
    await whale.mutation(api.inviteReferrals.claimHandleWithReferral, { handle: "whale" });
    await markSnapshotFree(t, "user_whale");

    // Seed 55 referrals: first 3 awarded, next 52 non-awarded
    await t.run(async (ctx) => {
      const baseTs = 1_700_000_000_000;
      for (let i = 0; i < 55; i++) {
        await ctx.db.insert("inviteReferrals", {
          referrerUserId: "user_whale",
          inviteeUserId: `user_inv_${i}`,
          referrerHandle: "whale",
          inviteeHandle: `inv_${i}`,
          rewardType: "bonus_link_slot",
          referrerAwarded: i < 3,
          inviteeAwarded: true,
          createdAt: baseTs + i * 1000,
        });
      }
    });

    // Even with 55 referrals, whale retains all 3 bonus slots (6 links max)
    const stats = await whale.query(api.inviteReferrals.getMyInviteStats, {});
    expect(stats.bonusLinkSlots).toBe(3);
    expect(stats.remainingBonusSlots).toBe(0);
    expect(stats.effectiveFreeLinkLimit).toBe(6);
    expect(stats.qualifiedReferralsCount).toBe(50);
    expect(stats.hasMoreReferrals).toBe(true);
    expect(stats.recentInvitees).toHaveLength(10);
    expect(stats.recentInvitees[0]?.inviteeHandle).toBe("inv_54");
    // Zero userIds or PII fields leaked
    expect(Object.keys(stats.recentInvitees[0]!).sort()).toEqual([
      "createdAt",
      "inviteeHandle",
      "referrerAwarded",
    ]);

    // 56th referral MUST still see referrerBonusSlots === 3 and set referrerAwarded: false
    const friend56 = t.withIdentity({ subject: "user_inv_56" });
    const claim56 = await friend56.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "inv_56",
      referredByHandle: "whale",
    });
    expect(claim56.referrerAwarded).toBe(false);
    expect(claim56.inviteeBonusLinks).toBe(1);
  });

  test("anti-fraud: blocks self-referral, demo_* accounts, deleteUser circular/retroactive farming, handle rename exploits, and invalid refs without blocking onboarding", async () => {
    const t = convexTest(schema, modules);
    const alice = t.withIdentity({ subject: "user_alice" });
    const bob = t.withIdentity({ subject: "user_bob" });
    const charlie = t.withIdentity({ subject: "user_charlie" });

    // Seed demo profile
    await t.run(async (ctx) => {
      await ctx.db.insert("users", { userId: "demo_luna_photo", handle: "lunalens" });
    });

    // Public validateReferrerHandle rejects demo_*, unknown, and malformed; returns only { valid, handle }
    expect(
      await t.query(api.inviteReferrals.validateReferrerHandle, { handle: "lunalens" }),
    ).toEqual({
      valid: false,
      handle: null,
    });
    expect(
      await t.query(api.inviteReferrals.validateReferrerHandle, { handle: "pricing" }),
    ).toEqual({
      valid: false,
      handle: null,
    });
    expect(
      await t.query(api.inviteReferrals.validateReferrerHandle, { handle: "nobody99" }),
    ).toEqual({
      valid: false,
      handle: null,
    });

    // Self-referral & invalid refs never block onboarding and award 0
    const selfAttempt = await alice.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "alice",
      referredByHandle: "@ALICE",
    });
    expect(selfAttempt.referralAttributed).toBe(false);
    expect(selfAttempt.inviteeBonusLinks).toBe(0);

    // Valid public validation for real user
    const validated = await t.query(api.inviteReferrals.validateReferrerHandle, {
      handle: "@ALICE",
    });
    expect(validated).toEqual({ valid: true, handle: "alice" });
    expect(Object.keys(validated).sort()).toEqual(["handle", "valid"]);

    // Demo referrer, XSS, reserved, and nonexistent refs never block onboarding and award 0
    const demoRefAttempt = await bob.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "bob",
      referredByHandle: "lunalens",
    });
    expect(demoRefAttempt.referralAttributed).toBe(false);

    const dave = t.withIdentity({ subject: "user_dave" });
    const xssRefAttempt = await dave.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "dave_xss",
      referredByHandle: "<script>alert(1)</script>",
    });
    expect(xssRefAttempt.handle).toBe("dave_xss");
    expect(xssRefAttempt.referralAttributed).toBe(false);

    const erin = t.withIdentity({ subject: "user_erin" });
    const reservedRefAttempt = await erin.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "erin_res",
      referredByHandle: "pricing",
    });
    expect(reservedRefAttempt.handle).toBe("erin_res");
    expect(reservedRefAttempt.referralAttributed).toBe(false);

    const frank = t.withIdentity({ subject: "user_frank" });
    const nonexistentRefAttempt = await frank.mutation(
      api.inviteReferrals.claimHandleWithReferral,
      {
        handle: "frank_nf",
        referredByHandle: "nobody_here_99",
      },
    );
    expect(nonexistentRefAttempt.handle).toBe("frank_nf");
    expect(nonexistentRefAttempt.referralAttributed).toBe(false);

    // Pre-snapshot grace: newly claimed user without clerkBillingSnapshots row can still create >3 links
    for (let i = 1; i <= 4; i++) {
      await dave.mutation(api.links.createLink, {
        anchor: `Grace ${i}`,
        href: `https://example.com/grace/${i}`,
      });
    }

    // Idempotent retry on already-owned handle returns clean non-reattributed result
    const retry = await bob.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "bob",
      referredByHandle: "alice",
    });
    expect(retry.referralAttributed).toBe(false);
    expect(retry.handle).toBe("bob");

    // Existing user renaming handle cannot trigger attribution
    const rename = await bob.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "bob_renamed",
      referredByHandle: "alice",
    });
    expect(rename.referralAttributed).toBe(false);

    // Retroactive farming via deleteUser (user already has a link) is BLOCKED
    await bob.mutation(api.links.createLink, { anchor: "Existing", href: "https://example.com" });
    await bob.mutation(api.users.deleteUser, { userId: "user_bob" });
    const afterDeleteWithLink = await bob.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "bob_reborn",
      referredByHandle: "alice",
    });
    expect(afterDeleteWithLink.referralAttributed).toBe(false);

    // Circular farming via deleteUser: Alice refers Charlie (valid), then Alice deletes & tries to be referred by Charlie -> BLOCKED!
    const charlieClaim = await charlie.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "charlie",
      referredByHandle: "alice",
    });
    expect(charlieClaim.referralAttributed).toBe(true);
    expect(charlieClaim.inviteeBonusLinks).toBe(1);

    await alice.mutation(api.users.deleteUser, { userId: "user_alice" });
    const circularAttempt = await alice.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "alice_reborn",
      referredByHandle: "charlie",
    });
    expect(circularAttempt.referralAttributed).toBe(false);

    // Deleting Alice did NOT revoke Charlie's earned +1 bonus slot!
    const charlieStats = await charlie.query(api.inviteReferrals.getMyInviteStats, {});
    expect(charlieStats.bonusLinkSlots).toBe(1);

    // Single-attribution farming guard (`existingIncoming === null`):
    // Charlie has 0 links and 0 outgoing referrals, deletes account, and re-claims with bob_reborn -> BLOCKED!
    await charlie.mutation(api.users.deleteUser, { userId: "user_charlie" });
    const repeatFarmAttempt = await charlie.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "charlie_reborn",
      referredByHandle: "bob_reborn",
    });
    expect(repeatFarmAttempt.referralAttributed).toBe(false);
    expect(repeatFarmAttempt.referrerHandle).toBeNull();
    expect(repeatFarmAttempt.referrerAwarded).toBe(false);
    expect(repeatFarmAttempt.inviteeBonusLinks).toBe(1);
    const bobStatsAfterFarm = await bob.query(api.inviteReferrals.getMyInviteStats, {});
    expect(bobStatsAfterFarm.bonusLinkSlots).toBe(0);
    const charlieRows = await t.run(async (ctx) =>
      ctx.db
        .query("inviteReferrals")
        .withIndex("by_inviteeUserId", (q) => q.eq("inviteeUserId", "user_charlie"))
        .collect(),
    );
    expect(charlieRows).toHaveLength(1);
    expect(charlieRows[0]?.referrerUserId).toBe("user_alice");

    // Referrer handle rename via api.users.updateUser preserves userId-keyed slots and prevents handle-squatting inheritance
    const grace = t.withIdentity({ subject: "user_grace" });
    const heidi = t.withIdentity({ subject: "user_heidi" });
    const squatter = t.withIdentity({ subject: "user_squatter" });
    await grace.mutation(api.inviteReferrals.claimHandleWithReferral, { handle: "grace_old" });
    const heidiClaim = await heidi.mutation(api.inviteReferrals.claimHandleWithReferral, {
      handle: "heidi_1",
      referredByHandle: "grace_old",
    });
    expect(heidiClaim.referralAttributed).toBe(true);
    await grace.mutation(api.users.updateUser, { userId: "user_grace", handle: "grace_v2" });
    expect(
      await t.query(api.inviteReferrals.validateReferrerHandle, { handle: "grace_old" }),
    ).toEqual({ valid: false, handle: null });
    expect(
      await t.query(api.inviteReferrals.validateReferrerHandle, { handle: "grace_v2" }),
    ).toEqual({ valid: true, handle: "grace_v2" });
    expect((await grace.query(api.inviteReferrals.getMyInviteStats, {})).bonusLinkSlots).toBe(1);
    expect((await heidi.query(api.inviteReferrals.getMyInviteStats, {})).bonusLinkSlots).toBe(1);
    // Squatter claiming old @grace_old handle does NOT inherit grace's historical bonus slots
    await squatter.mutation(api.inviteReferrals.claimHandleWithReferral, { handle: "grace_old" });
    expect((await squatter.query(api.inviteReferrals.getMyInviteStats, {})).bonusLinkSlots).toBe(0);

    // Paid ProMax referrer still grants Free invitee +1 starter bonus slot (4 links allowed)
    const paidRef = t.withIdentity({ subject: "user_paid_ref" });
    const freeInviteeOfPaid = t.withIdentity({ subject: "user_free_of_paid" });
    await paidRef.mutation(api.inviteReferrals.claimHandleWithReferral, { handle: "paid_creator" });
    await t.mutation(internal.subscriptions.applyClerkSnapshot, {
      userId: "user_paid_ref",
      subscriptionId: "csub_paid_ref",
      updatedAt: 1_796_443_909_986,
      items: [{ id: "item_pm", planId: plans.promax.id, status: "active", periodEnd: null }],
    });
    const inviteeOfPaidResult = await freeInviteeOfPaid.mutation(
      api.inviteReferrals.claimHandleWithReferral,
      { handle: "friend_of_paid", referredByHandle: "paid_creator" },
    );
    expect(inviteeOfPaidResult.referralAttributed).toBe(true);
    expect(inviteeOfPaidResult.inviteeBonusLinks).toBe(1);
    await markSnapshotFree(t, "user_free_of_paid");
    for (let i = 1; i <= 4; i++) {
      await freeInviteeOfPaid.mutation(api.links.createLink, {
        anchor: `PaidRef ${i}`,
        href: `https://example.com/pr/${i}`,
      });
    }
    await expect(
      freeInviteeOfPaid.mutation(api.links.createLink, {
        anchor: "PaidRef 5",
        href: "https://example.com/pr/5",
      }),
    ).rejects.toThrow("Free accounts are limited to 4 links (3 free + 1 referral bonus)");

    // Auth boundary: anonymous callers cannot query getMyInviteStats or call claimHandleWithReferral
    await expect(t.query(api.inviteReferrals.getMyInviteStats, {})).rejects.toThrow("sign in");
    await expect(
      t.mutation(api.inviteReferrals.claimHandleWithReferral, { handle: "anon_test" }),
    ).rejects.toThrow("sign in");

    // Existing Pro lead-referral API stays completely unaffected
    await charlie.mutation(api.referrals.createReferral, {
      referrerUserId: "user_charlie",
      referredUserId: "user_alice",
      referredFirstName: "Pat",
      referredEmail: "pat@example.test",
    });
    const sentLeadReferrals = await charlie.query(api.referrals.getReferralsSent, {
      userId: "user_charlie",
    });
    expect(sentLeadReferrals).toHaveLength(1);
  });
});

describe("PostHog referral loop events and SEO invariants", () => {
  test("referral analytics events emit sanitized snake_case payloads, deduplicate landing views, and survive storage/client failures", () => {
    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });
    const sessionStore = createMemoryStorage();

    // Valid landing view fires once per surface+handle and deduplicates repeats
    expect(
      trackReferralLandingViewed({
        surface: "home",
        refHandle: "@Alice_1",
        hasValidRef: true,
        storage: sessionStore,
      }),
    ).toBe(true);
    expect(
      trackReferralLandingViewed({
        surface: "home",
        refHandle: "alice_1",
        hasValidRef: true,
        storage: sessionStore,
      }),
    ).toBe(false);

    // Invalid ref omits ref_handle completely (zero PII leakage), records has_valid_ref: false, and deduplicates repeats
    expect(
      trackReferralLandingViewed({
        surface: "home",
        refHandle: "secret@email.com",
        hasValidRef: false,
        storage: sessionStore,
      }),
    ).toBe(true);
    expect(
      trackReferralLandingViewed({
        surface: "home",
        refHandle: "another@email.com",
        hasValidRef: false,
        storage: sessionStore,
      }),
    ).toBe(false);

    // Distinct surface or handle fires again; hasValidRef: true with invalid handle coerces to has_valid_ref: false
    expect(
      trackReferralLandingViewed({
        surface: "register",
        refHandle: "pricing",
        hasValidRef: true,
        storage: sessionStore,
      }),
    ).toBe(true);

    // Simulated reload: clearing memory while retaining sessionStore STILL deduplicates via sessionStorage
    resetAnalyticsStateForTesting();
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });
    expect(
      trackReferralLandingViewed({
        surface: "home",
        refHandle: "alice_1",
        hasValidRef: true,
        storage: sessionStore,
      }),
    ).toBe(false);

    // Widget view, copy (including invalid method fallback), attribution, and 1-arg / 2-arg trackProfileCreated
    trackReferralWidgetViewed({
      surface: "dashboard_invite_card",
      currentPlan: "free",
      bonusLinksEarned: 1,
    });
    trackReferralLinkCopied({
      surface: "dashboard_invite_card",
      method: "copy",
      currentPlan: "free",
      bonusLinksEarned: 1,
    });
    trackReferralLinkCopied({
      surface: "dashboard_invite_card",
      method: "invalid_method" as never,
      currentPlan: "free",
      bonusLinksEarned: 1,
    });
    expect(
      trackReferralAttributed({
        refHandle: "@Alice_1",
        inviteeBonusLinks: 1,
        referrerAwarded: true,
      }),
    ).toBe(true);
    expect(
      trackReferralAttributed({
        refHandle: "pricing",
        inviteeBonusLinks: 1,
        referrerAwarded: true,
      }),
    ).toBe(false);
    trackProfileCreated("legacy_caller");
    trackProfileCreated("referred_user", { wasReferred: true, refHandle: "@Alice_1" });
    trackProfileCreated("organic_user", { wasReferred: false, refHandle: "alice_1" });

    expect(captured).toEqual([
      {
        event: "referral_landing_viewed",
        props: { surface: "home", has_valid_ref: true, ref_handle: "alice_1" },
      },
      {
        event: "referral_landing_viewed",
        props: { surface: "home", has_valid_ref: false },
      },
      {
        event: "referral_landing_viewed",
        props: { surface: "register", has_valid_ref: false },
      },
      {
        event: "referral_widget_viewed",
        props: {
          surface: "dashboard_invite_card",
          current_plan: "free",
          bonus_links_earned: 1,
          bonus_links_cap: 3,
        },
      },
      {
        event: "referral_link_copied",
        props: {
          surface: "dashboard_invite_card",
          method: "copy",
          current_plan: "free",
          bonus_links_earned: 1,
        },
      },
      {
        event: "referral_link_copied",
        props: {
          surface: "dashboard_invite_card",
          method: "copy",
          current_plan: "free",
          bonus_links_earned: 1,
        },
      },
      {
        event: "referral_attributed",
        props: {
          ref_handle: "alice_1",
          reward_type: "bonus_link_slot",
          invitee_bonus_links: 1,
          referrer_awarded: true,
        },
      },
      { event: "profile_created", props: { handle: "legacy_caller" } },
      {
        event: "profile_created",
        props: { handle: "referred_user", was_referred: true, ref_handle: "alice_1" },
      },
      {
        event: "profile_created",
        props: { handle: "organic_user", was_referred: false },
      },
    ]);

    // Survives throwing storage (memory-fallback dedupe: 1st true, 2nd false) & throwing analytics client
    resetAnalyticsStateForTesting();
    setAnalyticsClientForTesting({
      capture: () => {
        throw new Error("PostHog down");
      },
    });
    const throwingStore = createThrowingStorage();
    expect(
      trackReferralLandingViewed({
        surface: "register",
        refHandle: "alice_1",
        hasValidRef: true,
        storage: throwingStore,
      }),
    ).toBe(true);
    expect(
      trackReferralLandingViewed({
        surface: "register",
        refHandle: "alice_1",
        hasValidRef: true,
        storage: throwingStore,
      }),
    ).toBe(false);
  });

  test("SEO invariants: robots blocks /onboarding? without blocking /?ref=; / keeps static canonical; /register & /onboarding are noindex; profile CTA is nofollow", async () => {
    const robotsConfig = robots();
    const rules = Array.isArray(robotsConfig.rules) ? robotsConfig.rules : [robotsConfig.rules];
    const disallowList = rules.flatMap((r) => (Array.isArray(r.disallow) ? r.disallow : []));
    expect(disallowList).toContain("/onboarding?");
    expect(disallowList.some((d) => d.includes("?ref"))).toBe(false);

    const homeSrc = await Bun.file(`${rootDir}/app/page.tsx`).text();
    expect(homeSrc).toContain("canonical: SITE_URL");
    expect(homeSrc).toContain("url: SITE_URL");
    expect(homeSrc).toContain("DEFAULT_OG_IMAGE");
    expect(homeSrc).toContain("DEFAULT_TWITTER_IMAGE");
    expect(homeSrc).not.toContain("generateMetadata");

    const registerSrc = await Bun.file(`${rootDir}/app/register/[[...sign-up]]/page.tsx`).text();
    expect(registerSrc).toContain("index: false");
    expect(registerSrc).toContain("follow: false");
    expect(registerSrc).toContain("justify-start");

    const onboardingLayoutSrc = await Bun.file(`${rootDir}/app/onboarding/layout.tsx`).text();
    expect(onboardingLayoutSrc).toContain("index: false");
    expect(onboardingLayoutSrc).toContain("follow: false");

    const profileSrc = await Bun.file(`${rootDir}/app/[handle]/page.tsx`).text();
    expect(profileSrc).toContain('rel="nofollow"');
    expect(profileSrc).toContain("prefetch={false}");
    expect(profileSrc).toContain("<SignedOut>");
    expect(profileSrc).toContain("<aside");
  });
});
