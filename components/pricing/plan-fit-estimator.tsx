"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  PiArrowRightLight,
  PiArrowUpLight,
  PiCalculatorLight,
  PiCheckCircleLight,
  PiSparkleLight,
} from "react-icons/pi";
import { scrollAndFocusPricingTierCard } from "@/components/pricing/pricing-page-client";
import { useActiveReferralRedirect } from "@/hooks/use-active-referral-redirect";
import { useEffectivePlan } from "@/hooks/use-effective-plan";
import { trackPricingEstimatorCtaClicked, trackPricingEstimatorInteracted } from "@/lib/analytics";
import { getHandleError } from "@/lib/handles";
import { MAX_REFERRAL_BONUS_LINKS } from "@/lib/invite-referrals";
import { buildRegisterHref } from "@/lib/pending-handle";
import {
  DEFAULT_PLAN_FIT_NEEDS,
  PLAN_ANCHOR_IDS,
  computePlanAnnualSavings,
  evaluatePlanFit,
  type PlanFitLinkVolume,
  type PlanFitNeeds,
} from "@/lib/plan-fit-estimator";
import {
  FREE_LINK_LIMIT,
  PLAN_CATALOG,
  hasActiveLegacySubscription,
  type PaidPlanKey,
  type PlanPeriod,
} from "@/lib/plans";
import { cn } from "@/lib/utils";

type EstimatorFeatureToggleKey =
  | "customDomain"
  | "bookingForm"
  | "liveMessagingReferrals"
  | "paymentSettingsMedia";

const FEATURE_TOGGLES: readonly {
  readonly key: EstimatorFeatureToggleKey;
  readonly label: string;
  readonly detail: string;
  readonly tierHint: string;
}[] = [
  {
    key: "customDomain",
    label: "Custom domain",
    detail: "Connect your own domain with concierge DNS setup",
    tierHint: PLAN_CATALOG.pro.name,
  },
  {
    key: "bookingForm",
    label: "Booking form",
    detail: "Let visitors request appointments with .ics calendar export",
    tierHint: PLAN_CATALOG.pro.name,
  },
  {
    key: "liveMessagingReferrals",
    label: "Live messaging & referrals",
    detail: "Visitor chat, client reviews, referrals & 30-day analytics",
    tierHint: PLAN_CATALOG.pro.name,
  },
  {
    key: "paymentSettingsMedia",
    label: "Appointment payment settings & media posts",
    detail: "Custom booking schedules, rich media posts & Verified/Vetted badges",
    tierHint: PLAN_CATALOG.promax.name,
  },
];

function SignedOutReferralSync({ onRefChange }: { onRefChange: (ref: string | null) => void }) {
  const { activeRef } = useActiveReferralRedirect();

  useEffect(() => {
    onRefChange(activeRef);
  }, [activeRef, onRefChange]);

  return null;
}

function resolveSignedInDashboardTarget(userHandle?: string | null): {
  readonly href: string;
  readonly label: "Go to Dashboard" | "Set Up Profile";
} {
  const normalized = userHandle?.trim().toLowerCase() ?? "";
  if (normalized && getHandleError(normalized) === null) {
    return { href: `/${normalized}/dashboard`, label: "Go to Dashboard" };
  }
  return { href: "/onboarding", label: "Set Up Profile" };
}

/**
 * Interactive Plan Fit & Annual-Savings Estimator for `/pricing`.
 *
 * - Strictly driven by `lib/plans.ts` (`PLAN_CATALOG`, `FREE_LINK_LIMIT`) via `lib/plan-fit-estimator.ts`.
 * - Zero `useSearchParams()` calls so `/pricing` stays statically prerendered (`○`).
 * - Fixed-height summary and CTA slots maintain 0.000 CLS across SSR, hydration, and toggles.
 * - Isolates `useActiveReferralRedirect()` to signed-out visitors only (zero Convex egress for signed-in users).
 */
export function PlanFitEstimator() {
  const headingId = "plan-fit-estimator-heading";
  const linkLegendId = useId();
  const needsLegendId = useId();
  const cadenceLegendId = useId();

  const { authLoaded, isSignedIn, activeLegacyPlan, userProfile } = useEffectivePlan();
  const [needs, setNeeds] = useState<PlanFitNeeds>(DEFAULT_PLAN_FIT_NEEDS);
  const needsRef = useRef<PlanFitNeeds>(DEFAULT_PLAN_FIT_NEEDS);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [activeRef, setActiveRef] = useState<string | null>(null);
  needsRef.current = needs;

  const recommendation = useMemo(() => evaluatePlanFit(needs), [needs]);
  const promaxSavings = useMemo(() => computePlanAnnualSavings("promax"), []);

  const isConfirmedSignedIn = authLoaded && isSignedIn;
  const hasLegacyPlan = isConfirmedSignedIn && hasActiveLegacySubscription(activeLegacyPlan);
  const registerHref = useMemo(() => buildRegisterHref({ ref: activeRef }), [activeRef]);
  const dashboardTarget = useMemo(
    () => resolveSignedInDashboardTarget(userProfile?.handle),
    [userProfile?.handle],
  );

  const updateNeeds = (updater: (prev: PlanFitNeeds) => PlanFitNeeds) => {
    const next = updater(needsRef.current);
    needsRef.current = next;
    setNeeds(next);
    setHasInteracted(true);
    const nextRec = evaluatePlanFit(next);
    trackPricingEstimatorInteracted({
      recommendedTier: nextRec.recommendedTier,
      billingInterval: nextRec.billingInterval,
      hasRef: Boolean(activeRef),
    });
  };

  const handleLinkVolumeSelect = (linkVolume: PlanFitLinkVolume) => {
    if (needs.linkVolume === linkVolume) return;
    updateNeeds((prev) => ({ ...prev, linkVolume }));
  };

  const handleFeatureToggle = (key: EstimatorFeatureToggleKey) => {
    updateNeeds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleBillingIntervalSelect = (billingInterval: PlanPeriod) => {
    if (needs.billingInterval === billingInterval) return;
    updateNeeds((prev) => ({ ...prev, billingInterval }));
  };

  const trackPrimaryCta = () => {
    trackPricingEstimatorCtaClicked({
      recommendedTier: recommendation.recommendedTier,
      billingInterval: recommendation.billingInterval,
      hasRef: Boolean(activeRef),
    });
  };

  const handlePaidCtaClick = (event: React.MouseEvent<HTMLAnchorElement>, tier: PaidPlanKey) => {
    trackPrimaryCta();
    if (scrollAndFocusPricingTierCard(tier)) {
      event.preventDefault();
    }
  };

  const handleJumpProSecondary = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (scrollAndFocusPricingTierCard("pro")) {
      event.preventDefault();
    }
  };

  const isPaidRecommendation = recommendation.recommendedTier !== "free";
  const paidTier: PaidPlanKey | null = isPaidRecommendation
    ? (recommendation.recommendedTier as PaidPlanKey)
    : null;

  const savingsLineText = isPaidRecommendation
    ? recommendation.billingInterval === "annual"
      ? `Annual billing saves ${recommendation.savings.annualSavingsDisplay}/yr (${recommendation.savings.savingsPercent}% off monthly — ${recommendation.savings.annualBilledTotalDisplay}/yr total).`
      : `Switch to annual billing to save ${recommendation.savings.annualSavingsDisplay}/yr (${recommendation.savings.savingsPercent}% off — ${recommendation.alternatePriceDisplay}).`
    : `Free forever — upgrade anytime and save ${recommendation.proSavings.annualSavingsDisplay}/yr (${recommendation.proSavings.savingsPercent}% off) on ${PLAN_CATALOG.pro.name} Annual.`;

  const liveAnnouncement = hasInteracted
    ? `Recommended plan: ${recommendation.planName}, ${recommendation.priceDisplay}. ${savingsLineText}`
    : "";

  const paidPrimaryLabel = hasLegacyPlan
    ? "Review Legacy Plan Options"
    : `Jump to ${recommendation.planName} Plan`;

  return (
    <section
      id="plan-fit-estimator"
      tabIndex={-1}
      aria-labelledby={headingId}
      className="scroll-mt-[84px] py-12 border-t border-border/40 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
    >
      {authLoaded && !isSignedIn ? <SignedOutReferralSync onRefChange={setActiveRef} /> : null}

      <div className="container mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-3xl text-center space-y-2 mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-primary">
            <PiCalculatorLight className="h-4 w-4 shrink-0" aria-hidden="true" focusable="false" />
            <span>Plan Fit &amp; Annual-Savings Estimator</span>
          </div>
          <h2
            id={headingId}
            tabIndex={-1}
            className="scroll-mt-[84px] text-2xl sm:text-3xl font-bold tracking-tight focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
          >
            Not sure which plan fits your page?
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Toggle the tools you actually plan to use to see the right tier and exact annual
            savings.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Controls column */}
          <div className="lg:col-span-7 rounded-xl border border-border bg-card/40 p-4 sm:p-6 space-y-6">
            {/* Billing interval toggle */}
            <fieldset aria-labelledby={cadenceLegendId} className="space-y-2.5">
              <legend id={cadenceLegendId} className="text-sm font-semibold text-foreground">
                Billing cadence
              </legend>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  aria-pressed={needs.billingInterval === "annual"}
                  onClick={() => handleBillingIntervalSelect("annual")}
                  className={cn(
                    "min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    needs.billingInterval === "annual"
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  Annual (Save up to {promaxSavings.savingsPercent}%)
                </button>
                <button
                  type="button"
                  aria-pressed={needs.billingInterval === "month"}
                  onClick={() => handleBillingIntervalSelect("month")}
                  className={cn(
                    "min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    needs.billingInterval === "month"
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  Monthly
                </button>
              </div>
            </fieldset>

            {/* Link count toggle */}
            <fieldset aria-labelledby={linkLegendId} className="space-y-2.5">
              <legend id={linkLegendId} className="text-sm font-semibold text-foreground">
                How many links will you share?
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  aria-pressed={needs.linkVolume === "up_to_free"}
                  onClick={() => handleLinkVolumeSelect("up_to_free")}
                  className={cn(
                    "min-h-11 rounded-lg border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    needs.linkVolume === "up_to_free"
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  <span className="block text-sm font-semibold text-foreground">
                    1–{FREE_LINK_LIMIT} links
                  </span>
                  <span className="block text-xs text-muted-foreground mt-0.5">
                    Up to {FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS} with friend invites
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={needs.linkVolume === "unlimited"}
                  onClick={() => handleLinkVolumeSelect("unlimited")}
                  className={cn(
                    "min-h-11 rounded-lg border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    needs.linkVolume === "unlimited"
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  <span className="block text-sm font-semibold text-foreground">
                    {FREE_LINK_LIMIT + 1}+ / Unlimited links
                  </span>
                  <span className="block text-xs text-muted-foreground mt-0.5">
                    Included on {PLAN_CATALOG.premium.name} and above
                  </span>
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                Free includes {FREE_LINK_LIMIT} base links (+ up to {MAX_REFERRAL_BONUS_LINKS} bonus
                via friend invites, {FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS} max);{" "}
                {PLAN_CATALOG.premium.name} unlocks unlimited links immediately.
              </p>
            </fieldset>

            {/* Feature needs */}
            <fieldset aria-labelledby={needsLegendId} className="space-y-2.5">
              <legend id={needsLegendId} className="text-sm font-semibold text-foreground">
                Which growth tools do you need?
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FEATURE_TOGGLES.map((item) => {
                  const isActive = needs[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleFeatureToggle(item.key)}
                      className={cn(
                        "min-h-11 rounded-lg border px-3.5 py-3 text-left transition-colors flex flex-col justify-between gap-1.5 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isActive
                          ? "border-primary bg-primary/15 text-foreground"
                          : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                      )}
                    >
                      <span className="flex items-start justify-between gap-2 w-full">
                        <span className="text-sm font-semibold text-foreground leading-snug">
                          {item.label}
                        </span>
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                            isActive
                              ? "bg-primary text-primary-foreground"
                              : "border border-border bg-muted/25 text-foreground/90",
                          )}
                        >
                          {item.tierHint}
                        </span>
                      </span>
                      <span className="text-xs text-muted-foreground leading-snug">
                        {item.detail}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Recommendation summary column (fixed-slot structure for 0 CLS) */}
          <div className="lg:col-span-5 rounded-xl border border-primary/40 bg-card p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  <PiSparkleLight
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                    focusable="false"
                  />
                  <span>Recommended Fit</span>
                </span>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {recommendation.billingInterval === "annual"
                    ? "Annual billing"
                    : "Monthly billing"}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl sm:text-2xl font-bold text-card-foreground">
                    GetAt.Me {recommendation.planName}
                  </h3>
                  <p className="text-xl sm:text-2xl font-bold text-primary tabular-nums">
                    {recommendation.priceDisplay}
                  </p>
                </div>
                <p className="text-sm text-muted-foreground min-h-10 leading-snug">
                  {recommendation.tagline}
                </p>
              </div>

              {/* Fixed-height annual savings callout across all tiers & billing cadences */}
              <div className="rounded-lg border border-primary/25 bg-primary/10 px-3.5 py-2.5 min-h-[72px] sm:min-h-[56px] flex items-center">
                <p className="text-xs sm:text-sm font-medium text-foreground tabular-nums leading-snug">
                  {savingsLineText}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Covers your selected needs
                </p>
                <ul className="space-y-2 min-h-[108px]">
                  {recommendation.matchedReasons.map((reason) => (
                    <li
                      key={reason}
                      className="flex items-start gap-2 text-sm text-card-foreground"
                    >
                      <PiCheckCircleLight
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                        focusable="false"
                      />
                      <span className="leading-snug">{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Fixed 2-action CTA slot (zero height jump across auth hydration or Free/Paid) */}
            <div className="space-y-2.5 pt-3 border-t border-border">
              <div className="flex flex-col gap-2.5">
                {paidTier && recommendation.anchorId ? (
                  <a
                    href={
                      hasLegacyPlan ? "#legacy-plan-notice-heading" : `#${recommendation.anchorId}`
                    }
                    onClick={(event) => handlePaidCtaClick(event, paidTier)}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span>{paidPrimaryLabel}</span>
                    <PiArrowUpLight
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                      focusable="false"
                    />
                  </a>
                ) : isConfirmedSignedIn ? (
                  <Link
                    href={dashboardTarget.href}
                    onClick={trackPrimaryCta}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span>{dashboardTarget.label}</span>
                    <PiArrowRightLight
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                      focusable="false"
                    />
                  </Link>
                ) : (
                  <Link
                    href={registerHref}
                    rel="nofollow"
                    prefetch={false}
                    onClick={trackPrimaryCta}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span>Start Free &amp; Claim Handle</span>
                    <PiArrowRightLight
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                      focusable="false"
                    />
                  </Link>
                )}

                {paidTier ? (
                  isConfirmedSignedIn ? (
                    <a
                      href="#compare-plans-heading"
                      className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-md border border-border bg-background/60 px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      Compare All Features
                    </a>
                  ) : (
                    <Link
                      href={registerHref}
                      rel="nofollow"
                      prefetch={false}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-md border border-border bg-background/60 px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      Or Start Free &amp; Claim Handle
                    </Link>
                  )
                ) : (
                  <a
                    href={`#${PLAN_ANCHOR_IDS.pro}`}
                    onClick={handleJumpProSecondary}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-md border border-border bg-background/60 px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    Compare {PLAN_CATALOG.pro.name} Features
                  </a>
                )}
              </div>

              <p className="text-xs text-muted-foreground text-center min-h-8 flex items-center justify-center leading-snug">
                {paidTier
                  ? hasLegacyPlan
                    ? "Contact billing support above before changing legacy plans."
                    : "Select Annual or Monthly on the plan card above before checkout."
                  : "No credit card required. Upgrade or change plans anytime."}
              </p>
            </div>
          </div>
        </div>

        {/* Dedicated polite status announcement populated only after user interaction */}
        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {liveAnnouncement}
        </div>
      </div>
    </section>
  );
}
