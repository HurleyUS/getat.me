import {
  OG_CARD_CONTENT_TYPE,
  OG_CARD_SIZE,
  ogNotFoundResponse,
  renderMarketingOgCard,
  resolveThemeOgPalette,
} from "@/lib/og/marketing-card";
import { PLAN_CATALOG } from "@/lib/plans";
import { TEMPLATE_PAGES, getTemplateBySlug } from "@/lib/seo/templates";
import { BUILT_IN_THEME_BY_SLUG } from "@/lib/themes";

export const dynamic = "force-static";
export const alt = "GetAt.Me Bio Page Setup Blueprint";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export function generateStaticParams() {
  return TEMPLATE_PAGES.map((page) => ({ slug: page.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Next.js 16 metadata route loader strips `dynamicParams`; guard unknown slugs explicitly.
  const page = getTemplateBySlug(slug);
  if (!page) {
    return ogNotFoundResponse();
  }

  const primaryTheme = BUILT_IN_THEME_BY_SLUG.get(page.primaryTheme);

  return renderMarketingOgCard({
    eyebrow: "Setup Blueprint",
    title: page.shortName,
    subtitle: page.shortSummary,
    pills: [
      "Free Forever",
      `Theme: ${primaryTheme?.name ?? page.primaryTheme}`,
      `Pro ${PLAN_CATALOG.pro.price.annual} Annual`,
    ],
    routeLabel: `getat.me${page.path}`,
    palette: resolveThemeOgPalette(page.primaryTheme),
  });
}
