import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";

export const dynamic = "force-static";
export const alt = "Advertise on GetAt.Me — Partner With Creators & Service Professionals";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "Brand Partnerships",
    title: "Advertise on GetAt.Me",
    subtitle:
      "Reach creators, consultants, and service-led businesses actively growing their online presence with brand-safe placements.",
    pills: [
      "Engaged Creators",
      "High-Intent Audience",
      "Brand-Safe Placements",
      "Transparent Reporting",
    ],
    routeLabel: "getat.me/advertising",
  });
}
