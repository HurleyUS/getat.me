import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";

export const dynamic = "force-static";
export const alt = "Contact GetAt.Me — Support, Plan Questions & Custom Domain Setup";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "Contact & Support",
    title: "Talk to the GetAt.Me Team",
    subtitle:
      "Reach out for account support, plan questions, brand partnerships, or concierge custom domain DNS setup on Pro.",
    pills: ["Direct Support", "Custom Domain DNS", "Billing Help", "Partnerships"],
    routeLabel: "getat.me/contact",
  });
}
