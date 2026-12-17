import {
  OG_CARD_CONTENT_TYPE,
  OG_CARD_SIZE,
  ogNotFoundResponse,
  renderMarketingOgCard,
} from "@/lib/og/marketing-card";
import { PLAN_CATALOG } from "@/lib/plans";
import { USE_CASE_PAGES, getUseCaseBySlug } from "@/lib/seo/use-cases";

export const dynamic = "force-static";
export const alt = "GetAt.Me Link-in-Bio Playbook by Role";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export function generateStaticParams() {
  return USE_CASE_PAGES.map((page) => ({ slug: page.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Next.js 16 metadata route loader strips `dynamicParams`; guard unknown slugs explicitly.
  const page = getUseCaseBySlug(slug);
  if (!page) {
    return ogNotFoundResponse();
  }

  return renderMarketingOgCard({
    eyebrow: page.eyebrow,
    title: `GetAt.Me for ${page.audienceName}`,
    subtitle: page.shortSummary,
    pills: [
      "Free Forever",
      `Pro ${PLAN_CATALOG.pro.price.annual} Annual`,
      "Native Bookings",
      "Custom Domain",
    ],
    routeLabel: `getat.me${page.path}`,
  });
}
