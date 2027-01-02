import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StackSavingsCalculator } from "@/components/pricing/stack-savings-calculator";
import { ProConversionPreviewStrip } from "@/components/seo/pro-conversion-preview-strip";
import { SeoConversionCta } from "@/components/seo/seo-conversion-cta";
import { SeoFaqSection } from "@/components/seo/seo-faq-section";
import { SeoJsonLd } from "@/components/seo/seo-json-ld";
import { SeoPageHero } from "@/components/seo/seo-page-hero";
import { SeoRelatedLinks } from "@/components/seo/seo-related-links";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MAX_REFERRAL_BONUS_LINKS } from "@/lib/invite-referrals";
import { FREE_LINK_LIMIT, PLAN_CATALOG } from "@/lib/plans";
import { COMPARISON_DISCLAIMER, COMPARISON_PAGES } from "@/lib/seo/comparisons";
import { buildSeoPageMetadata } from "@/lib/seo/metadata";
import { SEO_HUB_PAGES, resolveRelatedLinks } from "@/lib/seo/registry";
import { buildSeoPageGraphJsonLd } from "@/lib/structured-data";

export const dynamic = "force-static";

const hub = SEO_HUB_PAGES.compare;

export const metadata = buildSeoPageMetadata({
  path: hub.path,
  title: hub.title,
  description: hub.description,
  keywords: [
    "linktree alternative",
    "beacons alternative",
    "stan store alternative",
    "carrd link in bio alternative",
    "bio.link alternative",
    "campsite.bio alternative",
    "taplink alternative",
    "bento.me alternative",
    "later linkin.bio alternative",
    "shorby alternative",
    "milkshake alternative",
    "koji alternative",
    "hoo.be alternative",
    "lnk.bio alternative",
    "tap bio alternative",
    "bio site alternative",
    "squarespace bio sites alternative",
    "snipfeed alternative",
    "planoly creator store alternative",
    "pillar alternative",
    "pillar.io alternative",
    "pensight alternative",
    "pensight.com alternative",
    "zaap alternative",
    "zaap.ai alternative",
    "komi alternative",
    "komi.io alternative",
    "solo.to alternative",
    "solo to link in bio alternative",
    "hopp alternative",
    "hopp by wix alternative",
    "direct.me alternative",
    "direct me link in bio alternative",
    "allmylinks alternative",
    "allmylinks link in bio alternative",
    "liinks alternative",
    "liinks.co alternative",
    "flowcode alternative",
    "flowpage alternative",
    "bitly alternative",
    "bitly pages alternative",
    "uniqode alternative",
    "uniqode linkpage alternative",
    "beaconstac alternative",
    "hihello alternative",
    "hihello digital business card alternative",
    "hihello.com alternative",
    "popl alternative",
    "popl digital business card alternative",
    "popl.co alternative",
    "blinq alternative",
    "blinq digital business card alternative",
    "blinq.me alternative",
    "dot card alternative",
    "dot card digital business card alternative",
    "dotcards.net alternative",
    "linq alternative",
    "linq digital business card alternative",
    "linqapp.com alternative",
    "mobilo alternative",
    "mobilo digital business card alternative",
    "mobilocard.com alternative",
    "link in bio comparison 2026",
  ],
});

const breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Compare", path: hub.path },
] as const;

const jsonLd = buildSeoPageGraphJsonLd({
  path: hub.path,
  name: hub.title,
  description: hub.description,
  dateModified: hub.lastModified,
  breadcrumbs,
  faqs: hub.faqs,
  collectionItems: COMPARISON_PAGES.map((item) => ({
    name: `GetAt.Me vs ${item.competitorName}`,
    path: item.path,
    description: item.shortSummary,
  })),
});

const relatedCards = resolveRelatedLinks({
  useCases: ["consultants", "coaches", "creators"],
  templates: ["consultant-booking-page", "creator-media-kit-bio"],
  blogs: ["best-link-in-bio-alternatives-2026"],
});

export default function CompareHubPage() {
  const freeLinksSummary = `Free forever (${FREE_LINK_LIMIT} base + up to ${MAX_REFERRAL_BONUS_LINKS} invite bonus links)`;
  const getAtMePaidSummary = `Premium ${PLAN_CATALOG.premium.price.annual} · Pro ${PLAN_CATALOG.pro.price.annual} annual (${PLAN_CATALOG.pro.price.month} monthly)`;

  return (
    <div className="w-full overflow-x-clip">
      <SeoJsonLd data={jsonLd} />

      <SeoPageHero
        breadcrumbs={breadcrumbs}
        eyebrow={hub.eyebrow}
        h1={hub.h1}
        lead={hub.lead}
        updatedLabel="Verified December 2026 · Pricing derived directly from live GetAt.Me plans"
        actions={
          <SeoConversionCta
            variant="hero"
            source={hub.source}
            pageType="compare"
            slug="compare_hub"
          />
        }
      />

      {/* Side-by-side multi-platform overview matrix */}
      <section aria-labelledby="all-platforms-matrix-heading" className="w-full py-14 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 space-y-6">
          <div className="space-y-2">
            <h2
              id="all-platforms-matrix-heading"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              At-a-Glance Comparison Matrix (2026)
            </h2>
            <p className="text-base text-muted-foreground">
              Compare free tiers, starting paid rates, custom domains, and native booking support
              across every major platform.
            </p>
          </div>

          <p className="mb-0 text-xs text-muted-foreground md:hidden">
            Swipe horizontally to compare all columns.
          </p>

          <div
            className="overflow-x-auto rounded-xl border border-border bg-card focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            tabIndex={0}
            role="region"
            aria-label="At-a-glance platform comparison table"
          >
            <table className="w-full min-w-[740px] text-left text-sm">
              <caption className="sr-only">
                {`Side-by-side comparison of GetAt.Me, ${COMPARISON_PAGES.map((item) => item.competitorName).join(", ")} across free plans, paid pricing, custom domains, and native booking`}
              </caption>
              <thead className="border-b border-border bg-popover">
                <tr>
                  <th scope="col" className="p-4 font-semibold text-foreground">
                    Platform
                  </th>
                  <th scope="col" className="p-4 font-semibold text-foreground">
                    Free Tier
                  </th>
                  <th scope="col" className="p-4 font-semibold text-foreground">
                    Paid Pricing
                  </th>
                  <th scope="col" className="p-4 font-semibold text-foreground">
                    Custom Domain
                  </th>
                  <th scope="col" className="p-4 font-semibold text-foreground">
                    Native Booking
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                <tr className="bg-primary/10">
                  <th scope="row" className="p-4 align-top font-bold text-foreground">
                    GetAt.Me
                  </th>
                  <td className="p-4 align-top font-medium text-foreground">{freeLinksSummary}</td>
                  <td className="p-4 align-top font-medium text-foreground">
                    {getAtMePaidSummary}
                  </td>
                  <td className="p-4 align-top font-medium text-foreground">
                    Included on Pro &amp; ProMax (concierge DNS setup)
                  </td>
                  <td className="p-4 align-top font-medium text-foreground">
                    Included on Pro (owner .ics export); custom schedules on ProMax
                  </td>
                </tr>
                {COMPARISON_PAGES.map((item) => (
                  <tr key={item.slug}>
                    <th scope="row" className="p-4 align-top font-semibold text-foreground">
                      <Link
                        href={item.path}
                        className="inline-flex min-h-11 min-w-11 items-start font-semibold text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:rounded-xs sm:min-h-0 sm:min-w-0"
                      >
                        {item.competitorName}
                      </Link>
                    </th>
                    <td className="p-4 align-top text-muted-foreground">
                      {item.competitorFreeTier}
                    </td>
                    <td className="p-4 align-top text-muted-foreground">
                      {item.competitorPaidSummary}
                    </td>
                    <td className="p-4 align-top text-muted-foreground">
                      {item.competitorCustomDomain}
                    </td>
                    <td className="p-4 align-top text-muted-foreground">
                      {item.competitorBooking}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-muted-foreground">{COMPARISON_DISCLAIMER}</p>
        </div>
      </section>

      {/* Interactive Handle Preview & Pro Capabilities Strip */}
      <ProConversionPreviewStrip surface="compare_hub" />

      {/* Head-to-head directory */}
      <section aria-labelledby="head-to-head-guides-heading" className="w-full py-14 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 space-y-6">
          <div className="space-y-2">
            <h2
              id="head-to-head-guides-heading"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              Head-to-Head Comparison Guides
            </h2>
            <p className="text-base text-muted-foreground">
              Dive into detailed feature tables, honest pros and cons, and 5-minute migration steps
              for each platform.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {COMPARISON_PAGES.map((item) => (
              <Link
                key={item.slug}
                href={item.path}
                className="group block h-full rounded-xl font-normal no-underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Card className="flex h-full flex-col border-border/60 bg-card transition-colors group-hover:border-primary/50">
                  <CardHeader className="pb-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                      {item.competitorCategory}
                    </span>
                    <CardTitle className="mt-1 text-lg font-bold text-foreground group-hover:text-primary">
                      <h3>GetAt.Me vs {item.competitorName}</h3>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-1">
                    <p className="mb-0 text-sm leading-relaxed text-muted-foreground">
                      {item.shortSummary}
                    </p>
                    <span className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary sm:min-h-0">
                      <span>Compare GetAt.Me vs {item.competitorName}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Creator Tool-Consolidation & Annual-Savings Calculator */}
      <StackSavingsCalculator surface="compare_hub" />

      <SeoConversionCta
        variant="full"
        source={hub.source}
        pageType="compare"
        slug="compare_hub"
        heading="Switch to a relationship-first link-in-bio without risk"
      />

      <SeoFaqSection
        headingId="compare-hub-faq-heading"
        heading="Comparison Questions"
        subtitle="Answers on pricing, custom domains, and switching from another link-in-bio."
        faqs={hub.faqs}
      />

      <SeoRelatedLinks
        headingId="compare-hub-related-heading"
        navLabel="Related use cases and templates"
        heading="Explore Use Cases & Setup Blueprints"
        cards={relatedCards}
      />
    </div>
  );
}
