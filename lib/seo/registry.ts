import type { MetadataRoute } from "next";
import { MAX_REFERRAL_BONUS_LINKS } from "@/lib/invite-referrals";
import { LINK_TEMPLATES } from "@/lib/link-templates";
import { FREE_LINK_LIMIT, PLAN_CATALOG } from "@/lib/plans";
import { toCanonicalUrl } from "@/lib/structured-data";
import { BUILT_IN_THEMES } from "@/lib/themes";
import { COMPARISON_PAGES, getComparisonSummaries } from "./comparisons";
import { SEO_LAST_MODIFIED } from "./sections";
import { TEMPLATE_PAGES, getTemplateSummaries } from "./templates";
import type {
  BlogSlug,
  ComparisonSlug,
  SeoBasePageData,
  SeoRelatedLinkCard,
  TemplateSlug,
  UseCaseSlug,
} from "./types";
import { USE_CASE_PAGES, getUseCaseSummaries } from "./use-cases";

const COMPARISON_COUNT = COMPARISON_PAGES.length;
const USE_CASE_COUNT = USE_CASE_PAGES.length;
const TEMPLATE_COUNT = TEMPLATE_PAGES.length;
const THEME_COUNT = BUILT_IN_THEMES.length;
const LINK_TEMPLATE_COUNT = LINK_TEMPLATES.length;
const PRO_PRICE_LABEL = `${PLAN_CATALOG.pro.price.annual} annual (${PLAN_CATALOG.pro.price.month} monthly)`;

export const SEO_HUB_OG_SUBTITLES = {
  compare: `Compare GetAt.Me against ${COMPARISON_COUNT} link-in-bio platforms including Linktree, Beacons, Stan Store, Carrd, and Bio Site.`,
  useCases: `See ${USE_CASE_COUNT} link-in-bio workflows for consultants, coaches, creators, field, home-care & local pros turning visits into bookings & reviews.`,
  templates: `Explore ${TEMPLATE_COUNT} free bio page blueprints, ${THEME_COUNT} built-in dark themes, and ${LINK_TEMPLATE_COUNT} one-click link templates included free on GetAt.Me.`,
} as const;

const BLOG_CARD_SUMMARIES: ReadonlyMap<BlogSlug, SeoRelatedLinkCard> = new Map([
  [
    "best-link-in-bio-alternatives-2026",
    {
      href: "/blog/best-link-in-bio-alternatives-2026",
      category: "Editorial Guide",
      title: "2026 Link-in-Bio Alternatives Roundup",
      description:
        "Read our editorial breakdown of how five leading link-in-bio platforms stack up in 2026.",
    },
  ],
  [
    "linktree-vs-getat-me",
    {
      href: "/blog/linktree-vs-getat-me",
      category: "Editorial Essay",
      title: "Why Creators & Consultants Outgrow Linktree",
      description:
        "An editorial perspective on turning a passive bio link list into a relationship-first hub.",
    },
  ],
  [
    "link-in-bio-for-consultants",
    {
      href: "/blog/link-in-bio-for-consultants",
      category: "Consultant Playbook",
      title: "Consultant Bio Page Strategy Guide",
      description:
        "How solo consultants structure offers, proof, and call booking on a single bio URL.",
    },
  ],
]);

export const SEO_HUB_PAGES: {
  readonly compare: SeoBasePageData;
  readonly useCases: SeoBasePageData;
  readonly templates: SeoBasePageData;
} = {
  compare: {
    path: "/compare",
    source: "compare_hub",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "weekly",
    priority: 0.9,
    title: "Compare GetAt.Me vs Top Link-in-Bio Tools (2026)",
    description: `Compare GetAt.Me against ${COMPARISON_COUNT} link-in-bio platforms including Linktree, Beacons, Stan Store, Carrd & Bio Site on pricing, domains & bookings.`,
    eyebrow: "2026 Platform Comparisons",
    h1: "Compare GetAt.Me Against Top Link-in-Bio Alternatives",
    lead: `Honest, side-by-side comparisons across ${COMPARISON_COUNT} link-in-bio platforms — including Linktree, Beacons, Stan Store, Carrd, Bio Site, and migration guides for discontinued tools — with Free forever and Pro (${PRO_PRICE_LABEL}) tiers.`,
    faqs: [
      {
        question: "What makes GetAt.Me different from standard link-in-bio directories?",
        answer: `Most link-in-bio tools stop at a list of outbound buttons. GetAt.Me starts Free forever with ${FREE_LINK_LIMIT} base links (plus up to ${MAX_REFERRAL_BONUS_LINKS} bonus links via friend invites) and ${THEME_COUNT} themes, then brings native booking forms, client reviews, referrals, live messaging, 30-day analytics, and concierge custom domains into Pro (${PRO_PRICE_LABEL}).`,
      },
      {
        question: "Which link-in-bio platform includes a custom domain with concierge DNS setup?",
        answer: `GetAt.Me includes concierge custom domain DNS setup on Pro (${PRO_PRICE_LABEL}) and ProMax, whereas Linktree keeps standard plans on linktr.ee URLs and DIY builders leave DNS configuration up to you.`,
      },
      {
        question: "Can I try GetAt.Me free before migrating from my current bio tool?",
        answer:
          "Yes. Create a free GetAt.Me account with no credit card required, customize your page, and only swap your bio URL once you are happy with the result.",
      },
    ],
  },
  useCases: {
    path: "/use-cases",
    source: "use_cases_hub",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "weekly",
    priority: 0.85,
    title: "Link-in-Bio Use Cases for Client Growth",
    description: `Explore ${USE_CASE_COUNT} link-in-bio playbooks for consultants, coaches, creators, field, home-care & local pros turning social clicks into clients.`,
    eyebrow: "Built for Relationships",
    h1: "Link-in-Bio Workflows Built for Client Conversion",
    lead: `See how consultants, coaches, educators & tutors, freelancers, creators, musicians, podcasters, newsletter writers, beauty & grooming pros, event & wedding pros, fitness & wellness coaches, home & design pros, pet & animal pros, auto & mobile pros, trades & home-service pros, lawn care & landscaping pros, cleaning & home-organization pros, home-maintenance & recurring service pros, mobile & field-service pros, moving, hauling & delivery pros, notaries & mobile signing pros, bookkeepers & tax pros, insurance & financial pros, and local service businesses turn social traffic into booked conversations — starting Free forever and upgrading to Pro (${PRO_PRICE_LABEL}) as demand grows.`,
    faqs: [
      {
        question: "Who gets the highest return from GetAt.Me Pro?",
        answer:
          "Consultants, coaches, freelancers, local service businesses, and sponsor-ready creators who convert social or QR code visitors into booked calls, inquiries, and repeat referrals.",
      },
      {
        question: "Can I switch between Free, Premium, Pro, and ProMax later?",
        answer:
          "Yes. Every plan is flexible — upgrade or downgrade anytime with prorated billing, or cancel and keep access through the end of your current billing period.",
      },
      {
        question: "Do all use cases require Pro on day one?",
        answer: `No. Start on Free forever with your personal handle, ${THEME_COUNT} built-in themes, QR sharing, and up to ${FREE_LINK_LIMIT} base links (+ up to ${MAX_REFERRAL_BONUS_LINKS} via friend invites), then turn on Pro when you are ready for bookings, 30-day analytics, reviews, live chat, and a custom domain.`,
      },
    ],
  },
  templates: {
    path: "/templates",
    source: "templates_hub",
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency: "weekly",
    priority: 0.85,
    title: "Free Link-in-Bio Templates & Setup Blueprints",
    description: `Explore ${TEMPLATE_COUNT} free bio page blueprints, ${THEME_COUNT} built-in dark themes, and ${LINK_TEMPLATE_COUNT} one-click social, music, business & payment link templates on GetAt.Me.`,
    eyebrow: "Themes & Starter Blueprints",
    h1: `${TEMPLATE_COUNT} Bio Page Blueprints, ${THEME_COUNT} Themes & ${LINK_TEMPLATE_COUNT} Link Templates`,
    lead: `Preview ${TEMPLATE_COUNT} proven creator and service-pro layouts, explore all ${THEME_COUNT} built-in dark themes, and browse all ${LINK_TEMPLATE_COUNT} one-click link templates included in GetAt.Me — Free forever to start with Pro (${PRO_PRICE_LABEL}) conversion blocks ready when you are.`,
    faqs: [
      {
        question: `Are all ${THEME_COUNT} built-in themes and ${LINK_TEMPLATE_COUNT} link templates included on the Free plan?`,
        answer: `Yes. Every Free account includes all ${THEME_COUNT} built-in dark themes (Mocha, Frappe, Macchiato, Monokai, Tokyo, Tomorrow, One, Rosepine, Dracula) and access to all ${LINK_TEMPLATE_COUNT} one-click link templates across Social, Music, Business, and Payment categories (within the Free ${FREE_LINK_LIMIT}-link base limit, expandable to ${FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS} via friend invites).`,
      },
      {
        question: "How do GetAt.Me setup blueprints work?",
        answer:
          "Each blueprint pairs a recommended built-in theme with specific link templates, collapsible sections, and Pro booking or review blocks so you can assemble a high-converting page in your dashboard in minutes.",
      },
      {
        question: `Can I customize colors and cover photos beyond the ${THEME_COUNT} preset themes?`,
        answer:
          "Yes. Upload your own avatar and cover photo, pick a base theme, and tailor your page sections and link order anytime from your dashboard.",
      },
    ],
  },
};

export function getSeoSitemapEntries(): MetadataRoute.Sitemap {
  const hubs: readonly SeoBasePageData[] = [
    SEO_HUB_PAGES.compare,
    SEO_HUB_PAGES.useCases,
    SEO_HUB_PAGES.templates,
  ];
  const allPages: readonly SeoBasePageData[] = [
    ...hubs,
    ...COMPARISON_PAGES,
    ...USE_CASE_PAGES,
    ...TEMPLATE_PAGES,
  ];

  return allPages.map((page) => ({
    url: toCanonicalUrl(page.path),
    lastModified: new Date(`${page.lastModified}T00:00:00Z`),
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}

export function resolveRelatedLinks(input: {
  comparisons?: readonly ComparisonSlug[];
  useCases?: readonly UseCaseSlug[];
  templates?: readonly TemplateSlug[];
  blogs?: readonly BlogSlug[];
}): SeoRelatedLinkCard[] {
  const cards: SeoRelatedLinkCard[] = [];

  if (input.comparisons) {
    for (const comp of getComparisonSummaries(input.comparisons)) {
      cards.push({
        href: comp.path,
        category: "Comparison",
        title: `Compare GetAt.Me vs ${comp.competitorName}`,
        description: comp.shortSummary,
      });
    }
  }

  if (input.useCases) {
    for (const uc of getUseCaseSummaries(input.useCases)) {
      cards.push({
        href: uc.path,
        category: "Use Case",
        title: `GetAt.Me for ${uc.audienceName}`,
        description: uc.shortSummary,
      });
    }
  }

  if (input.templates) {
    for (const tpl of getTemplateSummaries(input.templates)) {
      cards.push({
        href: tpl.path,
        category: "Setup Blueprint",
        title: tpl.shortName,
        description: tpl.shortSummary,
      });
    }
  }

  if (input.blogs) {
    for (const slug of input.blogs) {
      const blog = BLOG_CARD_SUMMARIES.get(slug);
      if (blog) cards.push(blog);
    }
  }

  return cards;
}
