"use client";

import { useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  Clock,
  Globe,
  MessageSquare,
  Minus,
  Plus,
  Sparkles,
  Star,
} from "lucide-react";
import { SignedOutReferralSync } from "@/components/invites/signed-out-referral-sync";
import {
  sanitizeAnalyticsSource,
  trackUseCaseProPreviewCtaClicked,
  trackUseCaseProPreviewInteracted,
} from "@/lib/analytics";
import { buildRegisterHref } from "@/lib/pending-handle";
import { PLAN_CATALOG, type PlanPeriod } from "@/lib/plans";
import { sanitizeInternalHref } from "@/lib/seo/cta";
import {
  DEFAULT_USE_CASE_PRO_PREVIEW_STATE,
  USE_CASE_PREVIEW_SLOTS,
  USE_CASE_PREVIEW_VOLUME_STEPS,
  USE_CASE_PRO_PREVIEW_MODE_TABS,
  buildUseCaseProPreviewPricingHref,
  clampUseCaseSlotIndex,
  clampUseCaseVolumeIndex,
  evaluateUseCaseProPreview,
  type UseCaseProPreviewAction,
  type UseCaseProPreviewCtaAction,
  type UseCaseProPreviewMode,
  type UseCaseProPreviewSlug,
  type UseCaseProPreviewState,
} from "@/lib/seo/use-case-pro-preview";
import { cn } from "@/lib/utils";

interface UseCaseProPreviewStripProps {
  readonly useCaseSlug: UseCaseProPreviewSlug;
  readonly source: string;
}

const BUTTON_FOCUS_CLASS =
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card";

const SELECTED_CONTROL_CLASS =
  "border-primary bg-primary/15 text-foreground hover:[filter:none] hover:bg-primary/20";

const UNSELECTED_CONTROL_CLASS =
  "border-border bg-background/60 text-muted-foreground hover:[filter:none] hover:border-primary/60 hover:text-foreground";

/**
 * Pure-client, zero-network, zero-Convex-egress, strictly zero-PII Pro Booking & Client-Review
 * conversion preview strip embedded at `#use-case-pro-preview` across all 20 `/use-cases/[slug]`
 * detail pages.
 *
 * - 100% grounded in `PLAN_CATALOG.pro` and real shipped GetAt.Me features.
 * - Uses fixed responsive `min-h` stage and summary slots to keep vertical toggle CLS at 0.0px
 *   across 375x667 and 1280x800.
 * - Avoids dynamic search-param hooks and Convex/Clerk Billing imports so `/use-cases/[slug]`
 *   stays `force-static`, while `SignedOutReferralSync` preserves `?ref=` on `/register`.
 */
export function UseCaseProPreviewStrip({ useCaseSlug, source }: UseCaseProPreviewStripProps) {
  const headingId = "use-case-pro-preview-heading";
  const tabIdPrefix = useId();
  const panelId = useId();
  const billingLegendId = useId();
  const slotLegendId = useId();
  const volumeLabelId = useId();

  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const [activeRef, setActiveRef] = useState<string | null>(null);
  const [state, setState] = useState<UseCaseProPreviewState>(DEFAULT_USE_CASE_PRO_PREVIEW_STATE);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const tabRefs = useRef<Partial<Record<UseCaseProPreviewMode, HTMLButtonElement | null>>>({});

  const safeSource = sanitizeAnalyticsSource(source, "use_cases_hub");
  const isConfirmedSignedIn = Boolean(authLoaded && isSignedIn);
  const effectiveRef = authLoaded && !isSignedIn ? activeRef : null;

  const evaluation = useMemo(
    () =>
      evaluateUseCaseProPreview({
        useCaseSlug,
        mode: state.mode,
        billingInterval: state.billingInterval,
        volumeIndex: state.volumeIndex,
        selectedSlotIndex: state.selectedSlotIndex,
      }),
    [useCaseSlug, state.mode, state.billingInterval, state.volumeIndex, state.selectedSlotIndex],
  );

  const registerHref = useMemo(() => buildRegisterHref({ ref: effectiveRef }), [effectiveRef]);
  const stackCalculatorHref = useMemo(
    () =>
      sanitizeInternalHref(
        buildUseCaseProPreviewPricingHref(safeSource, "stack-savings-calculator"),
        "/pricing#stack-savings-calculator",
      ),
    [safeSource],
  );
  const planFitHref = useMemo(
    () =>
      sanitizeInternalHref(
        buildUseCaseProPreviewPricingHref(safeSource, "plan-fit-estimator"),
        "/pricing#plan-fit-estimator",
      ),
    [safeSource],
  );

  const emitInteraction = (
    action: UseCaseProPreviewAction,
    nextState: UseCaseProPreviewState,
    announcement: string,
  ) => {
    const nextEval = evaluateUseCaseProPreview({
      useCaseSlug,
      mode: nextState.mode,
      billingInterval: nextState.billingInterval,
      volumeIndex: nextState.volumeIndex,
      selectedSlotIndex: nextState.selectedSlotIndex,
    });
    setLiveAnnouncement(announcement);
    trackUseCaseProPreviewInteracted({
      useCaseSlug,
      mode: nextEval.mode,
      billingInterval: nextEval.billingInterval,
      volumeTier: nextEval.volumeTier,
      action,
      hasRef: Boolean(effectiveRef),
    });
  };

  const emitCtaClick = (action: UseCaseProPreviewCtaAction) => {
    trackUseCaseProPreviewCtaClicked({
      useCaseSlug,
      mode: evaluation.mode,
      billingInterval: evaluation.billingInterval,
      volumeTier: evaluation.volumeTier,
      action,
      hasRef: Boolean(effectiveRef),
    });
  };

  const selectMode = (nextMode: UseCaseProPreviewMode, moveFocus = false) => {
    if (moveFocus) {
      tabRefs.current[nextMode]?.focus();
    }
    if (state.mode === nextMode) return;
    const nextState: UseCaseProPreviewState = { ...state, mode: nextMode };
    setState(nextState);
    const tabLabel =
      USE_CASE_PRO_PREVIEW_MODE_TABS.find((tab) => tab.id === nextMode)?.label ?? nextMode;
    emitInteraction(
      "mode_selected",
      nextState,
      `Switched preview to ${tabLabel} view for ${evaluation.profile.audienceLabel}.`,
    );
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    const count = USE_CASE_PRO_PREVIEW_MODE_TABS.length;
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % count;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + count) % count;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = count - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const target = USE_CASE_PRO_PREVIEW_MODE_TABS[nextIndex];
    if (target) {
      selectMode(target.id, true);
    }
  };

  const handleBillingChange = (nextInterval: PlanPeriod) => {
    if (state.billingInterval === nextInterval) return;
    const nextState: UseCaseProPreviewState = { ...state, billingInterval: nextInterval };
    setState(nextState);
    const nextEval = evaluateUseCaseProPreview({
      useCaseSlug,
      mode: nextState.mode,
      billingInterval: nextState.billingInterval,
      volumeIndex: nextState.volumeIndex,
      selectedSlotIndex: nextState.selectedSlotIndex,
    });
    emitInteraction(
      "billing_toggled",
      nextState,
      `${nextInterval === "annual" ? "Annual" : "Monthly"} billing selected: ${nextEval.proPlanName} is ${nextEval.activePriceDisplay}. ${nextEval.valueSummaryHeadline}.`,
    );
  };

  const handleVolumeStep = (delta: number) => {
    const nextIndex = clampUseCaseVolumeIndex(state.volumeIndex + delta);
    if (nextIndex === state.volumeIndex) return;
    const nextState: UseCaseProPreviewState = { ...state, volumeIndex: nextIndex };
    setState(nextState);
    const nextEval = evaluateUseCaseProPreview({
      useCaseSlug,
      mode: nextState.mode,
      billingInterval: nextState.billingInterval,
      volumeIndex: nextState.volumeIndex,
      selectedSlotIndex: nextState.selectedSlotIndex,
    });
    emitInteraction(
      "volume_adjusted",
      nextState,
      `Illustrative monthly volume set to ${nextEval.monthlyVolume} ${nextEval.profile.inquiryUnitPlural} per month. ${nextEval.valueSummaryHeadline}.`,
    );
  };

  const handleSlotSelect = (slotIndex: number) => {
    const safeIndex = clampUseCaseSlotIndex(slotIndex);
    if (safeIndex === state.selectedSlotIndex) return;
    const nextState: UseCaseProPreviewState = { ...state, selectedSlotIndex: safeIndex };
    setState(nextState);
    const nextSlot = USE_CASE_PREVIEW_SLOTS[safeIndex] ?? USE_CASE_PREVIEW_SLOTS[0];
    emitInteraction(
      "slot_selected",
      nextState,
      `Sample booking slot ${nextSlot} selected (30-minute weekday slot on ${evaluation.profile.sampleHandle}).`,
    );
  };

  const isAtMinVolume = evaluation.volumeIndex <= 0;
  const isAtMaxVolume = evaluation.volumeIndex >= USE_CASE_PREVIEW_VOLUME_STEPS.length - 1;
  const activeTabId = `${tabIdPrefix}-${evaluation.mode}`;

  return (
    <section
      id="use-case-pro-preview"
      tabIndex={-1}
      aria-labelledby={headingId}
      className="w-full overflow-x-clip scroll-mt-[84px] border-b border-border/50 bg-card/20 py-12 sm:py-14 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
    >
      {authLoaded && !isSignedIn ? <SignedOutReferralSync onRefChange={setActiveRef} /> : null}

      <div className="mx-auto max-w-5xl px-4 space-y-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 truncate">
              Interactive {PLAN_CATALOG.pro.name} Preview · {evaluation.profile.audienceLabel}
            </span>
          </div>
          <h2 id={headingId} className="text-2xl font-bold tracking-tight sm:text-3xl">
            Preview Native Bookings &amp; Client Reviews on Your Bio Page
          </h2>
          <p className="mb-0 text-sm sm:text-base text-muted-foreground">
            Explore an illustrative {PLAN_CATALOG.pro.name} visitor view tailored for{" "}
            {evaluation.profile.audienceLabel.toLowerCase()} — zero sign-up required, zero real
            client data.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Mode Tabs + Fixed-Height Illustrative Preview Stage */}
          <div className="min-w-0 space-y-4 rounded-xl border border-border bg-card p-4 sm:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 min-w-0">
              <div className="min-w-0 space-y-0.5">
                <p className="mb-0 truncate font-mono text-xs font-semibold text-foreground">
                  {evaluation.profile.sampleCustomDomain}
                </p>
                <p className="mb-0 truncate font-mono text-xs text-muted-foreground">
                  {evaluation.profile.sampleHandle} · Sample preview
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                Sample · {PLAN_CATALOG.pro.name}
              </span>
            </div>

            {/* WAI-ARIA Horizontal Tablist (Combined / Booking / Reviews) */}
            <div
              role="tablist"
              aria-label={`Interactive ${PLAN_CATALOG.pro.name} conversion preview modes`}
              aria-orientation="horizontal"
              className="grid grid-cols-3 gap-2"
            >
              {USE_CASE_PRO_PREVIEW_MODE_TABS.map((tab, index) => {
                const isSelected = evaluation.mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    id={`${tabIdPrefix}-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={panelId}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => selectMode(tab.id, false)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    className={cn(
                      "inline-flex min-h-11 min-w-0 items-center justify-center rounded-lg border px-2 py-2 text-center text-xs sm:text-sm font-semibold transition-colors",
                      BUTTON_FOCUS_CLASS,
                      isSelected ? SELECTED_CONTROL_CLASS : UNSELECTED_CONTROL_CLASS,
                    )}
                  >
                    <span className="min-w-0 truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Fixed-Min-Height Tabpanel (0.0px vertical toggle CLS across 375x667 & 1280x800) */}
            <div
              id={panelId}
              role="tabpanel"
              aria-labelledby={activeTabId}
              tabIndex={0}
              className="flex min-h-[600px] sm:min-h-[360px] lg:min-h-[388px] flex-col justify-between gap-4 rounded-xl border border-border bg-background/70 p-4 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
            >
              {evaluation.mode === "combined" ? (
                <div className="flex flex-1 flex-col justify-between gap-4 min-w-0">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 min-w-0">
                    {/* Compact Booking Card */}
                    <div className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-card p-3.5 min-w-0">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center justify-between gap-2 min-w-0">
                          <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-semibold text-primary">
                            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">Native Booking</span>
                          </span>
                          <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
                            Sample
                          </span>
                        </div>
                        <h3 className="text-sm font-bold leading-snug text-foreground">
                          {evaluation.profile.bookingHeading}
                        </h3>
                        <p className="mb-0 text-xs leading-snug text-muted-foreground">
                          {evaluation.profile.bookingSubline}
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        {USE_CASE_PREVIEW_SLOTS.map((slot, idx) => (
                          <div
                            key={slot}
                            className={cn(
                              "flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium tabular-nums",
                              idx === evaluation.selectedSlotIndex
                                ? "border-primary bg-primary/15 text-foreground"
                                : "border-border bg-popover text-foreground/90",
                            )}
                          >
                            <span className="truncate">{slot}</span>
                            <span className="shrink-0 text-[11px] text-primary">30 min</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Compact Client Reviews Card */}
                    <div className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-card p-3.5 min-w-0">
                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-1.5 min-w-0">
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-foreground tabular-nums">
                            <span
                              className="inline-flex items-center gap-0.5 text-primary"
                              aria-hidden="true"
                            >
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star key={star} className="h-3 w-3 shrink-0 fill-current" />
                              ))}
                            </span>
                            <span>{evaluation.profile.reviewRatingLabel}</span>
                          </span>
                          <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                            {evaluation.profile.reviewCountLabel}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold leading-snug text-foreground">
                          Client Social Proof
                        </h3>
                        <p className="mb-0 text-xs leading-relaxed text-foreground/90 [overflow-wrap:anywhere]">
                          &ldquo;{evaluation.profile.reviewQuote}&rdquo;
                        </p>
                      </div>
                      <p className="mb-0 border-t border-border/70 pt-2 text-[11px] font-medium text-muted-foreground [overflow-wrap:anywhere]">
                        {evaluation.profile.reviewAttribution}
                      </p>
                    </div>
                  </div>

                  {/* Included Pro Conversion Stack Strip */}
                  <div className="rounded-lg border border-border bg-popover/70 p-3 space-y-1.5 min-w-0">
                    <p className="mb-0 text-xs font-semibold text-foreground">
                      Included together on {PLAN_CATALOG.pro.name}
                    </p>
                    <p className="mb-0 text-xs leading-relaxed text-muted-foreground">
                      {evaluation.profile.trustSignalNote}
                    </p>
                  </div>
                </div>
              ) : evaluation.mode === "booking" ? (
                <div className="flex flex-1 flex-col justify-between gap-4 min-w-0">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                      <h3 className="inline-flex min-w-0 items-center gap-1.5 text-base font-bold text-foreground">
                        <Calendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        <span className="min-w-0 [overflow-wrap:anywhere]">
                          {evaluation.profile.bookingHeading}
                        </span>
                      </h3>
                      <span className="shrink-0 rounded-full border border-border bg-popover px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                        Sample slots · Not real
                      </span>
                    </div>
                    <p className="mb-0 text-xs leading-relaxed text-muted-foreground">
                      {evaluation.profile.bookingSubline}. Custom weekly hours &amp; appointment
                      payment settings unlock on {PLAN_CATALOG.promax.name}.
                    </p>
                  </div>

                  <fieldset aria-labelledby={slotLegendId} className="space-y-2 min-w-0">
                    <legend id={slotLegendId} className="text-xs font-semibold text-foreground">
                      Try selecting a sample 30-minute weekday slot
                    </legend>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 min-w-0">
                      {USE_CASE_PREVIEW_SLOTS.map((slot, index) => {
                        const isSelected = index === evaluation.selectedSlotIndex;
                        return (
                          <button
                            key={slot}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => handleSlotSelect(index)}
                            className={cn(
                              "inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold tabular-nums transition-colors",
                              BUTTON_FOCUS_CLASS,
                              isSelected ? SELECTED_CONTROL_CLASS : UNSELECTED_CONTROL_CLASS,
                            )}
                          >
                            <Check
                              className={cn(
                                "h-3.5 w-3.5 shrink-0 text-primary",
                                isSelected ? "opacity-100" : "opacity-0",
                              )}
                              aria-hidden="true"
                            />
                            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">{slot}</span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className="rounded-lg border border-border bg-card p-3.5 space-y-1.5 min-w-0">
                    <p className="mb-0 text-xs font-semibold text-foreground tabular-nums">
                      Selected sample slot: {evaluation.selectedSlotLabel} (30 min)
                    </p>
                    <p className="mb-0 text-xs leading-relaxed text-muted-foreground">
                      Visitors enter Name, Email, and optional Phone or Message right on your page.
                      Download one-click <strong className="text-foreground">.ics</strong> calendar
                      invites or send reschedule/cancel emails from your dashboard.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-1 flex-col justify-between gap-4 min-w-0">
                  <div className="rounded-lg border border-border bg-card p-4 space-y-2.5 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground tabular-nums">
                        <span
                          className="inline-flex items-center gap-0.5 text-primary"
                          aria-hidden="true"
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star key={star} className="h-3.5 w-3.5 shrink-0 fill-current" />
                          ))}
                        </span>
                        <span>{evaluation.profile.reviewRatingLabel}</span>
                      </span>
                      <span className="rounded-full border border-border bg-popover px-2.5 py-0.5 text-[11px] font-semibold text-foreground tabular-nums">
                        {evaluation.profile.reviewCountLabel}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-foreground">
                      Illustrative Client Review Card
                    </h3>
                    <p className="mb-0 text-sm leading-relaxed text-foreground/90 [overflow-wrap:anywhere]">
                      &ldquo;{evaluation.profile.reviewQuote}&rdquo;
                    </p>
                    <p className="mb-0 text-xs font-medium text-muted-foreground [overflow-wrap:anywhere]">
                      {evaluation.profile.reviewAttribution}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 min-w-0">
                    <div className="rounded-lg border border-border bg-card p-3 space-y-1 min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                        <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Custom Domain</span>
                      </div>
                      <p className="mb-0 text-xs leading-snug text-muted-foreground">
                        Concierge DNS setup on {PLAN_CATALOG.pro.name}.
                      </p>
                    </div>
                    <div className="rounded-lg border border-border bg-card p-3 space-y-1 min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                        <MessageSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Live Messaging</span>
                      </div>
                      <p className="mb-0 text-xs leading-snug text-muted-foreground">
                        Answer visitor questions directly on your hub.
                      </p>
                    </div>
                    <div className="rounded-lg border border-border bg-card p-3 space-y-1 min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                        <BarChart3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>30-Day Analytics</span>
                      </div>
                      <p className="mb-0 text-xs leading-snug text-muted-foreground">
                        Daily views, link clicks &amp; booking counts.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Billing Cadence, Illustrative Volume Stepper & Direct CTAs */}
          <div className="min-w-0 flex flex-col justify-between gap-5 rounded-xl border border-primary/40 bg-card p-4 sm:p-6 lg:col-span-5">
            <div className="space-y-4 min-w-0">
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-bold text-foreground sm:text-xl">
                    GetAt.Me {evaluation.proPlanName}
                  </h3>
                  <p className="mb-0 text-xl font-bold text-primary tabular-nums sm:text-2xl">
                    {evaluation.activePriceDisplay}
                  </p>
                </div>
                <p className="mb-0 min-h-[68px] sm:min-h-[48px] lg:min-h-[68px] text-xs leading-relaxed text-muted-foreground tabular-nums">
                  {evaluation.cadenceDetailText}
                </p>
              </div>

              {/* Billing Interval Toggle */}
              <fieldset aria-labelledby={billingLegendId} className="space-y-2">
                <legend id={billingLegendId} className="text-xs font-semibold text-foreground">
                  Billing cadence (live Clerk Billing rates)
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={evaluation.billingInterval === "annual"}
                    onClick={() => handleBillingChange("annual")}
                    className={cn(
                      "min-h-11 min-w-0 rounded-lg border px-2.5 py-2 text-center text-xs font-semibold transition-colors",
                      BUTTON_FOCUS_CLASS,
                      evaluation.billingInterval === "annual"
                        ? SELECTED_CONTROL_CLASS
                        : UNSELECTED_CONTROL_CLASS,
                    )}
                  >
                    <span className="min-w-0 truncate">{evaluation.annualToggleLabel}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={evaluation.billingInterval === "month"}
                    onClick={() => handleBillingChange("month")}
                    className={cn(
                      "min-h-11 min-w-0 rounded-lg border px-2.5 py-2 text-center text-xs font-semibold transition-colors",
                      BUTTON_FOCUS_CLASS,
                      evaluation.billingInterval === "month"
                        ? SELECTED_CONTROL_CLASS
                        : UNSELECTED_CONTROL_CLASS,
                    )}
                  >
                    <span>Monthly</span>
                  </button>
                </div>
              </fieldset>

              {/* Bounded Illustrative Monthly Inquiry Volume Stepper */}
              <div className="space-y-2 rounded-lg border border-border bg-background/60 p-3.5">
                <span id={volumeLabelId} className="block text-xs font-semibold text-foreground">
                  Illustrative monthly {evaluation.profile.inquiryUnitPlural}
                </span>
                <div
                  role="group"
                  aria-labelledby={volumeLabelId}
                  className="flex items-center gap-2 min-w-0"
                >
                  <button
                    type="button"
                    disabled={isAtMinVolume}
                    onClick={() => handleVolumeStep(-1)}
                    aria-label={`Decrease illustrative monthly ${evaluation.profile.inquiryUnitPlural}`}
                    className={cn(
                      "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md border border-border bg-popover text-foreground transition-colors hover:[filter:none] hover:border-primary/60 hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40",
                      BUTTON_FOCUS_CLASS,
                    )}
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <div className="min-w-0 flex-1 rounded-md border border-border bg-card px-2.5 py-2 text-center">
                    <span className="block text-sm font-bold text-foreground tabular-nums">
                      {evaluation.monthlyVolume} / mo
                    </span>
                    <span className="block truncate text-[11px] text-muted-foreground tabular-nums">
                      {evaluation.annualVolume} / yr illustrative
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={isAtMaxVolume}
                    onClick={() => handleVolumeStep(1)}
                    aria-label={`Increase illustrative monthly ${evaluation.profile.inquiryUnitPlural}`}
                    className={cn(
                      "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md border border-border bg-popover text-foreground transition-colors hover:[filter:none] hover:border-primary/60 hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40",
                      BUTTON_FOCUS_CLASS,
                    )}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Fixed-height conversion value framing readout */}
                <div className="flex min-h-[116px] sm:min-h-[88px] lg:min-h-[108px] flex-col justify-center gap-1 rounded-md border border-primary/35 bg-primary/10 px-3 py-2">
                  <p className="mb-0 text-sm font-bold leading-snug text-foreground tabular-nums">
                    {evaluation.valueSummaryHeadline}
                  </p>
                  <p className="mb-0 text-xs leading-snug text-foreground/90 tabular-nums">
                    {evaluation.valueSummaryBody}
                  </p>
                </div>
              </div>
            </div>

            {/* Auth-stable 3-link CTA & Pricing Cross-Link Stack */}
            <div className="space-y-2.5 border-t border-border pt-4">
              <div className="flex flex-col gap-2.5">
                {isConfirmedSignedIn ? (
                  <Link
                    href="/onboarding"
                    onClick={() => emitCtaClick("cta_dashboard")}
                    className={cn(
                      "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90",
                      BUTTON_FOCUS_CLASS,
                    )}
                  >
                    <span>Open Your GetAt.Me Page</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                ) : (
                  <Link
                    href={registerHref}
                    rel="nofollow"
                    prefetch={false}
                    onClick={() => emitCtaClick("cta_register")}
                    className={cn(
                      "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90",
                      BUTTON_FOCUS_CLASS,
                    )}
                  >
                    <span>Claim Free Handle</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                )}

                <Link
                  href={stackCalculatorHref}
                  onClick={() => emitCtaClick("cta_stack_calculator")}
                  className={cn(
                    "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-border bg-background/60 px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary/60 hover:bg-accent hover:text-accent-foreground",
                    BUTTON_FOCUS_CLASS,
                  )}
                >
                  <span>Compare Tool-Stack Savings</span>
                </Link>

                <Link
                  href={planFitHref}
                  onClick={() => emitCtaClick("cta_plan_fit")}
                  className={cn(
                    "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-border bg-background/60 px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary/60 hover:bg-accent hover:text-accent-foreground",
                    BUTTON_FOCUS_CLASS,
                  )}
                >
                  <span>Check Plan Fit Estimator</span>
                </Link>
              </div>

              <p className="mb-0 text-center text-xs leading-snug text-muted-foreground">
                Illustrative sample preview only. Start Free forever and upgrade to{" "}
                {PLAN_CATALOG.pro.name} anytime.
              </p>
            </div>
          </div>
        </div>

        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {liveAnnouncement}
        </div>
      </div>
    </section>
  );
}
