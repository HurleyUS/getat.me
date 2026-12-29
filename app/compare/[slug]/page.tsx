import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, Scale } from "lucide-react";
import { FreeVsProMatrixStrip } from "@/components/seo/free-vs-pro-matrix-strip";
import { MigrationReadinessChecklist } from "@/components/seo/migration-readiness-checklist";
import { SeoComparisonTable } from "@/components/seo/seo-comparison-table";
import { SeoConversionCta } from "@/components/seo/seo-conversion-cta";
import { SeoFaqSection } from "@/components/seo/seo-faq-section";
import { SeoJsonLd } from "@/components/seo/seo-json-ld";
import { SeoPageHero } from "@/components/seo/seo-page-hero";
import { SeoRelatedLinks } from "@/components/seo/seo-related-links";
import { SeoStepsSection } from "@/components/seo/seo-steps-section";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { COMPARISON_PAGES, getComparisonBySlug } from "@/lib/seo/comparisons";
import { buildSeoPageMetadata } from "@/lib/seo/metadata";
import { resolveRelatedLinks } from "@/lib/seo/registry";
import { buildSeoPageGraphJsonLd } from "@/lib/structured-data";

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return COMPARISON_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getComparisonBySlug(slug);
  if (!page) {
    notFound();
  }

  return buildSeoPageMetadata({
    path: page.path,
    title: page.title,
    description: page.description,
    keywords: [
      `getat.me vs ${page.competitorName.toLowerCase()}`,
      `${page.competitorName.toLowerCase()} alternative`,
      `${page.competitorName.toLowerCase()} vs getat.me`,
      "link in bio comparison 2026",
    ],
  });
}

export default async function CompetitorComparisonPage({ params }: Props) {
  const { slug } = await params;
  const page = getComparisonBySlug(slug);
  if (!page) {
    notFound();
  }

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Compare", path: "/compare" },
    { name: `vs ${page.competitorName}`, path: page.path },
  ] as const;

  const jsonLd = buildSeoPageGraphJsonLd({
    path: page.path,
    name: page.title,
    description: page.description,
    dateModified: page.lastModified,
    breadcrumbs,
    faqs: page.faqs,
  });

  const relatedCards = resolveRelatedLinks({
    comparisons: page.relatedComparisonSlugs,
    useCases: page.relatedUseCaseSlugs,
    templates: page.relatedTemplateSlugs,
    blogs: page.relatedBlogSlugs,
  });

  return (
    <div className="w-full overflow-x-clip">
      <SeoJsonLd data={jsonLd} />

      <SeoPageHero
        breadcrumbs={breadcrumbs}
        eyebrow={page.eyebrow}
        h1={page.h1}
        lead={page.lead}
        updatedLabel={
          page.isDiscontinued
            ? `Updated ${page.lastModified} · Post-shutdown migration & feature comparison`
            : `Updated ${page.lastModified} · Honest head-to-head breakdown`
        }
        actions={
          <SeoConversionCta
            variant="hero"
            source={page.source}
            pageType="compare"
            slug={page.slug}
          />
        }
      />

      {/* Quick verdict summary */}
      <section aria-labelledby="verdict-heading" className="w-full border-b border-border/50 py-12">
        <div className="mx-auto max-w-5xl px-4">
          <div className="rounded-xl border border-primary/30 bg-card p-6 sm:p-8 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
              <Scale className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Quick Verdict</span>
            </div>
            <h2 id="verdict-heading" className="text-xl font-bold tracking-tight sm:text-2xl">
              {page.verdictHeadline}
            </h2>
            <p className="mb-0 text-base leading-relaxed text-muted-foreground">
              {page.verdictBody}
            </p>
          </div>
        </div>
      </section>

      {/* Feature-by-feature comparison table */}
      <SeoComparisonTable
        headingId="feature-comparison-heading"
        heading={`GetAt.Me vs ${page.competitorName}: Feature & Pricing Comparison`}
        subtitle="Every GetAt.Me tier and price reflects live Clerk Billing plan configuration."
        caption={`Feature-by-feature comparison of GetAt.Me and ${page.competitorName}`}
        competitorName={page.competitorName}
        rows={page.rows}
        disclaimer={page.pricingDisclaimer}
      />

      {/* Honest fit breakdown */}
      <section
        aria-labelledby="who-should-choose-heading"
        className="w-full border-t border-border/50 bg-card/20 py-14 sm:py-16"
      >
        <div className="mx-auto max-w-5xl px-4 space-y-6">
          <h2
            id="who-should-choose-heading"
            className="text-2xl font-bold tracking-tight sm:text-3xl"
          >
            {page.isDiscontinued
              ? `Moving On After ${page.competitorName}'s Shutdown`
              : `When to Choose ${page.competitorName} vs GetAt.Me`}
          </h2>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-primary/40 bg-card">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-foreground">
                  <h3>Choose GetAt.Me when…</h3>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="mb-0 space-y-3 text-sm leading-relaxed text-foreground/90">
                  {page.chooseGetAtMePoints.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-foreground">
                  <h3>
                    {page.isDiscontinued
                      ? (page.discontinuedAlternativeHeading ??
                        "Consider a Specialized Alternative Instead When…")
                      : `Choose ${page.competitorName} when…`}
                  </h3>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="mb-0 space-y-3 text-sm leading-relaxed text-muted-foreground">
                  {page.chooseCompetitorPoints.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <SeoStepsSection
        headingId="migration-steps-heading"
        heading={
          page.isDiscontinued
            ? `Replace Your Old ${page.competitorName} Link With GetAt.Me in 3 Steps`
            : `Switch from ${page.competitorName} to GetAt.Me in 3 Steps`
        }
        subtitle={
          page.isDiscontinued
            ? `Rebuild your bio hub free in minutes and swap every outdated ${page.competitorName} bio URL.`
            : "Build your GetAt.Me page free with zero downtime before swapping your bio URL."
        }
        steps={page.migrationSteps}
      />

      <MigrationReadinessChecklist
        competitorSlug={page.slug}
        competitorName={page.competitorName}
        source={page.source}
        isDiscontinued={page.isDiscontinued}
        discontinuedDateLabel={page.discontinuedDateLabel}
        migrationSteps={page.migrationSteps}
      />

      <FreeVsProMatrixStrip surface="compare_detail" comparisonSlug={page.slug} />

      <SeoConversionCta
        variant="full"
        source={page.source}
        pageType="compare"
        slug={page.slug}
        heading={
          page.isDiscontinued
            ? `Ready to replace your old ${page.competitorName} bio link?`
            : `Ready to move from ${page.competitorName} to GetAt.Me?`
        }
      />

      <SeoFaqSection
        headingId="comparison-faq-heading"
        heading={
          page.isDiscontinued
            ? `${page.competitorName} Alternative & Migration FAQs`
            : `GetAt.Me vs ${page.competitorName} FAQs`
        }
        faqs={page.faqs}
      />

      <SeoRelatedLinks
        headingId="comparison-related-heading"
        navLabel={`Related comparisons and guides for ${page.competitorName}`}
        heading="Explore More Comparisons & Playbooks"
        cards={relatedCards}
      />
    </div>
  );
}
