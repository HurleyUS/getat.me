import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";
import { PLAN_CATALOG } from "@/lib/plans";

export const dynamic = "force-static";
export const alt = "Link-in-Bio Use Cases for Client Growth | GetAt.Me";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "Built for Relationships",
    title: "Link-in-Bio Workflows for Client Growth",
    subtitle:
      "See how consultants, coaches, freelancers, creators, beauty pros, and local studios turn social traffic into bookings, reviews, and referrals.",
    pills: [
      "Free Forever",
      `Pro ${PLAN_CATALOG.pro.price.annual} Annual`,
      "Native Bookings",
      "Client Reviews & Live Chat",
    ],
    routeLabel: "getat.me/use-cases",
  });
}
