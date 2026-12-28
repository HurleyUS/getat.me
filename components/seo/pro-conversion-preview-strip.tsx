"use client";

import { useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  Clock,
  Globe,
  Link2,
  MessageSquare,
  Sparkles,
  Star,
} from "lucide-react";
import { SignedOutReferralSync } from "@/components/invites/signed-out-referral-sync";
import {
  trackProConversionPreviewCtaClicked,
  trackProConversionPreviewInteracted,
} from "@/lib/analytics";
import {
  buildRegisterHref,
  clearPendingHandle,
  persistPendingHandle,
  sanitizeHandleDraftInput,
} from "@/lib/pending-handle";
import { PLAN_CATALOG, type PlanPeriod } from "@/lib/plans";
import { sanitizeInternalHref } from "@/lib/seo/cta";
import {
  PRO_CONVERSION_PREVIEW_CAPABILITY_TABS,
  PRO_CONVERSION_PREVIEW_SLOTS,
  buildProConversionPreviewPricingHref,
  clampProPreviewSlotIndex,
  evaluatePreviewHandleDraft,
  evaluateProConversionPreview,
  formatPreviewCustomDomain,
  formatPreviewRegisterCtaLabel,
  formatShortPreviewStatusHandle,
  getProConversionPreviewPreset,
  resolvePreviewDisplayHandle,
  type ProConversionPreviewAction,
  type ProConversionPreviewCapability,
  type ProConversionPreviewCtaAction,
  type ProConversionPreviewSurface,
} from "@/lib/seo/pro-conversion-preview";
import { BUILT_IN_THEMES } from "@/lib/themes";
import { cn } from "@/lib/utils";

interface ProConversionPreviewStripProps {
  readonly surface: ProConversionPreviewSurface;
}

const BUTTON_FOCUS_CLASS =
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card";

const SELECTED_CONTROL_CLASS =
  "border-primary bg-primary/15 text-foreground hover:[filter:none] hover:bg-primary/20";

const UNSELECTED_CONTROL_CLASS =
  "border-border bg-background/60 text-muted-foreground hover:[filter:none] hover:border-primary/60 hover:text-foreground";

/**
 * Pure-client, zero-network, strictly zero-PII interactive Pro capability preview and handle-claim
 * conversion strip for `/features` (`#features-pro-preview`), `/compare` (`#compare-hub-handle-preview`),
 * `/use-cases` (`#use-cases-hub-pro-preview`), `/advertising` (`#advertising-pro-preview`),
 * `/privacy` (`#privacy-pro-preview`), and all 3 `/blog/*` pillar posts (`#blog-pro-preview`).
 *
 * - Grounded strictly in `PLAN_CATALOG` with zero hardcoded currency literals or unshipped features.
 * - Uses fixed responsive `min-h` stage, handle status, and cadence slots for `0.0px` toggle CLS.
 * - Avoids dynamic search-param hooks and Convex imports so host routes stay statically prerendered,
 *   while `SignedOutReferralSync` preserves `?ref=` strictly for signed-out visitors.
 */
export function ProConversionPreviewStrip({ surface }: ProConversionPreviewStripProps) {
  const initialPreset = getProConversionPreviewPreset(surface);
  const isBlogLayout = initialPreset.layout === "blog";
  const headingId = `${initialPreset.anchorId}-heading`;

  const tabIdPrefix = useId();
  const panelId = useId();
  const billingLegendId = useId();
  const slotLegendId = useId();
  const handleInputId = useId();
  const handleStatusId = useId();

  const router = useRouter();
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const [activeRef, setActiveRef] = useState<string | null>(null);

  const [capability, setCapability] = useState<ProConversionPreviewCapability>(
    initialPreset.defaultCapability,
  );
  const [billingInterval, setBillingInterval] = useState<PlanPeriod>("annual");
  const [selectedSlotIndex, setSelectedSlotIndex] = useState(0);
  const [handleDraft, setHandleDraft] = useState("");
  const [showHandleError, setShowHandleError] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  const tabRefs = useRef<Partial<Record<ProConversionPreviewCapability, HTMLButtonElement | null>>>(
    {},
  );
  const handleInputRef = useRef<HTMLInputElement | null>(null);

  const isConfirmedSignedIn = Boolean(authLoaded && isSignedIn);
  const effectiveRef = authLoaded && !isSignedIn ? activeRef : null;

  const evaluation = useMemo(
    () =>
      evaluateProConversionPreview({
        surface,
        capability,
        billingInterval,
        selectedSlotIndex,
      }),
    [surface, capability, billingInterval, selectedSlotIndex],
  );

  const handleEvaluation = useMemo(() => evaluatePreviewHandleDraft(handleDraft), [handleDraft]);
  const displayHandle = useMemo(
    () => resolvePreviewDisplayHandle(handleDraft, evaluation.preset.defaultSampleHandle),
    [evaluation.preset.defaultSampleHandle, handleDraft],
  );
  const previewCustomDomain = useMemo(
    () => formatPreviewCustomDomain(displayHandle),
    [displayHandle],
  );

  const hasCustomHandle = Boolean(handleEvaluation.normalizedValidHandle);
  const hasInvalidDraft = Boolean(handleDraft && handleEvaluation.validationError);
  const showValidationError = hasInvalidDraft && (showHandleError || handleDraft.length >= 3);

  const registerHref = useMemo(
    () =>
      sanitizeInternalHref(
        buildRegisterHref({
          handle: handleEvaluation.normalizedValidHandle,
          ref: effectiveRef,
        }),
        "/register",
      ),
    [effectiveRef, handleEvaluation.normalizedValidHandle],
  );

  const pricingHref = useMemo(
    () =>
      sanitizeInternalHref(buildProConversionPreviewPricingHref(surface, "pricing"), "/pricing"),
    [surface],
  );

  const planFitHref = useMemo(
    () =>
      sanitizeInternalHref(
        buildProConversionPreviewPricingHref(surface, "plan-fit-estimator"),
        "/pricing#plan-fit-estimator",
      ),
    [surface],
  );

  const emitInteraction = (
    action: ProConversionPreviewAction,
    nextCapability: ProConversionPreviewCapability,
    nextInterval: PlanPeriod,
    announcement: string,
  ) => {
    setLiveAnnouncement(announcement);
    trackProConversionPreviewInteracted({
      surface,
      capability: nextCapability,
      billingInterval: nextInterval,
      action,
      hasCustomHandle,
      hasRef: Boolean(effectiveRef),
    });
  };

  const emitCtaClick = (action: ProConversionPreviewCtaAction) => {
    trackProConversionPreviewCtaClicked({
      surface,
      capability: evaluation.capability,
      billingInterval: evaluation.billingInterval,
      action,
      hasCustomHandle,
      hasRef: Boolean(effectiveRef),
    });
  };

  const selectCapability = (nextCapability: ProConversionPreviewCapability, moveFocus = false) => {
    if (moveFocus) {
      tabRefs.current[nextCapability]?.focus();
    }
    if (capability === nextCapability) return;
    setCapability(nextCapability);
    const nextTab = PRO_CONVERSION_PREVIEW_CAPABILITY_TABS.find((tab) => tab.id === nextCapability);
    emitInteraction(
      "capability_selected",
      nextCapability,
      billingInterval,
      `Switched interactive preview to ${nextTab?.heading ?? nextCapability}.`,
    );
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    const count = PRO_CONVERSION_PREVIEW_CAPABILITY_TABS.length;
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
    const target = PRO_CONVERSION_PREVIEW_CAPABILITY_TABS[nextIndex];
    if (target) {
      selectCapability(target.id, true);
    }
  };

  const handleBillingChange = (nextInterval: PlanPeriod) => {
    if (billingInterval === nextInterval) return;
    setBillingInterval(nextInterval);
    const nextEval = evaluateProConversionPreview({
      surface,
      capability,
      billingInterval: nextInterval,
      selectedSlotIndex,
    });
    emitInteraction(
      "billing_toggled",
      capability,
      nextInterval,
      `${nextInterval === "annual" ? "Annual" : "Monthly"} billing selected: ${nextEval.proPlanName} is ${nextEval.activePriceDisplay}.`,
    );
  };

  const handleSlotSelect = (slotIndex: number) => {
    const safeIndex = clampProPreviewSlotIndex(slotIndex);
    if (safeIndex === selectedSlotIndex) return;
    setSelectedSlotIndex(safeIndex);
    const nextSlot = PRO_CONVERSION_PREVIEW_SLOTS[safeIndex] ?? PRO_CONVERSION_PREVIEW_SLOTS[0];
    emitInteraction(
      "slot_selected",
      capability,
      billingInterval,
      `Sample booking slot ${nextSlot} selected on getat.me/${formatShortPreviewStatusHandle(displayHandle)}.`,
    );
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = sanitizeHandleDraftInput(event.target.value);
    setHandleDraft(cleaned);
    if (!cleaned) {
      setShowHandleError(false);
    }
  };

  const handleInputBlur = () => {
    if (!handleDraft) return;
    setShowHandleError(true);
    if (handleEvaluation.validationError) {
      setLiveAnnouncement(handleEvaluation.validationError);
    }
  };

  const prepareSignedOutRegisterHandoff = (): boolean => {
    if (hasInvalidDraft) {
      setShowHandleError(true);
      if (handleEvaluation.validationError) {
        setLiveAnnouncement(handleEvaluation.validationError);
      }
      handleInputRef.current?.focus();
      return false;
    }

    if (handleEvaluation.normalizedValidHandle) {
      persistPendingHandle(handleEvaluation.normalizedValidHandle);
    } else {
      clearPendingHandle();
    }

    emitCtaClick("cta_register");
    return true;
  };

  const handleRegisterClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!prepareSignedOutRegisterHandoff()) {
      event.preventDefault();
    }
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (isConfirmedSignedIn) {
      emitCtaClick("cta_dashboard");
      router.push("/onboarding");
      return;
    }
    if (prepareSignedOutRegisterHandoff()) {
      router.push(registerHref);
    }
  };

  let handleStatusText =
    "Optional — type a handle to preview your live URL & carry it into free sign-up.";
  let handleStatusClass = "text-muted-foreground";
  if (showValidationError && handleEvaluation.validationError) {
    handleStatusText = handleEvaluation.validationError;
    handleStatusClass = "font-medium text-destructive";
  } else if (handleEvaluation.normalizedValidHandle) {
    handleStatusText = `Ready to carry getat.me/${formatShortPreviewStatusHandle(handleEvaluation.normalizedValidHandle)} into free sign-up.`;
    handleStatusClass = "font-medium text-primary";
  } else if (handleDraft.length > 0 && handleDraft.length < 3) {
    handleStatusText = "Keep typing — handles need 3–32 characters.";
  }

  const registerCtaLabel = formatPreviewRegisterCtaLabel(handleEvaluation.normalizedValidHandle);
  const activeTabId = `${tabIdPrefix}-${evaluation.capability}`;

  const previewStageCard = (
    <div
      className={cn(
        "min-w-0 space-y-4 rounded-xl border border-border",
        isBlogLayout ? "bg-background/50 p-3.5 sm:p-4" : "bg-card p-4 sm:p-6 lg:col-span-7",
      )}
    >
      {/* Live Handle + Sample Custom Domain Header Bar (flex-nowrap, zero wrap/overflow) */}
      <div className="flex flex-nowrap items-center justify-between gap-2 border-b border-border pb-3 min-w-0">
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="mb-0 truncate font-mono text-xs font-semibold text-foreground">
            {evaluation.capability === "links_domain"
              ? previewCustomDomain
              : `getat.me/${displayHandle}`}
          </p>
          <p className="mb-0 truncate font-mono text-xs text-muted-foreground">
            {evaluation.capability === "links_domain"
              ? `getat.me/${displayHandle} · Concierge DNS`
              : `${previewCustomDomain} · Sample preview`}
          </p>
        </div>
        <span className="shrink-0 whitespace-nowrap rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
          Sample · {PLAN_CATALOG.pro.name}
        </span>
      </div>

      {/* WAI-ARIA 4-Tab Capability Switcher */}
      <div
        role="tablist"
        aria-label={`Interactive ${PLAN_CATALOG.pro.name} capability previews`}
        aria-orientation="horizontal"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {PRO_CONVERSION_PREVIEW_CAPABILITY_TABS.map((tab, index) => {
          const isSelected = evaluation.capability === tab.id;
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
              onClick={() => selectCapability(tab.id, false)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={cn(
                "inline-flex min-h-11 min-w-0 items-center justify-center rounded-lg border px-2 py-2 text-center text-xs font-semibold transition-colors",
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
        className={cn(
          "flex flex-col justify-between gap-4 rounded-xl border border-border bg-background/70 p-4 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary",
          isBlogLayout
            ? "min-h-[580px] sm:min-h-[340px]"
            : "min-h-[540px] sm:min-h-[340px] lg:min-h-[360px]",
        )}
      >
        {evaluation.capability === "booking" ? (
          <div className="flex flex-1 flex-col justify-between gap-4 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <h3 className="inline-flex min-w-0 items-center gap-1.5 text-sm sm:text-base font-bold text-foreground">
                  <Calendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    {evaluation.preset.bookingHeading}
                  </span>
                </h3>
                <span className="shrink-0 rounded-full border border-border bg-popover px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                  {evaluation.activeCapabilityTab.tierBadge}
                </span>
              </div>
              <p className="mb-0 text-xs leading-relaxed text-muted-foreground">
                {evaluation.activeCapabilityTab.summary}
              </p>
            </div>

            <fieldset aria-labelledby={slotLegendId} className="space-y-2 min-w-0">
              <legend id={slotLegendId} className="text-xs font-semibold text-foreground">
                Try selecting a sample 30-minute weekday slot (illustrative)
              </legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 min-w-0">
                {PRO_CONVERSION_PREVIEW_SLOTS.map((slot, index) => {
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

            <div className="rounded-lg border border-border bg-card p-3 space-y-1 min-w-0">
              <p className="mb-0 text-xs font-semibold text-foreground tabular-nums">
                Selected sample slot: {evaluation.selectedSlotLabel} (30 min)
              </p>
              <p className="mb-0 text-xs leading-relaxed text-muted-foreground">
                Visitors submit Name, Email, and optional Phone or Message right on your page.
                Download one-click <strong className="text-foreground">.ics</strong> calendar
                invites from your dashboard.
              </p>
            </div>
          </div>
        ) : evaluation.capability === "reviews" ? (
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
                  <span>5.0 / 5</span>
                </span>
                <span className="rounded-full border border-border bg-popover px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                  {evaluation.activeCapabilityTab.tierBadge}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-foreground">
                {evaluation.activeCapabilityTab.heading}
              </h3>
              <p className="mb-0 text-xs sm:text-sm leading-relaxed text-foreground/90 [overflow-wrap:anywhere]">
                &ldquo;{evaluation.preset.reviewQuote}&rdquo;
              </p>
              <p className="mb-0 text-xs font-medium text-muted-foreground [overflow-wrap:anywhere]">
                {evaluation.preset.reviewAttribution}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 min-w-0">
              <div className="rounded-lg border border-border bg-card p-3 space-y-1 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <MessageSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Live Visitor Messaging</span>
                </div>
                <p className="mb-0 text-xs leading-snug text-muted-foreground">
                  Answer scope and availability questions directly on your bio hub.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-card p-3 space-y-1 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Referral Network</span>
                </div>
                <p className="mb-0 text-xs leading-snug text-muted-foreground">
                  Recommend trusted peers and turn client proof into repeat referrals.
                </p>
              </div>
            </div>
          </div>
        ) : evaluation.capability === "analytics" ? (
          <div className="flex flex-1 flex-col justify-between gap-4 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <h3 className="inline-flex min-w-0 items-center gap-1.5 text-sm sm:text-base font-bold text-foreground">
                  <BarChart3 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{evaluation.activeCapabilityTab.heading}</span>
                </h3>
                <span className="shrink-0 rounded-full border border-border bg-popover px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                  Illustrative sample metrics
                </span>
              </div>
              <p className="mb-0 text-xs leading-relaxed text-muted-foreground">
                {evaluation.activeCapabilityTab.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 min-w-0">
              {evaluation.preset.sampleMetrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-lg border border-border bg-card p-3 space-y-2 min-w-0"
                >
                  <p className="mb-0 text-xs font-medium text-muted-foreground">{metric.label}</p>
                  <p className="mb-0 text-lg font-bold text-foreground tabular-nums">
                    {metric.value}
                  </p>
                  <div
                    aria-hidden="true"
                    className="h-1.5 w-full overflow-hidden rounded-full bg-popover"
                  >
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${metric.barPercent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-border bg-card p-3 space-y-1 min-w-0">
              <p className="mb-0 text-xs font-semibold text-foreground">
                14-Day Daily Views, Clicks &amp; Bookings
              </p>
              <p className="mb-0 text-xs leading-relaxed text-muted-foreground">
                Spot which social bio or QR drop drives bookings on{" "}
                <span className="font-mono text-foreground">
                  getat.me/{formatShortPreviewStatusHandle(displayHandle)}
                </span>
                .
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col justify-between gap-4 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <h3 className="inline-flex min-w-0 items-center gap-1.5 text-sm sm:text-base font-bold text-foreground">
                  <Globe className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{evaluation.activeCapabilityTab.heading}</span>
                </h3>
                <span className="shrink-0 rounded-full border border-border bg-popover px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                  {evaluation.activeCapabilityTab.tierBadge}
                </span>
              </div>
              <p className="mb-0 text-xs leading-relaxed text-muted-foreground">
                {evaluation.activeCapabilityTab.summary}
              </p>
            </div>

            <ul className="mb-0 grid grid-cols-1 gap-2 sm:grid-cols-2 min-w-0 list-none p-0">
              {evaluation.preset.sampleLinks.map((label) => (
                <li
                  key={label}
                  className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground min-w-0"
                >
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  <span className="min-w-0 truncate">{label}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-lg border border-border bg-card p-3 space-y-1 min-w-0">
              <p className="mb-0 truncate font-mono text-xs font-semibold text-foreground">
                {previewCustomDomain}
              </p>
              <p className="mb-0 text-xs leading-relaxed text-muted-foreground">
                Concierge custom domain DNS setup is included on {PLAN_CATALOG.pro.name} &amp;{" "}
                {PLAN_CATALOG.promax.name}, alongside all {BUILT_IN_THEMES.length} built-in dark
                themes and custom avatar or cover branding included Free.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const controlsPanel = (
    <div
      className={cn(
        "min-w-0 flex flex-col justify-between gap-4 rounded-xl border",
        isBlogLayout
          ? "border-border bg-background/50 p-3.5 sm:p-4"
          : "border-primary/40 bg-card p-4 sm:p-6 lg:col-span-5",
      )}
    >
      <div className="space-y-4 min-w-0">
        {/* Live Pro Rate + Fixed-Height Cadence Summary */}
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base sm:text-lg font-bold text-foreground">
              GetAt.Me {evaluation.proPlanName}
            </h3>
            <p className="mb-0 text-lg sm:text-xl font-bold text-primary tabular-nums">
              {evaluation.activePriceDisplay}
            </p>
          </div>
          <p
            className={cn(
              "mb-0 text-xs leading-relaxed text-muted-foreground tabular-nums",
              isBlogLayout
                ? "min-h-[60px] sm:min-h-[44px]"
                : "min-h-[68px] sm:min-h-[48px] lg:min-h-[68px]",
            )}
          >
            {evaluation.cadenceDetailText}
          </p>
        </div>

        {/* Billing Cadence Toggle */}
        <fieldset aria-labelledby={billingLegendId} className="space-y-2 min-w-0">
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

        {/* Zero-Network Client-Side Handle Preview Input (mounted across auth states for 0 CLS) */}
        <div className="space-y-1.5 min-w-0">
          <label htmlFor={handleInputId} className="block text-xs font-semibold text-foreground">
            Preview your handle (no sign-up needed)
          </label>
          <div
            onClick={() => handleInputRef.current?.focus()}
            className={cn(
              "flex min-h-11 min-w-0 cursor-text items-center rounded-lg border bg-popover/70 px-3 transition-colors focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 focus-within:ring-offset-card",
              showValidationError
                ? "border-destructive"
                : hasCustomHandle
                  ? "border-primary/70"
                  : "border-border hover:border-primary/60",
            )}
          >
            <span
              aria-hidden="true"
              className="shrink-0 select-none font-mono text-base text-muted-foreground"
            >
              getat.me/
            </span>
            <input
              ref={handleInputRef}
              id={handleInputId}
              name="preview_handle"
              type="text"
              inputMode="text"
              enterKeyHint="go"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={64}
              value={handleDraft}
              onChange={handleInputChange}
              onBlur={handleInputBlur}
              onKeyDown={handleInputKeyDown}
              placeholder="yourname"
              aria-describedby={handleStatusId}
              aria-invalid={showValidationError || undefined}
              className="min-h-11 min-w-0 w-full flex-1 bg-transparent py-2 font-mono text-base text-foreground placeholder:text-muted-foreground focus:outline-hidden"
            />
          </div>
          <p
            id={handleStatusId}
            className={cn(
              "mb-0 min-h-10 text-xs leading-snug [overflow-wrap:anywhere]",
              handleStatusClass,
            )}
          >
            {handleStatusText}
          </p>
        </div>
      </div>

      {/* Auth-Stable CTA Stack */}
      <div className="space-y-2.5 border-t border-border pt-4 min-w-0">
        <div
          className={cn(
            "flex flex-col gap-2.5 min-w-0",
            isBlogLayout ? "sm:flex-row sm:items-stretch" : "",
          )}
        >
          {isConfirmedSignedIn ? (
            <Link
              href="/onboarding"
              onClick={() => emitCtaClick("cta_dashboard")}
              className={cn(
                "inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90",
                isBlogLayout ? "w-full sm:flex-1" : "w-full",
                BUTTON_FOCUS_CLASS,
              )}
            >
              <span className="min-w-0 truncate">Open Your GetAt.Me Page</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              href={registerHref}
              rel="nofollow"
              prefetch={false}
              onClick={handleRegisterClick}
              className={cn(
                "inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90",
                isBlogLayout ? "w-full sm:flex-1" : "w-full",
                BUTTON_FOCUS_CLASS,
              )}
            >
              <span className="min-w-0 truncate">{registerCtaLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          )}

          <Link
            href={pricingHref}
            onClick={() => emitCtaClick("cta_pricing")}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border bg-background/60 px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary/60 hover:bg-accent hover:text-accent-foreground",
              isBlogLayout ? "w-full sm:w-auto sm:shrink-0" : "w-full",
              BUTTON_FOCUS_CLASS,
            )}
          >
            <span>{isBlogLayout ? "Compare Plans" : "Compare Plans & Pricing"}</span>
          </Link>

          {!isBlogLayout ? (
            <Link
              href={planFitHref}
              onClick={() => emitCtaClick("cta_plan_fit")}
              className={cn(
                "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-border bg-background/60 px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary/60 hover:bg-accent hover:text-accent-foreground",
                BUTTON_FOCUS_CLASS,
              )}
            >
              <span>Estimate Plan Fit</span>
            </Link>
          ) : null}
        </div>

        <p className="mb-0 text-xs leading-snug text-muted-foreground">
          {evaluation.freeStarterSummary}
        </p>
        {!isBlogLayout ? (
          <p className="mb-0 text-xs leading-snug text-muted-foreground">
            {evaluation.proMaxFootnote}
          </p>
        ) : null}
      </div>
    </div>
  );

  if (isBlogLayout) {
    return (
      <section
        id={evaluation.preset.anchorId}
        tabIndex={-1}
        aria-labelledby={headingId}
        className="not-prose my-10 w-full min-w-0 overflow-x-clip scroll-mt-[84px] rounded-2xl border border-primary/35 bg-card p-4 sm:p-6 text-base leading-normal text-foreground space-y-5 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
      >
        {authLoaded && !isSignedIn ? <SignedOutReferralSync onRefChange={setActiveRef} /> : null}

        <div className="space-y-2 min-w-0">
          <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 truncate">{evaluation.preset.eyebrow}</span>
          </div>
          <h2
            id={headingId}
            className="text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            {evaluation.preset.heading}
          </h2>
          <p className="mb-0 text-sm leading-relaxed text-muted-foreground">
            {evaluation.preset.subheading}
          </p>
        </div>

        <div className="space-y-4 min-w-0">
          {previewStageCard}
          {controlsPanel}
        </div>

        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {liveAnnouncement}
        </div>
      </section>
    );
  }

  return (
    <section
      id={evaluation.preset.anchorId}
      tabIndex={-1}
      aria-labelledby={headingId}
      className={cn(
        "w-full overflow-x-clip scroll-mt-[84px] border-border/40 bg-card/20 py-14 sm:py-16 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset",
        surface === "use_cases_hub" || surface === "advertising" || surface === "privacy"
          ? "border-t"
          : "border-y",
      )}
    >
      {authLoaded && !isSignedIn ? <SignedOutReferralSync onRefChange={setActiveRef} /> : null}

      <div className="mx-auto max-w-5xl px-4 space-y-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 truncate">{evaluation.preset.eyebrow}</span>
          </div>
          <h2 id={headingId} className="text-2xl font-bold tracking-tight sm:text-3xl">
            {evaluation.preset.heading}
          </h2>
          <p className="mb-0 text-sm sm:text-base text-muted-foreground">
            {evaluation.preset.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {previewStageCard}
          {controlsPanel}
        </div>

        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {liveAnnouncement}
        </div>
      </div>
    </section>
  );
}
