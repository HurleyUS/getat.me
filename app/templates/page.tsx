import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FreeVsProMatrixStrip } from "@/components/seo/free-vs-pro-matrix-strip";
import { LiveThemePreviewer } from "@/components/seo/live-theme-previewer";
import { SeoConversionCta } from "@/components/seo/seo-conversion-cta";
import { SeoFaqSection } from "@/components/seo/seo-faq-section";
import { SeoJsonLd } from "@/components/seo/seo-json-ld";
import { SeoPageHero } from "@/components/seo/seo-page-hero";
import { SeoRelatedLinks } from "@/components/seo/seo-related-links";
import { SeoTemplatePreview } from "@/components/seo/seo-template-preview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LINK_TEMPLATES, LINK_TEMPLATE_CATEGORIES } from "@/lib/link-templates";
import { buildSeoPageMetadata } from "@/lib/seo/metadata";
import { SEO_HUB_PAGES, resolveRelatedLinks } from "@/lib/seo/registry";
import { TEMPLATE_PAGES } from "@/lib/seo/templates";
import { buildSeoPageGraphJsonLd } from "@/lib/structured-data";
import { BUILT_IN_THEMES } from "@/lib/themes";

export const dynamic = "force-static";

const hub = SEO_HUB_PAGES.templates;

export const metadata = buildSeoPageMetadata({
  path: hub.path,
  title: hub.title,
  description: hub.description,
  keywords: [
    "link in bio templates",
    "free link in bio examples",
    "consultant bio page template",
    "creator link in bio template",
    "musician epk link in bio",
    "coach discovery call bio template",
    "local service booking link in bio",
    "podcast newsletter link in bio template",
    "fitness trainer booking link in bio",
    "photographer booking link in bio",
    "real estate agent link in bio",
    "hair stylist link in bio",
    "salon booking link in bio",
    "tattoo artist link in bio",
    "tattoo booking link in bio",
    "dj link in bio",
    "event dj booking link in bio",
    "wedding planner link in bio",
    "wedding planner booking link in bio",
    "esthetician link in bio",
    "medspa booking link in bio",
    "nail tech link in bio",
    "lash studio booking link in bio",
    "barber shop link in bio",
    "barber booking link in bio",
    "massage therapist link in bio",
    "wellness studio booking link in bio",
    "florist link in bio",
    "event floral design booking link in bio",
    "interior designer link in bio",
    "home staging booking link in bio",
    "personal chef link in bio",
    "catering booking link in bio",
    "tutor link in bio",
    "music teacher booking link in bio",
    "pet groomer link in bio",
    "dog trainer booking link in bio",
    "auto detailer link in bio",
    "mobile detailing booking link in bio",
    "handyman link in bio",
    "pressure washing booking link in bio",
    "lawn care link in bio",
    "landscaping quote link in bio",
    "house cleaning link in bio",
    "maid service quote link in bio",
    "hvac plumbing electrical link in bio",
    "licensed trades booking link in bio",
    "pool service link in bio",
    "pest control booking link in bio",
    "moving company link in bio",
    "junk removal delivery booking link in bio",
    "mobile notary link in bio",
    "loan signing agent booking link in bio",
    "bookkeeper link in bio",
    "tax preparer cpa booking link in bio",
    "insurance broker link in bio",
    "financial advisor booking link in bio",
  ],
});

const breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Templates", path: hub.path },
] as const;

const jsonLd = buildSeoPageGraphJsonLd({
  path: hub.path,
  name: hub.title,
  description: hub.description,
  dateModified: hub.lastModified,
  breadcrumbs,
  faqs: hub.faqs,
  collectionItems: TEMPLATE_PAGES.map((item) => ({
    name: item.shortName,
    path: item.path,
    description: item.shortSummary,
  })),
});

const relatedCards = resolveRelatedLinks({
  useCases: ["consultants", "creators", "freelancers"],
  comparisons: ["linktree", "beacons", "carrd"],
});

export default function TemplatesHubPage() {
  return (
    <div className="w-full overflow-x-clip">
      <SeoJsonLd data={jsonLd} />

      <SeoPageHero
        breadcrumbs={breadcrumbs}
        eyebrow={hub.eyebrow}
        h1={hub.h1}
        lead={hub.lead}
        updatedLabel={`${TEMPLATE_PAGES.length} setup blueprints · All ${BUILT_IN_THEMES.length} dark themes & ${LINK_TEMPLATES.length} link templates included Free`}
        actions={
          <SeoConversionCta
            variant="hero"
            source={hub.source}
            pageType="template"
            slug="templates_hub"
          />
        }
      />

      {/* Interactive Live Theme & Bio Page Previewer */}
      <LiveThemePreviewer mode="hub" source={hub.source} />

      {/* Curated setup blueprints */}
      <section aria-labelledby="blueprints-grid-heading" className="w-full py-14 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 space-y-6">
          <div className="space-y-2">
            <h2
              id="blueprints-grid-heading"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              Curated Bio Page Setup Blueprints
            </h2>
            <p className="text-base text-muted-foreground">
              Follow these proven layout recipes built strictly with GetAt.Me&apos;s real themes,
              link templates, collapsible sections, and Pro conversion widgets.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {TEMPLATE_PAGES.map((tpl) => (
              <Card
                key={tpl.slug}
                className="flex flex-col border-border/60 bg-card overflow-hidden"
              >
                <div className="border-b border-border/50 bg-popover/50 p-5">
                  <SeoTemplatePreview
                    themeSlug={tpl.primaryTheme}
                    mockHandle={tpl.mockHandle}
                    mockHeadline={tpl.mockHeadline}
                    mockBio={tpl.mockBio}
                    mockLinks={tpl.mockLinks}
                    mockHighlightPill={tpl.mockHighlightPill}
                  />
                </div>
                <CardHeader className="pb-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                    Best for: {tpl.bestFor}
                  </span>
                  <CardTitle className="mt-1 text-xl font-bold text-foreground">
                    <h3>{tpl.shortName}</h3>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-1">
                  <p className="mb-0 text-sm leading-relaxed text-muted-foreground">
                    {tpl.shortSummary}
                  </p>
                  <Link
                    href={tpl.path}
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary sm:min-h-0"
                  >
                    <span>Open {tpl.shortName} guide</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Free vs Pro Plan Comparison Matrix */}
      <FreeVsProMatrixStrip surface="templates_hub" />

      {/* 9 Built-in Themes Gallery */}
      <section
        aria-labelledby="themes-gallery-heading"
        className="w-full border-t border-border/50 bg-card/20 py-14 sm:py-16"
      >
        <div className="mx-auto max-w-5xl px-4 space-y-6">
          <div className="space-y-2">
            <h2
              id="themes-gallery-heading"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              All {BUILT_IN_THEMES.length} Built-In Dark Themes (Included Free)
            </h2>
            <p className="text-base text-muted-foreground">
              Switch your entire GetAt.Me profile aesthetic in one click from your dashboard theme
              selector.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BUILT_IN_THEMES.map((theme) => (
              <div
                key={theme.slug}
                className="rounded-xl border border-border/60 bg-card p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-bold text-foreground">{theme.name}</h3>
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span
                      className="h-4 w-4 rounded-sm border border-border/50"
                      style={{ backgroundColor: theme.previewBg }}
                    />
                    <span
                      className="h-4 w-4 rounded-sm border border-border/50"
                      style={{ backgroundColor: theme.previewAccent }}
                    />
                    <span
                      className="h-4 w-4 rounded-sm border border-border/50"
                      style={{ backgroundColor: theme.previewSecondary }}
                    />
                  </div>
                </div>
                <p className="mb-0 text-sm leading-relaxed text-muted-foreground">
                  {theme.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* All 23 one-click link templates */}
      <section
        aria-labelledby="link-templates-catalog-heading"
        className="w-full border-t border-border/50 py-14 sm:py-16"
      >
        <div className="mx-auto max-w-5xl px-4 space-y-8">
          <div className="space-y-2">
            <h2
              id="link-templates-catalog-heading"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              All {LINK_TEMPLATES.length} One-Click Link Templates
            </h2>
            <p className="text-base text-muted-foreground">
              Pre-formatted URL templates built right into GetAt.Me&apos;s link editor across
              Social, Music, Business, and Payment destinations.
            </p>
          </div>

          <div className="space-y-8">
            {LINK_TEMPLATE_CATEGORIES.map((category) => {
              const items = LINK_TEMPLATES.filter((t) => t.category === category);
              return (
                <div key={category} className="space-y-3">
                  <h3 className="text-lg font-bold text-foreground">
                    {category} ({items.length})
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((tpl) => (
                      <div
                        key={tpl.id}
                        className="rounded-lg border border-border/60 bg-card p-4 space-y-1"
                      >
                        <div className="flex items-center gap-2">
                          <span aria-hidden="true">{tpl.icon}</span>
                          <span className="font-semibold text-foreground">{tpl.name}</span>
                        </div>
                        <p className="mb-0 text-xs text-muted-foreground">{tpl.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <SeoConversionCta
        variant="full"
        source={hub.source}
        pageType="template"
        slug="templates_hub"
        heading="Assemble your custom bio page in under 5 minutes"
      />

      <SeoFaqSection
        headingId="templates-hub-faq-heading"
        heading="Template & Theme Questions"
        faqs={hub.faqs}
      />

      <SeoRelatedLinks
        headingId="templates-hub-related-heading"
        navLabel="Related use cases and comparisons"
        heading="Explore Use Cases & Comparisons"
        cards={relatedCards}
      />
    </div>
  );
}
