"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useClerk } from "@clerk/nextjs";
import { ArrowRight, Check } from "lucide-react";
import { HandleClaimWidget } from "@/components/acquisition/handle-claim-widget";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEffectivePlan } from "@/hooks/use-effective-plan";
import { useUpsellImpression } from "@/hooks/use-upsell-impression";
import { sanitizeAnalyticsSource } from "@/lib/analytics";
import { MAX_REFERRAL_BONUS_LINKS } from "@/lib/invite-referrals";
import {
  FREE_LINK_LIMIT,
  PLAN_CATALOG,
  hasActiveLegacySubscription,
  type PlanPeriod,
} from "@/lib/plans";
import {
  resolveSeoCtaState,
  shouldTrackSeoUpsellImpression,
  type SeoCtaAuthState,
} from "@/lib/seo/cta";
import { BUILT_IN_THEMES } from "@/lib/themes";
import { SeoTrackedLink } from "./seo-tracked-link";

type SeoPageType = "compare" | "use_case" | "template";

const THEME_COUNT = BUILT_IN_THEMES.length;

const LazyTrackedCheckoutButton = dynamic(
  () =>
    import("@/components/billing/tracked-checkout-button").then((mod) => ({
      default: mod.TrackedCheckoutButton,
    })),
  {
    ssr: false,
    loading: () => (
      <Button size="lg" disabled className="min-h-11 px-6">
        Loading checkout…
      </Button>
    ),
  },
);

const PRO_HIGHLIGHTS = [
  "Unlimited links & collapsible sections",
  "Native booking form with owner .ics calendar export",
  "30-day trends & daily analytics breakdown",
  "Concierge custom domain DNS setup",
  "Client ratings, testimonials, referrals & live messaging",
] as const;

const STATE_BADGE_LABELS: Partial<Record<SeoCtaAuthState, string>> = {
  free: "Current plan: Free",
  premium: "Current plan: Premium",
  pro: "You’re on GetAt.Me Pro",
  promax: "You’re on GetAt.Me ProMax",
};

function getHeroMicrocopy(ctaState: SeoCtaAuthState, hasActiveLegacyPlan: boolean): string {
  const proPlan = PLAN_CATALOG.pro;
  if (hasActiveLegacyPlan) {
    return "You have an active legacy subscription — contact billing support before changing plans.";
  }
  switch (ctaState) {
    case "signed_out":
      return `No credit card required · Free forever · Pro ${proPlan.price.annual} billed annually (${proPlan.price.month} monthly).`;
    case "loading_plan":
      return "Checking your current subscription details…";
    case "pro":
      return "You are on GetAt.Me Pro — manage billing anytime or explore ProMax features.";
    case "promax":
      return "You are on GetAt.Me ProMax — manage your active subscription anytime.";
    case "premium":
      return `Signed in on Premium · Upgrade to Pro at ${proPlan.price.annual} billed annually (${proPlan.price.month} monthly) with prorated billing.`;
    case "free":
      return `Signed in on Free · Upgrade to Pro at ${proPlan.price.annual} billed annually (${proPlan.price.month} monthly).`;
  }
}

function getFullCardHeading(ctaState: SeoCtaAuthState, defaultHeading: string): string {
  switch (ctaState) {
    case "pro":
      return "You’re all set on GetAt.Me Pro";
    case "promax":
      return "You’re all set on GetAt.Me ProMax";
    case "signed_out":
    case "loading_plan":
    case "free":
    case "premium":
      return defaultHeading;
  }
}

function getFullCardSubtitle(
  ctaState: SeoCtaAuthState,
  hasActiveLegacyPlan: boolean,
  override?: string,
): string {
  if (hasActiveLegacyPlan && (ctaState === "free" || ctaState === "premium")) {
    return "Your account is covered by an active legacy subscription. Compare all GetAt.Me tiers or contact billing support so we can help you transition smoothly without overlapping charges.";
  }
  switch (ctaState) {
    case "pro":
      return "Your Pro conversion toolkit — unlimited links, native bookings, 30-day analytics, client reviews, live chat, and concierge custom domain — is active.";
    case "promax":
      return "Your ProMax plan is active with every GetAt.Me feature unlocked, including custom schedules, appointment payment settings, rich posts, and badge applications.";
    case "loading_plan":
      return "Loading your current plan details. You can compare every GetAt.Me tier anytime below.";
    case "premium":
      return (
        override ??
        "You already have unlimited links on Premium. Upgrade to Pro to unlock native bookings, 30-day trends, client reviews, referrals, live messaging, and concierge custom domain setup."
      );
    case "signed_out":
    case "free":
      return (
        override ??
        `Launch Free forever with ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} bonus links via friend invites) and ${THEME_COUNT} themes, or upgrade to Pro for native bookings, analytics, reviews, live chat, and a custom domain.`
      );
  }
}

function getFullCardFooterNote(ctaState: SeoCtaAuthState, hasActiveLegacyPlan: boolean): string {
  if (hasActiveLegacyPlan) {
    return "Active legacy subscription detected · Contact billing support before switching plans to avoid overlapping subscriptions.";
  }
  switch (ctaState) {
    case "signed_out":
      return `No credit card required to start Free forever · Cancel anytime; access continues through your paid period · ${PLAN_CATALOG.premium.name} from ${PLAN_CATALOG.premium.price.annual} annual, ${PLAN_CATALOG.pro.name} ${PLAN_CATALOG.pro.price.annual} annual (${PLAN_CATALOG.pro.price.month} monthly), ${PLAN_CATALOG.promax.name} ${PLAN_CATALOG.promax.price.annual} annual.`;
    case "loading_plan":
      return `All plans derive live rates from GetAt.Me billing: ${PLAN_CATALOG.premium.name} ${PLAN_CATALOG.premium.price.annual}, ${PLAN_CATALOG.pro.name} ${PLAN_CATALOG.pro.price.annual}, ${PLAN_CATALOG.promax.name} ${PLAN_CATALOG.promax.price.annual} annual.`;
    case "free":
      return "Upgrade anytime · Cancel anytime; access continues through your current billing period.";
    case "premium":
      return "Upgrade anytime (prorated) · Cancel anytime; access continues through your current billing period.";
    case "pro":
    case "promax":
      return "Manage or cancel your subscription anytime from your account.";
  }
}

function BillingPeriodToggle({
  selectedPeriod,
  onSelect,
}: {
  selectedPeriod: PlanPeriod;
  onSelect: (period: PlanPeriod) => void;
}) {
  const activePrice = PLAN_CATALOG.pro.price[selectedPeriod];
  const cadenceLabel = selectedPeriod === "annual" ? "billed annually" : "billed monthly";

  return (
    <div className="shrink-0 space-y-2">
      <div
        role="group"
        aria-label="Billing period"
        className="inline-flex rounded-lg border border-border bg-popover p-1"
      >
        {(["annual", "month"] as const).map((period) => {
          const isSelected = selectedPeriod === period;
          return (
            <button
              key={period}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(period)}
              className={`min-h-11 rounded-md px-4 text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary ${
                isSelected ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-card"
              }`}
            >
              {period === "annual" ? "Annual" : "Monthly"}
            </button>
          );
        })}
      </div>
      <div aria-live="polite" aria-atomic="true" className="text-sm text-foreground">
        <span className="text-xl font-bold text-primary">{activePrice}</span>{" "}
        <span className="text-muted-foreground">({cadenceLabel})</span>
      </div>
    </div>
  );
}

function SignedOutActions({
  safeSource,
  pricingHref,
  pageType,
  slug,
  secondaryLabel,
}: {
  safeSource: string;
  pricingHref: string;
  pageType: SeoPageType;
  slug: string;
  secondaryLabel: string;
}) {
  return (
    <>
      <Button
        asChild
        size="lg"
        className="min-h-11 px-6 text-base focus-visible:ring-2 focus-visible:ring-primary"
      >
        <SeoTrackedLink
          href="/register"
          linkName="seo_free_signup_cta"
          source={safeSource}
          pageType={pageType}
          slug={slug}
          className="font-semibold no-underline"
        >
          Create Your Free Page
          <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
        </SeoTrackedLink>
      </Button>
      <Button
        asChild
        variant="outline"
        size="lg"
        className="min-h-11 border-border px-6 text-base hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary"
      >
        <SeoTrackedLink
          href={pricingHref}
          linkName="seo_compare_plans_cta"
          source={safeSource}
          pageType={pageType}
          slug={slug}
          plan="pro"
          className="font-semibold no-underline"
        >
          {secondaryLabel}
        </SeoTrackedLink>
      </Button>
    </>
  );
}

function UpgradeToProActions({
  currentPlan,
  checkoutPeriod,
  safeSource,
  pricingHref,
  pageType,
  slug,
  primaryLabel,
}: {
  currentPlan: "free" | "premium";
  checkoutPeriod: PlanPeriod;
  safeSource: string;
  pricingHref: string;
  pageType: SeoPageType;
  slug: string;
  primaryLabel: string;
}) {
  return (
    <>
      <LazyTrackedCheckoutButton
        planKey="pro"
        planPeriod={checkoutPeriod}
        source={safeSource}
        currentPlan={currentPlan}
        size="lg"
        className="min-h-11 px-6 text-base focus-visible:ring-2 focus-visible:ring-primary"
      >
        {primaryLabel}
        <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
      </LazyTrackedCheckoutButton>
      <Button
        asChild
        variant="outline"
        size="lg"
        className="min-h-11 border-border px-6 text-base hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary"
      >
        <SeoTrackedLink
          href={pricingHref}
          linkName="seo_compare_plans_cta"
          source={safeSource}
          pageType={pageType}
          slug={slug}
          plan="pro"
          className="font-semibold no-underline"
        >
          Compare All Plans
        </SeoTrackedLink>
      </Button>
    </>
  );
}

function LegacyBillingActions({
  ctaState,
  safeSource,
  pricingHref,
  pageType,
  slug,
}: {
  ctaState: SeoCtaAuthState;
  safeSource: string;
  pricingHref: string;
  pageType: SeoPageType;
  slug: string;
}) {
  const primaryLabel =
    ctaState === "pro"
      ? "View Plans & Explore ProMax"
      : ctaState === "promax"
        ? "View All Plans"
        : "Compare All Plans";

  return (
    <>
      <Button
        asChild
        size="lg"
        className="min-h-11 px-6 text-base focus-visible:ring-2 focus-visible:ring-primary"
      >
        <SeoTrackedLink
          href={pricingHref}
          linkName="seo_compare_plans_cta"
          source={safeSource}
          pageType={pageType}
          slug={slug}
          className="font-semibold no-underline"
        >
          {primaryLabel}
          <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
        </SeoTrackedLink>
      </Button>
      <Button
        asChild
        variant="outline"
        size="lg"
        className="min-h-11 border-border px-6 text-base hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary"
      >
        <SeoTrackedLink
          href="/contact"
          linkName="seo_legacy_billing_support_cta"
          source={safeSource}
          pageType={pageType}
          slug={slug}
          className="font-semibold no-underline"
        >
          Contact Billing Support
        </SeoTrackedLink>
      </Button>
    </>
  );
}

function ActiveProActions({
  ctaState,
  safeSource,
  pricingHref,
  pageType,
  slug,
  onManageSubscription,
}: {
  ctaState: "pro" | "promax";
  safeSource: string;
  pricingHref: string;
  pageType: SeoPageType;
  slug: string;
  onManageSubscription: () => void;
}) {
  return (
    <>
      <Button
        asChild
        size="lg"
        className="min-h-11 px-6 text-base focus-visible:ring-2 focus-visible:ring-primary"
      >
        <SeoTrackedLink
          href={pricingHref}
          linkName="seo_compare_plans_cta"
          source={safeSource}
          pageType={pageType}
          slug={slug}
          className="font-semibold no-underline"
        >
          {ctaState === "pro" ? "View Plans & Explore ProMax" : "View All Plans"}
          <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
        </SeoTrackedLink>
      </Button>
      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={onManageSubscription}
        className="min-h-11 border-border px-6 text-base hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary"
      >
        Manage Subscription
      </Button>
    </>
  );
}

function renderCtaActions(params: {
  ctaState: SeoCtaAuthState;
  hasActiveLegacyPlan: boolean;
  variant: "hero" | "full";
  checkoutPeriod: PlanPeriod;
  safeSource: string;
  pricingHref: string;
  pageType: SeoPageType;
  slug: string;
  onManageSubscription: () => void;
}) {
  const activeProPrice = PLAN_CATALOG.pro.price[params.checkoutPeriod];
  const cadenceLabel = params.checkoutPeriod === "annual" ? "billed annually" : "billed monthly";

  if (params.ctaState === "signed_out") {
    const secondaryLabel =
      params.variant === "hero"
        ? "Compare Plans & Pricing"
        : `Compare Plans & Pricing (${activeProPrice} ${cadenceLabel})`;
    return (
      <SignedOutActions
        safeSource={params.safeSource}
        pricingHref={params.pricingHref}
        pageType={params.pageType}
        slug={params.slug}
        secondaryLabel={secondaryLabel}
      />
    );
  }

  if (params.ctaState === "loading_plan") {
    return (
      <Button
        asChild
        variant="outline"
        size="lg"
        className="min-h-11 border-border px-6 text-base hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary"
      >
        <SeoTrackedLink
          href={params.pricingHref}
          linkName="seo_compare_plans_cta"
          source={params.safeSource}
          pageType={params.pageType}
          slug={params.slug}
          className="font-semibold no-underline"
        >
          Compare All Plans
          <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
        </SeoTrackedLink>
      </Button>
    );
  }

  if (params.hasActiveLegacyPlan) {
    return (
      <LegacyBillingActions
        ctaState={params.ctaState}
        safeSource={params.safeSource}
        pricingHref={params.pricingHref}
        pageType={params.pageType}
        slug={params.slug}
      />
    );
  }

  if (params.ctaState === "free" || params.ctaState === "premium") {
    const primaryLabel =
      params.variant === "hero"
        ? `Upgrade to Pro (${activeProPrice} annual)`
        : `Upgrade to Pro — ${activeProPrice} (${cadenceLabel})`;
    return (
      <UpgradeToProActions
        currentPlan={params.ctaState}
        checkoutPeriod={params.checkoutPeriod}
        safeSource={params.safeSource}
        pricingHref={params.pricingHref}
        pageType={params.pageType}
        slug={params.slug}
        primaryLabel={primaryLabel}
      />
    );
  }

  return (
    <ActiveProActions
      ctaState={params.ctaState}
      safeSource={params.safeSource}
      pricingHref={params.pricingHref}
      pageType={params.pageType}
      slug={params.slug}
      onManageSubscription={params.onManageSubscription}
    />
  );
}

interface SeoConversionCtaProps {
  readonly source: string;
  readonly pageType: SeoPageType;
  readonly slug: string;
  readonly variant: "hero" | "full";
  readonly heading?: string;
  readonly subtitle?: string;
}

export function SeoConversionCta({
  source,
  pageType,
  slug,
  variant,
  heading = "Start free today, upgrade to Pro whenever you are ready",
  subtitle,
}: SeoConversionCtaProps) {
  const {
    authLoaded,
    isSignedIn,
    userId,
    isPlanLoaded,
    isLegacyPlanChecked,
    effectivePlan,
    activeLegacyPlan,
  } = useEffectivePlan();
  const { openUserProfile } = useClerk();
  const [selectedPeriod, setSelectedPeriod] = useState<PlanPeriod>("annual");

  const safeSource = sanitizeAnalyticsSource(source, "seo_page");
  const pricingHref = `/pricing?source=${encodeURIComponent(safeSource)}`;
  const hasActiveLegacyPlan = hasActiveLegacySubscription(activeLegacyPlan);
  const resolvedPlanLoaded = isPlanLoaded && isLegacyPlanChecked;
  const ctaState = resolveSeoCtaState({
    authLoaded,
    isSignedIn,
    userId,
    isPlanLoaded: resolvedPlanLoaded,
    effectivePlan,
  });
  const checkoutPeriod: PlanPeriod = variant === "hero" ? "annual" : selectedPeriod;

  const upsellRef = useUpsellImpression<HTMLElement>(
    shouldTrackSeoUpsellImpression({
      variant,
      isPlanLoaded: resolvedPlanLoaded,
      effectivePlan,
      hasActiveLegacyPlan,
    }),
    safeSource,
    "pro",
    effectivePlan,
    isSignedIn,
  );

  const actionButtons = renderCtaActions({
    ctaState,
    hasActiveLegacyPlan,
    variant,
    checkoutPeriod,
    safeSource,
    pricingHref,
    pageType,
    slug,
    onManageSubscription: () => openUserProfile(),
  });

  if (variant === "hero") {
    if (ctaState === "signed_out") {
      return (
        <div className="space-y-3">
          <HandleClaimWidget surface={safeSource} variant="compact" />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button
              asChild
              variant="outline"
              size="lg"
              className="min-h-11 border-border px-5 text-sm hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary"
            >
              <SeoTrackedLink
                href={pricingHref}
                linkName="seo_compare_plans_cta"
                source={safeSource}
                pageType={pageType}
                slug={slug}
                plan="pro"
                className="font-semibold no-underline"
              >
                Compare Plans &amp; Pricing
              </SeoTrackedLink>
            </Button>
          </div>
          <p className="mb-0 text-xs text-muted-foreground">
            {getHeroMicrocopy(ctaState, hasActiveLegacyPlan)}
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">{actionButtons}</div>
        <p className="mb-0 text-xs text-muted-foreground">
          {getHeroMicrocopy(ctaState, hasActiveLegacyPlan)}
        </p>
      </div>
    );
  }

  const badgeLabel = STATE_BADGE_LABELS[ctaState];
  const isAlreadyProOrMax = ctaState === "pro" || ctaState === "promax";
  const showBillingToggle =
    !hasActiveLegacyPlan && ctaState !== "loading_plan" && !isAlreadyProOrMax;
  const showProHighlights = !isAlreadyProOrMax;
  const resolvedHeading = getFullCardHeading(ctaState, heading);
  const footerNote = getFullCardFooterNote(ctaState, hasActiveLegacyPlan);

  return (
    <section
      ref={upsellRef}
      aria-labelledby={`cta-heading-${slug}`}
      className="w-full border-t border-border/50 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-5xl px-4">
        <div className="rounded-2xl border border-primary/35 bg-card p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="max-w-2xl space-y-2">
              {badgeLabel && (
                <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">
                  {badgeLabel}
                </Badge>
              )}
              <h2
                id={`cta-heading-${slug}`}
                className="text-2xl font-bold tracking-tight sm:text-3xl"
              >
                {resolvedHeading}
              </h2>
              <p className="mb-0 text-base text-muted-foreground">
                {getFullCardSubtitle(ctaState, hasActiveLegacyPlan, subtitle)}
              </p>
            </div>

            {showBillingToggle && (
              <BillingPeriodToggle selectedPeriod={selectedPeriod} onSelect={setSelectedPeriod} />
            )}
          </div>

          {showProHighlights && (
            <ul className="grid gap-2.5 text-sm text-foreground/90 sm:grid-cols-2">
              {PRO_HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {actionButtons}
          </div>

          <p className="mb-0 text-xs text-muted-foreground">{footerNote}</p>
        </div>
      </div>
    </section>
  );
}
