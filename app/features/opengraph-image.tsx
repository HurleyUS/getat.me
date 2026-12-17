import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";
import { PLAN_CATALOG } from "@/lib/plans";
import { BUILT_IN_THEMES } from "@/lib/themes";

export const dynamic = "force-static";
export const alt = "GetAt.Me Features — Links, Bookings, Reviews & Live Messaging";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "Platform Features",
    title: "More than a link-in-bio page",
    subtitle:
      "Turn visitors into clients with custom branding, native booking forms, social proof reviews, referrals, 30-day analytics, and live messaging.",
    pills: [
      "Free Forever",
      `Pro ${PLAN_CATALOG.pro.price.annual} Annual`,
      `${BUILT_IN_THEMES.length} Dark Themes`,
      "Custom Domain",
    ],
    routeLabel: "getat.me/features",
  });
}
