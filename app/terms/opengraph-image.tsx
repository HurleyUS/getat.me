import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";

export const dynamic = "force-static";
export const alt = "GetAt.Me Terms of Service — Account, Content & Subscription Terms";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "Legal",
    title: "Terms of Service",
    subtitle:
      "Clear terms covering your GetAt.Me account, content ownership, acceptable use, and cancel-anytime subscriptions.",
    pills: ["You Own Your Content", "Cancel Anytime", "Acceptable Use", "Clear Terms"],
    routeLabel: "getat.me/terms",
  });
}
