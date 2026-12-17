import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";
import { PLAN_CATALOG } from "@/lib/plans";

export const dynamic = "force-static";
export const alt = "Why Creators & Consultants Outgrow Linktree | GetAt.Me";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "Editorial Essay · Creator Tools",
    title: "Why Creators & Consultants Outgrow Linktree",
    subtitle:
      "When a classic link list is enough — and when native bookings, client reviews, live messaging, and custom domains convert better.",
    pills: [
      "Free Forever",
      `Pro ${PLAN_CATALOG.pro.price.annual} Annual`,
      "Native Bookings & Reviews",
    ],
    routeLabel: "getat.me/blog/linktree-vs-getat-me",
  });
}
