"use client";

import { useAuth } from "@clerk/nextjs";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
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
  const hasUnlimitedLinks = hasUnlimitedLinksEntitlement({ has, activeLegacyPlan });
  const isPro = hasPlanAccess(effectivePlan, "pro");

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
    isPlanLoaded,
    hasUnlimitedLinks,
    isPro,
  };
}
