"use client";

import { useCallback, useId, useState } from "react";
import Link from "next/link";
import {
  PiArrowRightLight,
  PiCalendarCheckLight,
  PiChartLineUpLight,
  PiCheckLight,
  PiGlobeLight,
  PiSparkleLight,
  PiXLight,
} from "react-icons/pi";
import { Card, CardContent } from "@/components/ui/card";
import { scrollAndFocusById } from "@/hooks/use-share-ui-helpers";
import { trackProSummaryBillingToggled } from "@/lib/analytics";
import type { PlanPeriod } from "@/lib/plans";
import {
  resolveProSummaryBillingView,
  type DashboardProUnlockSummaryState,
} from "@/lib/pro-upsell-previews";

interface DashboardProUnlockSummaryProps {
  state: Exclude<DashboardProUnlockSummaryState, { readonly kind: "hidden" }>;
  bookingsTargetId: string;
  customDomainTargetId: string;
  analyticsTargetId: string;
  onDismiss: () => void;
  /** Optional initial cadence (defaults to `"annual"`). */
  initialBillingPeriod?: PlanPeriod;
  /** Must be `true` strictly for confirmed self-serve upsell states (`shouldTrackUpsellImpression`). */
  trackingEnabled?: boolean;
}

const SUMMARY_ACTION_CLASS =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-foreground/60 bg-background px-3 py-2 text-xs font-medium text-foreground no-underline whitespace-normal text-center transition-colors hover:[filter:none] hover:bg-primary/10 hover:border-foreground/80 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card";

const SUMMARY_PRICING_CLASS =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-primary bg-primary/15 px-3 py-2 text-xs font-semibold text-foreground no-underline whitespace-normal text-center ring-1 ring-primary transition-colors hover:[filter:none] hover:bg-primary/20 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card";

const CADENCE_UNSELECTED_CLASS =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-foreground/60 bg-background px-3 py-2 text-xs font-semibold text-foreground whitespace-normal text-center tabular-nums transition-colors hover:[filter:none] hover:bg-primary/10 hover:border-foreground/80 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const CADENCE_SELECTED_CLASS =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-primary bg-primary/15 px-3 py-2 text-xs font-semibold text-foreground whitespace-normal text-center tabular-nums ring-1 ring-primary transition-colors hover:[filter:none] hover:bg-primary/20 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const CADENCE_ORDER: readonly PlanPeriod[] = ["annual", "month"] as const;

/**
 * Compact, scannable, dismissible Free/Premium -> Pro unlock summary card rendered on
 * `/[handle]/dashboard` strictly for confirmed self-serve `upsell` accounts when no other
 * primary nudge banner is active. Zero Convex egress, zero inline checkout CTAs, strictly
 * `PLAN_CATALOG`-driven Monthly-vs-Annual toggle with zero-CLS grid stacking, and 9-theme WCAG AA contrast.
 */
export function DashboardProUnlockSummary({
  state,
  bookingsTargetId,
  customDomainTargetId,
  analyticsTargetId,
  onDismiss,
  initialBillingPeriod = "annual",
  trackingEnabled = false,
}: DashboardProUnlockSummaryProps) {
  const headingId = useId();
  const [billingPeriod, setBillingPeriod] = useState<PlanPeriod>(
    () => resolveProSummaryBillingView(initialBillingPeriod).period,
  );
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  const handleJump = useCallback((e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    scrollAndFocusById(e, targetId);
  }, []);

  const handleSelectBillingPeriod = useCallback(
    (nextPeriod: PlanPeriod) => {
      if (nextPeriod === billingPeriod) return;
      setBillingPeriod(nextPeriod);
      setLiveAnnouncement(state.billingViews[nextPeriod].srAnnouncement);
      if (trackingEnabled) {
        trackProSummaryBillingToggled({
          billingInterval: nextPeriod,
          currentPlan: state.currentPlan,
          surface: "dashboard",
        });
      }
    },
    [billingPeriod, state.billingViews, state.currentPlan, trackingEnabled],
  );

  return (
    <section aria-labelledby={headingId}>
      <Card className="border-foreground/30 bg-card text-card-foreground">
        <CardContent className="p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex items-start justify-between gap-3 min-w-0">
            <div className="space-y-1 min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-foreground/40 bg-background px-2.5 py-0.5 text-xs font-semibold text-foreground">
                <PiSparkleLight
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                  focusable="false"
                />
                <span>{state.badgeLabel}</span>
              </div>
              <h2
                id={headingId}
                className="text-base sm:text-lg font-semibold text-card-foreground"
              >
                {state.heading}
              </h2>
              <p className="mb-0 text-sm text-card-foreground/85 leading-relaxed">{state.body}</p>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss Pro unlock summary"
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md border border-transparent text-card-foreground hover:[filter:none] hover:border-foreground/40 hover:bg-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <PiXLight className="h-4 w-4" aria-hidden="true" focusable="false" />
            </button>
          </div>

          {/* Full-width Monthly-vs-Annual Pro savings toggle (zero-CLS grid stacking, >=44px touch targets) */}
          <div className="rounded-lg border border-foreground/25 bg-background p-3 flex flex-col gap-2.5 min-w-0">
            <div
              role="group"
              aria-label="Pro billing cadence"
              className="grid grid-cols-2 gap-2 sm:inline-grid sm:w-auto min-w-0"
            >
              {CADENCE_ORDER.map((period) => {
                const view = state.billingViews[period];
                const isSelected = billingPeriod === period;
                return (
                  <button
                    key={period}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectBillingPeriod(period)}
                    className={isSelected ? CADENCE_SELECTED_CLASS : CADENCE_UNSELECTED_CLASS}
                  >
                    <PiCheckLight
                      className={
                        isSelected ? "h-3.5 w-3.5 shrink-0" : "h-3.5 w-3.5 shrink-0 opacity-0"
                      }
                      aria-hidden="true"
                      focusable="false"
                    />
                    <span>{view.toggleLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid items-center min-w-0" data-active-cadence={billingPeriod}>
              {CADENCE_ORDER.map((period) => {
                const view = state.billingViews[period];
                const isActive = billingPeriod === period;
                return (
                  <p
                    key={period}
                    aria-hidden={!isActive}
                    className={`col-start-1 row-start-1 min-w-0 mb-0 text-xs leading-relaxed text-foreground tabular-nums ${
                      isActive ? "" : "invisible pointer-events-none select-none"
                    }`}
                  >
                    <strong className="font-semibold text-foreground">{view.priceDisplay}</strong>{" "}
                    {view.detailText}
                  </p>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 min-w-0">
            <a
              href={`#${bookingsTargetId}`}
              onClick={(e) => handleJump(e, bookingsTargetId)}
              className={SUMMARY_ACTION_CLASS}
            >
              <PiCalendarCheckLight
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
                focusable="false"
              />
              <span>Preview Bookings</span>
            </a>
            <a
              href={`#${customDomainTargetId}`}
              onClick={(e) => handleJump(e, customDomainTargetId)}
              className={SUMMARY_ACTION_CLASS}
            >
              <PiGlobeLight className="h-4 w-4 shrink-0" aria-hidden="true" focusable="false" />
              <span>Preview Custom Domain</span>
            </a>
            <a
              href={`#${analyticsTargetId}`}
              onClick={(e) => handleJump(e, analyticsTargetId)}
              className={SUMMARY_ACTION_CLASS}
            >
              <PiChartLineUpLight
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
                focusable="false"
              />
              <span>Preview 30-Day Analytics</span>
            </a>
            <Link href={state.pricingHref} className={SUMMARY_PRICING_CLASS}>
              <span>Compare Pro Plans</span>
              <PiArrowRightLight
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
                focusable="false"
              />
            </Link>
          </div>

          <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
            {liveAnnouncement}
          </span>
        </CardContent>
      </Card>
    </section>
  );
}
