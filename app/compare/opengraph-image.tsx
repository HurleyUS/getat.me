import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";
import { PLAN_CATALOG } from "@/lib/plans";

export const dynamic = "force-static";
export const alt = "Compare GetAt.Me vs Top Link-in-Bio Tools (2026)";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "2026 Platform Comparisons",
    title: "Compare GetAt.Me vs Top Link-in-Bio Tools",
    subtitle:
      "Honest side-by-side comparisons against Linktree, Beacons, Stan Store, Carrd, and Bio.link on bookings, custom domains, reviews, and live chat.",
    pills: [
      `Pro ${PLAN_CATALOG.pro.price.annual} Annual`,
      `Pro ${PLAN_CATALOG.pro.price.month} Monthly`,
      "Free Forever",
      "Native Bookings & Custom Domain",
    ],
    routeLabel: "getat.me/compare",
  });
}
