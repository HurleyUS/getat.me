import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";
import { PLAN_CATALOG } from "@/lib/plans";
import { COMPARISON_PAGES } from "@/lib/seo/comparisons";
import { SEO_HUB_OG_SUBTITLES } from "@/lib/seo/registry";

export const dynamic = "force-static";
export const alt = "Compare GetAt.Me vs Top Link-in-Bio Tools (2026)";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "2026 Platform Comparisons",
    title: "Compare GetAt.Me vs Top Link-in-Bio Tools",
    subtitle: SEO_HUB_OG_SUBTITLES.compare,
    pills: [
      `${COMPARISON_PAGES.length} Comparisons`,
      `Pro ${PLAN_CATALOG.pro.price.annual} Annual`,
      `Pro ${PLAN_CATALOG.pro.price.month} Monthly`,
      "Free Forever",
    ],
    routeLabel: "getat.me/compare",
  });
}
