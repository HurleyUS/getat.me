import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FreeVsProMatrixStrip } from "@/components/seo/free-vs-pro-matrix-strip";
import { LiveThemePreviewer } from "@/components/seo/live-theme-previewer";
import { SeoConversionCta } from "@/components/seo/seo-conversion-cta";
import { SeoFaqSection } from "@/components/seo/seo-faq-section";
import { SeoJsonLd } from "@/components/seo/seo-json-ld";
import { SeoPageHero } from "@/components/seo/seo-page-hero";
import { SeoRelatedLinks } from "@/components/seo/seo-related-links";
import { SeoStepsSection } from "@/components/seo/seo-steps-section";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LINK_TEMPLATE_BY_ID } from "@/lib/link-templates";
import { formatPlanDisplayName } from "@/lib/plans";
import { buildSeoPageMetadata } from "@/lib/seo/metadata";
import { resolveRelatedLinks } from "@/lib/seo/registry";
import { TEMPLATE_PAGES, getTemplateBySlug } from "@/lib/seo/templates";
import { buildSeoPageGraphJsonLd } from "@/lib/structured-data";

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return TEMPLATE_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getTemplateBySlug(slug);
  if (!page) {
    notFound();
  }

  return buildSeoPageMetadata({
    path: page.path,
    title: page.title,
    description: page.description,
    keywords: [
      page.shortName.toLowerCase(),
      "link in bio template",
      "getat.me blueprint",
      "dark mode link in bio",
    ],
  });
}

export default async function TemplateDetailPage({ params }: Props) {
  const { slug } = await params;
  const page = getTemplateBySlug(slug);
  if (!page) {
    notFound();
  }

  const recommendedTemplates = page.recommendedLinkTemplateIds
    .map((id) => LINK_TEMPLATE_BY_ID.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Templates", path: "/templates" },
    { name: page.shortName, path: page.path },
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
    useCases: page.relatedUseCaseSlugs,
    comparisons: page.relatedComparisonSlugs,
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
        updatedLabel={`Best for: ${page.bestFor} · Guided setup blueprint`}
        actions={
          <SeoConversionCta
            variant="hero"
            source={page.source}
            pageType="template"
            slug={page.slug}
          />
        }
      />

      {/* Interactive 9-theme live switcher for this blueprint */}
      <LiveThemePreviewer mode="detail" source={page.source} initialTemplateSlug={page.slug} />

      {/* Section-by-section blueprint blocks */}
      <section aria-labelledby="blueprint-blocks-heading" className="w-full py-14 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 space-y-6">
          <div className="space-y-2">
            <h2
              id="blueprint-blocks-heading"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              Page Block Breakdown &amp; Plan Tiers
            </h2>
            <p className="text-base text-muted-foreground">
              Every section in this blueprint maps cleanly to GetAt.Me Free, Premium, Pro, or
              ProMax.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {page.blueprintBlocks.map((block) => (
              <Card key={block.title} className="flex flex-col border-border/60 bg-card">
                <CardHeader className="pb-2">
                  <div>
                    <Badge
                      variant="outline"
                      className="border-primary/35 bg-primary/10 text-xs text-primary"
                    >
                      {formatPlanDisplayName(block.tier)}
                    </Badge>
                  </div>
                  <CardTitle className="mt-2 text-base font-bold text-foreground">
                    <h3>{block.title}</h3>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-1">
                  <p className="mb-0 text-sm leading-relaxed text-muted-foreground">
                    {block.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Recommended one-click link templates */}
      <section
        aria-labelledby="recommended-link-templates-heading"
        className="w-full border-t border-border/50 bg-card/20 py-14 sm:py-16"
      >
        <div className="mx-auto max-w-5xl px-4 space-y-6">
          <div className="space-y-2">
            <h2
              id="recommended-link-templates-heading"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              Recommended One-Click Link Templates
            </h2>
            <p className="text-base text-muted-foreground">
              Pick these pre-formatted link templates directly inside the GetAt.Me dashboard.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommendedTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-xl border border-border/60 bg-card p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-base font-bold text-foreground">
                    <span aria-hidden="true">{tpl.icon}</span>
                    <span>{tpl.name}</span>
                  </h3>
                  <Badge variant="outline" className="text-xs">
                    {tpl.category}
                  </Badge>
                </div>
                <p className="mb-0 text-sm text-muted-foreground">{tpl.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3-step setup guide */}
      <SeoStepsSection
        headingId="setup-steps-heading"
        heading="How to Build This Page in 3 Steps"
        steps={page.setupSteps}
      />

      <FreeVsProMatrixStrip surface="template_detail" templateSlug={page.slug} />

      <SeoConversionCta
        variant="full"
        source={page.source}
        pageType="template"
        slug={page.slug}
        heading={`Start building the ${page.shortName} free`}
      />

      <SeoFaqSection
        headingId="template-faq-heading"
        heading={`${page.shortName} FAQs`}
        faqs={page.faqs}
      />

      <SeoRelatedLinks
        headingId="template-related-heading"
        navLabel={`Related use cases and comparisons for ${page.shortName}`}
        heading="Explore Related Playbooks & Comparisons"
        cards={relatedCards}
      />
    </div>
  );
}
