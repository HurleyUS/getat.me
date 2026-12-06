"use client";

import { FeatureGate } from "./feature-gate";
import { AnalyticsDashboard } from "./analytics-dashboard";
import { NotificationsWidget } from "./notifications-widget";
import { PiChartBarLight, PiBellLight } from "react-icons/pi";
import type { PlanTier } from "@/lib/plans";

interface ProFeaturesProps {
  effectivePlan?: PlanTier;
  isPlanLoaded?: boolean;
}

export function ProFeatures({ effectivePlan, isPlanLoaded }: ProFeaturesProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Pro Features</h2>
        <p className="text-muted-foreground">
          Unlock detailed analytics and real-time notifications with a Pro plan.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <FeatureGate
            title="Analytics"
            description="Track your page performance with detailed 30-day insights"
            requiredPlan="pro"
            source="profile_analytics"
            icon={PiChartBarLight}
            effectivePlan={effectivePlan}
            isPlanLoaded={isPlanLoaded}
          >
            <AnalyticsDashboard />
          </FeatureGate>
        </div>

        <div>
          <FeatureGate
            title="Notifications"
            description="Stay informed with real-time updates"
            requiredPlan="pro"
            source="profile_notifications"
            icon={PiBellLight}
            effectivePlan={effectivePlan}
            isPlanLoaded={isPlanLoaded}
          >
            <NotificationsWidget />
          </FeatureGate>
        </div>
      </div>
    </div>
  );
}
