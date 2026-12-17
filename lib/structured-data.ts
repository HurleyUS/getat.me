import { MAX_REFERRAL_BONUS_LINKS } from "./invite-referrals";
import { FREE_LINK_LIMIT, PAID_PLAN_ORDER, PLAN_CATALOG } from "./plans";

export const SITE_URL = "https://getat.me";
export const TWITTER_CREATOR = "@MichaelH_rley";
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: OG_IMAGE_WIDTH,
  height: OG_IMAGE_HEIGHT,
  alt: "GetAt.Me — The Relationship-First Link-In-Bio",
};

export const DEFAULT_TWITTER_IMAGE = {
  url: "/twitter-image",
  width: OG_IMAGE_WIDTH,
  height: OG_IMAGE_HEIGHT,
  alt: "GetAt.Me — The Relationship-First Link-In-Bio",
};

function hasAsciiControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}

/**
 * Resolves a site-relative path to a canonical same-origin HTTPS URL on `SITE_URL`,
 * rejecting protocol-relative, backslash, control-character, and off-origin inputs.
 */
export function toCanonicalUrl(path: string): string {
  const trimmed = path.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    hasAsciiControlChar(trimmed)
  ) {
    throw new Error(`Invalid site-relative canonical path: ${path}`);
  }
  const parsed = new URL(trimmed, SITE_URL);
  if (
    parsed.origin !== SITE_URL ||
    !parsed.pathname.startsWith("/") ||
    parsed.pathname.startsWith("//")
  ) {
    throw new Error(`Canonical path escaped SITE_URL origin: ${path}`);
  }
  const normalizedPath = parsed.pathname.length > 1 ? parsed.pathname.replace(/\/+$/, "") : "";
  return `${SITE_URL}${normalizedPath}`;
}

/**
 * Builds route-specific OpenGraph / Twitter image metadata pointing to the segment's
 * static `opengraph-image.tsx` route (`/pricing/opengraph-image`, `/compare/linktree/opengraph-image`,
 * or `/opengraph-image` for `/`), enforcing canonical same-origin path safety.
 */
export function buildRouteOgImage(path: string, alt: string) {
  const canonicalUrl = toCanonicalUrl(path);
  const relativePath = canonicalUrl.slice(SITE_URL.length);
  const url = relativePath ? `${relativePath}/opengraph-image` : "/opengraph-image";
  return {
    url,
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    type: "image/png" as const,
    alt,
  };
}

export function serializeJsonLd(data: unknown): string {
  const raw = JSON.stringify(data) ?? "null";
  return raw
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

function buildSoftwareApplicationNode() {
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
    "@type": "SoftwareApplication",
    "@id": `${SITE_URL}/#software`,
    name: "GetAt.Me",
    url: SITE_URL,
    description:
      "The relationship-first link-in-bio platform for creators, consultants, and service-led businesses. Links, bookings, appointment payment settings, referrals, analytics, and live messaging from a single page.",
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
      "@id": `${SITE_URL}/#organization`,
    },
    featureList: [
      "Custom link-in-bio pages",
      "Native booking form with owner .ics calendar export (Pro)",
      "Appointment payment settings (ProMax)",
      "Client referral network & social proof reviews (Pro)",
      "Live visitor messaging (Pro)",
      "30-day trends & daily analytics breakdown (Pro)",
      "9 built-in themes & custom branding",
      "Concierge custom domain DNS setup (Pro)",
    ],
  };
}

export function buildSoftwareApplicationJsonLd() {
  return {
    "@context": "https://schema.org",
    ...buildSoftwareApplicationNode(),
  };
}

interface BreadcrumbInput {
  readonly name: string;
  readonly path: string;
}

interface FaqInput {
  readonly question: string;
  readonly answer: string;
}

interface CollectionItemInput {
  readonly name: string;
  readonly path: string;
  readonly description?: string;
}

function buildBreadcrumbNode(canonicalUrl: string, items: readonly BreadcrumbInput[]) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${canonicalUrl}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: toCanonicalUrl(item.path),
    })),
  };
}

function buildFaqPageNode(canonicalUrl: string, faqs: readonly FaqInput[]) {
  return {
    "@type": "FAQPage",
    "@id": `${canonicalUrl}#faq`,
    url: canonicalUrl,
    isPartOf: {
      "@id": `${SITE_URL}/#website`,
    },
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

function buildCollectionItemListNode(canonicalUrl: string, items: readonly CollectionItemInput[]) {
  return {
    "@type": "ItemList",
    "@id": `${canonicalUrl}#itemlist`,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: toCanonicalUrl(item.path),
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}

export function buildSeoPageGraphJsonLd(params: {
  path: string;
  name: string;
  description: string;
  dateModified: string;
  breadcrumbs: readonly BreadcrumbInput[];
  faqs?: readonly FaqInput[];
  collectionItems?: readonly CollectionItemInput[];
}) {
  const canonicalUrl = toCanonicalUrl(params.path);
  const isCollection = Boolean(params.collectionItems && params.collectionItems.length > 0);

  const pageNode: Record<string, unknown> = {
    "@type": isCollection ? "CollectionPage" : "WebPage",
    "@id": `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: params.name,
    description: params.description,
    dateModified: params.dateModified,
    isPartOf: {
      "@id": `${SITE_URL}/#website`,
    },
    breadcrumb: {
      "@id": `${canonicalUrl}#breadcrumb`,
    },
    about: {
      "@id": `${SITE_URL}/#software`,
    },
    ...(isCollection
      ? {
          mainEntity: {
            "@id": `${canonicalUrl}#itemlist`,
          },
        }
      : {}),
  };

  const graph: Array<Record<string, unknown>> = [
    pageNode,
    buildBreadcrumbNode(canonicalUrl, params.breadcrumbs),
    buildSoftwareApplicationNode(),
  ];

  if (params.collectionItems && params.collectionItems.length > 0) {
    graph.push(buildCollectionItemListNode(canonicalUrl, params.collectionItems));
  }

  if (params.faqs && params.faqs.length > 0) {
    graph.push(buildFaqPageNode(canonicalUrl, params.faqs));
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
