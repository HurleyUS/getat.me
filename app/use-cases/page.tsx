import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
        </div>
      </section>

      <SeoConversionCta
        variant="full"
        source={hub.source}
        pageType="use_case"
        slug="use_cases_hub"
        heading="Build a bio page that converts attention into booked clients"
      />

      <SeoFaqSection
        headingId="use-cases-hub-faq-heading"
        heading="Use-Case Questions"
        faqs={hub.faqs}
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
