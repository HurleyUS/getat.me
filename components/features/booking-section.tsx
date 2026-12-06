"use client";

import { BookingWidget } from "./booking-widget";
import type { PlanTier } from "@/lib/plans";

interface BookingSectionProps {
  effectivePlan?: PlanTier;
  isPlanLoaded?: boolean;
  convexSubscriptionPlan?: string;
  hasAuthoritativeSnapshot?: boolean;
}

export function BookingSection({
  effectivePlan,
  isPlanLoaded,
  convexSubscriptionPlan,
  hasAuthoritativeSnapshot,
}: BookingSectionProps) {
  return (
    <div className="space-y-6">
      <BookingWidget
        effectivePlan={effectivePlan}
        isPlanLoaded={isPlanLoaded}
        convexSubscriptionPlan={convexSubscriptionPlan}
        hasAuthoritativeSnapshot={hasAuthoritativeSnapshot}
      />
    </div>
  );
}
