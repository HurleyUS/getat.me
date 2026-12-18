"use client";

import { useId } from "react";
import { PiLock } from "react-icons/pi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UpgradeActionGroup } from "@/components/billing/upgrade-action-group";
import { useResolvedEffectivePlan } from "@/hooks/use-effective-plan";
import { useUpsellImpression } from "@/hooks/use-upsell-impression";
import { sanitizeAnalyticsSource } from "@/lib/analytics";
import {
  resolveUpsellGateState,
  shouldTrackUpsellImpression,
  type UpsellActionRenderState,
} from "@/lib/limit-upsell";
import {
  PLAN_CATALOG,
  formatPlanPriceSummary,
  isPlanGateBypassed,
  type PaidPlanKey,
  type PlanTier,
} from "@/lib/plans";

interface FeatureGateProps {
  title: string;
  description: string;
  requiredPlan: PaidPlanKey;
  source: string;
  icon?: React.ComponentType<{ className?: string }>;
  compact?: boolean;
  headingLevel?: "h2" | "h3";
  effectivePlan?: PlanTier;
  isPlanLoaded?: boolean;
  activeLegacyPlan?: string | null;
  isLegacyPlanChecked?: boolean;
  contextSlot?:
    | React.ReactNode
    | ((gateState: UpsellActionRenderState, effectivePlan: PlanTier) => React.ReactNode);
  children?: React.ReactNode;
}

export function FeatureGate({
  title,
  description,
  requiredPlan,
  source,
  icon: Icon,
  compact = false,
  headingLevel = "h3",
  effectivePlan: providedPlan,
  isPlanLoaded: providedLoaded,
  activeLegacyPlan: providedActiveLegacyPlan,
  isLegacyPlanChecked: providedLegacyChecked,
  contextSlot,
  children,
}: FeatureGateProps) {
  const { effectivePlan, isPlanLoaded, isLegacyPlanChecked, activeLegacyPlan, isSignedIn } =
    useResolvedEffectivePlan({
      effectivePlan: providedPlan,
      isPlanLoaded: providedLoaded,
      activeLegacyPlan: providedActiveLegacyPlan,
      isLegacyPlanChecked: providedLegacyChecked,
    });

  const headingId = useId();
  const gateState = resolveUpsellGateState({
    requiredPlan,
    effectivePlan,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    bypassGates: isPlanGateBypassed(),
  });
  const safeSource = sanitizeAnalyticsSource(source, "feature_gate");
  const upgradePlan = PLAN_CATALOG[requiredPlan];

  const containerRef = useUpsellImpression<HTMLElement>(
    shouldTrackUpsellImpression(gateState),
    safeSource,
    requiredPlan,
    effectivePlan,
    isSignedIn,
  );

  if (gateState.kind === "loading") {
    return null;
  }

  if (gateState.kind === "unlocked") {
    return children ? <>{children}</> : null;
  }

  const HeadingTag = headingLevel;
  const headerClass = compact ? "p-4 pb-2" : undefined;
  const contentClass = compact ? "p-4 pt-2" : undefined;
  const buttonSize = compact ? "sm" : "default";
  const showIcon = Boolean(Icon && !compact);

  return (
    <section ref={containerRef} aria-labelledby={headingId}>
      <Card className="border-dashed">
        <CardHeader className={headerClass}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <CardTitle className={compact ? "text-base" : undefined}>
                <HeadingTag id={headingId} className="flex items-center gap-2 font-semibold">
                  <span>{title}</span>
                  <PiLock className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="sr-only"> (Locked — requires {upgradePlan.name} plan)</span>
                </HeadingTag>
              </CardTitle>
              <CardDescription className="mt-1">{description}</CardDescription>
            </div>
            {showIcon && Icon && (
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted"
                aria-hidden="true"
              >
                <Icon className="h-5 w-5 text-muted-foreground" />
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className={contentClass}>
          <div className="space-y-3">
            {typeof contextSlot === "function"
              ? contextSlot(gateState, effectivePlan)
              : contextSlot}
            <p className="text-sm text-muted-foreground">
              Available on the <strong>{upgradePlan.name}</strong> plan
              {gateState.kind === "legacy_plan"
                ? "."
                : ` — ${formatPlanPriceSummary(requiredPlan)}.`}
            </p>
            <UpgradeActionGroup
              state={gateState}
              planKey={requiredPlan}
              source={safeSource}
              currentPlan={effectivePlan}
              size={buttonSize}
              upgradeLabel={`Upgrade to ${upgradePlan.name} (${upgradePlan.price.annual})`}
              upgradeAriaLabel={`Upgrade to ${upgradePlan.name} (${upgradePlan.price.annual}) to unlock ${title}`}
              compareAriaLabel={`Compare Plans for ${title}`}
            />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
