"use client";

import { useMemo } from "react";
import {
  StackSavingsCalculator,
  type StackSavingsDashboardTarget,
} from "@/components/pricing/stack-savings-calculator";
import { useEffectivePlan } from "@/hooks/use-effective-plan";
import { getHandleError } from "@/lib/handles";
import { hasActiveLegacySubscription } from "@/lib/plans";

function resolvePricingDashboardTarget(userHandle?: string | null): StackSavingsDashboardTarget {
  const normalized = userHandle?.trim().toLowerCase() ?? "";
  if (normalized && getHandleError(normalized) === null) {
    return { href: `/${normalized}/dashboard`, label: "Go to Dashboard" };
  }
  return { href: "/onboarding", label: "Set Up Profile" };
}

/**
 * `/pricing`-only wrapper that enriches `StackSavingsCalculator` with legacy-Stripe awareness
 * and the signed-in owner's validated dashboard link without coupling `/compare` to Convex.
 */
export function PricingStackSavingsSection() {
  const { authLoaded, isSignedIn, activeLegacyPlan, userProfile } = useEffectivePlan();
  const hasLegacyPlan = Boolean(
    authLoaded && isSignedIn && hasActiveLegacySubscription(activeLegacyPlan),
  );
  const dashboardTarget = useMemo(
    () => resolvePricingDashboardTarget(userProfile?.handle),
    [userProfile?.handle],
  );

  return (
    <StackSavingsCalculator
      surface="pricing"
      hasLegacyPlan={hasLegacyPlan}
      signedInDashboardTarget={dashboardTarget}
    />
  );
}
