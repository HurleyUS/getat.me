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
import {
  trackProfileTractionPromptClicked,
  trackProfileTractionPromptDismissed,
  trackProfileTractionPromptViewed,
} from "@/lib/analytics";
import type { PlanTier } from "@/lib/plans";
import type {
  ProfileTractionPromptState,
  ProfileTractionPromptTarget,
} from "@/lib/profile-traction-prompt";

interface ProfileTractionPromptProps {
  state: Exclude<ProfileTractionPromptState, { readonly kind: "hidden" }>;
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

function renderTrafficSummary(pageViews: number, linkClicks: number) {
  const viewsUnit = pageViews === 1 ? "page view" : "page views";
  const clicksUnit = linkClicks === 1 ? "link click" : "link clicks";

  if (pageViews > 0 && linkClicks > 0) {
    return (
      <>
        Your page has{" "}
        <strong className="font-semibold text-card-foreground tabular-nums">
          {pageViews.toLocaleString()}
        </strong>{" "}
        {viewsUnit} and{" "}
        <strong className="font-semibold text-card-foreground tabular-nums">
          {linkClicks.toLocaleString()}
        </strong>{" "}
        {clicksUnit} in the last 30 days. Turn that attention into bookings or explore 30-day trends
        on Pro below.
      </>
    );
  }

  if (pageViews > 0) {
    return (
      <>
        Your page has{" "}
        <strong className="font-semibold text-card-foreground tabular-nums">
          {pageViews.toLocaleString()}
        </strong>{" "}
        {viewsUnit} in the last 30 days. Let visitors book time with you or unlock 30-day trends on
        Pro below.
      </>
    );
  }

  return (
    <>
      Visitors have clicked your links{" "}
      <strong className="font-semibold text-card-foreground tabular-nums">
        {linkClicks.toLocaleString()}
      </strong>{" "}
      {linkClicks === 1 ? "time" : "times"} in the last 30 days. Turn those clicks into bookings or
      unlock 30-day trends on Pro below.
    </>
  );
}

/**
 * Lightweight, dismissible contextual prompt rendered ONLY for the signed-in Free owner
 * on `/[handle]` once live 30-day traffic reaches `pageViews >= 5` or `linkClicks >= 1`
 * (and `linkCount >= 1`). Uses theme-safe high-contrast tokens across all 9 profile themes,
 * zero price literals, and jump links to the existing `#bookings` and `#analytics` Pro gates.
 */
export function ProfileTractionPrompt({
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
}: ProfileTractionPromptProps) {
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
    trackProfileTractionPromptViewed(baseTracking);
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
      target: ProfileTractionPromptTarget,
      targetId: string,
    ) => {
      trackProfileTractionPromptClicked({ ...baseTracking, target });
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

  const handleDismiss = useCallback(() => {
    trackProfileTractionPromptDismissed(baseTracking);
    onDismiss();
  }, [
    activeLegacyPlan,
    effectivePlan,
    hasUnlimitedLinks,
    isLegacyPlanChecked,
    isPlanLoaded,
    isSignedIn,
    onDismiss,
    state.linkClicks,
    state.linkCount,
    state.pageViews,
    userId,
  ]);

  return (
    <section ref={impressionRef} aria-labelledby={headingId}>
      <Card className="border-emerald-500/40 bg-card text-card-foreground overflow-hidden">
        <CardContent className="p-4 sm:p-5 bg-emerald-500/5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                <PiSparkleLight className="h-4 w-4 shrink-0" aria-hidden="true" focusable="false" />
                <span>Your page is getting traction</span>
              </div>
              <h2
                id={headingId}
                className="text-base sm:text-lg font-semibold text-card-foreground"
              >
                Ready to convert visitors on Pro?
              </h2>
              <p className="text-sm text-card-foreground/90">
                {renderTrafficSummary(state.pageViews, state.linkClicks)}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleDismiss}
              aria-label="Dismiss profile traction prompt"
              className="min-h-11 min-w-11 shrink-0 text-card-foreground/85 hover:text-card-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <PiXLight className="h-4 w-4" aria-hidden="true" focusable="false" />
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-auto min-h-11 py-2 whitespace-normal text-center text-card-foreground border-border hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <a
                href={`#${bookingsTargetId}`}
                onClick={(e) => handleJumpClick(e, "bookings", bookingsTargetId)}
                className="inline-flex items-center justify-center gap-1.5 font-medium"
              >
                <PiCalendarCheckLight
                  className="h-4 w-4 shrink-0 text-emerald-300"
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
              className="h-auto min-h-11 py-2 whitespace-normal text-center text-card-foreground border-border hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <a
                href={`#${analyticsTargetId}`}
                onClick={(e) => handleJumpClick(e, "analytics", analyticsTargetId)}
                className="inline-flex items-center justify-center gap-1.5 font-medium"
              >
                <PiChartLineUpLight
                  className="h-4 w-4 shrink-0 text-emerald-300"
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
        </CardContent>
      </Card>
    </section>
  );
}
