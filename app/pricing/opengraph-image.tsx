import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";
import { FREE_LINK_LIMIT, PLAN_CATALOG } from "@/lib/plans";
import { BUILT_IN_THEMES } from "@/lib/themes";

export const dynamic = "force-static";
export const alt = "GetAt.Me Pricing — Free, Premium, Pro & ProMax Plans";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "Transparent Pricing",
    title: "Plans that grow with your audience",
    subtitle: `Start Free forever with ${FREE_LINK_LIMIT} links and ${BUILT_IN_THEMES.length} dark themes, or upgrade to Pro for native bookings, 30-day analytics, reviews, live chat, and a custom domain.`,
    pills: [
      `Pro ${PLAN_CATALOG.pro.price.annual} Annual`,
      `Pro ${PLAN_CATALOG.pro.price.month} Monthly`,
      "Free Forever",
      "No Credit Card Required",
    ],
    routeLabel: "getat.me/pricing",
  });
}
