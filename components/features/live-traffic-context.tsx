"use client";

import { PiCursorClickLight, PiEyeLight } from "react-icons/pi";

interface LiveTrafficContextProps {
  pageViews: number;
  linkClicks: number;
  compact?: boolean;
}

/**
 * Plan-neutral, price-free live 30-day traffic strip rendered inside locked Pro Analytics
 * and Bookings upsell cards so Free owners see their live Page Views and Link Clicks in context.
 */
export function LiveTrafficContext({
  pageViews,
  linkClicks,
  compact = false,
}: LiveTrafficContextProps) {
  if (compact) {
    return (
      <div
        className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-md border border-border/70 bg-muted/50 px-3 py-2 text-xs text-card-foreground"
        aria-label="Live traffic totals for the last 30 days"
      >
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <PiEyeLight
            className="h-3.5 w-3.5 text-muted-foreground"
            aria-hidden="true"
            focusable="false"
          />
          <strong className="font-semibold">{pageViews.toLocaleString()}</strong>
          <span className="text-muted-foreground">
            {pageViews === 1 ? "page view" : "page views"}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <PiCursorClickLight
            className="h-3.5 w-3.5 text-muted-foreground"
            aria-hidden="true"
            focusable="false"
          />
          <strong className="font-semibold">{linkClicks.toLocaleString()}</strong>
          <span className="text-muted-foreground">
            {linkClicks === 1 ? "link click" : "link clicks"}
          </span>
        </span>
        <span className="text-muted-foreground">Last 30 days</span>
      </div>
    );
  }

  return (
    <dl
      className="grid grid-cols-2 gap-3 rounded-lg border border-border/70 bg-muted/50 p-3 text-card-foreground"
      aria-label="Live traffic totals for the last 30 days"
    >
      <div className="space-y-0.5">
        <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <PiEyeLight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" focusable="false" />
          <span>Page Views (30d)</span>
        </dt>
        <dd className="text-lg font-bold tabular-nums">{pageViews.toLocaleString()}</dd>
      </div>
      <div className="space-y-0.5">
        <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <PiCursorClickLight
            className="h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
            focusable="false"
          />
          <span>Link Clicks (30d)</span>
        </dt>
        <dd className="text-lg font-bold tabular-nums">{linkClicks.toLocaleString()}</dd>
      </div>
    </dl>
  );
}
