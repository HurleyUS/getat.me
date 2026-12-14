"use client";

import { useAuth } from "@clerk/nextjs";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  clampBonusLinkSlots,
  getEffectiveFreeLinkLimit,
  getRemainingBonusLinkSlots,
} from "@/lib/invite-referrals";
import {
  hasPlanAccess,
  hasUnlimitedLinksEntitlement,
  resolveClerkPlan,
  resolveEffectivePlan,
  type PlanTier,
} from "@/lib/plans";

export function useEffectivePlan(options?: { skipQuery?: boolean }) {
  const { has, isLoaded: authLoaded, isSignedIn, userId } = useAuth();
  const { isAuthenticated, isLoading: convexAuthLoading } = useConvexAuth();
  const shouldQueryProfile = !options?.skipQuery && isAuthenticated;
  const userProfile = useQuery(api.users.getCurrentUserProfile, shouldQueryProfile ? {} : "skip");

  const clerkPlan: PlanTier = resolveClerkPlan(has);
  const activeLegacyPlan = userProfile?.activeLegacyPlan ?? null;
  const effectivePlan: PlanTier = resolveEffectivePlan({ has, activeLegacyPlan });
  const isPlanLoaded =
    authLoaded &&
    (!isSignedIn || !convexAuthLoading) &&
    (!shouldQueryProfile || userProfile !== undefined);
  // Strictly requires Convex to have returned `getCurrentUserProfile` (either profile or `null`
  // for pre-onboarding accounts) before any signed-in checkout CTA opens, so a transient Convex
  // auth handoff or outage never fails open for legacy Stripe payers.
  const isLegacyPlanChecked =
    authLoaded && (!isSignedIn || (shouldQueryProfile && userProfile !== undefined));
  const hasUnlimitedLinks = hasUnlimitedLinksEntitlement({ has, activeLegacyPlan });
  const isPro = hasPlanAccess(effectivePlan, "pro");
  const bonusLinkSlots = clampBonusLinkSlots(userProfile?.bonusLinkSlots);
  const remainingBonusLinkSlots = getRemainingBonusLinkSlots(bonusLinkSlots);
  const effectiveFreeLinkLimit = getEffectiveFreeLinkLimit(bonusLinkSlots);

  return {
    userId,
    isSignedIn: Boolean(isSignedIn),
    authLoaded,
    isAuthenticated,
    convexAuthLoading,
    userProfile,
    clerkPlan,
    activeLegacyPlan,
    effectivePlan,
    convexSubscriptionPlan: userProfile?.subscriptionPlan,
    hasAuthoritativeSnapshot: userProfile?.hasAuthoritativeSnapshot,
    bonusLinkSlots,
    remainingBonusLinkSlots,
    effectiveFreeLinkLimit,
    isPlanLoaded,
    isLegacyPlanChecked,
    hasUnlimitedLinks,
    isPro,
  };
}

interface ProvidedPlanState {
  effectivePlan?: PlanTier;
  isPlanLoaded?: boolean;
  activeLegacyPlan?: string | null;
  isLegacyPlanChecked?: boolean;
}

/**
 * Atomically resolves parent-provided plan + legacy props or falls back to `useEffectivePlan()`.
 * Only skips the Convex query when ALL FOUR plan props are provided (plus any optional extra
 * condition such as `handle !== undefined`), preventing partial-prop fail-open or torn reads.
 */
export function useResolvedEffectivePlan(provided: ProvidedPlanState, extraSkipCondition = true) {
  const { effectivePlan, isPlanLoaded, isLegacyPlanChecked, activeLegacyPlan } = provided;
  const hasProvidedPlanState =
    effectivePlan !== undefined &&
    isPlanLoaded !== undefined &&
    isLegacyPlanChecked !== undefined &&
    activeLegacyPlan !== undefined;
  const hookState = useEffectivePlan({ skipQuery: hasProvidedPlanState && extraSkipCondition });

  if (
    effectivePlan !== undefined &&
    isPlanLoaded !== undefined &&
    isLegacyPlanChecked !== undefined &&
    activeLegacyPlan !== undefined
  ) {
    return {
      effectivePlan,
      isPlanLoaded,
      isLegacyPlanChecked,
      activeLegacyPlan,
      isSignedIn: hookState.isSignedIn,
      userProfile: hookState.userProfile,
    };
  }

  return {
    effectivePlan: hookState.effectivePlan,
    isPlanLoaded: hookState.isPlanLoaded,
    isLegacyPlanChecked: hookState.isLegacyPlanChecked,
    activeLegacyPlan: hookState.activeLegacyPlan,
    isSignedIn: hookState.isSignedIn,
    userProfile: hookState.userProfile,
  };
}
