"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { ArrowRight, Check, ClipboardCheck, Sparkles } from "lucide-react";
import { SignedOutReferralSync } from "@/components/invites/signed-out-referral-sync";
import {
  sanitizeAnalyticsSource,
  trackMigrationChecklistCtaClicked,
  trackMigrationChecklistInteracted,
} from "@/lib/analytics";
import { buildRegisterHref } from "@/lib/pending-handle";
import { PLAN_CATALOG } from "@/lib/plans";
import { sanitizeInternalHref } from "@/lib/seo/cta";
import {
  DEFAULT_MIGRATION_CAPABILITY_IDS,
  MIGRATION_CAPABILITY_ITEMS,
  buildMigrationPricingHref,
  buildMigrationStepItems,
  evaluateMigrationReadiness,
  type MigrationCapabilityId,
} from "@/lib/seo/migration-checklist";
import type { ComparisonSlug } from "@/lib/seo/types";
import { cn } from "@/lib/utils";

interface MigrationReadinessChecklistProps {
  readonly competitorSlug: ComparisonSlug;
  readonly competitorName: string;
  readonly source: string;
  readonly isDiscontinued?: boolean;
  readonly discontinuedDateLabel?: string;
  readonly migrationSteps: readonly {
    readonly title: string;
    readonly description: string;
  }[];
}

export function MigrationReadinessChecklist({
  competitorSlug,
  competitorName,
  source,
  isDiscontinued = false,
  discontinuedDateLabel,
  migrationSteps,
}: MigrationReadinessChecklistProps) {
  const headingId = "migration-checklist-heading";
  const capabilitiesLegendId = useId();

  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const [activeRef, setActiveRef] = useState<string | null>(null);

  const [completedStepIndices, setCompletedStepIndices] = useState<readonly number[]>([]);
  const [selectedCapabilities, setSelectedCapabilities] = useState<
    readonly MigrationCapabilityId[]
  >(DEFAULT_MIGRATION_CAPABILITY_IDS);
  const [liveStatusAnnouncement, setLiveStatusAnnouncement] = useState("");

  const safeSource = sanitizeAnalyticsSource(source, "compare_hub");
  const isConfirmedSignedIn = Boolean(authLoaded && isSignedIn);
  const effectiveRef = authLoaded && !isSignedIn ? activeRef : null;

  const stepItems = useMemo(() => buildMigrationStepItems(migrationSteps), [migrationSteps]);
  const evaluation = useMemo(
    () =>
      evaluateMigrationReadiness({
        completedStepIndices,
        totalSteps: stepItems.length,
        selectedCapabilities,
      }),
    [completedStepIndices, selectedCapabilities, stepItems.length],
  );

  const registerHref = useMemo(() => buildRegisterHref({ ref: effectiveRef }), [effectiveRef]);
  const pricingHref = useMemo(
    () =>
      sanitizeInternalHref(buildMigrationPricingHref(safeSource), "/pricing#plan-fit-estimator"),
    [safeSource],
  );

  const handleStepToggle = (stepIndex: number, stepTitle: string) => {
    const isCurrentlyChecked = completedStepIndices.includes(stepIndex);
    const nextSteps = isCurrentlyChecked
      ? completedStepIndices.filter((idx) => idx !== stepIndex)
      : [...completedStepIndices, stepIndex];

    const nextEval = evaluateMigrationReadiness({
      completedStepIndices: nextSteps,
      totalSteps: stepItems.length,
      selectedCapabilities,
    });

    setCompletedStepIndices(nextSteps);
    setLiveStatusAnnouncement(
      `${stepTitle} ${isCurrentlyChecked ? "unchecked" : "checked"}. ${nextEval.completedSteps} of ${nextEval.totalSteps} migration steps completed (${nextEval.progressPercent}%).`,
    );

    trackMigrationChecklistInteracted({
      competitor: competitorSlug,
      action: "step_toggled",
      recommendedTier: nextEval.recommendedTier,
      stepsCompleted: nextEval.completedSteps,
      hasRef: Boolean(effectiveRef),
    });
  };

  const handleCapabilityToggle = (capabilityId: MigrationCapabilityId, label: string) => {
    const isCurrentlySelected = selectedCapabilities.includes(capabilityId);
    const nextCapabilities = isCurrentlySelected
      ? selectedCapabilities.filter((id) => id !== capabilityId)
      : [...selectedCapabilities, capabilityId];

    const nextEval = evaluateMigrationReadiness({
      completedStepIndices,
      totalSteps: stepItems.length,
      selectedCapabilities: nextCapabilities,
    });

    setSelectedCapabilities(nextCapabilities);
    setLiveStatusAnnouncement(
      `${label} ${isCurrentlySelected ? "removed" : "selected"}. Covered starting on GetAt.Me ${nextEval.planName} (${nextEval.priceHeadline}).`,
    );

    trackMigrationChecklistInteracted({
      competitor: competitorSlug,
      action: "feature_toggled",
      recommendedTier: nextEval.recommendedTier,
      stepsCompleted: nextEval.completedSteps,
      hasRef: Boolean(effectiveRef),
    });
  };

  const handleRegisterClick = () => {
    trackMigrationChecklistCtaClicked({
      competitor: competitorSlug,
      action: "cta_register",
      recommendedTier: evaluation.recommendedTier,
      stepsCompleted: evaluation.completedSteps,
      hasRef: Boolean(effectiveRef),
    });
  };

  const handlePricingClick = () => {
    trackMigrationChecklistCtaClicked({
      competitor: competitorSlug,
      action: "cta_pricing",
      recommendedTier: evaluation.recommendedTier,
      stepsCompleted: evaluation.completedSteps,
      hasRef: Boolean(effectiveRef),
    });
  };

  const pricingCtaLabel =
    evaluation.recommendedTier === "free"
      ? `Review ${PLAN_CATALOG.pro.name} & All Plans`
      : `Review ${evaluation.planName} & All Plans`;

  const normalizedDiscontinuedDate = discontinuedDateLabel?.trim() || null;

  const progressValueText = `${evaluation.completedSteps} of ${evaluation.totalSteps} migration steps checked (${evaluation.progressPercent}%)`;

  return (
    <section
      id="migration-checklist"
      tabIndex={-1}
      aria-labelledby={headingId}
      className="w-full scroll-mt-[84px] border-t border-border/50 bg-card/20 py-14 sm:py-16 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
    >
      {authLoaded && !isSignedIn ? <SignedOutReferralSync onRefChange={setActiveRef} /> : null}

      <div className="mx-auto max-w-5xl px-4 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <ClipboardCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isDiscontinued
                ? `Post-Shutdown Rebuild Checklist · ${competitorName}`
                : `Interactive Migration Readiness · ${competitorName}`}
            </span>
          </div>
          <h2 id={headingId} className="text-2xl font-bold tracking-tight sm:text-3xl">
            {isDiscontinued
              ? `${competitorName} Replacement Readiness Checklist`
              : `${competitorName} to GetAt.Me Migration Checklist`}
          </h2>
          <p className="mb-0 text-base text-muted-foreground">
            {isDiscontinued
              ? `Check off your post-shutdown rebuild tasks and select the capabilities you need so you know whether GetAt.Me Free, ${PLAN_CATALOG.premium.name}, ${PLAN_CATALOG.pro.name}, or ${PLAN_CATALOG.promax.name} covers your page.`
              : `Check off each migration task as you go and select the features you are bringing over from ${competitorName} to confirm your exact GetAt.Me plan fit.`}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Interactive Checklist & Capability Selector Column */}
          <div className="min-w-0 space-y-6 rounded-xl border border-border/60 bg-card p-4 sm:p-6 lg:col-span-7">
            {/* Progress Bar Header */}
            <div className="space-y-2">
              <div className="flex flex-nowrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="min-w-0 truncate font-semibold text-foreground">
                  {isDiscontinued ? "Rebuild task progress" : "Migration step progress"}
                </span>
                <span className="shrink-0 whitespace-nowrap font-semibold text-primary tabular-nums">
                  {evaluation.completedSteps}/{evaluation.totalSteps} ({evaluation.progressPercent}
                  %)
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${competitorName} migration checklist progress`}
                aria-valuenow={evaluation.progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuetext={progressValueText}
                className="h-2.5 w-full overflow-hidden rounded-full bg-popover"
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-200"
                  style={{ width: `${evaluation.progressPercent}%` }}
                />
              </div>
            </div>

            {/* Part A: Checkable migration steps grounded in lib/seo/comparisons.ts */}
            <div className="space-y-2.5">
              <p className="mb-0 text-sm font-semibold text-foreground">
                {isDiscontinued
                  ? `1. Track your ${competitorName} rebuild milestones`
                  : `1. Check off your ${competitorName} switch tasks`}
              </p>
              <div className="space-y-2">
                {stepItems.map((step) => {
                  const isChecked = completedStepIndices.includes(step.index);
                  return (
                    <label
                      key={step.id}
                      className={cn(
                        "relative flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-3 transition-colors",
                        isChecked
                          ? "border-primary/60 bg-primary/10"
                          : "border-border bg-background/60 hover:border-primary/40",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleStepToggle(step.index, step.title)}
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-card",
                          isChecked
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-popover text-transparent",
                        )}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0 flex-1 space-y-1">
                        <span className="block">
                          <span className="inline-flex rounded-full border border-border bg-popover px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                            {isChecked ? "Done" : step.badgeLabel}
                          </span>
                        </span>
                        <span className="block text-sm font-semibold leading-snug text-foreground">
                          {step.title}
                        </span>
                        <span className="block text-xs leading-relaxed text-muted-foreground">
                          {step.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Part B: Capability coverage selector grounded in PLAN_CATALOG & LINK_TEMPLATES */}
            <fieldset aria-labelledby={capabilitiesLegendId} className="space-y-2.5">
              <legend id={capabilitiesLegendId} className="text-sm font-semibold text-foreground">
                2. Select what you want covered on GetAt.Me
              </legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {MIGRATION_CAPABILITY_ITEMS.map((item) => {
                  const isSelected = selectedCapabilities.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleCapabilityToggle(item.id, item.label)}
                      className={cn(
                        "flex min-h-11 min-w-0 flex-col justify-between gap-1.5 rounded-lg border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                        isSelected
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
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-popover text-muted-foreground",
                          )}
                        >
                          {item.tierLabel}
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
          </div>

          {/* Fixed-Slot Plan Coverage & Action Card (0.0px CLS) */}
          <div className="min-w-0 flex flex-col justify-between gap-5 rounded-xl border border-primary/40 bg-card p-5 sm:p-6 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Tier Coverage Fit</span>
                </span>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {evaluation.selectedCapabilityCount}{" "}
                  {evaluation.selectedCapabilityCount === 1 ? "need" : "needs"} selected
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2">
                  <h3 className="text-xl font-bold text-foreground sm:text-2xl">
                    GetAt.Me {evaluation.planName}
                  </h3>
                  <p className="mb-0 text-lg font-bold text-primary tabular-nums sm:text-xl">
                    {evaluation.priceHeadline}
                  </p>
                </div>
                <p className="mb-0 min-h-[128px] text-sm leading-snug text-muted-foreground sm:min-h-[76px] lg:min-h-[96px]">
                  {evaluation.priceSubline}
                </p>
              </div>

              <div className="flex min-h-[144px] items-center rounded-lg border border-primary/25 bg-primary/10 px-3.5 py-2.5 sm:min-h-[84px] lg:min-h-[104px]">
                <p className="mb-0 text-xs font-medium leading-snug text-foreground tabular-nums sm:text-sm">
                  {evaluation.savingsNote}
                </p>
              </div>

              <div className="flex min-h-[136px] items-center rounded-lg border border-border/60 bg-popover/50 px-3.5 py-2.5 sm:min-h-[76px] lg:min-h-[112px]">
                <p className="mb-0 text-xs leading-relaxed text-muted-foreground">
                  {evaluation.isAllStepsComplete
                    ? isDiscontinued
                      ? normalizedDiscontinuedDate
                        ? `All ${evaluation.totalSteps} rebuild tasks checked — publish your GetAt.Me hub to replace your old ${competitorName} links (shut down ${normalizedDiscontinuedDate}).`
                        : `All ${evaluation.totalSteps} rebuild tasks checked — publish your GetAt.Me hub to replace your old ${competitorName} links.`
                      : `All ${evaluation.totalSteps} readiness steps checked — you are ready to publish your GetAt.Me hub.`
                    : isDiscontinued
                      ? normalizedDiscontinuedDate
                        ? `Since ${competitorName} shut down on ${normalizedDiscontinuedDate}, rebuild your links free on GetAt.Me and update every old bio URL as you check off each step.`
                        : `Since ${competitorName} was permanently shut down, rebuild your links free on GetAt.Me and update every old bio URL as you check off each step.`
                      : `Build your GetAt.Me page free with zero downtime before replacing your ${competitorName} bio URL.`}
                </p>
              </div>
            </div>

            {/* Fixed 2-action CTA slot */}
            <div className="space-y-2.5 border-t border-border pt-4">
              <div className="flex flex-col gap-2.5">
                {isConfirmedSignedIn ? (
                  <>
                    <Link
                      href={pricingHref}
                      onClick={handlePricingClick}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <span>{pricingCtaLabel}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/onboarding"
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-border bg-background/60 px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary/60 hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <span>Open Your GetAt.Me Page</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href={registerHref}
                      rel="nofollow"
                      prefetch={false}
                      onClick={handleRegisterClick}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <span>Claim Your Free Handle</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                    <Link
                      href={pricingHref}
                      onClick={handlePricingClick}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-border bg-background/60 px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary/60 hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <span>{pricingCtaLabel}</span>
                    </Link>
                  </>
                )}
              </div>

              <p className="mb-0 min-h-8 text-center text-xs leading-snug text-muted-foreground">
                Every tier reflects live Clerk Billing rates. Start Free forever with no credit card
                required.
              </p>
            </div>
          </div>
        </div>

        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {liveStatusAnnouncement}
        </div>
      </div>
    </section>
  );
}
