"use client";

import { useId } from "react";
import Link from "next/link";
import { PiLock } from "react-icons/pi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrackedCheckoutButton } from "@/components/billing/tracked-checkout-button";
import { useEffectivePlan } from "@/hooks/use-effective-plan";
import { useUpsellImpression } from "@/hooks/use-upsell-impression";
import { sanitizeAnalyticsSource } from "@/lib/analytics";
import {
  PLAN_CATALOG,
  formatPlanPriceSummary,
  hasPlanAccess,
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
  children,
}: FeatureGateProps) {
  const skipQuery = providedPlan !== undefined && providedLoaded !== undefined;
  const hookState = useEffectivePlan({ skipQuery });
  const effectivePlan = providedPlan ?? hookState.effectivePlan;
  const isPlanLoaded = providedLoaded ?? hookState.isPlanLoaded;

  const headingId = useId();

  const hasAccess = isPlanGateBypassed() || hasPlanAccess(effectivePlan, requiredPlan);
  const safeSource = sanitizeAnalyticsSource(source, "feature_gate");
  const upgradePlan = PLAN_CATALOG[requiredPlan];

  const containerRef = useUpsellImpression<HTMLElement>(
    isPlanLoaded && !hasAccess,
    safeSource,
    requiredPlan,
    effectivePlan,
  );

  if (!isPlanLoaded && !isPlanGateBypassed()) {
    return null;
  }

  if (hasAccess && children) {
    return <>{children}</>;
  }

  const HeadingTag = headingLevel;

  return (
    <section ref={containerRef} aria-labelledby={headingId}>
      <Card className="border-dashed">
        <CardHeader className={compact ? "p-4 pb-2" : undefined}>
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
            {Icon && !compact && (
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted"
                aria-hidden="true"
              >
                <Icon className="h-5 w-5 text-muted-foreground" />
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className={compact ? "p-4 pt-2" : undefined}>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Available on the <strong>{upgradePlan.name}</strong> plan —{" "}
              {formatPlanPriceSummary(requiredPlan)}.
            </p>
            <div className="flex flex-wrap gap-2">
              <TrackedCheckoutButton
                planKey={requiredPlan}
                planPeriod="annual"
                source={safeSource}
                currentPlan={effectivePlan}
                size={compact ? "sm" : "default"}
                className="h-auto min-h-9 py-2 whitespace-normal text-center"
                aria-label={`Upgrade to ${upgradePlan.name} (${upgradePlan.price.annual}) to unlock ${title}`}
              >
                Upgrade to {upgradePlan.name} ({upgradePlan.price.annual})
              </TrackedCheckoutButton>
              <Button
                asChild
                variant="outline"
                size={compact ? "sm" : "default"}
                className="h-auto min-h-9 py-2 whitespace-normal text-center"
              >
                <Link
                  href={`/pricing?source=${encodeURIComponent(safeSource)}`}
                  aria-label={`Compare Plans for ${title}`}
                >
                  Compare Plans
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
