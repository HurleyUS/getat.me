"use client";

import { useEffect, useRef, useState } from "react";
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
) {
  const [node, setNode] = useState<T | null>(null);
  const trackedRef = useRef(false);

  useEffect(() => {
    if (!enabled || !node || trackedRef.current) return;

    const fireOnce = () => {
      if (trackedRef.current) return;
      trackedRef.current = true;
      trackUpsellViewed({ surface, requiredPlan, currentPlan });
    };

    if (typeof IntersectionObserver === "undefined") {
      fireOnce();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          fireOnce();
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, node, surface, requiredPlan, currentPlan]);

  return setNode;
}
