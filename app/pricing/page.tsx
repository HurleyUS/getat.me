import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PiArrowDownLight, PiArrowRightLight, PiCheckCircleLight } from "react-icons/pi";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  PricingBottomCta,
  PricingHeroSourceHeader,
  PricingHeroSourceHeaderFallback,
  PricingTableSection,
  PricingTableSkeleton,
  PricingViewTracker,
} from "@/components/pricing/pricing-page-client";
import { PlanFitEstimator } from "@/components/pricing/plan-fit-estimator";
import { PricingStackSavingsSection } from "@/components/pricing/pricing-stack-savings-section";
import { MAX_REFERRAL_BONUS_LINKS } from "@/lib/invite-referrals";
import { FREE_LINK_LIMIT, PLAN_CATALOG } from "@/lib/plans";
import { resolveClerkFrontendOrigin } from "@/lib/pricing-cta";
import {
  SITE_URL,
  TWITTER_CREATOR,
  buildRouteOgImage,
  buildSoftwareApplicationJsonLd,
  serializeJsonLd,
} from "@/lib/structured-data";

const pricingOgImage = buildRouteOgImage(
  "/pricing",
  "GetAt.Me Pricing — Free, Premium, Pro & ProMax Plans",
);

export const metadata: Metadata = {
  title: "Pricing",
  description: `Simple, transparent pricing for GetAt.Me. Start Free ($0/mo, up to ${FREE_LINK_LIMIT} links), or upgrade to Premium (${PLAN_CATALOG.premium.price.annual}), Pro (${PLAN_CATALOG.pro.price.annual}), or ProMax (${PLAN_CATALOG.promax.price.annual}) billed annually.`,
  alternates: {
    canonical: `${SITE_URL}/pricing`,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${SITE_URL}/pricing`,
    siteName: "GetAt.Me",
    title: "Pricing | GetAt.Me",
    description: `Start free forever, or upgrade to Premium (${PLAN_CATALOG.premium.price.annual}), Pro (${PLAN_CATALOG.pro.price.annual}), or ProMax (${PLAN_CATALOG.promax.price.annual}) billed annually.`,
    images: [pricingOgImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pricing | GetAt.Me",
    description: `Start free forever, or upgrade to Premium (${PLAN_CATALOG.premium.price.annual}), Pro (${PLAN_CATALOG.pro.price.annual}), or ProMax (${PLAN_CATALOG.promax.price.annual}) billed annually.`,
    creator: TWITTER_CREATOR,
    images: [pricingOgImage],
  },
};

const comparisonRows = [
  {
    feature: "Links",
    free: `Up to ${FREE_LINK_LIMIT} (+ up to ${MAX_REFERRAL_BONUS_LINKS} with friend invites)`,
    premium: "Unlimited",
    pro: "Unlimited",
    promax: "Unlimited",
  },
  {
    feature: "Custom branding & 9 themes",
    free: "Included",
    premium: "Included",
    pro: "Included",
    promax: "Included",
  },
  {
    feature: "Analytics",
    free: "Basic totals",
    premium: "Basic totals",
    pro: "30-day trends & daily breakdown",
    promax: "30-day trends & daily breakdown",
  },
  {
    feature: "Custom domain",
    free: "Not included",
    premium: "Not included",
    pro: "Included (concierge DNS setup)",
    promax: "Included (concierge DNS setup)",
  },
  {
    feature: "Booking form",
    free: "Not included",
    premium: "Not included",
    pro: "Included (Mon–Fri 9–5)",
    promax: "Included + custom schedules",
  },
  {
    feature: "Client referrals, social proof & live messaging",
    free: "Not included",
    premium: "Not included",
    pro: "Included",
    promax: "Included",
  },
  {
    feature: "Appointment payment settings",
    free: "Not included",
    premium: "Not included",
    pro: "Not included",
    promax: "Included",
  },
  {
    feature: "Rich media posts, referral commissions & badges",
    free: "Not included",
    premium: "Not included",
    pro: "Not included",
    promax: "Included (Verified & Vetted)",
  },
] as const;

const pricingFaqs = [
  {
    q: "What is included on the Free plan?",
    a: `The Free plan is $0/mo forever with ${FREE_LINK_LIMIT} base links (plus up to ${MAX_REFERRAL_BONUS_LINKS} bonus link slots via friend invites, up to ${FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS} total), custom themes and branding, basic page-view and link-click totals, and your personal getat.me/yourname handle. No credit card is required.`,
  },
  {
    q: "Which plan should I choose — Premium, Pro, or ProMax?",
    a: `Choose Premium (${PLAN_CATALOG.premium.price.annual} annual / ${PLAN_CATALOG.premium.price.month} monthly) if you only need unlimited links. Choose Pro (${PLAN_CATALOG.pro.price.annual} annual / ${PLAN_CATALOG.pro.price.month} monthly) for bookings, detailed 30-day analytics, concierge custom domain setup, social proof, referrals, and live messaging. Choose ProMax (${PLAN_CATALOG.promax.price.annual} annual / ${PLAN_CATALOG.promax.price.month} monthly) to configure appointment payment settings, set custom booking availability, publish rich media posts, earn referral commissions, and apply for Verified & Vetted badges.`,
  },
  {
    q: "Can I change plans later?",
    a: "Yes. You can upgrade or downgrade your plan at any time from your account settings. Changes take effect immediately and billing is prorated.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major credit cards, debit cards, and other payment methods through our secure payment processing partner.",
  },
  {
    q: "What happens if I cancel?",
    a: "If you cancel a paid plan, you keep access to paid features until the end of your current billing period. After that, your account reverts to the Free plan.",
  },
  {
    q: "Do you offer refunds?",
    a: "We handle refunds on a case-by-case basis in accordance with applicable consumer protection laws. Contact us if you have concerns about your subscription.",
  },
];

export default function PricingPage() {
  const jsonLd = serializeJsonLd(buildSoftwareApplicationJsonLd());
  const clerkOrigin = resolveClerkFrontendOrigin(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <div className="w-full">
      {clerkOrigin && (
        <>
          <link rel="preconnect" href={clerkOrigin} crossOrigin="anonymous" />
          <link rel="preconnect" href={clerkOrigin} />
          <link rel="dns-prefetch" href={clerkOrigin} />
        </>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <Suspense fallback={null}>
        <PricingViewTracker />
      </Suspense>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/40 pt-6 pb-6 sm:pt-16 sm:pb-12 md:py-20 md:pt-24">
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.04]" />
        <div className="absolute -top-24 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-radial-[at_50%_0%] from-primary/15 via-transparent to-transparent blur-3xl" />
        <div className="absolute bottom-0 right-0 h-48 w-48 bg-radial-[at_100%_100%] from-secondary/10 to-transparent blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 text-center space-y-3 sm:space-y-5 md:space-y-6">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight motion-safe:animate-fade-in-up">
            Plans that grow
            <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
              {" "}
              with you
            </span>
          </h1>
          <p className="text-sm sm:text-lg text-muted-foreground max-w-2xl mx-auto motion-safe:animate-fade-in-up-delay-1">
            Start free forever with {FREE_LINK_LIMIT} base links (plus up to{" "}
            {MAX_REFERRAL_BONUS_LINKS} bonus links via friend invites), or upgrade when you are
            ready. Paid plans start at {PLAN_CATALOG.premium.price.annual} billed annually (
            {PLAN_CATALOG.pro.price.annual} for Pro, {PLAN_CATALOG.promax.price.annual} for ProMax).
          </p>
          <Suspense fallback={<PricingHeroSourceHeaderFallback />}>
            <PricingHeroSourceHeader />
          </Suspense>
        </div>
      </section>

      {/* Clerk Live Pricing Table */}
      <section className="py-4 md:py-8" aria-labelledby="subscription-plans-heading">
        <div className="container mx-auto px-4">
          <h2 id="subscription-plans-heading" className="sr-only">
            Subscription plans
          </h2>
          <div className="flex justify-center">
            <div className="w-full max-w-6xl">
              <Suspense fallback={<PricingTableSkeleton />}>
                <PricingTableSection />
              </Suspense>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href="#plan-fit-estimator"
              className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-1.5 rounded-md border border-border bg-card/70 px-4 py-2 text-xs sm:text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary/50 hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span>Not sure which plan? Try the Plan Fit Estimator</span>
              <PiArrowDownLight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            </a>
            <a
              href="#stack-savings-calculator"
              className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-1.5 rounded-md border border-primary/35 bg-primary/10 px-4 py-2 text-xs sm:text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span>Calculate Tool-Consolidation Savings</span>
              <PiArrowDownLight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Interactive Plan Fit & Annual-Savings Estimator */}
      <PlanFitEstimator />

      {/* Interactive Creator Tool-Consolidation & Annual-Savings Calculator */}
      <PricingStackSavingsSection />

      {/* Server-rendered Compare All Plans Matrix (indexable & accessible) */}
      <section className="py-12 border-t border-border/40">
        <div className="container mx-auto max-w-6xl px-4 space-y-6">
          <div className="text-center space-y-2">
            <h2
              id="compare-plans-heading"
              tabIndex={-1}
              className="scroll-mt-[84px] text-3xl font-bold tracking-tight focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
            >
              Compare All Plans
            </h2>
            <p className="text-muted-foreground">
              Every plan includes a personalized getat.me handle and custom themes. Annual billing
              saves compared to monthly rates.
            </p>
          </div>

          <div
            className="overflow-x-auto rounded-lg border border-border bg-card/30 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            tabIndex={0}
            role="region"
            aria-labelledby="compare-plans-heading"
          >
            <table className="w-full min-w-[680px] text-left text-sm">
              <caption className="sr-only">
                Comparison of GetAt.Me Free, Premium, Pro, and ProMax plan prices and features
              </caption>
              <thead className="border-b border-border bg-card/80">
                <tr>
                  <th scope="col" className="p-4 font-semibold">
                    Feature
                  </th>
                  <th scope="col" className="p-4 font-semibold">
                    <div>Free</div>
                    <div className="text-xs font-normal text-muted-foreground">$0/mo forever</div>
                  </th>
                  <th scope="col" className="p-4 font-semibold">
                    <div>{PLAN_CATALOG.premium.name}</div>
                    <div className="text-xs font-normal text-muted-foreground">
                      {PLAN_CATALOG.premium.price.annual} annual ·{" "}
                      {PLAN_CATALOG.premium.price.month} monthly
                    </div>
                  </th>
                  <th scope="col" className="p-4 font-semibold bg-primary/10">
                    <div>{PLAN_CATALOG.pro.name} (Recommended)</div>
                    <div className="text-xs font-normal text-foreground/90">
                      {PLAN_CATALOG.pro.price.annual} annual · {PLAN_CATALOG.pro.price.month}{" "}
                      monthly
                    </div>
                  </th>
                  <th scope="col" className="p-4 font-semibold">
                    <div>{PLAN_CATALOG.promax.name}</div>
                    <div className="text-xs font-normal text-muted-foreground">
                      {PLAN_CATALOG.promax.price.annual} annual · {PLAN_CATALOG.promax.price.month}{" "}
                      monthly
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {comparisonRows.map((row) => (
                  <tr key={row.feature}>
                    <th scope="row" className="p-4 font-medium text-foreground">
                      {row.feature}
                    </th>
                    <td className="p-4 text-muted-foreground">{row.free}</td>
                    <td className="p-4 text-muted-foreground">{row.premium}</td>
                    <td className="p-4 font-medium text-foreground bg-primary/5">{row.pro}</td>
                    <td className="p-4 text-muted-foreground">{row.promax}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 md:py-24 border-t border-border/40">
        <div className="mx-auto max-w-3xl px-4">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl font-bold tracking-tight">Pricing Questions</h2>
            <p className="text-muted-foreground text-lg">
              Common questions about billing, plans, and payments.
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-3">
            {pricingFaqs.map((item, idx) => (
              <AccordionItem
                key={idx}
                value={`pricing-faq-${idx}`}
                className="border border-border/50 rounded-lg px-6 bg-card/30 backdrop-blur-xs transition-all duration-300 hover:border-primary/30 hover:bg-card/60 data-[state=open]:border-primary/40 data-[state=open]:bg-card/50 data-[state=open]:shadow-lg data-[state=open]:shadow-primary/5"
              >
                <AccordionTrigger className="text-left text-base font-semibold hover:no-underline py-5 [&[data-state=open]]:text-primary">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed text-[0.95rem] pb-5">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section className="py-16 border-t border-border/40">
        <div className="mx-auto max-w-2xl px-4 text-center space-y-6">
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10"
            aria-hidden="true"
          >
            <PiCheckCircleLight className="h-7 w-7 text-primary" />
          </div>
          <h2 className="text-2xl font-bold">Ready to grow your page?</h2>
          <p className="text-muted-foreground">
            Start free with no credit card required, or upgrade to Pro (
            {PLAN_CATALOG.pro.price.annual} billed annually) whenever you are ready.
          </p>
          <Suspense
            fallback={
              <div className="flex flex-col items-center">
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button asChild size="lg">
                    <Link href="/register">
                      Get Started Free
                      <PiArrowRightLight className="ml-2 h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link href="/contact">Talk to Us</Link>
                  </Button>
                </div>
              </div>
            }
          >
            <PricingBottomCta />
          </Suspense>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-4 text-sm text-muted-foreground">
            <Link href="/compare" className="font-medium hover:text-foreground">
              Compare GetAt.Me vs Linktree, Beacons &amp; Stan Store
            </Link>
            <Link href="/use-cases" className="font-medium hover:text-foreground">
              Explore Role Use Cases
            </Link>
            <Link href="/templates" className="font-medium hover:text-foreground">
              Preview Bio Page Templates
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
