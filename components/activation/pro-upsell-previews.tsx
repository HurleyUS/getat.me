"use client";

import { useRef, useState } from "react";
import {
  PiCalendarCheckLight,
  PiChartLineUpLight,
  PiChatCircleLight,
  PiCheckLight,
  PiClockLight,
  PiGlobeLight,
  PiShieldCheckLight,
  PiStarFill,
  PiStarLight,
} from "react-icons/pi";
import { trackProPreviewInteracted } from "@/lib/analytics";
import type { PaidPlanKey, PlanTier } from "@/lib/plans";
import {
  ANALYTICS_PREVIEW_VIEWS,
  BOOKING_PREVIEW_DAYS,
  CUSTOM_DOMAIN_PREVIEW_STATES,
  MESSAGING_PREVIEW_VIEWS,
  PRO_PREVIEW_LABEL,
  SOCIAL_PROOF_PREVIEW_VIEWS,
  buildProPreviewValueStrip,
  formatPreviewProfilePath,
  getAnalyticsPreviewView,
  getBookingPreviewDay,
  getCustomDomainPreviewState,
  getMessagingPreviewView,
  getSocialProofPreviewView,
  type AnalyticsPreviewViewId,
  type BookingPreviewDayId,
  type CustomDomainPreviewStateId,
  type MessagingPreviewViewId,
  type ProPreviewSurface,
  type SocialProofPreviewViewId,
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

interface CustomDomainProPreviewProps extends SharedProPreviewProps {
  handle?: string | null;
  compact?: boolean;
}

interface MessagingProPreviewProps extends SharedProPreviewProps {
  handle?: string | null;
  compact?: boolean;
}

interface SocialProofProPreviewProps extends SharedProPreviewProps {
  compact?: boolean;
}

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

/**
 * Interactive, zero-Convex-egress Custom Domain concierge DNS & SSL preview rendered inside
 * locked `CustomDomainCard` upsell surfaces. Strictly illustrative — never implies live DNS
 * records or real SSL status, never reads user form input, and omits `PreviewValueStrip` when
 * `compact={true}` so narrow sidebar columns (`lg:col-span-3`) stay uncluttered.
 */
export function CustomDomainProPreview({
  surface,
  currentPlan,
  isLegacyPlan,
  legacyPlan = null,
  trackingEnabled = false,
  handle,
  compact = false,
}: CustomDomainProPreviewProps) {
  const [selectedStateId, setSelectedStateId] = useState<CustomDomainPreviewStateId>(
    CUSTOM_DOMAIN_PREVIEW_STATES[0]!.id,
  );
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const hasTrackedRef = useRef(false);

  const activeState = getCustomDomainPreviewState(selectedStateId);
  const profilePath = formatPreviewProfilePath(handle);

  const handleSelectState = (stateId: CustomDomainPreviewStateId) => {
    if (stateId === selectedStateId) return;
    const nextState = getCustomDomainPreviewState(stateId);
    setSelectedStateId(stateId);
    setLiveAnnouncement(nextState.srSummary);
    if (trackingEnabled && !hasTrackedRef.current) {
      hasTrackedRef.current = true;
      trackProPreviewInteracted({ preview: "custom_domain", surface });
    }
  };

  return (
    <div
      className={`rounded-lg border border-foreground/30 bg-background text-foreground flex flex-col gap-3 min-w-0 max-w-full ${
        compact ? "p-3" : "p-3 sm:p-4"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-foreground/40 bg-card px-2.5 py-0.5 text-xs font-semibold text-card-foreground">
          <PiGlobeLight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" focusable="false" />
          <span>{PRO_PREVIEW_LABEL}</span>
        </span>
        <span className="text-xs text-foreground/85 min-w-0 [overflow-wrap:anywhere]">
          Illustrative only · Concierge DNS
        </span>
      </div>

      <p className="mb-0 text-xs text-foreground/85 leading-relaxed min-w-0 [overflow-wrap:anywhere]">
        {activeState.disclaimer} Connects to{" "}
        <strong className="font-semibold text-foreground [overflow-wrap:anywhere]">
          {profilePath}
        </strong>
        .
      </p>

      <div
        role="group"
        aria-label="Example custom domain setup state"
        className={`grid gap-2 min-w-0 ${compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}
      >
        {CUSTOM_DOMAIN_PREVIEW_STATES.map((state) => {
          const isSelected = state.id === selectedStateId;
          return (
            <button
              key={state.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => handleSelectState(state.id)}
              className={isSelected ? SELECTED_TOGGLE_CLASS : UNSELECTED_TOGGLE_CLASS}
            >
              <PiCheckLight
                className={isSelected ? "h-3.5 w-3.5 shrink-0" : "h-3.5 w-3.5 shrink-0 opacity-0"}
                aria-hidden="true"
                focusable="false"
              />
              <span>{state.label}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-md border border-foreground/25 bg-card p-3 flex flex-col gap-2 text-xs text-card-foreground min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-1.5 min-w-0">
          <span className="font-semibold text-card-foreground min-w-0 [overflow-wrap:anywhere]">
            {activeState.headline}
          </span>
          <span className="inline-flex max-w-full min-w-0 items-center gap-1 rounded-full border border-foreground/40 bg-background px-2 py-0.5 text-xs font-semibold text-foreground">
            <PiShieldCheckLight
              className="h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
              focusable="false"
            />
            <span className="min-w-0 [overflow-wrap:anywhere]">{activeState.statusBadge}</span>
          </span>
        </div>

        <dl
          className={`grid gap-2 min-w-0 ${compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-3"}`}
        >
          {activeState.records.map((record) => (
            <div
              key={record.label}
              className="rounded-md border border-foreground/20 bg-background px-2.5 py-2 min-w-0"
            >
              <dt className="text-xs font-medium text-foreground/85">{record.label}</dt>
              <dd className="mt-0.5 text-xs font-semibold text-foreground [overflow-wrap:anywhere]">
                {record.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {!compact && (
        <PreviewValueStrip
          currentPlan={currentPlan}
          isLegacyPlan={isLegacyPlan}
          legacyPlan={legacyPlan}
        />
      )}

      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </span>
    </div>
  );
}

/**
 * Interactive, zero-Convex-egress Live Messaging preview rendered strictly inside the owner-only
 * `#messages` Pro gate (`MessageThreads`). Previews both the visitor chat experience and the
 * owner inbox without ever mounting upsells inside visitor-only `LiveChatWidget`.
 */
export function MessagingProPreview({
  surface,
  currentPlan,
  isLegacyPlan,
  legacyPlan = null,
  trackingEnabled = false,
  handle,
  compact = false,
}: MessagingProPreviewProps) {
  const [selectedViewId, setSelectedViewId] = useState<MessagingPreviewViewId>(
    MESSAGING_PREVIEW_VIEWS[0]!.id,
  );
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const hasTrackedRef = useRef(false);

  const activeView = getMessagingPreviewView(selectedViewId);
  const profilePath = formatPreviewProfilePath(handle);

  const handleSelectView = (viewId: MessagingPreviewViewId) => {
    if (viewId === selectedViewId) return;
    const nextView = getMessagingPreviewView(viewId);
    setSelectedViewId(viewId);
    setLiveAnnouncement(nextView.srSummary);
    if (trackingEnabled && !hasTrackedRef.current) {
      hasTrackedRef.current = true;
      trackProPreviewInteracted({ preview: "messaging", surface });
    }
  };

  return (
    <div className="rounded-lg border border-foreground/30 bg-background text-foreground p-3 sm:p-4 flex flex-col gap-3 min-w-0 max-w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-foreground/40 bg-card px-2.5 py-0.5 text-xs font-semibold text-card-foreground">
          <PiChatCircleLight
            className="h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
            focusable="false"
          />
          <span>{PRO_PREVIEW_LABEL}</span>
        </span>
        <span className="text-xs text-foreground/85 min-w-0 [overflow-wrap:anywhere]">
          {activeView.disclaimer}
        </span>
      </div>

      <p className="mb-0 text-xs text-foreground/85 leading-relaxed min-w-0 [overflow-wrap:anywhere]">
        {activeView.caption} on{" "}
        <strong className="font-semibold text-foreground [overflow-wrap:anywhere]">
          {profilePath}
        </strong>
        .
      </p>

      <div
        role="group"
        aria-label="Example live messaging view"
        className={`grid gap-2 min-w-0 ${compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}
      >
        {MESSAGING_PREVIEW_VIEWS.map((view) => {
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

      <div className="rounded-md border border-foreground/25 bg-card p-3 flex flex-col gap-2 text-xs text-card-foreground min-w-0">
        {activeView.messages ? (
          <div className="flex flex-col gap-2 min-w-0">
            {activeView.messages.map((msg) => (
              <div
                key={`${msg.sender}-${msg.timeLabel}`}
                className={`flex flex-col gap-0.5 rounded-md border px-2.5 py-2 min-w-0 ${
                  msg.sender === "owner"
                    ? "border-primary bg-primary/15 text-foreground"
                    : "border-foreground/25 bg-background text-foreground"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <strong className="font-semibold text-foreground">{msg.authorLabel}</strong>
                  <span className="tabular-nums text-foreground">{msg.timeLabel}</span>
                </div>
                <p className="mb-0 leading-relaxed text-foreground [overflow-wrap:anywhere]">
                  {msg.text}
                </p>
              </div>
            ))}
          </div>
        ) : null}

        {activeView.threads ? (
          <ul className="m-0 list-none p-0 flex flex-col gap-2 min-w-0">
            {activeView.threads.map((thread) => (
              <li
                key={thread.handleLabel}
                className="rounded-md border border-foreground/25 bg-background px-2.5 py-2 flex flex-col gap-1 min-w-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 min-w-0">
                  <strong className="font-semibold text-foreground [overflow-wrap:anywhere]">
                    {thread.handleLabel}
                  </strong>
                  <span className="inline-flex max-w-full min-w-0 rounded-full border border-foreground/40 bg-card px-2 py-0.5 text-xs font-medium text-card-foreground [overflow-wrap:anywhere]">
                    {thread.statusLabel}
                  </span>
                </div>
                <p className="mb-0 text-foreground/85 leading-snug [overflow-wrap:anywhere]">
                  {thread.snippet}
                </p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {!compact && (
        <PreviewValueStrip
          currentPlan={currentPlan}
          isLegacyPlan={isLegacyPlan}
          legacyPlan={legacyPlan}
        />
      )}

      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </span>
    </div>
  );
}

/**
 * Interactive, zero-Convex-egress Social Proof preview rendered strictly inside the owner-only
 * `SocialProofWidget` Pro gate. Uses theme-safe `text-foreground` stars (no hardcoded yellow)
 * and `compact` density for the narrow `lg:col-span-3` sidebar.
 */
export function SocialProofProPreview({
  surface,
  currentPlan,
  isLegacyPlan,
  legacyPlan = null,
  trackingEnabled = false,
  compact = false,
}: SocialProofProPreviewProps) {
  const [selectedViewId, setSelectedViewId] = useState<SocialProofPreviewViewId>(
    SOCIAL_PROOF_PREVIEW_VIEWS[0]!.id,
  );
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const hasTrackedRef = useRef(false);

  const activeView = getSocialProofPreviewView(selectedViewId);

  const handleSelectView = (viewId: SocialProofPreviewViewId) => {
    if (viewId === selectedViewId) return;
    const nextView = getSocialProofPreviewView(viewId);
    setSelectedViewId(viewId);
    setLiveAnnouncement(nextView.srSummary);
    if (trackingEnabled && !hasTrackedRef.current) {
      hasTrackedRef.current = true;
      trackProPreviewInteracted({ preview: "social_proof", surface });
    }
  };

  return (
    <div
      className={`rounded-lg border border-foreground/30 bg-background text-foreground flex flex-col gap-3 min-w-0 max-w-full ${
        compact ? "p-3" : "p-3 sm:p-4"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5 min-w-0">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-foreground/40 bg-card px-2.5 py-0.5 text-xs font-semibold text-card-foreground">
          <PiStarLight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" focusable="false" />
          <span>{PRO_PREVIEW_LABEL}</span>
        </span>
        <span className="text-xs text-foreground/85 min-w-0 [overflow-wrap:anywhere]">
          {activeView.disclaimer}
        </span>
      </div>

      <div
        role="group"
        aria-label="Example social proof view"
        className={`grid gap-2 min-w-0 ${compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}
      >
        {SOCIAL_PROOF_PREVIEW_VIEWS.map((view) => {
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

      <div className="rounded-md border border-foreground/25 bg-card p-3 flex flex-col gap-2 text-xs text-card-foreground min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="inline-flex items-center gap-1.5 min-w-0">
            <span
              className="inline-flex items-center gap-0.5 text-card-foreground"
              aria-hidden="true"
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <PiStarFill key={star} className="h-3.5 w-3.5 shrink-0 fill-current" />
              ))}
            </span>
            <strong className="font-bold text-card-foreground tabular-nums">
              {activeView.ratingLabel}
            </strong>
          </div>
          <span className="text-xs font-medium text-card-foreground/85 tabular-nums">
            {activeView.reviewCountLabel}
          </span>
        </div>

        <p className="mb-0 text-xs text-card-foreground/85 leading-relaxed [overflow-wrap:anywhere]">
          {activeView.reviewQuote}
        </p>

        <p className="mb-0 text-xs font-medium text-card-foreground [overflow-wrap:anywhere]">
          {activeView.reviewAuthor}
        </p>
      </div>

      {!compact && (
        <PreviewValueStrip
          currentPlan={currentPlan}
          isLegacyPlan={isLegacyPlan}
          legacyPlan={legacyPlan}
        />
      )}

      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </span>
    </div>
  );
}
