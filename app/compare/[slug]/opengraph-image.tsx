import {
  OG_CARD_CONTENT_TYPE,
  OG_CARD_SIZE,
  ogNotFoundResponse,
  renderMarketingOgCard,
} from "@/lib/og/marketing-card";
import { PLAN_CATALOG } from "@/lib/plans";
import { COMPARISON_PAGES, getComparisonBySlug } from "@/lib/seo/comparisons";

export const dynamic = "force-static";
export const alt = "GetAt.Me Head-to-Head Platform Comparison";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export function generateStaticParams() {
  return COMPARISON_PAGES.map((page) => ({ slug: page.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Next.js 16 metadata route loader strips `dynamicParams`; guard unknown slugs explicitly.
  const page = getComparisonBySlug(slug);
  if (!page) {
    return ogNotFoundResponse();
  }

  return renderMarketingOgCard({
    eyebrow: "Head-to-Head Comparison",
    title: `GetAt.Me vs ${page.competitorName}`,
    subtitle: page.verdictHeadline,
    pills: [
      `Pro ${PLAN_CATALOG.pro.price.annual} Annual`,
      `Pro ${PLAN_CATALOG.pro.price.month} Monthly`,
      "Free Forever",
      "Bookings & Custom Domain",
    ],
    routeLabel: `getat.me${page.path}`,
  });
}
