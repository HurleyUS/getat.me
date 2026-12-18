import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";

export const dynamic = "force-static";
export const alt = "GetAt.Me Privacy Policy — Your Data, Your Control";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "Privacy & Trust",
    title: "Privacy Policy",
    subtitle:
      "See what information GetAt.Me collects, how we safeguard your account, and how to export or delete your data anytime.",
    pills: [
      "Your Data, Your Control",
      "Portable Exports",
      "Delete Anytime",
      "Transparent Practices",
    ],
    routeLabel: "getat.me/privacy",
  });
}
