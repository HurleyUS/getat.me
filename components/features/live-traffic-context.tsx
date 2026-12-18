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
        className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-md border border-foreground/25 bg-background px-3 py-2 text-xs text-foreground"
        aria-label="Live traffic totals for the last 30 days"
      >
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <PiEyeLight
            className="h-3.5 w-3.5 text-foreground/85"
            aria-hidden="true"
            focusable="false"
          />
          <strong className="font-semibold text-foreground">{pageViews.toLocaleString()}</strong>
          <span className="text-foreground/85">{pageViews === 1 ? "page view" : "page views"}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <PiCursorClickLight
            className="h-3.5 w-3.5 text-foreground/85"
            aria-hidden="true"
            focusable="false"
          />
          <strong className="font-semibold text-foreground">{linkClicks.toLocaleString()}</strong>
          <span className="text-foreground/85">
            {linkClicks === 1 ? "link click" : "link clicks"}
          </span>
        </span>
        <span className="text-foreground/85">Last 30 days</span>
      </div>
    );
  }

  return (
    <dl
      className="grid grid-cols-2 gap-3 rounded-lg border border-foreground/25 bg-background p-3 text-foreground"
      aria-label="Live traffic totals for the last 30 days"
    >
      <div className="space-y-0.5 min-w-0">
        <dt className="flex items-center gap-1.5 text-xs font-medium text-foreground/85">
          <PiEyeLight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" focusable="false" />
          <span>Page Views (30d)</span>
        </dt>
        <dd className="text-lg font-bold text-foreground tabular-nums">
          {pageViews.toLocaleString()}
        </dd>
      </div>
      <div className="space-y-0.5 min-w-0">
        <dt className="flex items-center gap-1.5 text-xs font-medium text-foreground/85">
          <PiCursorClickLight
            className="h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
            focusable="false"
          />
          <span>Link Clicks (30d)</span>
        </dt>
        <dd className="text-lg font-bold text-foreground tabular-nums">
          {linkClicks.toLocaleString()}
        </dd>
      </div>
    </dl>
  );
}
