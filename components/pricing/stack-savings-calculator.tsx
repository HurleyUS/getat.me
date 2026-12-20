"use client";

import { useCallback, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { ArrowRight, ArrowUp, Layers, Minus, Plus, Sparkles } from "lucide-react";
import { SignedOutReferralSync } from "@/components/invites/signed-out-referral-sync";
import {
  trackStackSavingsCalculatorCtaClicked,
  trackStackSavingsCalculatorInteracted,
} from "@/lib/analytics";
import { buildRegisterHref } from "@/lib/pending-handle";
import { computePlanAnnualSavings, formatCentsUsd } from "@/lib/plan-fit-estimator";
import { PLAN_CATALOG, type PaidPlanKey, type PlanPeriod } from "@/lib/plans";
import { scrollAndFocusPricingTierCard } from "@/lib/pricing-tier-scroll";
import { sanitizeInternalHref } from "@/lib/seo/cta";
import {
  DEFAULT_STACK_SAVINGS_STATE,
  MAX_SEPARATE_TOOL_BUDGET_USD,
  MIN_SEPARATE_TOOL_BUDGET_USD,
  SEPARATE_TOOL_BUDGET_STEP_USD,
  STACK_BUDGET_ROWS,
  STACK_CAPABILITY_ITEMS,
  STACK_PRESETS,
  STACK_PRESET_BY_ID,
  applyBudgetAdjustment,
  buildStackSavingsTierHref,
  buildStackStateForPreset,
  evaluateStackSavings,
  type StackBudgetKey,
  type StackCalculatorAction,
  type StackCalculatorCtaAction,
  type StackCalculatorSurface,
  type StackCapabilityKey,
  type StackPresetId,
  type StackSavingsState,
} from "@/lib/stack-savings-calculator";
import { cn } from "@/lib/utils";

export interface StackSavingsDashboardTarget {
  readonly href: string;
  readonly label: "Go to Dashboard" | "Set Up Profile" | "Open Your GetAt.Me Page";
}

interface StackSavingsCalculatorProps {
  readonly surface: StackCalculatorSurface;
  readonly hasLegacyPlan?: boolean;
  readonly signedInDashboardTarget?: StackSavingsDashboardTarget;
}

const DEFAULT_COMPARE_DASHBOARD_TARGET: StackSavingsDashboardTarget = {
  href: "/onboarding",
  label: "Open Your GetAt.Me Page",
};

/**
 * Interactive Creator Tool-Consolidation & Annual-Savings Calculator (`#stack-savings-calculator`).
 *
 * - Strictly driven by `PLAN_CATALOG` via `evaluatePlanFit()` so tier recommendations can never
 *   contradict `#plan-fit-estimator`.
 * - Avoids dynamic search-param hooks and Convex/Clerk Billing imports so `/pricing` and
 *   `/compare` remain statically prerendered (`○` / `force-static`).
 * - Fixed `min-h` summary and CTA slots preserve 0.0px vertical toggle CLS on 375x667 & 1280x800.
 */
export function StackSavingsCalculator({
  surface,
  hasLegacyPlan = false,
  signedInDashboardTarget = DEFAULT_COMPARE_DASHBOARD_TARGET,
}: StackSavingsCalculatorProps) {
  const headingId = "stack-savings-calculator-heading";
  const presetsLegendId = useId();
  const cadenceLegendId = useId();
  const capabilitiesLegendId = useId();
  const budgetsLegendId = useId();
  const sliderIdPrefix = useId();

  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const [activeRef, setActiveRef] = useState<string | null>(null);
  const [state, setState] = useState<StackSavingsState>(DEFAULT_STACK_SAVINGS_STATE);
  const stateRef = useRef<StackSavingsState>(DEFAULT_STACK_SAVINGS_STATE);
  const budgetDirtyRef = useRef(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  stateRef.current = state;

  const isConfirmedSignedIn = Boolean(authLoaded && isSignedIn);
  const effectiveRef = authLoaded && !isSignedIn ? activeRef : null;
  const effectiveLegacyPlan = surface === "pricing" && isConfirmedSignedIn && hasLegacyPlan;

  const evaluation = useMemo(() => evaluateStackSavings(state), [state]);
  const promaxSavings = useMemo(() => computePlanAnnualSavings("promax"), []);
  const registerHref = useMemo(() => buildRegisterHref({ ref: effectiveRef }), [effectiveRef]);

  const rawTierHref = useMemo(
    () => buildStackSavingsTierHref(surface, evaluation.recommendedTier, effectiveLegacyPlan),
    [surface, evaluation.recommendedTier, effectiveLegacyPlan],
  );
  const tierHref = useMemo(
    () =>
      surface === "compare_hub"
        ? sanitizeInternalHref(rawTierHref, "/pricing?source=compare_hub#pro-plan")
        : rawTierHref,
    [surface, rawTierHref],
  );

  const emitInteraction = useCallback(
    (action: StackCalculatorAction, nextState: StackSavingsState, announcement: string) => {
      const nextEval = evaluateStackSavings(nextState);
      setLiveAnnouncement(announcement);
      trackStackSavingsCalculatorInteracted({
        surface,
        action,
        preset: nextEval.preset,
        recommendedTier: nextEval.recommendedTier,
        billingInterval: nextEval.billingInterval,
        comparisonOutcome: nextEval.comparisonOutcome,
        hasRef: Boolean(effectiveRef),
      });
    },
    [surface, effectiveRef],
  );

  const emitCtaClick = useCallback(
    (action: StackCalculatorCtaAction) => {
      trackStackSavingsCalculatorCtaClicked({
        surface,
        action,
        preset: evaluation.preset,
        recommendedTier: evaluation.recommendedTier,
        billingInterval: evaluation.billingInterval,
        comparisonOutcome: evaluation.comparisonOutcome,
        hasRef: Boolean(effectiveRef),
      });
    },
    [
      surface,
      evaluation.preset,
      evaluation.recommendedTier,
      evaluation.billingInterval,
      evaluation.comparisonOutcome,
      effectiveRef,
    ],
  );

  const handlePresetSelect = (presetId: StackPresetId) => {
    const presetDef = STACK_PRESET_BY_ID.get(presetId);
    const nextState = buildStackStateForPreset(presetId, stateRef.current.billingInterval);
    stateRef.current = nextState;
    budgetDirtyRef.current = false;
    setState(nextState);
    const nextEval = evaluateStackSavings(nextState);
    emitInteraction(
      "preset_selected",
      nextState,
      `${presetDef?.label ?? presetId} preset selected. Recommended tier: GetAt.Me ${nextEval.planName} at ${nextEval.planPriceDisplay}. ${nextEval.verdictHeadline}.`,
    );
  };

  const handleBillingSelect = (billingInterval: PlanPeriod) => {
    if (stateRef.current.billingInterval === billingInterval) return;
    const nextState: StackSavingsState = {
      ...stateRef.current,
      billingInterval,
    };
    stateRef.current = nextState;
    setState(nextState);
    const nextEval = evaluateStackSavings(nextState);
    emitInteraction(
      "billing_toggled",
      nextState,
      `${billingInterval === "annual" ? "Annual" : "Monthly"} billing selected. GetAt.Me ${nextEval.planName} is ${nextEval.planPriceDisplay}. ${nextEval.verdictHeadline}.`,
    );
  };

  const handleCapabilityToggle = (key: StackCapabilityKey, label: string) => {
    const prev = stateRef.current;
    const nextValue = !prev[key];
    const nextState: StackSavingsState = {
      ...prev,
      preset: "custom",
      [key]: nextValue,
    };
    stateRef.current = nextState;
    budgetDirtyRef.current = false;
    setState(nextState);
    const nextEval = evaluateStackSavings(nextState);
    emitInteraction(
      "capability_toggled",
      nextState,
      `${label} ${nextValue ? "enabled" : "disabled"}. Recommended tier: GetAt.Me ${nextEval.planName} at ${nextEval.planPriceDisplay}. ${nextEval.verdictHeadline}.`,
    );
  };

  const handleBudgetStep = (key: StackBudgetKey, deltaUsd: number, shortAriaName: string) => {
    const prev = stateRef.current;
    const nextState = applyBudgetAdjustment(prev, key, prev[key] + deltaUsd);
    if (
      nextState[key] === prev[key] &&
      nextState.bookingForm === prev.bookingForm &&
      nextState.growthStack === prev.growthStack
    ) {
      return;
    }
    stateRef.current = nextState;
    budgetDirtyRef.current = false;
    setState(nextState);
    const nextEval = evaluateStackSavings(nextState);
    emitInteraction(
      "budget_adjusted",
      nextState,
      `${shortAriaName} illustrative monthly budget set to ${formatCentsUsd(nextState[key] * 100)} per month. ${nextEval.verdictHeadline}.`,
    );
  };

  const handleSliderChange = (key: StackBudgetKey, rawNumericValue: number) => {
    const nextState = applyBudgetAdjustment(stateRef.current, key, rawNumericValue);
    stateRef.current = nextState;
    budgetDirtyRef.current = true;
    setState(nextState);
  };

  const handleSliderCommit = (key: StackBudgetKey, shortAriaName: string) => {
    if (!budgetDirtyRef.current) return;
    budgetDirtyRef.current = false;
    const current = stateRef.current;
    const nextEval = evaluateStackSavings(current);
    emitInteraction(
      "budget_adjusted",
      current,
      `${shortAriaName} illustrative monthly budget set to ${formatCentsUsd(current[key] * 100)} per month. ${nextEval.verdictHeadline}.`,
    );
  };

  const handleTierAnchorClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    emitCtaClick("cta_plan_tier");
    if (surface !== "pricing" || effectiveLegacyPlan) return;
    const targetTier: PaidPlanKey =
      evaluation.recommendedTier === "free" ? "pro" : evaluation.recommendedTier;
    if (scrollAndFocusPricingTierCard(targetTier)) {
      event.preventDefault();
    }
  };

  const activePresetDef =
    evaluation.preset === "custom" ? null : (STACK_PRESET_BY_ID.get(evaluation.preset) ?? null);
  const presetStatusText = activePresetDef
    ? `Preset: ${activePresetDef.label} — ${activePresetDef.summary}`
    : "Custom stack — adjust any capability or illustrative monthly budget below.";

  const targetTierDisplayName =
    evaluation.recommendedTier === "free" ? PLAN_CATALOG.pro.name : evaluation.planName;

  const tierAnchorLabel = effectiveLegacyPlan
    ? "Review Legacy Plan Options"
    : surface === "pricing"
      ? evaluation.recommendedTier === "free"
        ? `Compare ${PLAN_CATALOG.pro.name} Plan`
        : `Jump to ${evaluation.planName} Plan`
      : `View ${targetTierDisplayName} on Pricing`;

  const verdictToneClass =
    evaluation.comparisonOutcome === "getatme_lower"
      ? "border-primary/35 bg-primary/10"
      : evaluation.comparisonOutcome === "separate_tools_lower"
        ? "border-secondary/40 bg-secondary/10"
        : "border-border bg-popover/60";

  const containerMaxWidth = surface === "pricing" ? "max-w-6xl" : "max-w-5xl";
  const sectionBgClass =
    surface === "pricing"
      ? "border-t border-border/40 bg-card/20 py-12 sm:py-16"
      : "border-t border-border/50 bg-card/20 py-14 sm:py-16";

  const budgetRowInclusion: Record<StackBudgetKey, boolean> = {
    linkInBioMonthlyUsd: evaluation.isLinkInBioBudgetIncluded,
    bookingMonthlyUsd: evaluation.isBookingBudgetIncluded,
    growthAddOnsMonthlyUsd: evaluation.isGrowthAddOnsBudgetIncluded,
  };

  const budgetRowEffectiveUsd: Record<StackBudgetKey, number> = {
    linkInBioMonthlyUsd: evaluation.effectiveLinkInBioMonthlyUsd,
    bookingMonthlyUsd: evaluation.effectiveBookingMonthlyUsd,
    growthAddOnsMonthlyUsd: evaluation.effectiveGrowthAddOnsMonthlyUsd,
  };

  return (
    <section
      id="stack-savings-calculator"
      tabIndex={-1}
      aria-labelledby={headingId}
      className={cn(
        "w-full overflow-x-clip scroll-mt-[84px] focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        sectionBgClass,
      )}
    >
      {authLoaded && !isSignedIn ? <SignedOutReferralSync onRefChange={setActiveRef} /> : null}

      <div className={cn("mx-auto px-4 space-y-6", containerMaxWidth)}>
        <div
          className={cn(
            "space-y-2",
            surface === "pricing" ? "mx-auto max-w-3xl text-center" : "max-w-3xl",
          )}
        >
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-primary">
            <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Creator Tool-Consolidation &amp; Savings Calculator</span>
          </div>
          <h2
            id={headingId}
            tabIndex={-1}
            className="scroll-mt-[84px] text-2xl font-bold tracking-tight sm:text-3xl focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
          >
            Compare one GetAt.Me hub against separate creator tools
          </h2>
          <p className="mb-0 text-sm sm:text-base text-muted-foreground">
            Pick an archetype or customize the capabilities and illustrative monthly budgets you
            spend across separate link, booking, and growth tools.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Controls Column */}
          <div className="min-w-0 space-y-6 rounded-xl border border-border/70 bg-card p-4 sm:p-6 lg:col-span-7">
            {/* 1. Archetype presets */}
            <fieldset aria-labelledby={presetsLegendId} className="space-y-2.5">
              <legend id={presetsLegendId} className="text-sm font-semibold text-foreground">
                1. Start from a creator archetype
              </legend>
              <p className="mb-0 min-h-14 sm:min-h-10 lg:min-h-12 text-xs leading-snug text-muted-foreground">
                {presetStatusText}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {STACK_PRESETS.map((preset) => {
                  const isActive = state.preset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handlePresetSelect(preset.id)}
                      className={cn(
                        "flex min-h-11 min-w-0 items-center justify-center rounded-lg border px-3 py-2 text-center text-xs sm:text-sm font-semibold leading-snug transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                        isActive
                          ? "border-primary bg-primary/15 text-foreground"
                          : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                      )}
                    >
                      <span className="min-w-0">{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* 2. Billing interval toggle */}
            <fieldset aria-labelledby={cadenceLegendId} className="space-y-2.5">
              <legend id={cadenceLegendId} className="text-sm font-semibold text-foreground">
                2. GetAt.Me billing cadence
              </legend>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  aria-pressed={state.billingInterval === "annual"}
                  onClick={() => handleBillingSelect("annual")}
                  className={cn(
                    "min-h-11 rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                    state.billingInterval === "annual"
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  Annual (Save up to {promaxSavings.savingsPercent}%)
                </button>
                <button
                  type="button"
                  aria-pressed={state.billingInterval === "month"}
                  onClick={() => handleBillingSelect("month")}
                  className={cn(
                    "min-h-11 rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                    state.billingInterval === "month"
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  Monthly
                </button>
              </div>
            </fieldset>

            {/* 3. Capabilities being consolidated */}
            <fieldset aria-labelledby={capabilitiesLegendId} className="space-y-2.5">
              <legend id={capabilitiesLegendId} className="text-sm font-semibold text-foreground">
                3. Capabilities you want in one hub
              </legend>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {STACK_CAPABILITY_ITEMS.map((item) => {
                  const isActive = state[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleCapabilityToggle(item.key, item.label)}
                      className={cn(
                        "flex min-h-11 min-w-0 flex-col justify-between gap-1.5 rounded-lg border px-3.5 py-3 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                        isActive
                          ? "border-primary bg-primary/15 text-foreground"
                          : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                      )}
                    >
                      <span className="flex w-full min-w-0 items-start justify-between gap-2">
                        <span className="min-w-0 text-sm font-semibold leading-snug text-foreground">
                          {item.label}
                        </span>
                        <span
                          className={cn(
                            "shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                            isActive
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-popover text-foreground/90",
                          )}
                        >
                          {item.tierHint}
                        </span>
                      </span>
                      <span className="text-xs leading-snug text-muted-foreground">
                        {item.detail}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* 4. Illustrative separate-tool monthly budgets */}
            <fieldset aria-labelledby={budgetsLegendId} className="space-y-3">
              <div className="space-y-1">
                <legend id={budgetsLegendId} className="text-sm font-semibold text-foreground">
                  4. Your illustrative monthly separate-tool budget
                </legend>
                <p className="mb-0 text-xs text-muted-foreground">
                  Adjustable estimates only — slide or step each bucket to match what you currently
                  pay (zero third-party price quotes).
                </p>
              </div>

              <div className="space-y-3">
                {STACK_BUDGET_ROWS.map((row) => {
                  const sliderId = `${sliderIdPrefix}-${row.key}`;
                  const isIncluded = budgetRowInclusion[row.key];
                  const rawUsd = state[row.key];
                  const effectiveUsd = budgetRowEffectiveUsd[row.key];
                  const effectiveLabel = `${formatCentsUsd(effectiveUsd * 100)}/mo`;
                  const rawLabel = `${formatCentsUsd(rawUsd * 100)} per month`;
                  const isAtMin = rawUsd <= MIN_SEPARATE_TOOL_BUDGET_USD;
                  const isAtMax = rawUsd >= MAX_SEPARATE_TOOL_BUDGET_USD;

                  return (
                    <div
                      key={row.key}
                      className={cn(
                        "rounded-lg border p-3 sm:p-3.5 space-y-2 transition-colors",
                        isIncluded
                          ? "border-border bg-background/60"
                          : "border-border/60 bg-popover/40 opacity-85",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-0.5">
                          <label
                            htmlFor={sliderId}
                            className="block text-sm font-semibold leading-snug text-foreground"
                          >
                            {row.label}
                          </label>
                          <p className="mb-0 text-xs leading-snug text-muted-foreground">
                            {row.description}
                          </p>
                        </div>
                        <div className="shrink-0 text-right space-y-1">
                          <span className="block text-sm font-bold text-foreground tabular-nums">
                            {effectiveLabel}
                          </span>
                          <span
                            className={cn(
                              "inline-flex w-[76px] items-center justify-center rounded-full border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap",
                              isIncluded
                                ? "border-primary/35 bg-primary/10 text-primary"
                                : "border-border bg-popover text-foreground/90",
                            )}
                          >
                            {isIncluded ? "Included" : "Excluded"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isAtMin}
                          onClick={() =>
                            handleBudgetStep(
                              row.key,
                              -SEPARATE_TOOL_BUDGET_STEP_USD,
                              row.shortAriaName,
                            )
                          }
                          aria-label={`Decrease ${row.shortAriaName} monthly budget by 1 dollar`}
                          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md border border-border bg-popover text-foreground transition-colors hover:border-primary/50 hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <input
                          id={sliderId}
                          type="range"
                          min={MIN_SEPARATE_TOOL_BUDGET_USD}
                          max={MAX_SEPARATE_TOOL_BUDGET_USD}
                          step={SEPARATE_TOOL_BUDGET_STEP_USD}
                          value={rawUsd}
                          aria-label={`${row.label} illustrative monthly budget`}
                          aria-valuetext={
                            isIncluded
                              ? rawLabel
                              : `${rawLabel} (currently excluded while capability is off)`
                          }
                          onChange={(event) =>
                            handleSliderChange(row.key, Number(event.currentTarget.value))
                          }
                          onPointerUp={() => handleSliderCommit(row.key, row.shortAriaName)}
                          onKeyUp={() => handleSliderCommit(row.key, row.shortAriaName)}
                          onBlur={() => handleSliderCommit(row.key, row.shortAriaName)}
                          className="h-11 min-h-11 min-w-0 flex-1 w-full cursor-pointer appearance-none bg-transparent accent-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card [&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:border [&::-webkit-slider-runnable-track]:border-border [&::-webkit-slider-runnable-track]:bg-popover [&::-webkit-slider-thumb]:-mt-[7px] [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary-foreground [&::-webkit-slider-thumb]:bg-primary [&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:border [&::-moz-range-track]:border-border [&::-moz-range-track]:bg-popover [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary-foreground [&::-moz-range-thumb]:bg-primary"
                        />

                        <button
                          type="button"
                          disabled={isAtMax}
                          onClick={() =>
                            handleBudgetStep(
                              row.key,
                              SEPARATE_TOOL_BUDGET_STEP_USD,
                              row.shortAriaName,
                            )
                          }
                          aria-label={`Increase ${row.shortAriaName} monthly budget by 1 dollar`}
                          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md border border-border bg-popover text-foreground transition-colors hover:border-primary/50 hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Fixed-Slot Summary & CTA Column (0.0px vertical toggle CLS) */}
          <div className="min-w-0 flex flex-col justify-between gap-5 rounded-xl border border-primary/40 bg-card p-5 sm:p-6 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Consolidation Estimate</span>
                </span>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {evaluation.billingInterval === "annual" ? "Annual billing" : "Monthly billing"}
                </span>
              </div>

              {/* Stacked below xl to avoid 1-line/2-line wrapping jumps on 375px and 1280px */}
              <div className="space-y-1">
                <div className="flex flex-col gap-0.5 xl:flex-row xl:items-baseline xl:justify-between xl:gap-2">
                  <h3 className="text-xl font-bold text-card-foreground sm:text-2xl">
                    GetAt.Me {evaluation.planName}
                  </h3>
                  <p className="mb-0 text-xl font-bold text-primary tabular-nums sm:text-2xl">
                    {evaluation.planPriceDisplay}
                  </p>
                </div>
                <p className="mb-0 min-h-[60px] sm:min-h-11 lg:min-h-[60px] text-xs sm:text-sm leading-snug text-muted-foreground">
                  {evaluation.planFit.tagline}
                </p>
              </div>

              {/* Side-by-side monthly & annual totals */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-border bg-background/60 p-3 space-y-1">
                  <p className="mb-0 min-h-9 text-xs font-semibold leading-snug text-muted-foreground">
                    Your separate tools
                  </p>
                  <p className="mb-0 text-lg font-bold text-foreground tabular-nums">
                    {evaluation.separateMonthlyDisplay}
                  </p>
                  <p className="mb-0 min-h-8 text-xs leading-4 text-muted-foreground tabular-nums">
                    {evaluation.separateAnnualDisplay} illustrative
                  </p>
                </div>

                <div className="rounded-lg border border-primary/40 bg-primary/10 p-3 space-y-1">
                  <p className="mb-0 min-h-9 text-xs font-semibold leading-snug text-primary">
                    GetAt.Me {evaluation.planName}
                  </p>
                  <p className="mb-0 text-lg font-bold text-foreground tabular-nums">
                    {evaluation.getAtMeMonthlyDisplay}
                  </p>
                  <p className="mb-0 min-h-8 text-xs leading-4 text-muted-foreground tabular-nums">
                    {evaluation.getAtMeAnnualDisplay}{" "}
                    {evaluation.billingInterval === "annual" ? "billed/yr" : "over 12 mo"}
                  </p>
                </div>
              </div>

              {/* Honest 3-way comparison verdict (fixed min-h across 375px, 640px, 1280px) */}
              <div
                className={cn(
                  "flex min-h-[168px] sm:min-h-[116px] lg:min-h-[168px] flex-col justify-center gap-1 rounded-lg border px-3.5 py-3 transition-colors",
                  verdictToneClass,
                )}
              >
                <p className="mb-0 text-sm font-bold leading-snug text-foreground tabular-nums">
                  {evaluation.verdictHeadline}
                </p>
                <p className="mb-0 text-xs leading-relaxed text-foreground/90 tabular-nums">
                  {evaluation.verdictBody}
                </p>
              </div>

              {/* Distinct PLAN_CATALOG annual-vs-monthly billing note (never double-counted) */}
              <div className="flex min-h-[112px] sm:min-h-[76px] lg:min-h-[112px] items-center rounded-lg border border-border/70 bg-popover/50 px-3.5 py-2.5">
                <p className="mb-0 text-xs leading-relaxed text-muted-foreground tabular-nums">
                  {evaluation.planCadenceNote}
                </p>
              </div>
            </div>

            {/* Fixed 2-action CTA slot (zero height jump across auth hydration or tiers) */}
            <div className="space-y-2.5 border-t border-border pt-4">
              <div className="flex flex-col gap-2.5">
                {isConfirmedSignedIn ? (
                  <>
                    <a
                      href={tierHref}
                      onClick={handleTierAnchorClick}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <span>{tierAnchorLabel}</span>
                      {surface === "pricing" ? (
                        <ArrowUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                    </a>
                    <Link
                      href={signedInDashboardTarget.href}
                      onClick={() => emitCtaClick("cta_dashboard")}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-border bg-background/60 px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary/50 hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <span>{signedInDashboardTarget.label}</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href={registerHref}
                      rel="nofollow"
                      prefetch={false}
                      onClick={() => emitCtaClick("cta_register")}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <span>Claim Free Handle</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                    <a
                      href={tierHref}
                      onClick={handleTierAnchorClick}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-border bg-background/60 px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary/50 hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <span>{tierAnchorLabel}</span>
                      {surface === "pricing" ? (
                        <ArrowUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                    </a>
                  </>
                )}
              </div>

              <p className="mb-0 min-h-10 text-center text-xs leading-snug text-muted-foreground">
                Separate-tool numbers are illustrative, user-adjustable estimates — not third-party
                quotes. GetAt.Me prices reflect live Clerk Billing plans.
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
