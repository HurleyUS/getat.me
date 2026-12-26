"use client";

import dynamic from "next/dynamic";
import { PiShootingStarLight } from "react-icons/pi";
import { FeatureGate } from "@/components/features/feature-gate";

const AddPostForm = dynamic(() => import("@/components/forms/user/add-post"), {
  ssr: false,
});
import { Skeleton } from "@/components/ui/skeleton";
import { useEffectivePlan } from "@/hooks/use-effective-plan";
import { resolveUpsellGateState } from "@/lib/limit-upsell";
import { isPlanGateBypassed } from "@/lib/plans";

export function HomePostComposer() {
  const { effectivePlan, isPlanLoaded, activeLegacyPlan, isLegacyPlanChecked } = useEffectivePlan();
  const gateState = resolveUpsellGateState({
    requiredPlan: "promax",
    effectivePlan,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    bypassGates: isPlanGateBypassed(),
  });

  if (gateState.kind === "loading") {
    return (
      <div
        className="rounded-lg border border-dashed border-border bg-card p-6 min-h-[168px] space-y-3"
        aria-busy="true"
      >
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-9 w-48" />
      </div>
    );
  }

  return (
    <FeatureGate
      title="Rich Media Posts"
      description="Create engaging rich media posts on GetAt.Me"
      requiredPlan="promax"
      source="home_add_post"
      headingLevel="h2"
      icon={PiShootingStarLight}
      effectivePlan={effectivePlan}
      isPlanLoaded={isPlanLoaded}
      activeLegacyPlan={activeLegacyPlan}
      isLegacyPlanChecked={isLegacyPlanChecked}
    >
      <AddPostForm />
    </FeatureGate>
  );
}
