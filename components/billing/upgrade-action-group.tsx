"use client";

import { useId } from "react";
import Link from "next/link";
import { TrackedCheckoutButton } from "@/components/billing/tracked-checkout-button";
import { Button, type ButtonProps } from "@/components/ui/button";
import { sanitizeAnalyticsSource } from "@/lib/analytics";
import type { UpsellActionRenderState } from "@/lib/limit-upsell";
import type { PaidPlanKey, PlanTier } from "@/lib/plans";

interface UpgradeActionGroupProps {
  state: UpsellActionRenderState;
  planKey: PaidPlanKey;
  source: string;
  currentPlan: PlanTier;
  upgradeLabel: React.ReactNode;
  upgradeAriaLabel: string;
  compareAriaLabel: string;
  size?: ButtonProps["size"];
  buttonRef?: React.Ref<HTMLButtonElement>;
  containerClassName?: string;
  wrapperClassName?: string;
  primaryClassName?: string;
  secondaryClassName?: string;
  legacyNotice?: string;
}

const DEFAULT_LEGACY_NOTICE =
  "Your account is covered by a legacy Stripe subscription — contact billing support before changing plans to avoid overlapping billing.";

export function UpgradeActionGroup({
  state,
  planKey,
  source,
  currentPlan,
  upgradeLabel,
  upgradeAriaLabel,
  compareAriaLabel,
  size = "default",
  buttonRef,
  containerClassName = "flex flex-wrap gap-2",
  wrapperClassName,
  primaryClassName = "h-auto min-h-9 py-2 whitespace-normal text-center",
  secondaryClassName = "h-auto min-h-9 py-2 whitespace-normal text-center",
  legacyNotice = DEFAULT_LEGACY_NOTICE,
}: UpgradeActionGroupProps) {
  const legacyNoticeId = useId();
  const safeSource = sanitizeAnalyticsSource(source, "app");
  const pricingHref = `/pricing?source=${encodeURIComponent(safeSource)}`;

  if (state.kind === "legacy_plan") {
    return (
      <div className={wrapperClassName ? `space-y-2 ${wrapperClassName}` : "space-y-2"}>
        <div className={containerClassName}>
          <Button asChild size={size} className={primaryClassName}>
            <Link href="/contact" aria-describedby={legacyNoticeId}>
              Contact Billing Support
            </Link>
          </Button>
          <Button asChild variant="outline" size={size} className={secondaryClassName}>
            <Link href={pricingHref} aria-label={compareAriaLabel}>
              Compare Plans
            </Link>
          </Button>
        </div>
        <p id={legacyNoticeId} className="text-xs text-muted-foreground">
          {legacyNotice}
        </p>
      </div>
    );
  }

  return (
    <div className={containerClassName}>
      <TrackedCheckoutButton
        planKey={planKey}
        planPeriod="annual"
        source={safeSource}
        currentPlan={currentPlan}
        buttonRef={buttonRef}
        size={size}
        className={primaryClassName}
        aria-label={upgradeAriaLabel}
      >
        {upgradeLabel}
      </TrackedCheckoutButton>
      <Button asChild variant="outline" size={size} className={secondaryClassName}>
        <Link href={pricingHref} aria-label={compareAriaLabel}>
          Compare Plans
        </Link>
      </Button>
    </div>
  );
}
