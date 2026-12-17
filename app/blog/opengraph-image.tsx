import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";

export const dynamic = "force-static";
export const alt = "GetAt.Me Blog — Guides for Creators & Consultants";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "GetAt.Me Blog",
    title: "Guides for Creators & Consultants",
    subtitle:
      "Playbooks on personal branding, link-in-bio strategy, platform comparisons, and turning social clicks into booked client relationships.",
    pills: ["Link-in-Bio Strategy", "Platform Comparisons", "Client Conversion"],
    routeLabel: "getat.me/blog",
  });
}
