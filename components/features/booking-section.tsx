"use client";

import { BookingWidget } from "./booking-widget";
import type { PlanTier } from "@/lib/plans";

interface BookingSectionProps {
  effectivePlan?: PlanTier;
  isPlanLoaded?: boolean;
  activeLegacyPlan?: string | null;
  isLegacyPlanChecked?: boolean;
  convexSubscriptionPlan?: string;
  hasAuthoritativeSnapshot?: boolean;
}

export function BookingSection({
  effectivePlan,
  isPlanLoaded,
  activeLegacyPlan,
  isLegacyPlanChecked,
  convexSubscriptionPlan,
  hasAuthoritativeSnapshot,
}: BookingSectionProps) {
  return (
    <div className="space-y-6">
      <BookingWidget
        effectivePlan={effectivePlan}
        isPlanLoaded={isPlanLoaded}
        activeLegacyPlan={activeLegacyPlan}
        isLegacyPlanChecked={isLegacyPlanChecked}
        convexSubscriptionPlan={convexSubscriptionPlan}
        hasAuthoritativeSnapshot={hasAuthoritativeSnapshot}
      />
    </div>
  );
}
