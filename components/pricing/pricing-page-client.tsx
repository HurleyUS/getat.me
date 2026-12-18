"use client";

import React, { useCallback, useEffect, useId, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PricingTable } from "@clerk/nextjs";
import { PiArrowDownLight, PiArrowRightLight, PiTagLight } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TrackedCheckoutButton } from "@/components/billing/tracked-checkout-button";
import { useEffectivePlan } from "@/hooks/use-effective-plan";
import {
  createCheckoutAttempt,
  generateAttemptId,
  sanitizeAnalyticsSource,
  trackCheckoutStarted,
  trackPricingViewed,
} from "@/lib/analytics";
import {
  PAID_PLAN_ORDER,
  PLAN_CATALOG,
  formatPlanDisplayName,
  hasActiveLegacySubscription,
  hasPlanAccess,
  resolvePricingCardSelection,
  type PaidPlanKey,
} from "@/lib/plans";
import { PLAN_ANCHOR_IDS, getClerkCardSelectorsForTier } from "@/lib/plan-fit-estimator";
import {
  resolvePricingBottomCtaState,
  resolvePricingSourceContext,
  resolvePricingTableState,
  shouldAutoScrollToProPlan,
} from "@/lib/pricing-cta";

const PRO_PLAN_ANCHOR_ID = PLAN_ANCHOR_IDS.pro;
const PRO_AUTO_SCROLL_TIMEOUT_MS = 8000;
const SCROLL_CANCEL_KEYS = new Set([
  "Tab",
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
]);

const PRICING_TABLE_APPEARANCE = {
  elements: {
    rootBox: "w-full my-4 sm:my-8 md:my-12",
    pricingTable: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 w-full",
    pricingTableCard:
      "scroll-mt-[84px] rounded-lg border border-border bg-card p-4 sm:p-6 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
    pricingTableCardHeader: "space-y-2.5 sm:space-y-4 mb-3 sm:mb-6",
    pricingTableCardTitleContainer: "space-y-1 sm:space-y-2",
    pricingTableCardTitle: "text-2xl font-bold text-card-foreground",
    pricingTableCardDescription: "text-sm text-muted-foreground",
    pricingTableCardFeeContainer: "flex items-baseline gap-2 mb-1 sm:mb-2",
    pricingTableCardFee: "text-3xl font-bold text-primary",
    pricingTableCardFeePeriod: "text-sm text-muted-foreground",
    pricingTableCardFeePeriodNotice: "text-xs text-muted-foreground font-medium",
    pricingTableCardPeriodToggle: "mt-2 sm:mt-4",
    pricingTableCardBody: "flex flex-col flex-1 min-h-0",
    pricingTableCardFeatures: "flex-1 min-h-0",
    pricingTableCardFeaturesList: "space-y-2 sm:space-y-3",
    pricingTableCardFeaturesListItem: "flex items-start gap-2 text-[13px] leading-snug sm:text-sm",
    pricingTableCardFeaturesListItemContent: "flex-1",
    pricingTableCardFeaturesListItemTitle: "text-muted-foreground",
    pricingTableCardFooter: "mt-auto pt-3 sm:pt-4 border-t border-border sm:text-right",
    pricingTableCardFooterButton:
      "inline-flex items-center justify-center gap-2 whitespace-normal text-center rounded-md border text-sm font-medium ring-offset-background transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-accent text-accent-foreground hover:bg-accent/90 min-h-11 h-auto py-2.5 px-4 sm:px-8 w-full sm:w-fit sm:ml-auto border-foreground/50",
    pricingTableCardFooterNotice: "text-xs text-center text-muted-foreground",
    badge:
      "inline-block bg-secondary text-secondary-foreground text-xs font-medium px-2 py-1 rounded-md",
    planDetailsRoot: "w-full max-w-2xl",
    drawerBackdrop: "bg-black/50 backdrop-blur-xs",
    drawerRoot: "bg-card border border-border shadow-xl rounded-t-xl md:rounded-xl",
    drawerContent: "bg-card rounded-t-xl md:rounded-xl",
    drawerHeader: "border-b border-border px-4 pt-10 pb-4 sm:px-6 sm:pt-12 sm:pb-6 relative",
    planDetailHeader: "space-y-6",
    planDetailBadgeAvatarTitleDescriptionContainer: "space-y-4",
    planDetailTitleDescriptionContainer: "space-y-3",
    planDetailTitle: "text-3xl font-bold text-card-foreground",
    planDetailDescription: "text-base text-muted-foreground leading-relaxed",
    planDetailFeeContainer: "flex items-baseline gap-2 my-4",
    planDetailFee: "text-4xl font-bold text-primary",
    planDetailFeePeriod: "text-base text-muted-foreground",
    planDetailPeriodToggle: "mt-4",
    drawerClose:
      "absolute top-4 right-4 inline-flex min-h-11 min-w-11 items-center justify-center hover:bg-accent rounded-full p-2 transition-colors",
    drawerBody:
      "px-4 py-4 sm:px-6 sm:py-6 max-h-[calc(100dvh-220px)] sm:max-h-[calc(100vh-300px)] overflow-y-auto",
    planDetailCaption: "text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-6",
    planDetailFeaturesList: "space-y-1",
    planDetailFeaturesListItem: "border-b border-border last:border-0 py-6",
    planDetailFeaturesListItemContent: "space-y-2",
    planDetailFeaturesListItemTitle: "text-lg font-semibold text-card-foreground mb-2",
    planDetailFeaturesListItemDescription: "text-sm text-muted-foreground leading-relaxed",
    // Highlight Pro as the recommended tier while preserving natural DOM & keyboard focus order
    pricingTableCard__pro: "scroll-mt-[84px] border-primary ring-2 ring-primary/50 shadow-md",
    pricingTableCard__free_user: "hidden",
  },
} as const;

const SKELETON_CARD_SPECS: readonly {
  readonly key: PaidPlanKey;
  readonly isPro?: boolean;
  readonly featureWidths: readonly string[];
  readonly cardClassName: string;
}[] = [
  {
    key: "premium",
    featureWidths: ["w-3/4"],
    cardClassName:
      "scroll-mt-[84px] rounded-lg border border-border bg-card p-4 sm:p-6 min-h-[340px] sm:min-h-[572px] md:min-h-[724px] flex flex-col justify-between space-y-5 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
  },
  {
    key: "pro",
    isPro: true,
    featureWidths: ["w-4/5", "w-3/4", "w-2/3", "w-4/5", "w-3/4"],
    cardClassName:
      "scroll-mt-[84px] rounded-lg border border-primary/60 ring-1 ring-primary/30 bg-card p-4 sm:p-6 min-h-[572px] sm:min-h-[572px] md:min-h-[724px] flex flex-col justify-between space-y-5 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
  },
  {
    key: "promax",
    featureWidths: ["w-4/5", "w-3/4", "w-2/3", "w-4/5", "w-3/4", "w-2/3", "w-3/4", "w-2/3"],
    cardClassName:
      "scroll-mt-[84px] rounded-lg border border-border bg-card p-4 sm:p-6 min-h-[724px] sm:min-h-[572px] md:min-h-[724px] flex flex-col justify-between space-y-5 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
  },
];

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function findVisiblePricingCardForTier(
  tier: PaidPlanKey,
  root: ParentNode | null = document,
): HTMLElement | null {
  if (!root) return null;
  for (const selector of getClerkCardSelectorsForTier(tier)) {
    const candidates = root.querySelectorAll<HTMLElement>(selector);
    for (const candidate of candidates) {
      const rect = candidate.getBoundingClientRect();
      if (rect.height > 0 && rect.width > 0) {
        return candidate;
      }
    }
  }
  return null;
}

function ensureTierCardAnchorAttributes(card: HTMLElement, tier: PaidPlanKey): void {
  const anchorId = PLAN_ANCHOR_IDS[tier];
  if (!card.id) card.id = anchorId;
  if (!card.hasAttribute("tabindex")) card.setAttribute("tabindex", "-1");
}

function resolveManualTierJumpTarget(tier: PaidPlanKey): HTMLElement | null {
  const visibleClerkCard = findVisiblePricingCardForTier(tier, document);
  if (visibleClerkCard) {
    ensureTierCardAnchorAttributes(visibleClerkCard, tier);
    return visibleClerkCard;
  }
  return (
    document.querySelector<HTMLElement>(`[data-pricing-skeleton="${tier}"]`) ??
    document.getElementById(PLAN_ANCHOR_IDS[tier]) ??
    document.getElementById("legacy-plan-notice-heading") ??
    document.getElementById("compare-plans-heading")
  );
}

/**
 * Smooth-scrolls (respecting `prefers-reduced-motion`) and focuses the requested paid plan card
 * inside Clerk's live PricingTable, falling back cleanly to the matching skeleton card, the
 * legacy Stripe notice heading, or `#compare-plans-heading`.
 */
export function scrollAndFocusPricingTierCard(tier: PaidPlanKey): boolean {
  if (typeof document === "undefined") return false;
  const target = resolveManualTierJumpTarget(tier);
  if (!target) return false;

  target.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
  target.focus({ preventScroll: true });
  return true;
}

function scrollAndFocusManualProTarget(e: React.MouseEvent<HTMLAnchorElement>): void {
  if (typeof document === "undefined") return;
  if (scrollAndFocusPricingTierCard("pro")) {
    e.preventDefault();
  }
}

function PricingHeroSourceBar({
  badgeText,
  jumpLabel,
  isContextual = false,
}: {
  badgeText: string;
  jumpLabel: string;
  isContextual?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-2.5 sm:gap-3">
      <div
        className={
          isContextual
            ? "inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-primary/40 bg-primary/15 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold text-primary motion-safe:animate-fade-in"
            : "inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold text-primary motion-safe:animate-fade-in"
        }
      >
        <PiTagLight className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{badgeText}</span>
      </div>
      <a
        href={`#${PRO_PLAN_ANCHOR_ID}`}
        onClick={scrollAndFocusManualProTarget}
        className="inline-flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-primary/40 bg-card/80 px-4 py-2 text-xs sm:text-sm font-semibold text-foreground transition-colors hover:border-primary hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <span>{jumpLabel}</span>
        <PiArrowDownLight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      </a>
    </div>
  );
}

/**
 * Static fallback matching `PricingHeroSourceHeader`'s exact single-line height and spacing
 * so `/pricing` stays statically prerendered (`○`) with 0.000 CLS during hydration.
 */
export function PricingHeroSourceHeaderFallback() {
  return (
    <PricingHeroSourceBar badgeText="Simple, Transparent Pricing" jumpLabel="Jump to Pro plan" />
  );
}

/**
 * Swaps the reserved hero badge and `#pro-plan` jump label in-place when arriving from
 * booking or analytics upsell sources (`dashboard_booking`, `dashboard_analytics`,
 * `profile_booking`, `profile_analytics`) without shifting layout.
 */
export function PricingHeroSourceHeader() {
  const searchParams = useSearchParams();
  const context = resolvePricingSourceContext(searchParams.get("source"));

  if (!context) {
    return <PricingHeroSourceHeaderFallback />;
  }

  return (
    <PricingHeroSourceBar badgeText={context.badge} jumpLabel={context.jumpLabel} isContextual />
  );
}

export function PricingTableSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading subscription plans"
      className="my-4 sm:my-8 md:my-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 w-full"
      aria-busy="true"
    >
      {SKELETON_CARD_SPECS.map((spec) => (
        <div
          key={spec.key}
          id={PLAN_ANCHOR_IDS[spec.key]}
          tabIndex={-1}
          data-pricing-skeleton={spec.key}
          className={spec.cardClassName}
        >
          <div className="space-y-3 sm:space-y-4">
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-9 w-36" />
            <Skeleton className="h-5 w-32" />
            <div className="space-y-2.5 sm:space-y-3 pt-3">
              {spec.featureWidths.map((widthClass, idx) => (
                <Skeleton key={idx} className={`h-4 ${widthClass}`} />
              ))}
            </div>
          </div>
          <div className="pt-3 sm:pt-4 border-t border-border flex sm:justify-end">
            <Skeleton className="h-11 w-full sm:w-44" />
          </div>
        </div>
      ))}
    </div>
  );
}

const MemoizedClerkPricingTable = React.memo(function MemoizedClerkPricingTable({
  redirectUrl,
}: {
  redirectUrl: string;
}) {
  return (
    <PricingTable
      ctaPosition="bottom"
      newSubscriptionRedirectUrl={redirectUrl}
      appearance={PRICING_TABLE_APPEARANCE}
      fallback={<PricingTableSkeleton />}
    />
  );
});

export function PricingViewTracker() {
  const searchParams = useSearchParams();
  const { isPlanLoaded, isLegacyPlanChecked, isSignedIn, effectivePlan } = useEffectivePlan();
  const trackedSourceRef = useRef<string | null>(null);
  const rawSource = searchParams.get("source");
  const safeSource = sanitizeAnalyticsSource(rawSource, "direct");

  useEffect(() => {
    if (!isPlanLoaded || !isLegacyPlanChecked) return;
    if (trackedSourceRef.current === safeSource) return;
    trackedSourceRef.current = safeSource;
    trackPricingViewed({
      source: rawSource,
      currentPlan: effectivePlan,
      isSignedIn,
    });
  }, [isPlanLoaded, isLegacyPlanChecked, isSignedIn, effectivePlan, rawSource, safeSource]);

  return null;
}

function isManagePlanButtonLabel(label: string): boolean {
  const lower = label.toLowerCase();
  return lower.includes("manage") || lower.includes("current plan") || lower.includes("active");
}

function readSwitchElementChecked(switchEl: Element): boolean | null {
  if (typeof HTMLInputElement !== "undefined" && switchEl instanceof HTMLInputElement) {
    return switchEl.checked;
  }
  const ariaChecked = switchEl.getAttribute("aria-checked");
  return ariaChecked === "true" ? true : ariaChecked === "false" ? false : null;
}

function readAnnualBillingSwitchState(card: Element): boolean | null {
  const toggleContainer = card.querySelector(".cl-pricingTableCardPeriodToggle");
  const switchEl =
    toggleContainer?.querySelector(
      'input[role="switch"], [role="switch"], input[type="checkbox"]',
    ) ?? card.querySelector('input[role="switch"], [role="switch"]');
  if (!switchEl) return null;

  const toggleText = (toggleContainer?.textContent ?? "").trim().toLowerCase();
  const isMonthlyOnlyLabel =
    toggleText.includes("monthly") &&
    !toggleText.includes("annual") &&
    !toggleText.includes("year");
  return isMonthlyOnlyLabel ? null : readSwitchElementChecked(switchEl);
}

function resolvePricingTableButtonClick(target: EventTarget | null) {
  if (typeof Element === "undefined" || !(target instanceof Element)) return null;
  const button = target.closest(".cl-pricingTableCardFooterButton");
  if (!button) return null;

  const isDisabled =
    (button instanceof HTMLButtonElement && button.disabled) ||
    button.getAttribute("aria-disabled") === "true";
  if (isDisabled || isManagePlanButtonLabel(button.textContent ?? "")) return null;

  const card = button.closest(".cl-pricingTableCard");
  if (!card) return null;

  const titleText = card.querySelector(".cl-pricingTableCardTitle")?.textContent;
  const annualSwitchChecked = readAnnualBillingSwitchState(card);
  // Prefer explicit notice or period toggle text ahead of `.cl-pricingTableCardFeePeriod`
  // (which renders "/Month" as the unit even when billed annually).
  const periodNotice =
    card.querySelector(".cl-pricingTableCardFeePeriodNotice")?.textContent?.trim() ||
    card.querySelector(".cl-pricingTableCardPeriodToggle")?.textContent?.trim() ||
    card.querySelector(".cl-pricingTableCardFeePeriod")?.textContent?.trim() ||
    undefined;

  return resolvePricingCardSelection({
    classNames: card.classList,
    titleText,
    periodText: periodNotice,
    annualSwitchChecked,
    disabled: false,
  });
}

function LegacySubscriptionNoticeCard({ legacyPlan }: { legacyPlan: PaidPlanKey | null }) {
  const heading = legacyPlan
    ? `Active Legacy Subscription (GetAt.Me ${formatPlanDisplayName(legacyPlan)})`
    : "Active Legacy Subscription";

  return (
    <div
      role="region"
      aria-labelledby="legacy-plan-notice-heading"
      className="my-6 sm:my-10 mx-auto max-w-2xl rounded-xl border border-primary/35 bg-card p-6 sm:p-8 text-center space-y-4"
    >
      <h2
        id="legacy-plan-notice-heading"
        tabIndex={-1}
        className="scroll-mt-[84px] text-2xl font-bold tracking-tight focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
      >
        {heading}
      </h2>
      <p className="text-muted-foreground">
        Your account is covered by a legacy Stripe subscription. Self-serve Clerk checkout is paused
        on your account to prevent overlapping billing. Compare every tier below or contact billing
        support to switch plans smoothly.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
        <Button asChild size="lg">
          <Link href="/contact">
            Contact Billing Support
            <PiArrowRightLight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="#compare-plans-heading">Compare All Plans</Link>
        </Button>
      </div>
    </div>
  );
}

export function PricingTableSection() {
  const searchParams = useSearchParams();
  const {
    authLoaded,
    isSignedIn,
    userId,
    isPlanLoaded,
    isLegacyPlanChecked,
    effectivePlan,
    activeLegacyPlan,
  } = useEffectivePlan();
  const rawSource = searchParams.get("source");
  const upstreamSource = sanitizeAnalyticsSource(rawSource, "pricing_page");
  const shouldAnchorPro = shouldAutoScrollToProPlan(rawSource);
  const redirectUrl = `/upgraded?source=${encodeURIComponent(upstreamSource)}`;
  const hasLegacyPlan = hasActiveLegacySubscription(activeLegacyPlan);

  const tableContainerRef = useRef<HTMLDivElement | null>(null);
  const activeSourceRef = useRef<string>(upstreamSource);
  const userCancelledScrollRef = useRef(false);
  const scrolledForSourceRef = useRef<string | null>(null);

  if (activeSourceRef.current !== upstreamSource) {
    activeSourceRef.current = upstreamSource;
    userCancelledScrollRef.current = false;
  }

  const latestAuthRef = useRef({
    isSignedIn,
    userId,
    effectivePlan,
    hasLegacyPlan,
    source: upstreamSource,
  });
  latestAuthRef.current.isSignedIn = isSignedIn;
  latestAuthRef.current.userId = userId;
  latestAuthRef.current.effectivePlan = effectivePlan;
  latestAuthRef.current.hasLegacyPlan = hasLegacyPlan;
  latestAuthRef.current.source = upstreamSource;

  const tableState = resolvePricingTableState({
    authLoaded,
    isSignedIn,
    userId,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
  });

  // Immediately cancel pending Pro auto-scroll if the user starts scrolling or navigating
  // during skeleton/hydration so we never hijack user input across `tableState` transitions.
  useEffect(() => {
    if (!shouldAnchorPro || typeof window === "undefined") return;

    const markCancelled = () => {
      userCancelledScrollRef.current = true;
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (SCROLL_CANCEL_KEYS.has(event.key)) {
        userCancelledScrollRef.current = true;
      }
    };

    window.addEventListener("wheel", markCancelled, { passive: true });
    window.addEventListener("touchstart", markCancelled, { passive: true });
    window.addEventListener("pointerdown", markCancelled, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("wheel", markCancelled);
      window.removeEventListener("touchstart", markCancelled);
      window.removeEventListener("pointerdown", markCancelled);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [shouldAnchorPro, upstreamSource]);

  // Once Clerk mounts `.cl-pricingTableCard__pro`, attach `#pro-plan` and auto-scroll cleanly
  // below the sticky navbar for booking/analytics upsell arrivals (without stealing focus).
  useEffect(() => {
    if (
      tableState.kind !== "table" ||
      !authLoaded ||
      typeof window === "undefined" ||
      !tableContainerRef.current
    ) {
      return;
    }

    const container = tableContainerRef.current;
    const canAutoScroll = shouldAnchorPro && !hasPlanAccess(effectivePlan, "pro");
    let frameId: number | null = null;
    let observer: MutationObserver | null = null;
    let timeoutId: number | null = null;

    const cleanup = () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const canProceedWithAutoScroll = () => {
      if (!canAutoScroll || userCancelledScrollRef.current) return false;
      if (scrolledForSourceRef.current === upstreamSource || window.scrollY > 40) return false;
      const hash = window.location.hash;
      if (hash !== "" && hash !== `#${PRO_PLAN_ANCHOR_ID}`) return false;
      const active = document.activeElement;
      return !active || active === document.body;
    };

    const inspectMountedCards = () => {
      frameId = null;
      let annotatedCount = 0;

      for (const tier of PAID_PLAN_ORDER) {
        const card = findVisiblePricingCardForTier(tier, container);
        if (!card) continue;
        ensureTierCardAnchorAttributes(card, tier);
        annotatedCount += 1;

        if (tier === "pro" && canProceedWithAutoScroll()) {
          // Skip scrolling when the Pro card is already comfortably visible (e.g. tall desktop).
          if (card.getBoundingClientRect().top > window.innerHeight * 0.45) {
            card.scrollIntoView({
              behavior: prefersReducedMotion() ? "auto" : "smooth",
              block: "start",
            });
          }
          scrolledForSourceRef.current = upstreamSource;
        }
      }

      if (annotatedCount === PAID_PLAN_ORDER.length) {
        cleanup();
        return true;
      }
      return false;
    };

    const scheduleCheck = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(inspectMountedCards);
    };

    if (!inspectMountedCards() && typeof MutationObserver !== "undefined") {
      observer = new MutationObserver(scheduleCheck);
      observer.observe(container, { childList: true, subtree: true });
      timeoutId = window.setTimeout(cleanup, PRO_AUTO_SCROLL_TIMEOUT_MS);
    }

    return cleanup;
  }, [tableState.kind, authLoaded, effectivePlan, shouldAnchorPro, upstreamSource]);

  const handleClickCapture = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    try {
      const authState = latestAuthRef.current;
      // Only fire checkout_started for signed-in non-legacy users initiating Clerk Checkout
      if (!authState.isSignedIn || !authState.userId || authState.hasLegacyPlan) return;

      const selection = resolvePricingTableButtonClick(event.target);
      if (!selection) return;

      const attemptId = generateAttemptId();
      createCheckoutAttempt({
        attemptId,
        userId: authState.userId,
        targetPlan: selection.planKey,
        planPeriod: selection.planPeriod,
        previousPlan: authState.effectivePlan,
        source: authState.source,
      });

      trackCheckoutStarted({
        plan: selection.planKey,
        planId: PLAN_CATALOG[selection.planKey].id,
        planPeriod: selection.planPeriod,
        source: authState.source,
        currentPlan: authState.effectivePlan,
        isSignedIn: true,
        attemptId,
      });
    } catch {
      // Never block Clerk's interactive PricingTable
    }
  }, []);

  if (tableState.kind === "loading") {
    return <PricingTableSkeleton />;
  }

  if (tableState.kind === "legacy_plan") {
    return <LegacySubscriptionNoticeCard legacyPlan={tableState.legacyPlan} />;
  }

  return (
    <div ref={tableContainerRef} onClickCapture={handleClickCapture}>
      <MemoizedClerkPricingTable redirectUrl={redirectUrl} />
    </div>
  );
}

export function PricingBottomCta() {
  const searchParams = useSearchParams();
  const legacyNoticeId = useId();
  const {
    authLoaded,
    isSignedIn,
    userId,
    isPlanLoaded,
    isLegacyPlanChecked,
    effectivePlan,
    activeLegacyPlan,
    userProfile,
  } = useEffectivePlan();
  const ctaSource = sanitizeAnalyticsSource(searchParams.get("source"), "pricing_bottom_cta");

  const ctaState = resolvePricingBottomCtaState({
    authLoaded,
    isSignedIn,
    userId,
    isPlanLoaded,
    isLegacyPlanChecked,
    effectivePlan,
    activeLegacyPlan,
    userHandle: userProfile?.handle,
  });

  const renderButtons = () => {
    switch (ctaState.kind) {
      case "signed_out":
      case "pro":
        return (
          <>
            <Button asChild size="lg">
              <Link href={ctaState.primaryHref}>
                {ctaState.primaryLabel}
                <PiArrowRightLight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/contact">Talk to Us</Link>
            </Button>
          </>
        );
      case "loading_plan":
        return (
          <>
            <Button type="button" size="lg" disabled aria-busy="true">
              Checking plan…
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/contact">Talk to Us</Link>
            </Button>
          </>
        );
      case "legacy_plan":
        return (
          <>
            <Button asChild size="lg">
              <Link href={ctaState.primaryHref} aria-describedby={legacyNoticeId}>
                {ctaState.primaryLabel}
                <PiArrowRightLight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href={ctaState.secondaryHref}>{ctaState.secondaryLabel}</Link>
            </Button>
          </>
        );
      case "upgrade":
        return (
          <>
            <TrackedCheckoutButton
              planKey="pro"
              planPeriod="annual"
              source={ctaSource}
              currentPlan={ctaState.currentPlan}
              fallbackHref="/register"
              size="lg"
              className="h-auto min-h-11 py-2.5 px-6 whitespace-normal text-center"
            >
              Upgrade to Pro ({PLAN_CATALOG.pro.price.annual} billed annually)
              <PiArrowRightLight className="ml-2 h-4 w-4 shrink-0" aria-hidden="true" />
            </TrackedCheckoutButton>
            <Button asChild variant="outline" size="lg">
              <Link href="/contact">Talk to Us</Link>
            </Button>
          </>
        );
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="flex flex-col sm:flex-row gap-4 justify-center">{renderButtons()}</div>
      <div role="status" aria-live="polite">
        {ctaState.kind === "legacy_plan" && (
          <p id={legacyNoticeId} className="mt-3 text-xs text-muted-foreground max-w-md">
            You have an active legacy subscription — contact billing support before changing plans
            to avoid overlapping subscriptions.
          </p>
        )}
      </div>
    </div>
  );
}
