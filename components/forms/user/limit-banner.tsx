"use client";

import { useCallback, useId } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TrackedCheckoutButton } from "@/components/billing/tracked-checkout-button";
import { useUpsellImpression } from "@/hooks/use-upsell-impression";
import { FREE_LINK_LIMIT, PLAN_CATALOG, formatPlanPriceSummary, type PlanTier } from "@/lib/plans";

interface LimitBannerProps {
  headingLevel?: "h2" | "h3";
  linkCount?: number;
  currentPlan?: PlanTier;
  isPlanLoaded?: boolean;
  bannerRef?: React.Ref<HTMLDivElement>;
}

export function LimitBanner({
  headingLevel = "h2",
  linkCount = FREE_LINK_LIMIT,
  currentPlan = "free",
  isPlanLoaded = true,
  bannerRef,
}: LimitBannerProps) {
  const headingId = useId();
  const localRef = useUpsellImpression<HTMLDivElement>(
    isPlanLoaded,
    "limit_banner_links",
    "pro",
    currentPlan,
  );

  const setRefs = useCallback(
    (el: HTMLDivElement | null) => {
      localRef(el);
      if (typeof bannerRef === "function") {
        bannerRef(el);
      } else if (bannerRef && "current" in bannerRef) {
        (bannerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
      }
    },
    [localRef, bannerRef],
  );

  const HeadingTag = headingLevel;
  const proPlan = PLAN_CATALOG.pro;
  const premiumPlan = PLAN_CATALOG.premium;

  return (
    <div
      ref={setRefs}
      role="region"
      aria-labelledby={headingId}
      tabIndex={-1}
      className="relative rounded-lg border border-primary/40 bg-card p-6 space-y-4 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="space-y-2.5">
        <HeadingTag id={headingId} className="text-lg font-bold text-card-foreground">
          Free link limit reached ({linkCount} of {FREE_LINK_LIMIT} links used)
        </HeadingTag>
        <p className="text-sm text-muted-foreground">
          Upgrade to <strong>Pro</strong> ({formatPlanPriceSummary("pro")}) to unlock unlimited
          links plus bookings, detailed 30-day analytics, custom domain setup, referrals, social
          proof, and live messaging.
        </p>
        <p className="text-xs text-muted-foreground">
          Just need unlimited links? <strong>Premium</strong> starts at {premiumPlan.price.annual}{" "}
          billed annually ({premiumPlan.price.month} monthly) on our comparison page.
        </p>
      </div>
      <div className="flex flex-wrap gap-3 pt-1">
        <TrackedCheckoutButton
          planKey="pro"
          planPeriod="annual"
          source="limit_banner_links"
          currentPlan={currentPlan}
          className="flex-1 min-w-[200px] h-auto min-h-9 py-2 whitespace-normal text-center"
          aria-label={`Upgrade to Pro — ${proPlan.price.annual} billed annually for unlimited links`}
        >
          Upgrade to Pro — {proPlan.price.annual}
        </TrackedCheckoutButton>
        <Button
          variant="outline"
          className="flex-1 min-w-[160px] h-auto min-h-9 py-2 whitespace-normal text-center"
          asChild
        >
          <Link
            href="/pricing?source=limit_banner_links"
            aria-label="Compare Plans for unlimited links"
          >
            Compare Plans
          </Link>
        </Button>
      </div>
    </div>
  );
}
