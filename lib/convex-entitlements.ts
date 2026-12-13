import type { MutationCtx, QueryCtx } from "../convex/_generated/server";
import { highestClerkPlan, planFromId } from "./clerk-billing";
import { PLAN_RANK, normalizePlanTier, type PlanTier } from "./plans";

interface ConvexEntitlement {
  plan: PlanTier;
  activeLegacyPlan: PlanTier;
  /** True when an unexpired legacy `subscriptions` row exists whose `priceId` has no plan mapping. */
  hasUnmappedActiveLegacy: boolean;
  /** True when either `clerkBillingSnapshots` or legacy `subscriptions` has rows for this user. */
  hasBillingRecords: boolean;
  /**
   * True only when `clerkBillingSnapshots` exists for this user.
   * Used for hard server-side mutation enforcement so pre-PR-#43 users who migrated from
   * legacy Stripe to Clerk Billing are not falsely locked out prior to a Clerk backfill.
   */
  hasAuthoritativeSnapshot: boolean;
}

/** Parse Clerk's optional `pla` JWT claim (e.g. `"u:pro"` or `"u:permium"`) if included in the template. */
function planFromJwtClaim(pla: unknown): PlanTier {
  if (typeof pla !== "string" || !pla.trim()) return "free";
  const parts = pla.split(",").map((part) => part.trim().replace(/^[uo]:/i, ""));
  let best: PlanTier = "free";
  for (const slug of parts) {
    const tier = normalizePlanTier(slug);
    if (PLAN_RANK[tier] > PLAN_RANK[best]) {
      best = tier;
    }
  }
  return best;
}

export async function resolveConvexEntitlement(
  ctx: QueryCtx | MutationCtx,
  userId: string,
  now = Date.now(),
  options?: { fallbackSubscriptionPlan?: string | null },
): Promise<ConvexEntitlement> {
  const [snapshot, legacy, identity] = await Promise.all([
    ctx.db
      .query("clerkBillingSnapshots")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first(),
    ctx.db
      .query("subscriptions")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .order("desc")
      .take(100),
    ctx.auth.getUserIdentity(),
  ]);

  const jwtPlan: PlanTier =
    identity && identity.subject === userId
      ? planFromJwtClaim((identity as Record<string, unknown>).pla)
      : "free";

  const legacyItems = legacy.map((item) => ({
    planId: item.priceId,
    status: "active",
    periodEnd: item.expires,
  }));

  const activeLegacyPlan = highestClerkPlan(legacyItems, now);
  const hasUnmappedActiveLegacy = legacy.some(
    (item) => item.expires > now && !planFromId(item.priceId),
  );
  const hasAuthoritativeSnapshot = snapshot !== null;
  const hasBillingRecords = hasAuthoritativeSnapshot || legacy.length > 0;

  if (hasBillingRecords) {
    const dbPlan = highestClerkPlan([...(snapshot?.items ?? []), ...legacyItems], now);
    const plan = PLAN_RANK[jwtPlan] > PLAN_RANK[dbPlan] ? jwtPlan : dbPlan;
    return {
      plan,
      activeLegacyPlan,
      hasUnmappedActiveLegacy,
      hasBillingRecords,
      hasAuthoritativeSnapshot,
    };
  }

  let fallbackPlanRaw = options?.fallbackSubscriptionPlan;
  if (options === undefined) {
    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    fallbackPlanRaw = user?.subscriptionPlan;
  }

  const fallbackPlan = normalizePlanTier(fallbackPlanRaw);
  const plan = PLAN_RANK[jwtPlan] > PLAN_RANK[fallbackPlan] ? jwtPlan : fallbackPlan;

  return {
    plan,
    activeLegacyPlan: "free",
    hasUnmappedActiveLegacy: false,
    hasBillingRecords: false,
    hasAuthoritativeSnapshot: false,
  };
}
