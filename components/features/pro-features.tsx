"use client";

import { FeatureGate } from "./feature-gate";
import { AnalyticsDashboard } from "./analytics-dashboard";
import { LiveTrafficContext } from "./live-traffic-context";
import { NotificationsWidget } from "./notifications-widget";
import { AnalyticsProPreview } from "@/components/activation/pro-upsell-previews";
import { PiChartBarLight, PiBellLight } from "react-icons/pi";
import { LIMIT_UPSELL_SOURCES, shouldTrackUpsellImpression } from "@/lib/limit-upsell";
import type { PlanTier } from "@/lib/plans";

interface ProFeaturesProps {
  effectivePlan?: PlanTier;
  isPlanLoaded?: boolean;
  activeLegacyPlan?: string | null;
  isLegacyPlanChecked?: boolean;
  basicAnalytics?: { pageViews: number; linkClicks: number };
}

export function ProFeatures({
  effectivePlan,
  isPlanLoaded,
  activeLegacyPlan,
  isLegacyPlanChecked,
  basicAnalytics,
}: ProFeaturesProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Pro Features</h2>
        <p className="text-muted-foreground">
          Unlock detailed analytics and real-time notifications with a Pro plan.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div
          id="analytics"
          tabIndex={-1}
          className="md:col-span-2 min-w-0 scroll-mt-24 rounded-lg focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <FeatureGate
            title="Analytics"
            description="Track your page performance with detailed 30-day insights"
            requiredPlan="pro"
            source={LIMIT_UPSELL_SOURCES.profileAnalytics}
            icon={PiChartBarLight}
            effectivePlan={effectivePlan}
            isPlanLoaded={isPlanLoaded}
            activeLegacyPlan={activeLegacyPlan}
            isLegacyPlanChecked={isLegacyPlanChecked}
            contextSlot={(gateState, resolvedPlan) => (
              <div className="space-y-3 min-w-0">
                {basicAnalytics ? (
                  <LiveTrafficContext
                    pageViews={basicAnalytics.pageViews}
                    linkClicks={basicAnalytics.linkClicks}
                  />
                ) : null}
                <AnalyticsProPreview
                  surface="profile"
                  currentPlan={resolvedPlan}
                  isLegacyPlan={gateState.kind === "legacy_plan"}
                  legacyPlan={gateState.kind === "legacy_plan" ? gateState.legacyPlan : null}
                  trackingEnabled={shouldTrackUpsellImpression(gateState)}
                />
              </div>
            )}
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
            activeLegacyPlan={activeLegacyPlan}
            isLegacyPlanChecked={isLegacyPlanChecked}
          >
            <NotificationsWidget />
          </FeatureGate>
        </div>
      </div>
    </div>
  );
}
