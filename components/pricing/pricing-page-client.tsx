"use client";

import React, { useCallback, useEffect, useId, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PricingTable } from "@clerk/nextjs";
import { PiArrowRightLight } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TrackedCheckoutButton } from "@/components/billing/tracked-checkout-button";
import { useEffectivePlan } from "@/hooks/use-effective-plan";
import {
  createCheckoutAttempt,
  generateAttemptId,
  sanitizeAnalyticsSource,
  trackCheckoutStarted,
  trackPricingViewed,
} from "@/lib/analytics";
import {
  PLAN_CATALOG,
  formatPlanDisplayName,
  hasActiveLegacySubscription,
  resolvePricingCardSelection,
  type PaidPlanKey,
} from "@/lib/plans";
import { resolvePricingBottomCtaState, resolvePricingTableState } from "@/lib/pricing-cta";

const PRICING_TABLE_APPEARANCE = {
  elements: {
    rootBox: "w-full my-12",
    pricingTable: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 w-full",
    pricingTableCard:
      "rounded-lg border border-border bg-card p-6 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col",
    pricingTableCardHeader: "space-y-4 mb-6",
    pricingTableCardTitleContainer: "space-y-2",
    pricingTableCardTitle: "text-2xl font-bold text-card-foreground",
    pricingTableCardDescription: "text-sm text-muted-foreground",
    pricingTableCardFeeContainer: "flex items-baseline gap-2 mb-2",
    pricingTableCardFee: "text-3xl font-bold text-primary",
    pricingTableCardFeePeriod: "text-sm text-muted-foreground",
    pricingTableCardFeePeriodNotice: "text-xs text-muted-foreground font-medium",
    pricingTableCardPeriodToggle: "mt-4",
    pricingTableCardBody: "flex flex-col flex-1 min-h-0",
    pricingTableCardFeatures: "flex-1 min-h-0",
    pricingTableCardFeaturesList: "space-y-3",
    pricingTableCardFeaturesListItem: "flex items-start gap-2 text-sm",
    pricingTableCardFeaturesListItemContent: "flex-1",
    pricingTableCardFeaturesListItemTitle: "text-muted-foreground",
    pricingTableCardFooter: "mt-auto pt-4 border-t border-border text-right",
    pricingTableCardFooterButton:
      "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border text-sm font-medium ring-offset-background transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-accent text-accent-foreground hover:bg-accent/90 h-11 px-8 w-fit ml-auto border-foreground/50",
    pricingTableCardFooterNotice: "text-xs text-center text-muted-foreground",
    badge:
      "inline-block bg-secondary text-secondary-foreground text-xs font-medium px-2 py-1 rounded-md",
    planDetailsRoot: "w-full max-w-2xl",
    drawerBackdrop: "bg-black/50 backdrop-blur-xs",
    drawerRoot: "bg-card border border-border shadow-xl rounded-t-xl md:rounded-xl",
    drawerContent: "bg-card rounded-t-xl md:rounded-xl",
    drawerHeader: "border-b border-border px-6 pt-12 pb-6 relative",
    planDetailHeader: "space-y-6",
    planDetailBadgeAvatarTitleDescriptionContainer: "space-y-4",
    planDetailTitleDescriptionContainer: "space-y-3",
    planDetailTitle: "text-3xl font-bold text-card-foreground",
    planDetailDescription: "text-base text-muted-foreground leading-relaxed",
    planDetailFeeContainer: "flex items-baseline gap-2 my-4",
    planDetailFee: "text-4xl font-bold text-primary",
    planDetailFeePeriod: "text-base text-muted-foreground",
    planDetailPeriodToggle: "mt-4",
    drawerClose: "absolute top-4 right-4 hover:bg-accent rounded-full p-2 transition-colors",
    drawerBody: "px-6 py-6 max-h-[calc(100vh-300px)] overflow-y-auto",
    planDetailCaption: "text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-6",
    planDetailFeaturesList: "space-y-1",
    planDetailFeaturesListItem: "border-b border-border last:border-0 py-6",
    planDetailFeaturesListItemContent: "space-y-2",
    planDetailFeaturesListItemTitle: "text-lg font-semibold text-card-foreground mb-2",
    planDetailFeaturesListItemDescription: "text-sm text-muted-foreground leading-relaxed",
    // Highlight Pro as the recommended tier while preserving natural DOM & keyboard focus order
    pricingTableCard__pro: "border-primary ring-1 ring-primary/40 shadow-md",
    pricingTableCard__free_user: "hidden",
  },
} as const;

export function PricingTableSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading subscription plans"
      className="my-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 w-full"
      aria-busy="true"
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="rounded-lg border border-border bg-card p-6 min-h-[460px] flex flex-col justify-between space-y-6"
        >
          <div className="space-y-4">
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-9 w-36" />
            <Skeleton className="h-6 w-32" />
            <div className="space-y-3 pt-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </div>
          <div className="pt-4 border-t border-border flex justify-end">
            <Skeleton className="h-11 w-36" />
          </div>
        </div>
      ))}
    </div>
  );
}

const MemoizedClerkPricingTable = React.memo(function MemoizedClerkPricingTable({
  redirectUrl,
}: {
  redirectUrl: string;
}) {
  return (
    <PricingTable
      ctaPosition="bottom"
      newSubscriptionRedirectUrl={redirectUrl}
      appearance={PRICING_TABLE_APPEARANCE}
      fallback={<PricingTableSkeleton />}
    />
  );
});

export function PricingViewTracker() {
  const searchParams = useSearchParams();
  const { isPlanLoaded, isSignedIn, effectivePlan } = useEffectivePlan();
  const trackedRef = useRef(false);

  useEffect(() => {
    if (!isPlanLoaded || trackedRef.current) return;
    trackedRef.current = true;
    trackPricingViewed({
      source: searchParams.get("source"),
      currentPlan: effectivePlan,
      isSignedIn,
    });
  }, [isPlanLoaded, isSignedIn, effectivePlan, searchParams]);

  return null;
}

function isManagePlanButtonLabel(label: string): boolean {
  const lower = label.toLowerCase();
  return lower.includes("manage") || lower.includes("current plan") || lower.includes("active");
}

function resolvePricingTableButtonClick(target: EventTarget | null) {
  if (typeof Element === "undefined" || !(target instanceof Element)) return null;
  const button = target.closest(".cl-pricingTableCardFooterButton");
  if (!button) return null;

  const isDisabled =
    (button instanceof HTMLButtonElement && button.disabled) ||
    button.getAttribute("aria-disabled") === "true";
  if (isDisabled || isManagePlanButtonLabel(button.textContent ?? "")) return null;

  const card = button.closest(".cl-pricingTableCard");
  if (!card) return null;

  const titleText = card.querySelector(".cl-pricingTableCardTitle")?.textContent;
  const periodNotice =
    card.querySelector(".cl-pricingTableCardFeePeriodNotice")?.textContent?.trim() ||
    card.querySelector(".cl-pricingTableCardFeePeriod")?.textContent?.trim() ||
    card.querySelector(".cl-pricingTableCardPeriodToggle")?.textContent?.trim() ||
    undefined;

  return resolvePricingCardSelection({
    classNames: card.classList,
    titleText,
    periodText: periodNotice,
    disabled: false,
  });
}

function LegacySubscriptionNoticeCard({ legacyPlan }: { legacyPlan: PaidPlanKey | null }) {
  const heading = legacyPlan
    ? `Active Legacy Subscription (GetAt.Me ${formatPlanDisplayName(legacyPlan)})`
    : "Active Legacy Subscription";

  return (
    <div
      role="region"
      aria-labelledby="legacy-plan-notice-heading"
      className="my-12 mx-auto max-w-2xl rounded-xl border border-primary/35 bg-card p-6 sm:p-8 text-center space-y-4"
    >
      <h2 id="legacy-plan-notice-heading" className="text-2xl font-bold tracking-tight">
        {heading}
      </h2>
      <p className="text-muted-foreground">
        Your account is covered by a legacy Stripe subscription. Self-serve Clerk checkout is paused
        on your account to prevent overlapping billing. Compare every tier below or contact billing
        support to switch plans smoothly.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
        <Button asChild size="lg">
          <Link href="/contact">
            Contact Billing Support
            <PiArrowRightLight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="#compare-plans-heading">Compare All Plans</Link>
        </Button>
      </div>
    </div>
  );
}

export function PricingTableSection() {
  const searchParams = useSearchParams();
  const {
    authLoaded,
    isSignedIn,
    userId,
    isPlanLoaded,
    isLegacyPlanChecked,
    effectivePlan,
    activeLegacyPlan,
  } = useEffectivePlan();
  const upstreamSource = sanitizeAnalyticsSource(searchParams.get("source"), "pricing_page");
  const redirectUrl = `/upgraded?source=${encodeURIComponent(upstreamSource)}`;
  const hasLegacyPlan = hasActiveLegacySubscription(activeLegacyPlan);

  const latestAuthRef = useRef({
    isSignedIn,
    userId,
    effectivePlan,
    hasLegacyPlan,
    source: upstreamSource,
  });
  latestAuthRef.current.isSignedIn = isSignedIn;
  latestAuthRef.current.userId = userId;
  latestAuthRef.current.effectivePlan = effectivePlan;
  latestAuthRef.current.hasLegacyPlan = hasLegacyPlan;
  latestAuthRef.current.source = upstreamSource;

  const handleClickCapture = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    try {
      const authState = latestAuthRef.current;
      // Only fire checkout_started for signed-in non-legacy users initiating Clerk Checkout
      if (!authState.isSignedIn || !authState.userId || authState.hasLegacyPlan) return;

      const selection = resolvePricingTableButtonClick(event.target);
      if (!selection) return;

      const attemptId = generateAttemptId();
      createCheckoutAttempt({
        attemptId,
        userId: authState.userId,
        targetPlan: selection.planKey,
        planPeriod: selection.planPeriod,
        previousPlan: authState.effectivePlan,
        source: authState.source,
      });

      trackCheckoutStarted({
        plan: selection.planKey,
        planId: PLAN_CATALOG[selection.planKey].id,
        planPeriod: selection.planPeriod,
        source: authState.source,
        currentPlan: authState.effectivePlan,
        isSignedIn: true,
        attemptId,
      });
    } catch {
      // Never block Clerk's interactive PricingTable
    }
  }, []);

  const tableState = resolvePricingTableState({
    authLoaded,
    isSignedIn,
    userId,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
  });

  if (tableState.kind === "loading") {
    return <PricingTableSkeleton />;
  }

  if (tableState.kind === "legacy_plan") {
    return <LegacySubscriptionNoticeCard legacyPlan={tableState.legacyPlan} />;
  }

  return (
    <div onClickCapture={handleClickCapture}>
      <MemoizedClerkPricingTable redirectUrl={redirectUrl} />
    </div>
  );
}

export function PricingBottomCta() {
  const searchParams = useSearchParams();
  const legacyNoticeId = useId();
  const {
    authLoaded,
    isSignedIn,
    userId,
    isPlanLoaded,
    isLegacyPlanChecked,
    effectivePlan,
    activeLegacyPlan,
    userProfile,
  } = useEffectivePlan();
  const ctaSource = sanitizeAnalyticsSource(searchParams.get("source"), "pricing_bottom_cta");

  const ctaState = resolvePricingBottomCtaState({
    authLoaded,
    isSignedIn,
    userId,
    isPlanLoaded,
    isLegacyPlanChecked,
    effectivePlan,
    activeLegacyPlan,
    userHandle: userProfile?.handle,
  });

  const renderButtons = () => {
    switch (ctaState.kind) {
      case "signed_out":
      case "pro":
        return (
          <>
            <Button asChild size="lg">
              <Link href={ctaState.primaryHref}>
                {ctaState.primaryLabel}
                <PiArrowRightLight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/contact">Talk to Us</Link>
            </Button>
          </>
        );
      case "loading_plan":
        return (
          <>
            <Button type="button" size="lg" disabled aria-busy="true">
              Checking plan…
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/contact">Talk to Us</Link>
            </Button>
          </>
        );
      case "legacy_plan":
        return (
          <>
            <Button asChild size="lg">
              <Link href={ctaState.primaryHref} aria-describedby={legacyNoticeId}>
                {ctaState.primaryLabel}
                <PiArrowRightLight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href={ctaState.secondaryHref}>{ctaState.secondaryLabel}</Link>
            </Button>
          </>
        );
      case "upgrade":
        return (
          <>
            <TrackedCheckoutButton
              planKey="pro"
              planPeriod="annual"
              source={ctaSource}
              currentPlan={ctaState.currentPlan}
              fallbackHref="/register"
              size="lg"
              className="h-auto min-h-11 py-2.5 px-6 whitespace-normal text-center"
            >
              Upgrade to Pro ({PLAN_CATALOG.pro.price.annual} billed annually)
              <PiArrowRightLight className="ml-2 h-4 w-4 shrink-0" aria-hidden="true" />
            </TrackedCheckoutButton>
            <Button asChild variant="outline" size="lg">
              <Link href="/contact">Talk to Us</Link>
            </Button>
          </>
        );
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="flex flex-col sm:flex-row gap-4 justify-center">{renderButtons()}</div>
      <div role="status" aria-live="polite">
        {ctaState.kind === "legacy_plan" && (
          <p id={legacyNoticeId} className="mt-3 text-xs text-muted-foreground max-w-md">
            You have an active legacy subscription — contact billing support before changing plans
            to avoid overlapping subscriptions.
          </p>
        )}
      </div>
    </div>
  );
}
