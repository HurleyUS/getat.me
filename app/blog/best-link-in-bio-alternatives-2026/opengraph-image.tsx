import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";
import { PLAN_CATALOG } from "@/lib/plans";

export const dynamic = "force-static";
export const alt = "Best Link in Bio Alternatives 2026 — Editorial Guide | GetAt.Me";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "Editorial Guide · Creator Tools",
    title: "Best Link in Bio Alternatives 2026",
    subtitle:
      "Comparing Linktree, Beacons, Stan Store, Bio.link, and GetAt.Me on pricing, native bookings, analytics, and custom domains.",
    pills: [
      "Free Forever",
      `Pro ${PLAN_CATALOG.pro.price.annual} Annual`,
      `Pro ${PLAN_CATALOG.pro.price.month} Monthly`,
    ],
    routeLabel: "getat.me/blog/best-link-in-bio-alternatives-2026",
  });
}
