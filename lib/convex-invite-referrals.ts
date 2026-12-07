import type { MutationCtx, QueryCtx } from "../convex/_generated/server";
import {
  MAX_REFERRAL_BONUS_LINKS,
  computeBonusLinkSlots,
  getEffectiveFreeLinkLimit,
  getRemainingBonusLinkSlots,
} from "./invite-referrals";

interface BonusLinkSlotsResult {
  bonusLinkSlots: number;
  awardedReferralsSentCount: number;
  remainingBonusSlots: number;
  effectiveFreeLinkLimit: number;
  wasReferred: boolean;
  referredByHandle: string | null;
}

/**
 * O(1) bounded lookup for a user's referral bonus link slots:
 * - Reads at most `MAX_REFERRAL_BONUS_LINKS` (3) rows via `by_referrerUserId_awarded`
 *   (immune to >50 referral truncation and zero reactive invalidation once capped).
 * - Reads at most 1 row via `by_inviteeUserId`.
 */
export async function resolveBonusLinkSlots(
  ctx: QueryCtx | MutationCtx,
  userId: string,
): Promise<BonusLinkSlotsResult> {
  const [awardedSent, incomingReferral] = await Promise.all([
    ctx.db
      .query("inviteReferrals")
      .withIndex("by_referrerUserId_awarded", (q) =>
        q.eq("referrerUserId", userId).eq("referrerAwarded", true),
      )
      .take(MAX_REFERRAL_BONUS_LINKS),
    ctx.db
      .query("inviteReferrals")
      .withIndex("by_inviteeUserId", (q) => q.eq("inviteeUserId", userId))
      .first(),
  ]);

  const awardedReferralsSentCount = awardedSent.length;
  const receivedAwardedReferral = Boolean(incomingReferral?.inviteeAwarded);
  const bonusLinkSlots = computeBonusLinkSlots({
    awardedReferralsSentCount,
    receivedAwardedReferral,
  });

  return {
    bonusLinkSlots,
    awardedReferralsSentCount,
    remainingBonusSlots: getRemainingBonusLinkSlots(bonusLinkSlots),
    effectiveFreeLinkLimit: getEffectiveFreeLinkLimit(bonusLinkSlots),
    wasReferred: Boolean(incomingReferral),
    referredByHandle: incomingReferral?.referrerHandle ?? null,
  };
}
