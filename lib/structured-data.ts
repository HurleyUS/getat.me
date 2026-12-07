import { MAX_REFERRAL_BONUS_LINKS } from "./invite-referrals";
import { FREE_LINK_LIMIT, PAID_PLAN_ORDER, PLAN_CATALOG } from "./plans";

export const SITE_URL = "https://getat.me";
export const TWITTER_CREATOR = "@MichaelH_rley";

export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "GetAt.Me — The Relationship-First Link-In-Bio",
};

export const DEFAULT_TWITTER_IMAGE = {
  url: "/twitter-image",
  width: 1200,
  height: 630,
  alt: "GetAt.Me — The Relationship-First Link-In-Bio",
};

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function buildOrganizationWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "GetAt.Me",
        url: SITE_URL,
        logo: `${SITE_URL}/opengraph-image`,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "GetAt.Me",
        url: SITE_URL,
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
    ],
  };
}

export function buildSoftwareApplicationJsonLd() {
  const paidOffers = PAID_PLAN_ORDER.map((key) => {
    const plan = PLAN_CATALOG[key];
    return {
      "@type": "Offer",
      name: `GetAt.Me ${plan.name}`,
      description: `${plan.tagline} (${plan.price.annual} billed annually or ${plan.price.month} monthly).`,
      price: plan.annualMonthlyPrice.toFixed(2),
      priceCurrency: "USD",
      url: `${SITE_URL}/pricing`,
      availability: "https://schema.org/InStock",
      priceSpecification: [
        {
          "@type": "UnitPriceSpecification",
          price: plan.annualMonthlyPrice.toFixed(2),
          priceCurrency: "USD",
          unitCode: "MON",
          billingDuration: 12,
          name: `${plan.name} Annual`,
        },
        {
          "@type": "UnitPriceSpecification",
          price: plan.monthlyPrice.toFixed(2),
          priceCurrency: "USD",
          unitCode: "MON",
          billingDuration: 1,
          name: `${plan.name} Monthly`,
        },
      ],
    };
  });

  const maxMonthlyPrice = Math.max(...PAID_PLAN_ORDER.map((key) => PLAN_CATALOG[key].monthlyPrice));

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "GetAt.Me",
    url: SITE_URL,
    description:
      "The relationship-first link-in-bio platform for creators, consultants, and service-led businesses. Links, bookings, payments, referrals, analytics, and messaging from a single page.",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: "0",
      highPrice: maxMonthlyPrice.toFixed(2),
      offerCount: paidOffers.length + 1,
      offers: [
        {
          "@type": "Offer",
          name: "GetAt.Me Free",
          description: `Up to ${FREE_LINK_LIMIT} base links (plus up to ${MAX_REFERRAL_BONUS_LINKS} bonus links via friend invites), custom themes, and your personalized getat.me handle.`,
          price: "0",
          priceCurrency: "USD",
          url: `${SITE_URL}/pricing`,
          availability: "https://schema.org/InStock",
        },
        ...paidOffers,
      ],
    },
    publisher: {
      "@type": "Organization",
      name: "GetAt.Me",
      url: SITE_URL,
    },
    featureList: [
      "Custom link-in-bio pages",
      "Online booking & scheduling",
      "Payment processing",
      "Referral tracking",
      "Live messaging",
      "Analytics dashboard",
      "Custom themes & branding",
      "Custom domain concierge setup (Pro)",
    ],
  };
}
