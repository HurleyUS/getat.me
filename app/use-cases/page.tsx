import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProConversionPreviewStrip } from "@/components/seo/pro-conversion-preview-strip";
import { SeoConversionCta } from "@/components/seo/seo-conversion-cta";
import { SeoFaqSection } from "@/components/seo/seo-faq-section";
import { SeoJsonLd } from "@/components/seo/seo-json-ld";
import { SeoPageHero } from "@/components/seo/seo-page-hero";
import { SeoRelatedLinks } from "@/components/seo/seo-related-links";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildSeoPageMetadata } from "@/lib/seo/metadata";
import { SEO_HUB_PAGES, resolveRelatedLinks } from "@/lib/seo/registry";
import { USE_CASE_PAGES } from "@/lib/seo/use-cases";
import { buildSeoPageGraphJsonLd } from "@/lib/structured-data";

export const dynamic = "force-static";

const hub = SEO_HUB_PAGES.useCases;

export const metadata = buildSeoPageMetadata({
  path: hub.path,
  title: hub.title,
  description: hub.description,
  keywords: [
    "link in bio for consultants",
    "link in bio for coaches",
    "link in bio for freelancers",
    "link in bio for creators",
    "link in bio for local businesses",
    "link in bio for musicians and artists",
    "link in bio for podcasters and newsletter writers",
    "link in bio for beauty and grooming pros",
    "salon and wellness booking link in bio",
    "link in bio for event and wedding pros",
    "wedding vendor booking link in bio",
    "link in bio for fitness and wellness coaches",
    "personal trainer and wellness booking link in bio",
    "link in bio for home and design pros",
    "interior designer and real estate booking link in bio",
    "link in bio for educators and tutors",
    "private tutor and music teacher booking link in bio",
    "link in bio for pet and animal pros",
    "pet groomer and dog trainer booking link in bio",
    "link in bio for auto and mobile pros",
    "auto detailer and mobile wash booking link in bio",
    "link in bio for trades and home service pros",
    "handyman and pressure washing booking link in bio",
    "link in bio for lawn care and landscaping pros",
    "lawn care and landscaping quote link in bio",
    "link in bio for cleaning and home organization pros",
    "house cleaning and maid service quote link in bio",
    "link in bio for home maintenance pros",
    "recurring home service booking link in bio",
    "link in bio for mobile and field service pros",
    "field service booking link in bio",
    "link in bio for moving hauling and delivery pros",
    "moving and junk removal booking link in bio",
    "link in bio for notaries and mobile signing pros",
    "mobile notary booking link in bio",
    "link in bio for bookkeepers and tax pros",
    "bookkeeper and cpa booking link in bio",
    "link in bio for insurance and financial pros",
    "insurance broker and financial advisor booking link in bio",
  ],
});

const breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Use Cases", path: hub.path },
] as const;

const jsonLd = buildSeoPageGraphJsonLd({
  path: hub.path,
  name: hub.title,
  description: hub.description,
  dateModified: hub.lastModified,
  breadcrumbs,
  faqs: hub.faqs,
  collectionItems: USE_CASE_PAGES.map((item) => ({
    name: `GetAt.Me for ${item.audienceName}`,
    path: item.path,
    description: item.shortSummary,
  })),
});

const relatedCards = resolveRelatedLinks({
  comparisons: ["linktree", "stan-store", "carrd"],
  templates: ["consultant-booking-page", "freelancer-portfolio-hub"],
  blogs: ["link-in-bio-for-consultants"],
});

export default function UseCasesHubPage() {
  return (
    <div className="w-full overflow-x-clip">
      <SeoJsonLd data={jsonLd} />

      <SeoPageHero
        breadcrumbs={breadcrumbs}
        eyebrow={hub.eyebrow}
        h1={hub.h1}
        lead={hub.lead}
        updatedLabel="Updated December 2026 · Mapped to Free, Premium, Pro & ProMax tiers"
        actions={
          <SeoConversionCta
            variant="hero"
            source={hub.source}
            pageType="use_case"
            slug="use_cases_hub"
          />
        }
      />

      <section aria-labelledby="use-cases-directory-heading" className="w-full py-14 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 space-y-6">
          <div className="space-y-2">
            <h2
              id="use-cases-directory-heading"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              Choose Your Role or Business Workflow
            </h2>
            <p className="text-base text-muted-foreground">
              Every guide maps exact GetAt.Me features to your audience funnel — from Free forever
              launch through Pro conversion tools.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {USE_CASE_PAGES.map((item) => (
              <Link
                key={item.slug}
                href={item.path}
                className="group block h-full rounded-xl font-normal no-underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Card className="flex h-full flex-col border-border/60 bg-card transition-colors group-hover:border-primary/50">
                  <CardHeader className="pb-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                      {item.eyebrow}
                    </span>
                    <CardTitle className="mt-1 text-lg font-bold text-foreground group-hover:text-primary">
                      <h3>GetAt.Me for {item.audienceName}</h3>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-1">
                    <p className="mb-0 text-sm leading-relaxed text-muted-foreground">
                      {item.shortSummary}
                    </p>
                    <span className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary sm:min-h-0">
                      <span>See the {item.audienceName} playbook</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/30 bg-card/70 p-4 sm:p-5">
            <div className="space-y-1">
              <p className="mb-0 text-sm font-semibold text-foreground">
                Replacing separate bio-link, booking, and analytics tools?
              </p>
              <p className="mb-0 text-xs sm:text-sm text-muted-foreground">
                Model your own monthly tool stack against GetAt.Me Free, Premium, Pro, and ProMax.
              </p>
            </div>
            <div className="flex w-full flex-wrap gap-2.5 sm:w-auto">
              <Link
                href="/pricing#stack-savings-calculator"
                className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <span>Calculate Tool-Consolidation Savings</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                href="/compare#stack-savings-calculator"
                className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-1.5 rounded-md border border-border bg-background/60 px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary/50 hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <span>Compare Platforms &amp; Stack Costs</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Handle Preview & Pro Capabilities Strip */}
      <ProConversionPreviewStrip surface="use_cases_hub" />

      <SeoFaqSection
        headingId="use-cases-hub-faq-heading"
        heading="Use-Case Questions"
        faqs={hub.faqs}
      />

      <SeoConversionCta
        variant="full"
        source={hub.source}
        pageType="use_case"
        slug="use_cases_hub"
        heading="Build a bio page that converts attention into booked clients"
      />

      <SeoRelatedLinks
        headingId="use-cases-hub-related-heading"
        navLabel="Related comparisons and setup blueprints"
        heading="Compare Alternatives & Explore Templates"
        cards={relatedCards}
      />
    </div>
  );
}
