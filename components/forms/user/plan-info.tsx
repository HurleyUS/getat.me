"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { TrackedCheckoutButton } from "@/components/billing/tracked-checkout-button";
import { useResolvedEffectivePlan } from "@/hooks/use-effective-plan";
import { formatLegacyPlanLabel, resolveLegacyUpgradeActionState } from "@/lib/limit-upsell";
import {
  PAID_PLAN_ORDER,
  PLAN_CATALOG,
  PLAN_RANK,
  formatPlanDisplayName,
  type PaidPlanKey,
  type PlanPeriod,
  type PlanTier,
} from "@/lib/plans";

interface PlanInfoProps {
  handle?: string;
  effectivePlan?: PlanTier;
  isPlanLoaded?: boolean;
  activeLegacyPlan?: string | null;
  isLegacyPlanChecked?: boolean;
}

function CurrentPlanBody({
  actionState,
  effectivePlan,
  profileHandle,
  legacyNoticeId,
}: {
  actionState: ReturnType<typeof resolveLegacyUpgradeActionState>;
  effectivePlan: PlanTier;
  profileHandle?: string;
  legacyNoticeId: string;
}) {
  if (actionState.kind === "loading") {
    return <p className="text-sm font-medium">Loading...</p>;
  }
  if (actionState.kind === "legacy_plan") {
    return (
      <>
        <p className="text-sm font-medium">{formatLegacyPlanLabel(actionState.legacyPlan)}</p>
        <Button
          variant="outline"
          size="sm"
          asChild
          className="w-full h-auto min-h-9 py-2 whitespace-normal text-center"
        >
          <Link href="/contact" aria-describedby={legacyNoticeId}>
            Contact Billing Support
          </Link>
        </Button>
      </>
    );
  }
  const showManageButton = effectivePlan !== "free" && Boolean(profileHandle);
  return (
    <>
      <p className="text-sm font-medium">
        {formatPlanDisplayName(effectivePlan)}{" "}
        {effectivePlan === "free" && (
          <span className="text-muted-foreground font-normal">$0/mo</span>
        )}
      </p>
      {showManageButton && (
        <Button variant="outline" size="sm" asChild className="w-full">
          <Link href={`/${profileHandle}/account`}>Manage Subscription</Link>
        </Button>
      )}
    </>
  );
}

function UpgradePlanListCard({
  effectivePlan,
  upgradePlans,
  planPeriod,
  switchId,
  onPeriodChange,
}: {
  effectivePlan: PlanTier;
  upgradePlans: PaidPlanKey[];
  planPeriod: PlanPeriod;
  switchId: string;
  onPeriodChange: (period: PlanPeriod) => void;
}) {
  const billingLabel = planPeriod === "annual" ? "billed annually" : "billed monthly";

  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardHeader className="pb-3 px-0">
        <CardTitle className="text-base font-semibold">
          <h2>Upgrade Plan:</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Switch
              id={switchId}
              checked={planPeriod === "annual"}
              onCheckedChange={(checked) => onPeriodChange(checked ? "annual" : "month")}
            />
            <Label htmlFor={switchId} className="text-sm font-medium cursor-pointer">
              Bill annually
            </Label>
          </div>
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {planPeriod === "annual" ? "Annual" : "Monthly"}
          </span>
        </div>
        <div className="space-y-2">
          {upgradePlans.map((planKey) => {
            const plan = PLAN_CATALOG[planKey];
            return (
              <div key={plan.key} className="space-y-1">
                <TrackedCheckoutButton
                  planKey={plan.key}
                  planPeriod={planPeriod}
                  source="profile_plan_info"
                  currentPlan={effectivePlan}
                  variant={plan.recommended ? "default" : "outline"}
                  className="w-full justify-between h-auto min-h-9 py-2"
                >
                  <span className="flex items-center gap-1.5 font-semibold">
                    <span className="sr-only">Upgrade to </span>
                    <span>{plan.name}</span>
                    {plan.recommended && (
                      <span className="rounded bg-primary-foreground/20 px-1.5 py-0.5 text-[10px] font-medium">
                        Popular
                      </span>
                    )}
                  </span>
                  <span className="text-xs opacity-90">
                    {plan.price[planPeriod]}
                    <span className="sr-only"> ({billingLabel})</span>
                  </span>
                </TrackedCheckoutButton>
                <p className="text-xs text-muted-foreground px-1">{plan.tagline}</p>
              </div>
            );
          })}
        </div>
        <Button variant="ghost" size="sm" asChild className="w-full">
          <Link href="/pricing?source=profile_plan_info">Compare All Plans</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export function PlanInfo({
  handle,
  effectivePlan: providedPlan,
  isPlanLoaded: providedLoaded,
  activeLegacyPlan: providedActiveLegacyPlan,
  isLegacyPlanChecked: providedLegacyChecked,
}: PlanInfoProps) {
  const { effectivePlan, isPlanLoaded, isLegacyPlanChecked, activeLegacyPlan, userProfile } =
    useResolvedEffectivePlan(
      {
        effectivePlan: providedPlan,
        isPlanLoaded: providedLoaded,
        activeLegacyPlan: providedActiveLegacyPlan,
        isLegacyPlanChecked: providedLegacyChecked,
      },
      handle !== undefined,
    );
  const profileHandle = handle ?? userProfile?.handle;

  const [planPeriod, setPlanPeriod] = useState<PlanPeriod>("annual");
  const switchId = useId();
  const legacyNoticeId = useId();

  const actionState = resolveLegacyUpgradeActionState({
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
  });

  const upgradePlans: PaidPlanKey[] = PAID_PLAN_ORDER.filter(
    (key) => PLAN_RANK[key] > PLAN_RANK[effectivePlan],
  );

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-none bg-transparent">
        <CardHeader className="pb-3 px-0">
          <CardTitle className="text-base font-semibold">
            <h2>Current Plan:</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 space-y-2">
          <CurrentPlanBody
            actionState={actionState}
            effectivePlan={effectivePlan}
            profileHandle={profileHandle}
            legacyNoticeId={legacyNoticeId}
          />
        </CardContent>
      </Card>

      {actionState.kind === "legacy_plan" && (
        <Card className="border-none shadow-none bg-transparent">
          <CardHeader className="pb-3 px-0">
            <CardTitle className="text-base font-semibold">
              <h2>Upgrade Plan:</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0 space-y-3">
            <p id={legacyNoticeId} className="text-xs text-muted-foreground">
              Your account is covered by a legacy Stripe subscription. Contact billing support above
              before changing plans to avoid overlapping billing.
            </p>
            <Button variant="ghost" size="sm" asChild className="w-full">
              <Link href="/pricing?source=profile_plan_info">Compare All Plans</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {actionState.kind === "upsell" && upgradePlans.length > 0 && (
        <UpgradePlanListCard
          effectivePlan={effectivePlan}
          upgradePlans={upgradePlans}
          planPeriod={planPeriod}
          switchId={switchId}
          onPeriodChange={setPlanPeriod}
        />
      )}
    </div>
  );
}
