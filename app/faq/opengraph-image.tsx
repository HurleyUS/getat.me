import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";
import { FREE_LINK_LIMIT, PLAN_CATALOG } from "@/lib/plans";

export const dynamic = "force-static";
export const alt = "GetAt.Me FAQ — Plans, Bookings, Payment Settings & Badges";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "Frequently Asked Questions",
    title: "Answers on Plans, Bookings & Badges",
    subtitle: `Everything you need to know about Free (${FREE_LINK_LIMIT} base links), Pro bookings and analytics, custom domains, and ProMax appointment payment settings.`,
    pills: [
      "Free Forever",
      `Pro ${PLAN_CATALOG.pro.price.annual} Annual`,
      "Native Bookings & Reviews",
      "Verified & Vetted Badges",
    ],
    routeLabel: "getat.me/faq",
  });
}
