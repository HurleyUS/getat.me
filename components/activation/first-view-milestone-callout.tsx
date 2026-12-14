"use client";

import { useCallback, useId } from "react";
import {
  PiArrowRightLight,
  PiCalendarCheckLight,
  PiChartLineUpLight,
  PiSparkleLight,
  PiXLight,
} from "react-icons/pi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { scrollAndFocusById } from "@/hooks/use-share-ui-helpers";
import { useViewportImpression } from "@/hooks/use-viewport-impression";
import { trackFirstViewMilestoneClicked, trackFirstViewMilestoneViewed } from "@/lib/analytics";
import type { FirstViewMilestoneState, FirstViewMilestoneTarget } from "@/lib/first-view-milestone";
import type { PlanTier } from "@/lib/plans";

interface FirstViewMilestoneCalloutProps {
  state: Exclude<FirstViewMilestoneState, { readonly kind: "hidden" }>;
  userId?: string | null;
  isSignedIn: boolean;
  effectivePlan: PlanTier;
  isPlanLoaded: boolean;
  isLegacyPlanChecked: boolean;
  activeLegacyPlan?: string | null;
  hasUnlimitedLinks?: boolean;
  bookingsTargetId: string;
  analyticsTargetId: string;
  onDismiss: () => void;
}

function MilestoneJumpActions({
  bookingsTargetId,
  analyticsTargetId,
  onJumpClick,
}: {
  bookingsTargetId: string;
  analyticsTargetId: string;
  onJumpClick: (
    e: React.MouseEvent<HTMLAnchorElement>,
    target: FirstViewMilestoneTarget,
    targetId: string,
  ) => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
      <Button
        asChild
        variant="outline"
        size="sm"
        className="h-auto min-h-11 sm:min-h-10 py-2 whitespace-normal text-center"
      >
        <a
          href={`#${bookingsTargetId}`}
          onClick={(e) => onJumpClick(e, "bookings", bookingsTargetId)}
          className="inline-flex items-center justify-center gap-1.5 font-medium"
        >
          <PiCalendarCheckLight
            className="h-4 w-4 shrink-0 text-primary"
            aria-hidden="true"
            focusable="false"
          />
          <span>Preview Bookings</span>
          <PiArrowRightLight
            className="h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
            focusable="false"
          />
        </a>
      </Button>
      <Button
        asChild
        variant="outline"
        size="sm"
        className="h-auto min-h-11 sm:min-h-10 py-2 whitespace-normal text-center"
      >
        <a
          href={`#${analyticsTargetId}`}
          onClick={(e) => onJumpClick(e, "analytics", analyticsTargetId)}
          className="inline-flex items-center justify-center gap-1.5 font-medium"
        >
          <PiChartLineUpLight
            className="h-4 w-4 shrink-0 text-primary"
            aria-hidden="true"
            focusable="false"
          />
          <span>Preview 30-Day Analytics</span>
          <PiArrowRightLight
            className="h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
            focusable="false"
          />
        </a>
      </Button>
    </div>
  );
}

function resolveMilestoneCopy(
  state: Exclude<FirstViewMilestoneState, { readonly kind: "hidden" }>,
) {
  return {
    badgeLabel: state.isExactFirstView ? "First-view milestone" : "Visitor milestone",
    headingText: state.isExactFirstView
      ? "Your page hit its first view"
      : "Visitors are landing on your page",
    viewsUnit: state.pageViews === 1 ? "page view" : "page views",
    clicksUnit: state.linkClicks === 1 ? "link click" : "link clicks",
    hasClicks: state.linkClicks > 0,
  };
}

/**
 * Compact, dismissible milestone callout shown on `/[handle]/dashboard` for Free owners once
 * 30-day `pageViews >= 1`, positioned directly below Performance Overview and above the Pro
 * Bookings and 30-Day Analytics upsells.
 */
export function FirstViewMilestoneCallout({
  state,
  userId,
  isSignedIn,
  effectivePlan,
  isPlanLoaded,
  isLegacyPlanChecked,
  activeLegacyPlan = null,
  hasUnlimitedLinks = false,
  bookingsTargetId,
  analyticsTargetId,
  onDismiss,
}: FirstViewMilestoneCalloutProps) {
  const headingId = useId();
  const baseTracking = {
    isOwner: true,
    userId,
    isSignedIn,
    effectivePlan,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    hasUnlimitedLinks,
    pageViews: state.pageViews,
    linkClicks: state.linkClicks,
    linkCount: state.linkCount,
  };

  const handleViewed = useCallback(() => {
    trackFirstViewMilestoneViewed(baseTracking);
  }, [
    activeLegacyPlan,
    effectivePlan,
    hasUnlimitedLinks,
    isLegacyPlanChecked,
    isPlanLoaded,
    isSignedIn,
    state.linkClicks,
    state.linkCount,
    state.pageViews,
    userId,
  ]);

  const impressionRef = useViewportImpression<HTMLElement>(true, handleViewed);

  const handleJumpClick = useCallback(
    (
      e: React.MouseEvent<HTMLAnchorElement>,
      target: FirstViewMilestoneTarget,
      targetId: string,
    ) => {
      trackFirstViewMilestoneClicked({ ...baseTracking, target });
      scrollAndFocusById(e, targetId);
    },
    [
      activeLegacyPlan,
      effectivePlan,
      hasUnlimitedLinks,
      isLegacyPlanChecked,
      isPlanLoaded,
      isSignedIn,
      state.linkClicks,
      state.linkCount,
      state.pageViews,
      userId,
    ],
  );

  const copy = resolveMilestoneCopy(state);

  return (
    <section ref={impressionRef} aria-labelledby={headingId}>
      <Card className="border-emerald-500/40 bg-card overflow-hidden">
        <CardContent className="p-4 sm:p-5 bg-emerald-500/5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <PiSparkleLight className="h-4 w-4 shrink-0" aria-hidden="true" focusable="false" />
                <span>{copy.badgeLabel}</span>
              </div>
              <h2
                id={headingId}
                className="text-base sm:text-lg font-semibold text-card-foreground"
              >
                {copy.headingText}
              </h2>
              <p className="text-sm text-muted-foreground">
                You&apos;ve received{" "}
                <strong className="font-semibold text-foreground tabular-nums">
                  {state.pageViews.toLocaleString()}
                </strong>{" "}
                {copy.viewsUnit}
                {copy.hasClicks && (
                  <>
                    {" "}
                    and{" "}
                    <strong className="font-semibold text-foreground tabular-nums">
                      {state.linkClicks.toLocaleString()}
                    </strong>{" "}
                    {copy.clicksUnit}
                  </>
                )}{" "}
                in the last 30 days. Turn that attention into bookings or explore 30-day trends on
                Pro below.
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onDismiss}
              aria-label="Dismiss first-view milestone callout"
              className="min-h-11 min-w-11 sm:min-h-10 sm:min-w-10 shrink-0 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
            >
              <PiXLight className="h-4 w-4" aria-hidden="true" focusable="false" />
            </Button>
          </div>

          <MilestoneJumpActions
            bookingsTargetId={bookingsTargetId}
            analyticsTargetId={analyticsTargetId}
            onJumpClick={handleJumpClick}
          />
        </CardContent>
      </Card>
    </section>
  );
}
