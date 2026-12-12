"use client";

import { useViewportImpression } from "@/hooks/use-viewport-impression";
import { trackUpsellViewed } from "@/lib/analytics";
import type { PaidPlanKey, PlanTier } from "@/lib/plans";

/**
 * Returns a callback ref so late-mounted upsell nodes (e.g. rendered after async loading spinners)
 * always attach an IntersectionObserver once mounted and emit `upsell_viewed` at most once.
 */
export function useUpsellImpression<T extends HTMLElement = HTMLDivElement>(
  enabled: boolean,
  surface: string,
  requiredPlan: PaidPlanKey,
  currentPlan: PlanTier,
  isSignedIn?: boolean,
) {
  return useViewportImpression<T>(enabled, () => {
    trackUpsellViewed({ surface, requiredPlan, currentPlan, isSignedIn });
  });
}
