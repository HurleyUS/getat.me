import { LINK_TEMPLATES } from "@/lib/link-templates";
import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";
import { PLAN_CATALOG } from "@/lib/plans";
import { SEO_HUB_OG_SUBTITLES } from "@/lib/seo/registry";
import { TEMPLATE_PAGES } from "@/lib/seo/templates";
import { BUILT_IN_THEMES } from "@/lib/themes";

export const dynamic = "force-static";
export const alt = "Free Link-in-Bio Templates & Setup Blueprints | GetAt.Me";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "Themes & Starter Blueprints",
    title: "Bio Page Blueprints & Built-In Dark Themes",
    subtitle: SEO_HUB_OG_SUBTITLES.templates,
    pills: [
      `${TEMPLATE_PAGES.length} Free Blueprints`,
      `${BUILT_IN_THEMES.length} Dark Themes`,
      `${LINK_TEMPLATES.length} Link Templates`,
      `Pro ${PLAN_CATALOG.pro.price.annual} Annual`,
    ],
    routeLabel: "getat.me/templates",
  });
}
