import { OG_CARD_CONTENT_TYPE, OG_CARD_SIZE, renderMarketingOgCard } from "@/lib/og/marketing-card";
import { PLAN_CATALOG } from "@/lib/plans";

export const dynamic = "force-static";
export const alt = "Consultant Bio Link Strategy — Editorial Playbook | GetAt.Me";
export const size = OG_CARD_SIZE;
export const contentType = OG_CARD_CONTENT_TYPE;

export default async function Image() {
  return renderMarketingOgCard({
    eyebrow: "Editorial Playbook · For Consultants",
    title: "Consultant Bio Link Strategy Playbook",
    subtitle:
      "Turn LinkedIn, podcast, and social bio clicks into discovery calls, client testimonials, and referrals from one branded GetAt.Me hub.",
    pills: [
      "Discovery-Call Bookings",
      "Client Reviews & Referrals",
      `Pro ${PLAN_CATALOG.pro.price.annual} Annual`,
    ],
    routeLabel: "getat.me/blog/link-in-bio-for-consultants",
  });
}
