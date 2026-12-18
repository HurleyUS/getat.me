"use client";

import { useRef, useState } from "react";
import {
  PiCalendarCheckLight,
  PiChartLineUpLight,
  PiCheckLight,
  PiClockLight,
} from "react-icons/pi";
import { trackProPreviewInteracted } from "@/lib/analytics";
import type { PaidPlanKey, PlanTier } from "@/lib/plans";
import {
  ANALYTICS_PREVIEW_VIEWS,
  BOOKING_PREVIEW_DAYS,
  PRO_PREVIEW_LABEL,
  buildProPreviewValueStrip,
  formatPreviewProfilePath,
  getAnalyticsPreviewView,
  getBookingPreviewDay,
  type AnalyticsPreviewViewId,
  type BookingPreviewDayId,
  type ProPreviewSurface,
} from "@/lib/pro-upsell-previews";

interface SharedProPreviewProps {
  surface: ProPreviewSurface;
  currentPlan: PlanTier;
  isLegacyPlan: boolean;
  legacyPlan?: PaidPlanKey | null;
  /** Must be `true` strictly for confirmed self-serve upsell states (`shouldTrackUpsellImpression`). */
  trackingEnabled?: boolean;
}

interface BookingProPreviewProps extends SharedProPreviewProps {
  handle?: string | null;
}

type AnalyticsProPreviewProps = SharedProPreviewProps;

const UNSELECTED_TOGGLE_CLASS =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-foreground/60 bg-card px-2.5 py-2 text-xs font-medium text-card-foreground whitespace-normal text-center transition-colors hover:[filter:none] hover:bg-primary/10 hover:border-foreground/80 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const SELECTED_TOGGLE_CLASS =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-primary bg-primary/15 px-2.5 py-2 text-xs font-semibold text-foreground whitespace-normal text-center ring-1 ring-primary transition-colors hover:[filter:none] hover:bg-primary/20 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function PreviewValueStrip({
  currentPlan,
  isLegacyPlan,
  legacyPlan = null,
}: {
  currentPlan: PlanTier;
  isLegacyPlan: boolean;
  legacyPlan?: PaidPlanKey | null;
}) {
  const strip = buildProPreviewValueStrip({ currentPlan, isLegacyPlan, legacyPlan });

  return (
    <div className="flex flex-col gap-1.5 border-t border-foreground/20 pt-2.5 text-xs text-foreground min-w-0">
      <div className="flex flex-col gap-1">
        <p className="mb-0 leading-snug text-foreground/85">
          <strong className="font-semibold text-foreground">{strip.currentTierLabel}:</strong>{" "}
          {strip.currentSummary}
        </p>
        <p className="mb-0 leading-snug text-foreground/85">
          <strong className="font-semibold text-foreground">{strip.proLabel}:</strong>{" "}
          {strip.proSummary}
        </p>
      </div>
      {strip.priceSummary && (
        <p className="mb-0 leading-snug text-foreground">
          <strong className="font-semibold text-foreground">{strip.priceSummary}</strong>
          {strip.savingsLabel ? ` — ${strip.savingsLabel}` : ""}
        </p>
      )}
    </div>
  );
}

/**
 * Interactive, zero-Convex-egress Booking preview rendered inside locked Pro Bookings gates.
 * Uses pure local state, WCAG AA contrast across all 9 themes, >=44px touch targets,
 * truthful `"Example Pro preview"` labeling, and zero-PII closed-allowlist telemetry.
 */
export function BookingProPreview({
  surface,
  currentPlan,
  isLegacyPlan,
  legacyPlan = null,
  trackingEnabled = false,
  handle,
}: BookingProPreviewProps) {
  const [selectedDayId, setSelectedDayId] = useState<BookingPreviewDayId>(
    BOOKING_PREVIEW_DAYS[0]!.id,
  );
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number>(0);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const hasTrackedRef = useRef(false);

  const activeDay = getBookingPreviewDay(selectedDayId);
  const safeSlotIndex =
    selectedSlotIndex >= 0 && selectedSlotIndex < activeDay.slots.length ? selectedSlotIndex : 0;
  const activeSlot = activeDay.slots[safeSlotIndex] ?? activeDay.slots[0]!;
  const profilePath = formatPreviewProfilePath(handle);

  const trackOnce = () => {
    if (!trackingEnabled || hasTrackedRef.current) return;
    hasTrackedRef.current = true;
    trackProPreviewInteracted({ preview: "bookings", surface });
  };

  const handleSelectDay = (dayId: BookingPreviewDayId) => {
    if (dayId === selectedDayId) return;
    const nextDay = getBookingPreviewDay(dayId);
    const nextSlot = nextDay.slots[safeSlotIndex] ?? nextDay.slots[0]!;
    setSelectedDayId(dayId);
    setLiveAnnouncement(
      `Previewing ${nextDay.fullLabel} at ${nextSlot} (30-minute sample slot on ${profilePath}).`,
    );
    trackOnce();
  };

  const handleSelectSlot = (slotIndex: number) => {
    if (slotIndex === safeSlotIndex) return;
    const nextSlot = activeDay.slots[slotIndex] ?? activeDay.slots[0]!;
    setSelectedSlotIndex(slotIndex);
    setLiveAnnouncement(
      `Previewing ${activeDay.fullLabel} at ${nextSlot} (30-minute sample slot on ${profilePath}).`,
    );
    trackOnce();
  };

  return (
    <div className="rounded-lg border border-foreground/30 bg-background text-foreground p-3 sm:p-4 flex flex-col gap-3 min-w-0 max-w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-foreground/40 bg-card px-2.5 py-0.5 text-xs font-semibold text-card-foreground">
          <PiCalendarCheckLight
            className="h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
            focusable="false"
          />
          <span>{PRO_PREVIEW_LABEL}</span>
        </span>
        <span className="text-xs text-foreground/85 min-w-0 [overflow-wrap:anywhere]">
          Mon–Fri, 9:00 AM–5:00 PM · 30-min slots
        </span>
      </div>

      <p className="mb-0 text-xs text-foreground/85 leading-relaxed">
        Sample visitor booking view — not real appointments. Visitors pick a weekday 30-minute slot
        directly on{" "}
        <strong className="font-semibold text-foreground [overflow-wrap:anywhere]">
          {profilePath}
        </strong>
        .
      </p>

      <div className="flex flex-col gap-2 min-w-0">
        <span className="text-xs font-semibold text-foreground">1. Try a sample weekday</span>
        <div
          role="group"
          aria-label="Example booking weekday"
          className="grid grid-cols-3 gap-2 min-w-0"
        >
          {BOOKING_PREVIEW_DAYS.map((day) => {
            const isSelected = day.id === selectedDayId;
            return (
              <button
                key={day.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectDay(day.id)}
                className={isSelected ? SELECTED_TOGGLE_CLASS : UNSELECTED_TOGGLE_CLASS}
              >
                <PiCheckLight
                  className={isSelected ? "h-3.5 w-3.5 shrink-0" : "h-3.5 w-3.5 shrink-0 opacity-0"}
                  aria-hidden="true"
                  focusable="false"
                />
                <span>{day.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2 min-w-0">
        <span className="text-xs font-semibold text-foreground">
          2. Try a 30-minute time slot ({activeDay.fullLabel})
        </span>
        <div
          role="group"
          aria-label="Example 30-minute booking slot"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2 min-w-0"
        >
          {activeDay.slots.map((slot, index) => {
            const isSelected = index === safeSlotIndex;
            return (
              <button
                key={`${activeDay.id}-${slot}`}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectSlot(index)}
                className={isSelected ? SELECTED_TOGGLE_CLASS : UNSELECTED_TOGGLE_CLASS}
              >
                <PiCheckLight
                  className={isSelected ? "h-3.5 w-3.5 shrink-0" : "h-3.5 w-3.5 shrink-0 opacity-0"}
                  aria-hidden="true"
                  focusable="false"
                />
                <PiClockLight
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                  focusable="false"
                />
                <span className="tabular-nums">{slot}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-md border border-foreground/25 bg-card p-3 flex flex-col gap-1 text-xs text-card-foreground min-w-0">
        <p className="mb-0 font-semibold text-card-foreground tabular-nums">
          Selected sample: {activeDay.fullLabel} at {activeSlot} (30 min)
        </p>
        <p className="mb-0 text-card-foreground/85 leading-relaxed">
          Visitors submit their Name, Email, and optional Phone or Message — then you download{" "}
          <strong className="font-semibold text-card-foreground">.ics</strong> calendar invites or
          send reschedule and cancel emails from your Appointments table.
        </p>
      </div>

      <PreviewValueStrip
        currentPlan={currentPlan}
        isLegacyPlan={isLegacyPlan}
        legacyPlan={legacyPlan}
      />

      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </span>
    </div>
  );
}

/**
 * Interactive, zero-Convex-egress 14-day Analytics preview rendered inside locked Pro Analytics gates.
 * Uses pure local state, WCAG AA contrast across all 9 themes, full-opacity sparkline bars,
 * >=44px touch targets, truthful `"Example Pro preview"` labeling, and zero-PII telemetry.
 */
export function AnalyticsProPreview({
  surface,
  currentPlan,
  isLegacyPlan,
  legacyPlan = null,
  trackingEnabled = false,
}: AnalyticsProPreviewProps) {
  const [selectedViewId, setSelectedViewId] = useState<AnalyticsPreviewViewId>(
    ANALYTICS_PREVIEW_VIEWS[0]!.id,
  );
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const hasTrackedRef = useRef(false);

  const activeView = getAnalyticsPreviewView(selectedViewId);
  const maxBar = Math.max(...activeView.bars, 1);

  const handleSelectView = (viewId: AnalyticsPreviewViewId) => {
    if (viewId === selectedViewId) return;
    const nextView = getAnalyticsPreviewView(viewId);
    setSelectedViewId(viewId);
    setLiveAnnouncement(nextView.srSummary);
    if (trackingEnabled && !hasTrackedRef.current) {
      hasTrackedRef.current = true;
      trackProPreviewInteracted({ preview: "analytics", surface });
    }
  };

  return (
    <div className="rounded-lg border border-foreground/30 bg-background text-foreground p-3 sm:p-4 flex flex-col gap-3 min-w-0 max-w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-foreground/40 bg-card px-2.5 py-0.5 text-xs font-semibold text-card-foreground">
          <PiChartLineUpLight
            className="h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
            focusable="false"
          />
          <span>{PRO_PREVIEW_LABEL}</span>
        </span>
        <span className="text-xs text-foreground/85">Sample data — not your live traffic</span>
      </div>

      <div
        role="group"
        aria-label="Example analytics metric view"
        className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0"
      >
        {ANALYTICS_PREVIEW_VIEWS.map((view) => {
          const isSelected = view.id === selectedViewId;
          return (
            <button
              key={view.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => handleSelectView(view.id)}
              className={isSelected ? SELECTED_TOGGLE_CLASS : UNSELECTED_TOGGLE_CLASS}
            >
              <PiCheckLight
                className={isSelected ? "h-3.5 w-3.5 shrink-0" : "h-3.5 w-3.5 shrink-0 opacity-0"}
                aria-hidden="true"
                focusable="false"
              />
              <span>{view.label}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-md border border-foreground/25 bg-card p-3 flex flex-col gap-2.5 min-w-0">
        <div className="flex items-center justify-between gap-2 text-xs text-card-foreground/85 min-w-0">
          <span className="font-medium text-card-foreground truncate">
            14-day daily sparkline ({activeView.label})
          </span>
          <span className="shrink-0">Sample</span>
        </div>

        <div className="flex items-end gap-1 h-16 w-full min-w-0" aria-hidden="true">
          {activeView.bars.map((value, index) => (
            <div
              key={index}
              className="flex-1 min-w-0 rounded-t bg-primary transition-all"
              style={{ height: `${Math.max(Math.round((value / maxBar) * 100), 10)}%` }}
            />
          ))}
        </div>
        <span className="sr-only">{activeView.srSummary}</span>

        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-2 min-w-0">
          {activeView.metrics.map((metric, index) => (
            <div
              key={metric.label}
              className={`rounded-md border border-foreground/20 bg-background px-2.5 py-2 min-w-0 ${
                index === 2 ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <dt className="text-xs font-medium text-foreground/85 truncate">{metric.label}</dt>
              <dd className="mt-0.5 text-base font-bold text-foreground tabular-nums">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <PreviewValueStrip
        currentPlan={currentPlan}
        isLegacyPlan={isLegacyPlan}
        legacyPlan={legacyPlan}
      />

      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </span>
    </div>
  );
}
