import { v } from "convex/values";
import { requireOwner } from "../lib/convex-auth";
import { resolveBonusLinkSlots } from "../lib/convex-invite-referrals";
import { MAX_REFERRAL_BONUS_LINKS, normalizeReferralHandle } from "../lib/invite-referrals";
import { mutation, query } from "./_generated/server";
import { claimHandleInternal } from "./users";

const MAX_RECENT_INVITEES = 10;
const MAX_COUNTED_REFERRALS = 50;

/**
 * Product-growth friend invite stats for the signed-in owner.
 * Distinct from Pro business-to-client lead referrals in `convex/referrals.ts`.
 */
export const getMyInviteStats = query({
  args: {},
  returns: v.object({
    handle: v.union(v.string(), v.null()),
    bonusLinkSlots: v.number(),
    maxBonusLinkSlots: v.number(),
    remainingBonusSlots: v.number(),
    effectiveFreeLinkLimit: v.number(),
    qualifiedReferralsCount: v.number(),
    hasMoreReferrals: v.boolean(),
    wasReferred: v.boolean(),
    referredByHandle: v.union(v.string(), v.null()),
    recentInvitees: v.array(
      v.object({
        inviteeHandle: v.string(),
        createdAt: v.number(),
        referrerAwarded: v.boolean(),
      }),
    ),
  }),
  handler: async (ctx) => {
    const userId = await requireOwner(ctx);

    const [user, bonusStats, recentRows] = await Promise.all([
      ctx.db
        .query("users")
        .withIndex("by_userId", (q) => q.eq("userId", userId))
        .first(),
      resolveBonusLinkSlots(ctx, userId),
      // Single bounded descending query serves both bounded count (<=50+) and recent 10 invitees.
      ctx.db
        .query("inviteReferrals")
        .withIndex("by_referrerUserId", (q) => q.eq("referrerUserId", userId))
        .order("desc")
        .take(MAX_COUNTED_REFERRALS + 1),
    ]);

    const hasMoreReferrals = recentRows.length > MAX_COUNTED_REFERRALS;
    const qualifiedReferralsCount = Math.min(recentRows.length, MAX_COUNTED_REFERRALS);
    const recentInvitees = recentRows.slice(0, MAX_RECENT_INVITEES).map((row) => ({
      inviteeHandle: row.inviteeHandle,
      createdAt: row.createdAt,
      referrerAwarded: row.referrerAwarded,
    }));

    return {
      handle: user?.handle ?? null,
      bonusLinkSlots: bonusStats.bonusLinkSlots,
      maxBonusLinkSlots: MAX_REFERRAL_BONUS_LINKS,
      remainingBonusSlots: bonusStats.remainingBonusSlots,
      effectiveFreeLinkLimit: bonusStats.effectiveFreeLinkLimit,
      qualifiedReferralsCount,
      hasMoreReferrals,
      wasReferred: bonusStats.wasReferred,
      referredByHandle: bonusStats.referredByHandle,
      recentInvitees,
    };
  },
});

/**
 * Public O(1) validation for `?ref=<handle>` landing banners & onboarding.
 * Returns ONLY `{ valid, handle }` — leaks zero userIds, emails, or profile fields,
 * and rejects `demo_*` showcase accounts.
 */
export const validateReferrerHandle = query({
  args: {
    handle: v.string(),
  },
  returns: v.object({
    valid: v.boolean(),
    handle: v.union(v.string(), v.null()),
  }),
  handler: async (ctx, args) => {
    const normalized = normalizeReferralHandle(args.handle);
    if (!normalized) {
      return { valid: false, handle: null };
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_handle", (q) => q.eq("handle", normalized))
      .first();

    if (!user || user.userId.startsWith("demo_")) {
      return { valid: false, handle: null };
    }

    return { valid: true, handle: normalized };
  },
});

/**
 * Atomic onboarding handle claim with optional friend-invite attribution.
 * Caller identity is derived strictly via `requireOwner(ctx)`.
 */
export const claimHandleWithReferral = mutation({
  args: {
    handle: v.string(),
    referredByHandle: v.optional(v.string()),
  },
  returns: v.object({
    userDocId: v.id("users"),
    handle: v.string(),
    referralAttributed: v.boolean(),
    referrerHandle: v.union(v.string(), v.null()),
    inviteeBonusLinks: v.number(),
    referrerAwarded: v.boolean(),
  }),
  handler: async (ctx, args) => {
    const userId = await requireOwner(ctx);
    return await claimHandleInternal(ctx, {
      userId,
      handle: args.handle,
      referredByHandle: args.referredByHandle,
    });
  },
});
