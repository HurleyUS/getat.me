import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Sparkles } from "lucide-react";
import { FreeVsProMatrixStrip } from "@/components/seo/free-vs-pro-matrix-strip";
import { SeoConversionCta } from "@/components/seo/seo-conversion-cta";
import { SeoFaqSection } from "@/components/seo/seo-faq-section";
import { SeoJsonLd } from "@/components/seo/seo-json-ld";
import { SeoPageHero } from "@/components/seo/seo-page-hero";
import { SeoRelatedLinks } from "@/components/seo/seo-related-links";
import { SeoStepsSection } from "@/components/seo/seo-steps-section";
import { UseCaseProPreviewStrip } from "@/components/seo/use-case-pro-preview-strip";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPlanDisplayName } from "@/lib/plans";
import { buildSeoPageMetadata } from "@/lib/seo/metadata";
import { resolveRelatedLinks } from "@/lib/seo/registry";
import { USE_CASE_PAGES, getUseCaseBySlug } from "@/lib/seo/use-cases";
import { buildSeoPageGraphJsonLd } from "@/lib/structured-data";

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return USE_CASE_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getUseCaseBySlug(slug);
  if (!page) {
    notFound();
  }

  return buildSeoPageMetadata({
    path: page.path,
    title: page.title,
    description: page.description,
    keywords: [
      `link in bio for ${page.audienceName.toLowerCase()}`,
      `getat.me for ${page.audienceName.toLowerCase()}`,
      "booking link in bio",
      "client conversion link page",
    ],
  });
}

export default async function UseCaseDetailPage({ params }: Props) {
  const { slug } = await params;
  const page = getUseCaseBySlug(slug);
  if (!page) {
    notFound();
  }

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Use Cases", path: "/use-cases" },
    { name: page.audienceName, path: page.path },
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
        updatedLabel={`Updated ${page.lastModified} · Built for ${page.audienceName}`}
        actions={
          <SeoConversionCta
            variant="hero"
            source={page.source}
            pageType="use_case"
            slug={page.slug}
          />
        }
      />

      {/* Problem & outcome summary */}
      <section aria-labelledby="outcome-heading" className="w-full border-b border-border/50 py-12">
        <div className="mx-auto max-w-5xl px-4">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-border/60 bg-card p-6 space-y-2">
              <p className="mb-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Why generic link lists fall short
              </p>
              <p className="mb-0 text-base leading-relaxed text-foreground/90">
                {page.problemStatement}
              </p>
            </div>
            <div className="rounded-xl border border-primary/35 bg-card p-6 space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>The GetAt.Me Outcome</span>
              </div>
              <h2 id="outcome-heading" className="text-xl font-bold tracking-tight">
                {page.outcomeHeadline}
              </h2>
              <p className="mb-0 text-sm leading-relaxed text-muted-foreground">
                {page.outcomeBody}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Pro Booking & Client-Review Conversion Preview Strip */}
      <UseCaseProPreviewStrip useCaseSlug={page.slug} source={page.source} />

      {/* Feature highlights */}
      <section aria-labelledby="workflow-features-heading" className="w-full py-14 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 space-y-6">
          <div className="space-y-2">
            <h2
              id="workflow-features-heading"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              Key Capabilities for {page.audienceName}
            </h2>
            <p className="text-base text-muted-foreground">
              Every capability is labeled with the exact GetAt.Me tier that unlocks it.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {page.featureHighlights.map((feature) => (
              <Card key={feature.title} className="flex flex-col border-border/60 bg-card">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className="border-primary/35 bg-primary/10 text-xs text-primary"
                    >
                      {formatPlanDisplayName(feature.tier)}
                    </Badge>
                  </div>
                  <CardTitle className="mt-2 text-base font-bold text-foreground">
                    <h3>{feature.title}</h3>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-1">
                  <p className="mb-0 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Tier boundary mapping table */}
      <section
        aria-labelledby="tier-mapping-heading"
        className="w-full border-t border-border/50 bg-card/20 py-14 sm:py-16"
      >
        <div className="mx-auto max-w-5xl px-4 space-y-6">
          <div className="space-y-2">
            <h2 id="tier-mapping-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">
              Free, Premium, Pro &amp; ProMax Mapping for {page.audienceName}
            </h2>
            <p className="text-base text-muted-foreground">
              Start free with zero pressure and unlock higher conversion tools only when you need
              them.
            </p>
          </div>

          <div
            className="overflow-x-auto rounded-xl border border-border bg-card focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            tabIndex={0}
            role="region"
            aria-label={`Plan tier mapping table for ${page.audienceName}`}
          >
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="sr-only">
                GetAt.Me plan tiers and features mapped for {page.audienceName}
              </caption>
              <thead className="border-b border-border bg-popover">
                <tr>
                  <th scope="col" className="p-4 font-semibold text-foreground">
                    Workflow Stage
                  </th>
                  <th scope="col" className="p-4 font-semibold text-foreground">
                    Plan &amp; Price
                  </th>
                  <th scope="col" className="p-4 font-semibold text-foreground">
                    Included Details
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {page.tierMappingRows.map((row) => (
                  <tr key={row.capability}>
                    <th scope="row" className="p-4 align-top font-semibold text-foreground">
                      {row.capability}
                    </th>
                    <td className="p-4 align-top font-medium text-primary">{row.tier}</td>
                    <td className="p-4 align-top text-muted-foreground">{row.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <SeoStepsSection
        headingId="launch-steps-heading"
        heading={`3-Step Setup Playbook for ${page.audienceName}`}
        steps={page.launchSteps}
      />

      <FreeVsProMatrixStrip surface="use_case_detail" useCaseSlug={page.slug} />

      <SeoConversionCta
        variant="full"
        source={page.source}
        pageType="use_case"
        slug={page.slug}
        heading={`Launch your GetAt.Me page for ${page.audienceName}`}
      />

      <SeoFaqSection
        headingId="use-case-faq-heading"
        heading={`FAQs for ${page.audienceName}`}
        faqs={page.faqs}
      />

      <SeoRelatedLinks
        headingId="use-case-related-heading"
        navLabel={`Related comparisons and blueprints for ${page.audienceName}`}
        heading="Explore Blueprints & Platform Comparisons"
        cards={relatedCards}
      />
    </div>
  );
}
