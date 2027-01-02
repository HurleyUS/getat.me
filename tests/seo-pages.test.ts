import { afterEach, describe, expect, mock, test } from "bun:test";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getFunctionName } from "convex/server";
import * as realNextNavigation from "next/navigation";

// Mutable state for the single consolidated browser-hook mock (reset in `afterEach` so
// all SEO page SSR tests and `/pricing` CTA SSR tests coexist without mock.module collisions).
interface MockClerkAuthState {
  isLoaded: boolean;
  isSignedIn: boolean;
  userId: string | null;
  has: (params: { plan: string } | { feature: string }) => boolean;
}

interface MockConvexState {
  isAuthenticated: boolean;
  isLoading: boolean;
  profile: Record<string, unknown> | null | undefined;
  inviteStats?: Record<string, unknown> | null | undefined;
}

const defaultClerkAuthState = (): MockClerkAuthState => ({
  isLoaded: true,
  isSignedIn: false,
  userId: null,
  has: () => false,
});

const defaultConvexState = (): MockConvexState => ({
  isAuthenticated: false,
  isLoading: false,
  profile: undefined,
  inviteStats: undefined,
});

let mockClerkAuth: MockClerkAuthState = defaultClerkAuthState();
let mockConvexState: MockConvexState = defaultConvexState();
let mockSearchParamsString = "";

function resetSsrMocks() {
  mockClerkAuth = defaultClerkAuthState();
  mockConvexState = defaultConvexState();
  mockSearchParamsString = "";
}

mock.module("@clerk/nextjs", () => ({
  useAuth: () => ({
    ...mockClerkAuth,
    getToken: async () => null,
  }),
  useUser: () => ({
    isLoaded: mockClerkAuth.isLoaded,
    isSignedIn: mockClerkAuth.isSignedIn,
    user: mockClerkAuth.userId ? { id: mockClerkAuth.userId } : null,
  }),
  useSession: () => ({
    session: { reload: async () => {} },
  }),
  useClerk: () => ({
    openUserProfile: () => {},
  }),
  SignedIn: ({ children }: { children: ReactNode }) =>
    mockClerkAuth.isSignedIn
      ? createElement("span", { "data-testid": "clerk-signed-in" }, children)
      : null,
  PricingTable: ({ newSubscriptionRedirectUrl }: { newSubscriptionRedirectUrl?: string }) =>
    createElement("div", {
      "data-testid": "clerk-pricing-table",
      "data-redirect-url": newSubscriptionRedirectUrl ?? "",
    }),
}));

mock.module("@clerk/nextjs/experimental", () => ({
  CheckoutButton: ({
    planId,
    planPeriod,
    newSubscriptionRedirectUrl,
    children,
  }: {
    planId: string;
    planPeriod?: string;
    newSubscriptionRedirectUrl?: string;
    children: ReactNode;
  }) =>
    createElement(
      "div",
      {
        "data-testid": "clerk-checkout-button",
        "data-plan-id": planId,
        "data-plan-period": planPeriod ?? "",
        "data-redirect-url": newSubscriptionRedirectUrl ?? "",
      },
      children,
    ),
}));

mock.module("convex/react", () => ({
  useConvex: () => ({
    query: async () => true,
  }),
  useConvexAuth: () => ({
    isAuthenticated: mockConvexState.isAuthenticated,
    isLoading: mockConvexState.isLoading,
  }),
  useMutation: () => async () => null,
  useQuery: (queryRef: unknown, args: unknown) => {
    if (args === "skip") return undefined;
    try {
      if (getFunctionName(queryRef as never) === "inviteReferrals:getMyInviteStats") {
        return mockConvexState.inviteStats;
      }
    } catch {
      // Fall back to default profile mock for non-FunctionReference stubs
    }
    return mockConvexState.profile;
  },
}));

mock.module("next/navigation", () => ({
  ...realNextNavigation,
  usePathname: () => "/compare",
  useRouter: () => ({
    push: () => {},
    replace: () => {},
    prefetch: () => {},
  }),
  useSearchParams: () => new URLSearchParams(mockSearchParamsString),
}));

import plans from "../.config/plans";
import HandleLayout from "../app/[handle]/layout";
import AdvertisingPage from "../app/advertising/page";
import BestLinkInBioAlternatives2026 from "../app/blog/best-link-in-bio-alternatives-2026/page";
import LinkInBioForConsultants from "../app/blog/link-in-bio-for-consultants/page";
import LinktreeVsGetatMe from "../app/blog/linktree-vs-getat-me/page";
import BlogIndex from "../app/blog/page";
import CompareHubPage, {
  dynamic as compareHubDynamic,
  metadata as compareHubMetadata,
} from "../app/compare/page";
import CompetitorComparisonPage, {
  dynamic as compareSlugDynamic,
  dynamicParams as compareSlugDynamicParams,
  generateMetadata as generateCompareMetadata,
  generateStaticParams as generateCompareParams,
} from "../app/compare/[slug]/page";
import ContactPage from "../app/contact/page";
import FAQPage from "../app/faq/page";
import FeaturesPage from "../app/features/page";
import PrivacyPage from "../app/privacy/page";
import robots from "../app/robots";
import sitemap from "../app/sitemap";
import TermsPage from "../app/terms/page";
import TemplatesHubPage, {
  dynamic as templatesHubDynamic,
  metadata as templatesHubMetadata,
} from "../app/templates/page";
import TemplateDetailPage, {
  dynamic as templateSlugDynamic,
  dynamicParams as templateSlugDynamicParams,
  generateMetadata as generateTemplateMetadata,
  generateStaticParams as generateTemplateParams,
} from "../app/templates/[slug]/page";
import UseCasesHubPage, {
  dynamic as useCasesHubDynamic,
  metadata as useCasesHubMetadata,
} from "../app/use-cases/page";
import UseCaseDetailPage, {
  dynamic as useCaseSlugDynamic,
  dynamicParams as useCaseSlugDynamicParams,
  generateMetadata as generateUseCaseMetadata,
  generateStaticParams as generateUseCaseParams,
} from "../app/use-cases/[slug]/page";
import { PricingBottomCta, PricingTableSection } from "../components/pricing/pricing-page-client";
import { PricingStackSavingsSection } from "../components/pricing/pricing-stack-savings-section";
import { StackSavingsCalculator } from "../components/pricing/stack-savings-calculator";
import { BookingProPreview } from "../components/activation/pro-upsell-previews";
import { CustomDomainCard } from "../components/features/custom-domain-card";
import { FeatureGate } from "../components/features/feature-gate";
import { InviteFriendsCard } from "../components/features/invite-friends-card";
import { LiveTrafficContext } from "../components/features/live-traffic-context";
import { ProFeatures } from "../components/features/pro-features";
import { FreeVsProMatrixStrip } from "../components/seo/free-vs-pro-matrix-strip";
import { LiveThemePreviewer } from "../components/seo/live-theme-previewer";
import { MigrationReadinessChecklist } from "../components/seo/migration-readiness-checklist";
import { ProConversionPreviewStrip } from "../components/seo/pro-conversion-preview-strip";
import { SeoBreadcrumbs } from "../components/seo/seo-breadcrumbs";
import { SeoFaqSection } from "../components/seo/seo-faq-section";
import { UseCaseProPreviewStrip } from "../components/seo/use-case-pro-preview-strip";
import {
  createCheckoutAttempt,
  evaluateUpgradedConversion,
  resetAnalyticsStateForTesting,
  sanitizeAnalyticsSource,
  setAnalyticsClientForTesting,
  trackCheckoutStarted,
  trackLinkClick,
  trackPricingViewed,
  trackReferralLandingViewed,
  trackSubscribed,
  trackUpsellViewed,
} from "../lib/analytics";
import { RESERVED_HANDLES } from "../lib/handles";
import { resetReferralStorageForTesting } from "../lib/invite-referral-storage";
import { resolveReferralLandingSurface } from "../lib/invite-referrals";
import { LINK_TEMPLATE_BY_ID } from "../lib/link-templates";
import { computePlanAnnualSavings, formatCentsUsd } from "../lib/plan-fit-estimator";
import { PAID_PLAN_ORDER, PLAN_CATALOG } from "../lib/plans";
import { DEFAULT_STACK_SAVINGS_STATE, evaluateStackSavings } from "../lib/stack-savings-calculator";
import {
  COMPARISON_DISCLAIMER,
  COMPARISON_PAGES,
  getComparisonBySlug,
} from "../lib/seo/comparisons";
import {
  resolveSeoCtaState,
  sanitizeInternalHref,
  shouldTrackSeoUpsellImpression,
} from "../lib/seo/cta";
import {
  FREE_VS_PRO_MATRIX_SURFACES,
  evaluateFreeVsProMatrix,
} from "../lib/seo/free-vs-pro-matrix";
import {
  PRO_CONVERSION_PREVIEW_SURFACES,
  evaluateProConversionPreview,
} from "../lib/seo/pro-conversion-preview";
import {
  SEO_HUB_OG_SUBTITLES,
  SEO_HUB_PAGES,
  getSeoSitemapEntries,
  resolveRelatedLinks,
} from "../lib/seo/registry";
import { SEO_LAST_MODIFIED, SEO_SECTIONS } from "../lib/seo/sections";
import { buildSitemapEntries } from "../lib/seo/sitemap";
import { TEMPLATE_PAGES, getTemplateBySlug } from "../lib/seo/templates";
import type { SeoBasePageData } from "../lib/seo/types";
import {
  DEFAULT_USE_CASE_PRO_PREVIEW_STATE,
  evaluateUseCaseProPreview,
} from "../lib/seo/use-case-pro-preview";
import { USE_CASE_PAGES, getUseCaseBySlug } from "../lib/seo/use-cases";
import {
  SITE_URL,
  TWITTER_CREATOR,
  buildRouteOgImage,
  buildSeoPageGraphJsonLd,
  serializeJsonLd,
  toCanonicalUrl,
} from "../lib/structured-data";
import { BUILT_IN_THEMES } from "../lib/themes";
import { config as proxyConfig } from "../proxy";

const rootDir = `${import.meta.dir}/..`;

const EXPECTED_COMPARISON_COUNT = 35;
const EXPECTED_USE_CASE_COUNT = 23;
const EXPECTED_TEMPLATE_COUNT = 33;
const EXPECTED_SEO_PAGE_COUNT =
  3 + EXPECTED_COMPARISON_COUNT + EXPECTED_USE_CASE_COUNT + EXPECTED_TEMPLATE_COUNT;

const ALL_SEO_PAGES: readonly SeoBasePageData[] = [
  SEO_HUB_PAGES.compare,
  SEO_HUB_PAGES.useCases,
  SEO_HUB_PAGES.templates,
  ...COMPARISON_PAGES,
  ...USE_CASE_PAGES,
  ...TEMPLATE_PAGES,
];

function resolveRenderedTitle(
  title: string | { default?: string; template?: string; absolute?: string } | null | undefined,
): string {
  if (!title) return "";
  if (typeof title === "string") return `${title} | GetAt.Me`;
  if (title.absolute) return title.absolute;
  return title.default ?? "";
}

afterEach(() => {
  resetSsrMocks();
  resetAnalyticsStateForTesting();
  resetReferralStorageForTesting();
});

describe("SEO registries, route metadata, prototype pollution, and link graph", () => {
  test("all 30 SEO pages have unique paths, sources, titles, descriptions, H1s, and FAQ questions", () => {
    expect(COMPARISON_PAGES).toHaveLength(EXPECTED_COMPARISON_COUNT);
    expect(USE_CASE_PAGES).toHaveLength(EXPECTED_USE_CASE_COUNT);
    expect(TEMPLATE_PAGES).toHaveLength(EXPECTED_TEMPLATE_COUNT);
    expect(ALL_SEO_PAGES).toHaveLength(EXPECTED_SEO_PAGE_COUNT);

    const paths = new Set<string>();
    const sources = new Set<string>();
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const h1s = new Set<string>();
    const faqQuestions = new Set<string>();

    for (const page of ALL_SEO_PAGES) {
      expect(paths.has(page.path)).toBe(false);
      paths.add(page.path);

      expect(sources.has(page.source)).toBe(false);
      sources.add(page.source);
      expect(sanitizeAnalyticsSource(page.source)).toBe(page.source);

      expect(page.lastModified).toBe(SEO_LAST_MODIFIED);

      expect(titles.has(page.title)).toBe(false);
      titles.add(page.title);

      expect(descriptions.has(page.description)).toBe(false);
      descriptions.add(page.description);
      expect(page.description.length).toBeGreaterThanOrEqual(120);
      expect(page.description.length).toBeLessThanOrEqual(160);

      expect(h1s.has(page.h1)).toBe(false);
      h1s.add(page.h1);

      expect(page.faqs.length).toBeGreaterThanOrEqual(3);
      for (const faq of page.faqs) {
        expect(faqQuestions.has(faq.question)).toBe(false);
        faqQuestions.add(faq.question);
        expect(faq.answer.length).toBeGreaterThan(40);
      }
    }

    // Scalable hub summaries & OG subtitles keep generous length headroom as catalog grows
    expect(SEO_HUB_PAGES.compare.description).toContain(`${COMPARISON_PAGES.length}`);
    expect(SEO_HUB_PAGES.compare.description.length).toBeLessThanOrEqual(150);
    expect(SEO_HUB_PAGES.templates.description).toContain(`${TEMPLATE_PAGES.length}`);
    expect(SEO_HUB_PAGES.templates.description.length).toBeLessThanOrEqual(150);
    expect(SEO_HUB_OG_SUBTITLES.compare).toContain(`${COMPARISON_PAGES.length}`);
    expect(SEO_HUB_OG_SUBTITLES.compare.length).toBeLessThanOrEqual(148);
    expect(SEO_HUB_OG_SUBTITLES.useCases.length).toBeLessThanOrEqual(148);
    expect(SEO_HUB_OG_SUBTITLES.templates).toContain(`${TEMPLATE_PAGES.length}`);
    expect(SEO_HUB_OG_SUBTITLES.templates.length).toBeLessThanOrEqual(148);
  });

  test("real exported hub metadata and dynamic generateMetadata satisfy SEO length, canonical, OG, and Twitter invariants", async () => {
    const sitemapUrls = new Set(getSeoSitemapEntries().map((entry) => entry.url));

    const hubEntries = [
      { path: SEO_HUB_PAGES.compare.path, metadata: compareHubMetadata },
      { path: SEO_HUB_PAGES.useCases.path, metadata: useCasesHubMetadata },
      { path: SEO_HUB_PAGES.templates.path, metadata: templatesHubMetadata },
    ];

    const detailEntries = await Promise.all([
      ...COMPARISON_PAGES.map(async (p) => ({
        path: p.path,
        metadata: await generateCompareMetadata({ params: Promise.resolve({ slug: p.slug }) }),
      })),
      ...USE_CASE_PAGES.map(async (p) => ({
        path: p.path,
        metadata: await generateUseCaseMetadata({ params: Promise.resolve({ slug: p.slug }) }),
      })),
      ...TEMPLATE_PAGES.map(async (p) => ({
        path: p.path,
        metadata: await generateTemplateMetadata({ params: Promise.resolve({ slug: p.slug }) }),
      })),
    ]);

    const allResolved = [...hubEntries, ...detailEntries];
    expect(allResolved).toHaveLength(EXPECTED_SEO_PAGE_COUNT);

    for (const { path, metadata } of allResolved) {
      const renderedTitle = resolveRenderedTitle(
        metadata.title as string | { absolute?: string; default?: string } | undefined,
      );
      expect(renderedTitle.length).toBeGreaterThan(20);
      expect(renderedTitle.length).toBeLessThanOrEqual(65);
      // Never double-brand GetAt.Me
      expect(renderedTitle.match(/GetAt\.Me/g)?.length ?? 0).toBe(1);

      const canonical = metadata.alternates?.canonical;
      expect(canonical).toBe(toCanonicalUrl(path));
      expect(sitemapUrls.has(String(canonical))).toBe(true);

      const expectedOgImage = buildRouteOgImage(path, renderedTitle);
      const og = metadata.openGraph as
        | {
            url?: string;
            siteName?: string;
            images?: Array<{ url?: string; width?: number; height?: number; type?: string }>;
          }
        | undefined;
      expect(og?.url).toBe(String(canonical));
      expect(og?.siteName).toBe("GetAt.Me");
      expect(og?.images?.[0]?.url).toBe(expectedOgImage.url);
      expect(og?.images?.[0]?.width).toBe(1200);
      expect(og?.images?.[0]?.height).toBe(630);
      expect(og?.images?.[0]?.type).toBe("image/png");

      const twitter = metadata.twitter as
        | {
            creator?: string;
            images?: Array<{ url?: string; width?: number; height?: number; type?: string }>;
          }
        | undefined;
      expect(twitter?.creator).toBe(TWITTER_CREATOR);
      expect(twitter?.images?.[0]?.url).toBe(expectedOgImage.url);
      expect(twitter?.images?.[0]?.width).toBe(1200);
      expect(twitter?.images?.[0]?.height).toBe(630);

      const robotsMeta = metadata.robots as { index?: boolean; follow?: boolean } | undefined;
      expect(robotsMeta?.index).toBe(true);
      expect(robotsMeta?.follow).toBe(true);
    }
  });

  test("Map lookups and generateMetadata reject prototype-pollution keys and unknown slugs with 404", async () => {
    const badSlugs = [
      "__proto__",
      "constructor",
      "prototype",
      "toString",
      "valueOf",
      "hasOwnProperty",
      "nonexistent-slug",
    ];

    for (const slug of badSlugs) {
      expect(getComparisonBySlug(slug)).toBeNull();
      expect(getUseCaseBySlug(slug)).toBeNull();
      expect(getTemplateBySlug(slug)).toBeNull();
      expect(LINK_TEMPLATE_BY_ID.get(slug)).toBeUndefined();

      await expect(generateCompareMetadata({ params: Promise.resolve({ slug }) })).rejects.toThrow(
        "NEXT_HTTP_ERROR_FALLBACK;404",
      );
      await expect(generateUseCaseMetadata({ params: Promise.resolve({ slug }) })).rejects.toThrow(
        "NEXT_HTTP_ERROR_FALLBACK;404",
      );
      await expect(generateTemplateMetadata({ params: Promise.resolve({ slug }) })).rejects.toThrow(
        "NEXT_HTTP_ERROR_FALLBACK;404",
      );
    }
  });

  test("built-in themes stay in sync with globals.css, theme-selector, and [handle]/page; link template IDs and cross-links resolve", async () => {
    const globalsCss = await Bun.file(`${rootDir}/app/globals.css`).text();
    const themeSelectorSrc = await Bun.file(
      `${rootDir}/components/forms/user/theme-selector.tsx`,
    ).text();
    const handlePageSrc = await Bun.file(`${rootDir}/app/[handle]/page.tsx`).text();

    expect(BUILT_IN_THEMES).toHaveLength(9);
    for (const theme of BUILT_IN_THEMES) {
      expect(globalsCss).toContain(`.theme-${theme.slug}`);
      expect(themeSelectorSrc).toContain(`"${theme.name}"`);
      expect(handlePageSrc).toContain(`"${theme.slug}"`);
    }

    for (const tpl of TEMPLATE_PAGES) {
      expect(tpl.recommendedLinkTemplateIds.length).toBeGreaterThanOrEqual(4);
      for (const id of tpl.recommendedLinkTemplateIds) {
        expect(LINK_TEMPLATE_BY_ID.has(id)).toBe(true);
      }
    }

    const validInternalPaths = new Set<string>([
      ...ALL_SEO_PAGES.map((p) => p.path),
      "/blog/best-link-in-bio-alternatives-2026",
      "/blog/linktree-vs-getat-me",
      "/blog/link-in-bio-for-consultants",
    ]);
    const inboundCounts = new Map<string, number>();

    const recordLinks = (cards: ReturnType<typeof resolveRelatedLinks>) => {
      for (const card of cards) {
        expect(validInternalPaths.has(card.href)).toBe(true);
        inboundCounts.set(card.href, (inboundCounts.get(card.href) ?? 0) + 1);
      }
    };

    for (const page of COMPARISON_PAGES) {
      recordLinks(
        resolveRelatedLinks({
          comparisons: page.relatedComparisonSlugs,
          useCases: page.relatedUseCaseSlugs,
          templates: page.relatedTemplateSlugs,
          blogs: page.relatedBlogSlugs,
        }),
      );
    }
    for (const page of USE_CASE_PAGES) {
      recordLinks(
        resolveRelatedLinks({
          comparisons: page.relatedComparisonSlugs,
          useCases: page.relatedUseCaseSlugs,
          templates: page.relatedTemplateSlugs,
          blogs: page.relatedBlogSlugs,
        }),
      );
    }
    for (const page of TEMPLATE_PAGES) {
      recordLinks(
        resolveRelatedLinks({
          comparisons: page.relatedComparisonSlugs,
          useCases: page.relatedUseCaseSlugs,
          templates: page.relatedTemplateSlugs,
          blogs: page.relatedBlogSlugs,
        }),
      );
    }

    // Every detail page receives at least 1 cross-silo / sibling inbound link (in addition to its hub)
    for (const page of [...COMPARISON_PAGES, ...USE_CASE_PAGES, ...TEMPLATE_PAGES]) {
      expect(inboundCounts.get(page.path) ?? 0).toBeGreaterThanOrEqual(1);
    }

    // Core navigation and marketing pages link to the new hubs
    const navbarSrc = await Bun.file(`${rootDir}/components/navbar.tsx`).text();
    const footerSrc = await Bun.file(`${rootDir}/components/footer.tsx`).text();
    const homeSrc = await Bun.file(`${rootDir}/app/page.tsx`).text();
    const featuresSrc = await Bun.file(`${rootDir}/app/features/page.tsx`).text();
    const pricingSrc = await Bun.file(`${rootDir}/app/pricing/page.tsx`).text();
    const faqSrc = await Bun.file(`${rootDir}/app/faq/page.tsx`).text();
    const blogSrc = await Bun.file(`${rootDir}/app/blog/page.tsx`).text();

    expect(navbarSrc).toContain("/compare");
    expect(navbarSrc).toContain("/templates");
    for (const src of [footerSrc, homeSrc, featuresSrc, pricingSrc, faqSrc, blogSrc]) {
      expect(src).toContain("/compare");
      expect(src).toContain("/use-cases");
      expect(src).toContain("/templates");
    }
  });
});

describe("Pricing, billing, and shipped-claim integrity across all new SEO code", () => {
  test("zero dollar literals in SEO source files, all GetAt.Me prices derived from .config/plans.ts, zero unshipped claims or WRR leaks", async () => {
    const forbiddenPhrases = [
      "Google Calendar",
      "direct Stripe appointment",
      "Payment processing",
      "one-click full-page template cloning",
      "real-time push notifications",
      "drag-and-drop section reordering",
      "$700 WRR",
      "25 Pro subscribers",
      "~3x",
    ];

    expect(await Bun.file(`${rootDir}/lib/seo/competitor-pricing.ts`).exists()).toBe(false);

    const scanFiles = [
      ...Array.from(new Bun.Glob("**/*.ts").scanSync({ cwd: `${rootDir}/lib/seo` })).map(
        (f) => `lib/seo/${f}`,
      ),
      ...Array.from(
        new Bun.Glob("**/*.{ts,tsx}").scanSync({ cwd: `${rootDir}/components/seo` }),
      ).map((f) => `components/seo/${f}`),
      ...Array.from(
        new Bun.Glob("{compare,use-cases,templates}/**/*.{ts,tsx}").scanSync({
          cwd: `${rootDir}/app`,
        }),
      ).map((f) => `app/${f}`),
      ...Array.from(new Bun.Glob("**/*.{ts,tsx}").scanSync({ cwd: `${rootDir}/lib/og` })).map(
        (f) => `lib/og/${f}`,
      ),
      ...Array.from(
        new Bun.Glob(
          "{pricing,features,blog,faq,contact,privacy,terms,advertising}/**/opengraph-image.tsx",
        ).scanSync({
          cwd: `${rootDir}/app`,
        }),
      ).map((f) => `app/${f}`),
      ...Array.from(
        new Bun.Glob("{contact,privacy,terms,advertising}/**/*.{ts,tsx}").scanSync({
          cwd: `${rootDir}/app`,
        }),
      ).map((f) => `app/${f}`),
      "components/contact/contact-page-client.tsx",
      "components/activation/pro-upsell-previews.tsx",
      "components/activation/dashboard-pro-unlock-summary.tsx",
      "components/features/custom-domain-card.tsx",
      "components/features/invite-friends-card.tsx",
      "hooks/use-dashboard-pro-unlock-summary.ts",
      "lib/pro-upsell-previews.ts",
      "lib/llms-headers.ts",
      "components/acquisition/handle-claim-widget.tsx",
      "components/acquisition/handle-claim-cta-box.tsx",
      "components/acquisition/unclaimed-handle-card.tsx",
      "components/acquisition/profile-viral-claim-banner.tsx",
      "components/pricing/plan-fit-estimator.tsx",
      "components/pricing/stack-savings-calculator.tsx",
      "components/pricing/pricing-stack-savings-section.tsx",
      "lib/plan-fit-estimator.ts",
      "lib/pricing-tier-scroll.ts",
      "lib/stack-savings-calculator.ts",
      "lib/profile-claim-cta.ts",
      "lib/structured-data.ts",
      "app/faq/page.tsx",
      "app/blog/page.tsx",
    ];

    expect(scanFiles.length).toBeGreaterThanOrEqual(20);

    const scannedSources = await Promise.all(
      scanFiles.map(async (relPath) => ({
        relPath,
        src: await Bun.file(`${rootDir}/${relPath}`).text(),
      })),
    );
    for (const { relPath, src } of scannedSources) {
      expect(src, `${relPath} must not hard-code any dollar figure`).not.toMatch(/\$[0-9]/);
      for (const phrase of forbiddenPhrases) {
        expect(src, `${relPath} must not contain forbidden claim "${phrase}"`).not.toContain(
          phrase,
        );
      }
    }

    // Runtime verification: evaluated GetAt.Me copy reflects live .config/plans.ts values
    const serializedComparisons = JSON.stringify(COMPARISON_PAGES);
    expect(serializedComparisons).toContain(plans.pro.price.annual);
    expect(serializedComparisons).toContain(plans.pro.price.month);
    expect(serializedComparisons).toContain(plans.premium.price.annual);
    expect(serializedComparisons).toContain(plans.promax.price.annual);
    for (const comp of COMPARISON_PAGES) {
      expect(comp.pricingDisclaimer).toBe(COMPARISON_DISCLAIMER);
    }

    // Blog linktree post must not double-brand its title
    const linktreeBlogSrc = await Bun.file(
      `${rootDir}/app/blog/linktree-vs-getat-me/page.tsx`,
    ).text();
    expect(linktreeBlogSrc).not.toContain("Outgrow Linktree for GetAt.Me");
  });
});

describe("SSR rendering of all 30 SEO pages, structured JSON-LD, XSS escaping, and FAQ parity", () => {
  test("all 30 SEO pages SSR-render a single H1, valid JSON-LD, clean CTA links, and only Clerk-driven prices", async () => {
    const allowedCatalogDollars = new Set(
      PAID_PLAN_ORDER.flatMap((key) => [
        `$${PLAN_CATALOG[key].annualMonthlyPrice.toFixed(2)}`,
        `$${PLAN_CATALOG[key].monthlyPrice.toFixed(2)}`,
      ]),
    );
    const defaultStackEval = evaluateStackSavings(DEFAULT_STACK_SAVINGS_STATE);
    const allowedCalculatorDollars = new Set<string>([
      ...allowedCatalogDollars,
      formatCentsUsd(0),
      formatCentsUsd(DEFAULT_STACK_SAVINGS_STATE.linkInBioMonthlyUsd * 100),
      formatCentsUsd(DEFAULT_STACK_SAVINGS_STATE.bookingMonthlyUsd * 100),
      formatCentsUsd(DEFAULT_STACK_SAVINGS_STATE.growthAddOnsMonthlyUsd * 100),
      formatCentsUsd(defaultStackEval.separateMonthlyCents),
      formatCentsUsd(defaultStackEval.separateAnnualCents),
      formatCentsUsd(defaultStackEval.getAtMeMonthlyCents),
      formatCentsUsd(defaultStackEval.getAtMeAnnualCents),
      formatCentsUsd(Math.abs(defaultStackEval.monthlyDeltaCents)),
      formatCentsUsd(Math.abs(defaultStackEval.annualDeltaCents)),
      defaultStackEval.planAnnualSavings.annualSavingsDisplay,
      defaultStackEval.planAnnualSavings.annualBilledTotalDisplay,
      defaultStackEval.proAnnualSavings.annualSavingsDisplay,
    ]);
    const defaultUseCasePreviewEval = evaluateUseCaseProPreview({
      useCaseSlug: "consultants",
      ...DEFAULT_USE_CASE_PRO_PREVIEW_STATE,
    });
    const allowedUseCasePreviewDollars = new Set<string>([
      ...allowedCatalogDollars,
      defaultUseCasePreviewEval.proSavings.annualSavingsDisplay,
      defaultUseCasePreviewEval.proSavings.annualBilledTotalDisplay,
      defaultUseCasePreviewEval.proSavings.monthlyYearTotalDisplay,
      formatCentsUsd(defaultUseCasePreviewEval.costPerInquiryCents),
    ]);
    const defaultComparePreviewEval = evaluateProConversionPreview({ surface: "compare_hub" });
    const allowedComparePreviewDollars = new Set<string>([
      ...allowedCatalogDollars,
      defaultComparePreviewEval.proSavings.annualSavingsDisplay,
      defaultComparePreviewEval.proSavings.annualBilledTotalDisplay,
      defaultComparePreviewEval.proSavings.monthlyYearTotalDisplay,
    ]);
    const defaultTemplatesMatrixEval = evaluateFreeVsProMatrix({ surface: "templates_hub" });
    const allowedTemplatesMatrixDollars = new Set<string>([
      formatCentsUsd(0),
      ...allowedCatalogDollars,
      defaultTemplatesMatrixEval.proSavings.annualSavingsDisplay,
      defaultTemplatesMatrixEval.proSavings.annualBilledTotalDisplay,
      defaultTemplatesMatrixEval.proSavings.monthlyYearTotalDisplay,
    ]);

    const renderedPages: Array<{ page: SeoBasePageData; html: string }> = [
      {
        page: SEO_HUB_PAGES.compare,
        html: renderToStaticMarkup(createElement(CompareHubPage)),
      },
      {
        page: SEO_HUB_PAGES.useCases,
        html: renderToStaticMarkup(createElement(UseCasesHubPage)),
      },
      {
        page: SEO_HUB_PAGES.templates,
        html: renderToStaticMarkup(createElement(TemplatesHubPage)),
      },
    ];

    for (const comp of COMPARISON_PAGES) {
      const element = await CompetitorComparisonPage({
        params: Promise.resolve({ slug: comp.slug }),
      });
      renderedPages.push({ page: comp, html: renderToStaticMarkup(element) });
    }
    for (const uc of USE_CASE_PAGES) {
      const element = await UseCaseDetailPage({
        params: Promise.resolve({ slug: uc.slug }),
      });
      renderedPages.push({ page: uc, html: renderToStaticMarkup(element) });
    }
    for (const tpl of TEMPLATE_PAGES) {
      const element = await TemplateDetailPage({
        params: Promise.resolve({ slug: tpl.slug }),
      });
      renderedPages.push({ page: tpl, html: renderToStaticMarkup(element) });
    }

    expect(renderedPages).toHaveLength(EXPECTED_SEO_PAGE_COUNT);

    // Post-shutdown truthfulness checks for discontinued Bento.me & Koji comparison pages
    const bentoRendered = renderedPages.find((entry) => entry.page.path === "/compare/bento");
    expect(bentoRendered).toBeDefined();
    expect(bentoRendered?.html).toContain("February 13, 2026");
    expect(bentoRendered?.html).toContain("Moving On After Bento.me");
    expect(bentoRendered?.html).not.toContain("Choose Bento.me when");

    const kojiRendered = renderedPages.find((entry) => entry.page.path === "/compare/koji");
    expect(kojiRendered).toBeDefined();
    expect(kojiRendered?.html).toContain("January 31, 2024");
    expect(kojiRendered?.html).toContain("Moving On After Koji");
    expect(kojiRendered?.html).toContain("Consider a Dedicated Creator Storefront Instead When");
    expect(kojiRendered?.html).not.toContain("Choose Koji when");
    expect(kojiRendered?.html).not.toContain("February 13, 2026");
    expect(kojiRendered?.html).not.toContain("Dedicated Grid Builder");

    const tapBioRendered = renderedPages.find((entry) => entry.page.path === "/compare/tap-bio");
    expect(tapBioRendered).toBeDefined();
    expect(tapBioRendered?.html).toContain("October 31, 2026");
    expect(tapBioRendered?.html).toContain("Moving On After Tap Bio");
    expect(tapBioRendered?.html).toContain(
      "Consider a Swipeable Card or Instagram-Grid Tool Instead When",
    );
    expect(tapBioRendered?.html).not.toContain("Choose Tap Bio when");
    expect(tapBioRendered?.html).not.toContain("February 13, 2026");
    expect(tapBioRendered?.html).not.toContain("January 31, 2024");

    for (const { page, html } of renderedPages) {
      const h1Matches = html.match(/<h1\b/g) ?? [];
      expect(h1Matches, `${page.path} must render exactly one <h1>`).toHaveLength(1);

      // Must contain clean /register and /pricing?source= CTA links with zero ?ref= injection
      expect(html).toContain('href="/register"');
      expect(html).toContain(`href="/pricing?source=${page.source}"`);
      expect(html).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);

      // Valid JSON-LD script present and parseable
      const scriptMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
      expect(scriptMatch?.[1], `${page.path} must render JSON-LD script`).toBeTruthy();
      const parsedLd = JSON.parse(scriptMatch![1]!) as {
        "@context": string;
        "@graph": Array<Record<string, unknown>>;
      };
      expect(parsedLd["@context"]).toBe("https://schema.org");
      expect(Array.isArray(parsedLd["@graph"])).toBe(true);

      // Every dollar figure in rendered HTML (including JSON-LD) must come strictly from PLAN_CATALOG
      // (with non-bypassable scoped checks for #stack-savings-calculator & #compare-hub-handle-preview
      // on /compare, #use-cases-hub-pro-preview on /use-cases, #templates-hub-pro-matrix on /templates,
      // and #use-case-pro-preview on /use-cases/[slug])
      const calcSectionMatches =
        html.match(/<section[^>]*\bid="stack-savings-calculator"[^>]*>[\s\S]*?<\/section>/g) ?? [];
      const comparePreviewMatches =
        html.match(/<section[^>]*\bid="compare-hub-handle-preview"[^>]*>[\s\S]*?<\/section>/g) ??
        [];
      const useCasesHubPreviewMatches =
        html.match(/<section[^>]*\bid="use-cases-hub-pro-preview"[^>]*>[\s\S]*?<\/section>/g) ?? [];
      const templatesHubMatrixMatches =
        html.match(/<section[^>]*\bid="templates-hub-pro-matrix"[^>]*>[\s\S]*?<\/section>/g) ?? [];
      const compareDetailMatrixMatches =
        html.match(/<section[^>]*\bid="compare-detail-pro-matrix"[^>]*>[\s\S]*?<\/section>/g) ?? [];
      const templateDetailMatrixMatches =
        html.match(/<section[^>]*\bid="template-detail-pro-matrix"[^>]*>[\s\S]*?<\/section>/g) ??
        [];
      const useCaseDetailMatrixMatches =
        html.match(/<section[^>]*\bid="use-case-detail-pro-matrix"[^>]*>[\s\S]*?<\/section>/g) ??
        [];
      const useCasePreviewMatches =
        html.match(/<section[^>]*\bid="use-case-pro-preview"[^>]*>[\s\S]*?<\/section>/g) ?? [];

      const forbiddenInteractiveBrands = [
        "linktree",
        "beacons",
        "stan store",
        "calendly",
        "carrd",
        "taplink",
        "campsite",
        "bio.link",
        "bento.me",
        "later",
        "shorby",
        "milkshake",
        "msha.ke",
        "koji",
        "withkoji",
        "hoo.be",
        "hoobe",
        "lnk.bio",
        "lnkbio",
        "tap.bio",
        "tap bio",
        "tapbio",
        "bio.site",
        "bio site",
        "biosite",
        "biosites",
        "squarespace",
        "snipfeed",
        "snipfeed.co",
        "planoly",
        "planoly.store",
        "pillar.io",
        "pensight",
        "pensight.com",
        "zaap",
        "zaap.ai",
        "komi",
        "komi.io",
        "solo.to",
        "solo-to",
        "soloto",
        "hopp.co",
        "hopp.bio",
        "hopp by wix",
        "base44",
        "direct.me",
        "direct-me",
        "directme",
        "allmylinks",
        "allmylinks.com",
        "all-my-links",
        "all my links",
        "allmylinks.club",
        "getallmylinks",
        "getallmylinks.com",
        "liinks",
        "liinks.co",
        "liinks app",
        "liinks.bio",
        "liink.is",
        "liinks.com",
        "liinks.app",
        "liinks.io",
        "flowcode",
        "flowcode.com",
        "flowpage",
        "flow.page",
        "flowcode.co.uk",
        "flowcode.io",
        "flowcode.app",
        "flowpage.com",
        "bitly",
        "bitly.com",
        "bit.ly",
        "bitly.is",
        "bitly.pro",
        "bitly pages",
        "bitly links",
        "bitly codes",
        "uniqode",
        "uniqode.com",
        "beaconstac",
        "beaconstac.com",
        "uniqode cards",
        "uniqode linkpage",
        "hihello",
        "hihello.com",
        "hihello.me",
        "hihello cards",
        "hihello scanner",
        "popl",
        "popl.co",
        "poplme.co",
        "popl teams",
        "popl badge",
        "blinq",
        "blinq.me",
        "blinq.me/",
        "blinq cards",
        "blinq business",
        "dot card",
        "dotcards.net",
        "dot.cards",
        "dot.profile",
        "dot.teams",
        "linq",
        "linqapp.com",
        "linq.app",
        "linq one",
        "linq blue",
        "linq pro",
        "linq teams",
        "mobilo",
        "mobilocard.com",
        "mobilo card",
        "mobilo teams",
        "jennings",
        "mack's shack",
        "king's roofing",
        "monarch",
        "wnc history tours",
      ];

      if (page.path === "/compare") {
        expect(calcSectionMatches).toHaveLength(1);
        expect(comparePreviewMatches).toHaveLength(1);
        expect(useCasesHubPreviewMatches).toHaveLength(0);
        expect(templatesHubMatrixMatches).toHaveLength(0);
        expect(compareDetailMatrixMatches).toHaveLength(0);
        expect(templateDetailMatrixMatches).toHaveLength(0);
        expect(useCaseDetailMatrixMatches).toHaveLength(0);
        expect(useCasePreviewMatches).toHaveLength(0);

        const calcHtml = calcSectionMatches[0]!;
        const innerCalcBody = calcHtml.slice(
          calcHtml.indexOf(">") + 1,
          calcHtml.lastIndexOf("</section>"),
        );
        // Zero nested <section> tags guarantees non-greedy extraction cannot swallow sibling sections
        expect(innerCalcBody).not.toContain("<section");
        expect(calcHtml.toLowerCase()).toContain("illustrative");

        const comparePreviewHtml = comparePreviewMatches[0]!;
        const innerPreviewBody = comparePreviewHtml.slice(
          comparePreviewHtml.indexOf(">") + 1,
          comparePreviewHtml.lastIndexOf("</section>"),
        );
        expect(innerPreviewBody).not.toContain("<section");
        expect(comparePreviewHtml.toLowerCase()).toContain("illustrative");
        expect(comparePreviewHtml.toLowerCase()).toContain("sample");
        expect(comparePreviewHtml).toContain('role="tablist"');
        expect(comparePreviewHtml).toContain('role="tabpanel"');
        expect(comparePreviewHtml).toContain('href="/register"');
        expect(comparePreviewHtml).toContain('href="/pricing?source=compare_hub"');
        expect(comparePreviewHtml).toContain(
          'href="/pricing?source=compare_hub#plan-fit-estimator"',
        );

        for (const brand of forbiddenInteractiveBrands) {
          expect(calcHtml.toLowerCase()).not.toContain(brand);
          expect(comparePreviewHtml.toLowerCase()).not.toContain(brand);
        }
        for (const match of calcHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedCalculatorDollars.has(match[0]),
            `/compare #stack-savings-calculator rendered unexpected dollar figure ${match[0]}`,
          ).toBe(true);
        }
        for (const match of comparePreviewHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedComparePreviewDollars.has(match[0]),
            `/compare #compare-hub-handle-preview rendered unexpected dollar figure ${match[0]}`,
          ).toBe(true);
        }

        const outsideInteractiveHtml = html.replace(calcHtml, "").replace(comparePreviewHtml, "");
        // Ensure all core /compare sections + JSON-LD stayed outside the extracted interactive blocks
        expect(outsideInteractiveHtml).toContain('<script type="application/ld+json">');
        expect(outsideInteractiveHtml).toContain('id="all-platforms-matrix-heading"');
        expect(outsideInteractiveHtml).toContain('id="head-to-head-guides-heading"');
        expect(outsideInteractiveHtml).toContain('id="compare-hub-faq-heading"');
        expect(outsideInteractiveHtml).toContain('id="compare-hub-related-heading"');
        // Verify dynamic <table> <caption className="sr-only"> & CollectionPage ItemList list all 16 comparisons
        const compareCaptionMatch = outsideInteractiveHtml.match(
          /<caption class="sr-only">([\s\S]*?)<\/caption>/,
        );
        expect(compareCaptionMatch?.[1]).toBeTruthy();
        for (const comp of COMPARISON_PAGES) {
          expect(compareCaptionMatch![1]).toContain(comp.competitorName);
        }
        const compareItemList = parsedLd["@graph"].find((node) => node["@type"] === "ItemList") as {
          numberOfItems?: number;
          itemListElement?: Array<{ url?: string; name?: string }>;
        };
        expect(compareItemList?.numberOfItems).toBe(COMPARISON_PAGES.length);
        const compareItemUrls = new Set(compareItemList?.itemListElement?.map((item) => item.url));
        for (const comp of COMPARISON_PAGES) {
          expect(compareItemUrls.has(toCanonicalUrl(comp.path))).toBe(true);
        }
        for (const match of outsideInteractiveHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedCatalogDollars.has(match[0]),
            `${page.path} rendered non-Clerk dollar figure ${match[0]} outside interactive strips`,
          ).toBe(true);
        }
      } else if (page.path === "/use-cases") {
        expect(calcSectionMatches).toHaveLength(0);
        expect(comparePreviewMatches).toHaveLength(0);
        expect(useCasesHubPreviewMatches).toHaveLength(1);
        expect(templatesHubMatrixMatches).toHaveLength(0);
        expect(compareDetailMatrixMatches).toHaveLength(0);
        expect(templateDetailMatrixMatches).toHaveLength(0);
        expect(useCaseDetailMatrixMatches).toHaveLength(0);
        expect(useCasePreviewMatches).toHaveLength(0);

        const useCasesHubPreviewHtml = useCasesHubPreviewMatches[0]!;
        const innerPreviewBody = useCasesHubPreviewHtml.slice(
          useCasesHubPreviewHtml.indexOf(">") + 1,
          useCasesHubPreviewHtml.lastIndexOf("</section>"),
        );
        expect(innerPreviewBody).not.toContain("<section");
        expect(useCasesHubPreviewHtml.toLowerCase()).toContain("illustrative");
        expect(useCasesHubPreviewHtml.toLowerCase()).toContain("sample");
        expect(useCasesHubPreviewHtml).toContain('role="tablist"');
        expect(useCasesHubPreviewHtml).toContain('role="tabpanel"');
        expect(useCasesHubPreviewHtml).toContain('href="/register"');
        expect(useCasesHubPreviewHtml).toContain('href="/pricing?source=use_cases_hub"');
        expect(useCasesHubPreviewHtml).toContain(
          'href="/pricing?source=use_cases_hub#plan-fit-estimator"',
        );
        for (const brand of forbiddenInteractiveBrands) {
          expect(useCasesHubPreviewHtml.toLowerCase()).not.toContain(brand);
        }
        for (const match of useCasesHubPreviewHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedComparePreviewDollars.has(match[0]),
            `/use-cases #use-cases-hub-pro-preview rendered unexpected dollar figure ${match[0]}`,
          ).toBe(true);
        }

        const outsideInteractiveHtml = html.replace(useCasesHubPreviewHtml, "");
        expect(outsideInteractiveHtml).toContain('<script type="application/ld+json">');
        expect(outsideInteractiveHtml).toContain('id="use-cases-directory-heading"');
        expect(outsideInteractiveHtml).toContain('id="use-cases-hub-faq-heading"');
        expect(outsideInteractiveHtml).toContain('id="use-cases-hub-related-heading"');
        for (const match of outsideInteractiveHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedCatalogDollars.has(match[0]),
            `${page.path} rendered non-Clerk dollar figure ${match[0]} outside #use-cases-hub-pro-preview`,
          ).toBe(true);
        }
      } else if (page.path === "/templates") {
        expect(calcSectionMatches).toHaveLength(0);
        expect(comparePreviewMatches).toHaveLength(0);
        expect(useCasesHubPreviewMatches).toHaveLength(0);
        expect(templatesHubMatrixMatches).toHaveLength(1);
        expect(compareDetailMatrixMatches).toHaveLength(0);
        expect(templateDetailMatrixMatches).toHaveLength(0);
        expect(useCaseDetailMatrixMatches).toHaveLength(0);
        expect(useCasePreviewMatches).toHaveLength(0);

        const templatesMatrixHtml = templatesHubMatrixMatches[0]!;
        const innerMatrixBody = templatesMatrixHtml.slice(
          templatesMatrixHtml.indexOf(">") + 1,
          templatesMatrixHtml.lastIndexOf("</section>"),
        );
        expect(innerMatrixBody).not.toContain("<section");
        expect(templatesMatrixHtml).toContain("<table");
        expect(templatesMatrixHtml).toContain('href="/register"');
        expect(templatesMatrixHtml).toContain('href="/pricing?source=templates_hub"');
        expect(templatesMatrixHtml).toContain(
          'href="/pricing?source=templates_hub#plan-fit-estimator"',
        );
        for (const brand of forbiddenInteractiveBrands) {
          expect(templatesMatrixHtml.toLowerCase()).not.toContain(brand);
        }
        for (const match of templatesMatrixHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedTemplatesMatrixDollars.has(match[0]),
            `/templates #templates-hub-pro-matrix rendered unexpected dollar figure ${match[0]}`,
          ).toBe(true);
        }

        const outsideInteractiveHtml = html.replace(templatesMatrixHtml, "");
        expect(outsideInteractiveHtml).toContain('<script type="application/ld+json">');
        expect(outsideInteractiveHtml).toContain('id="live-theme-previewer"');
        expect(outsideInteractiveHtml).toContain('id="blueprints-grid-heading"');
        expect(outsideInteractiveHtml).toContain('id="themes-gallery-heading"');
        expect(outsideInteractiveHtml).toContain('id="link-templates-catalog-heading"');
        expect(outsideInteractiveHtml).toContain('id="templates-hub-faq-heading"');
        expect(outsideInteractiveHtml).toContain('id="templates-hub-related-heading"');
        // Verify CollectionPage ItemList covers all 14 setup blueprints
        const templatesItemList = parsedLd["@graph"].find(
          (node) => node["@type"] === "ItemList",
        ) as {
          numberOfItems?: number;
          itemListElement?: Array<{ url?: string; name?: string }>;
        };
        expect(templatesItemList?.numberOfItems).toBe(TEMPLATE_PAGES.length);
        const templateItemUrls = new Set(
          templatesItemList?.itemListElement?.map((item) => item.url),
        );
        for (const tpl of TEMPLATE_PAGES) {
          expect(templateItemUrls.has(toCanonicalUrl(tpl.path))).toBe(true);
        }
        for (const match of outsideInteractiveHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedCatalogDollars.has(match[0]),
            `${page.path} rendered non-Clerk dollar figure ${match[0]} outside #templates-hub-pro-matrix`,
          ).toBe(true);
        }
      } else if (page.path.startsWith("/compare/")) {
        expect(calcSectionMatches).toHaveLength(0);
        expect(comparePreviewMatches).toHaveLength(0);
        expect(useCasesHubPreviewMatches).toHaveLength(0);
        expect(templatesHubMatrixMatches).toHaveLength(0);
        expect(compareDetailMatrixMatches).toHaveLength(1);
        expect(templateDetailMatrixMatches).toHaveLength(0);
        expect(useCaseDetailMatrixMatches).toHaveLength(0);
        expect(useCasePreviewMatches).toHaveLength(0);

        const compareMatrixHtml = compareDetailMatrixMatches[0]!;
        const innerMatrixBody = compareMatrixHtml.slice(
          compareMatrixHtml.indexOf(">") + 1,
          compareMatrixHtml.lastIndexOf("</section>"),
        );
        expect(innerMatrixBody).not.toContain("<section");
        expect(compareMatrixHtml).toContain("<table");
        expect(compareMatrixHtml).toContain('id="compare-detail-pro-matrix-heading"');
        expect(compareMatrixHtml).toContain('href="/register"');
        expect(compareMatrixHtml).toContain('href="/pricing?source=compare_detail"');
        expect(compareMatrixHtml).toContain(
          'href="/pricing?source=compare_detail#plan-fit-estimator"',
        );
        expect(compareMatrixHtml).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
        for (const brand of forbiddenInteractiveBrands) {
          expect(compareMatrixHtml.toLowerCase()).not.toContain(brand);
        }
        for (const match of compareMatrixHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedTemplatesMatrixDollars.has(match[0]),
            `${page.path} #compare-detail-pro-matrix rendered unexpected dollar figure ${match[0]}`,
          ).toBe(true);
        }

        // Verify zero duplicate id="..." attributes across the complete /compare/[slug] HTML
        const idMatches = Array.from(html.matchAll(/\bid="([^"]+)"/g), (m) => m[1]!);
        expect(
          new Set(idMatches).size,
          `${page.path} must have zero duplicate DOM id attributes`,
        ).toBe(idMatches.length);

        const outsideInteractiveHtml = html.replace(compareMatrixHtml, "");
        expect(outsideInteractiveHtml).toContain('<script type="application/ld+json">');
        expect(outsideInteractiveHtml).toContain('id="verdict-heading"');
        expect(outsideInteractiveHtml).toContain('id="feature-comparison-heading"');
        expect(outsideInteractiveHtml).toContain('id="who-should-choose-heading"');
        expect(outsideInteractiveHtml).toContain('id="migration-steps-heading"');
        expect(outsideInteractiveHtml).toContain('id="migration-checklist"');
        expect(outsideInteractiveHtml).toContain('id="comparison-faq-heading"');
        expect(outsideInteractiveHtml).toContain('id="comparison-related-heading"');
        for (const match of outsideInteractiveHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedCatalogDollars.has(match[0]),
            `${page.path} rendered non-Clerk dollar figure ${match[0]} outside #compare-detail-pro-matrix`,
          ).toBe(true);
        }
      } else if (page.path.startsWith("/templates/")) {
        expect(calcSectionMatches).toHaveLength(0);
        expect(comparePreviewMatches).toHaveLength(0);
        expect(useCasesHubPreviewMatches).toHaveLength(0);
        expect(templatesHubMatrixMatches).toHaveLength(0);
        expect(compareDetailMatrixMatches).toHaveLength(0);
        expect(templateDetailMatrixMatches).toHaveLength(1);
        expect(useCaseDetailMatrixMatches).toHaveLength(0);
        expect(useCasePreviewMatches).toHaveLength(0);

        const templateMatrixHtml = templateDetailMatrixMatches[0]!;
        const innerMatrixBody = templateMatrixHtml.slice(
          templateMatrixHtml.indexOf(">") + 1,
          templateMatrixHtml.lastIndexOf("</section>"),
        );
        expect(innerMatrixBody).not.toContain("<section");
        expect(templateMatrixHtml).toContain("<table");
        expect(templateMatrixHtml).toContain('id="template-detail-pro-matrix-heading"');
        expect(templateMatrixHtml).toContain('href="/register"');
        expect(templateMatrixHtml).toContain('href="/pricing?source=template_detail"');
        expect(templateMatrixHtml).toContain(
          'href="/pricing?source=template_detail#plan-fit-estimator"',
        );
        expect(templateMatrixHtml).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
        for (const brand of forbiddenInteractiveBrands) {
          expect(templateMatrixHtml.toLowerCase()).not.toContain(brand);
        }
        for (const match of templateMatrixHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedTemplatesMatrixDollars.has(match[0]),
            `${page.path} #template-detail-pro-matrix rendered unexpected dollar figure ${match[0]}`,
          ).toBe(true);
        }

        // Verify zero duplicate id="..." attributes across the complete /templates/[slug] HTML
        const idMatches = Array.from(html.matchAll(/\bid="([^"]+)"/g), (m) => m[1]!);
        expect(
          new Set(idMatches).size,
          `${page.path} must have zero duplicate DOM id attributes`,
        ).toBe(idMatches.length);

        const outsideInteractiveHtml = html.replace(templateMatrixHtml, "");
        expect(outsideInteractiveHtml).toContain('<script type="application/ld+json">');
        expect(outsideInteractiveHtml).toContain('id="live-theme-previewer"');
        expect(outsideInteractiveHtml).toContain('id="blueprint-blocks-heading"');
        expect(outsideInteractiveHtml).toContain('id="recommended-link-templates-heading"');
        expect(outsideInteractiveHtml).toContain('id="setup-steps-heading"');
        expect(outsideInteractiveHtml).toContain('id="template-faq-heading"');
        expect(outsideInteractiveHtml).toContain('id="template-related-heading"');
        for (const match of outsideInteractiveHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedCatalogDollars.has(match[0]),
            `${page.path} rendered non-Clerk dollar figure ${match[0]} outside #template-detail-pro-matrix`,
          ).toBe(true);
        }
      } else if (page.path.startsWith("/use-cases/")) {
        expect(calcSectionMatches).toHaveLength(0);
        expect(comparePreviewMatches).toHaveLength(0);
        expect(useCasesHubPreviewMatches).toHaveLength(0);
        expect(templatesHubMatrixMatches).toHaveLength(0);
        expect(compareDetailMatrixMatches).toHaveLength(0);
        expect(templateDetailMatrixMatches).toHaveLength(0);
        expect(useCaseDetailMatrixMatches).toHaveLength(1);
        expect(useCasePreviewMatches).toHaveLength(1);
        const previewHtml = useCasePreviewMatches[0]!;
        const innerBody = previewHtml.slice(
          previewHtml.indexOf(">") + 1,
          previewHtml.lastIndexOf("</section>"),
        );
        // Zero nested <section> tags guarantees non-greedy extraction cannot swallow sibling sections
        expect(innerBody).not.toContain("<section");
        expect(previewHtml.toLowerCase()).toContain("illustrative");
        expect(previewHtml.toLowerCase()).toContain("sample");
        for (const forbidden of forbiddenInteractiveBrands) {
          expect(previewHtml.toLowerCase()).not.toContain(forbidden);
        }
        for (const match of previewHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedUseCasePreviewDollars.has(match[0]),
            `${page.path} #use-case-pro-preview rendered unexpected dollar figure ${match[0]}`,
          ).toBe(true);
        }

        const useCaseMatrixHtml = useCaseDetailMatrixMatches[0]!;
        const innerMatrixBody = useCaseMatrixHtml.slice(
          useCaseMatrixHtml.indexOf(">") + 1,
          useCaseMatrixHtml.lastIndexOf("</section>"),
        );
        expect(innerMatrixBody).not.toContain("<section");
        expect(useCaseMatrixHtml).toContain("<table");
        expect(useCaseMatrixHtml).toContain('id="use-case-detail-pro-matrix-heading"');
        expect(useCaseMatrixHtml).toContain('href="/register"');
        expect(useCaseMatrixHtml).toContain('href="/pricing?source=use_case_detail"');
        expect(useCaseMatrixHtml).toContain(
          'href="/pricing?source=use_case_detail#plan-fit-estimator"',
        );
        expect(useCaseMatrixHtml).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
        for (const forbidden of forbiddenInteractiveBrands) {
          expect(useCaseMatrixHtml.toLowerCase()).not.toContain(forbidden);
        }
        for (const match of useCaseMatrixHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedTemplatesMatrixDollars.has(match[0]),
            `${page.path} #use-case-detail-pro-matrix rendered unexpected dollar figure ${match[0]}`,
          ).toBe(true);
        }

        // Verify zero duplicate id="..." attributes across the complete /use-cases/[slug] HTML
        const idMatches = Array.from(html.matchAll(/\bid="([^"]+)"/g), (m) => m[1]!);
        expect(
          new Set(idMatches).size,
          `${page.path} must have zero duplicate DOM id attributes`,
        ).toBe(idMatches.length);

        const outsideInteractiveHtml = html.replace(previewHtml, "").replace(useCaseMatrixHtml, "");
        // Ensure JSON-LD & all core /use-cases/[slug] sections stayed outside both interactive strips
        expect(outsideInteractiveHtml).toContain('<script type="application/ld+json">');
        expect(outsideInteractiveHtml).toContain('id="outcome-heading"');
        expect(outsideInteractiveHtml).toContain('id="workflow-features-heading"');
        expect(outsideInteractiveHtml).toContain('id="tier-mapping-heading"');
        expect(outsideInteractiveHtml).toContain('id="launch-steps-heading"');
        expect(outsideInteractiveHtml).toContain('id="use-case-faq-heading"');
        expect(outsideInteractiveHtml).toContain('id="use-case-related-heading"');
        for (const match of outsideInteractiveHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedCatalogDollars.has(match[0]),
            `${page.path} rendered non-Clerk dollar figure ${match[0]} outside interactive strips`,
          ).toBe(true);
        }
      } else {
        expect(calcSectionMatches).toHaveLength(0);
        expect(comparePreviewMatches).toHaveLength(0);
        expect(useCasesHubPreviewMatches).toHaveLength(0);
        expect(templatesHubMatrixMatches).toHaveLength(0);
        expect(compareDetailMatrixMatches).toHaveLength(0);
        expect(templateDetailMatrixMatches).toHaveLength(0);
        expect(useCaseDetailMatrixMatches).toHaveLength(0);
        expect(useCasePreviewMatches).toHaveLength(0);
        for (const match of html.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
          expect(
            allowedCatalogDollars.has(match[0]),
            `${page.path} rendered non-Clerk dollar figure ${match[0]}`,
          ).toBe(true);
        }
      }

      // No duplicate nested region landmarks sharing the same aria-labelledby
      const regionLabelledByMatches = Array.from(
        html.matchAll(/role="region"[^>]*aria-labelledby="([^"]+)"/g),
      );
      expect(
        regionLabelledByMatches,
        `${page.path} must not duplicate section aria-labelledby on inner role="region"`,
      ).toHaveLength(0);
    }
  });

  test("every SEO page emits valid single-@context @graph JSON-LD matching SSR FAQ markup verbatim", () => {
    const hubPaths = new Set([
      SEO_HUB_PAGES.compare.path,
      SEO_HUB_PAGES.useCases.path,
      SEO_HUB_PAGES.templates.path,
    ]);

    for (const page of ALL_SEO_PAGES) {
      const isHub = hubPaths.has(page.path);
      const breadcrumbs = isHub
        ? [
            { name: "Home", path: "/" },
            { name: page.eyebrow, path: page.path },
          ]
        : [
            { name: "Home", path: "/" },
            { name: "Hub", path: `/${page.path.split("/")[1]}` },
            { name: page.title, path: page.path },
          ];

      const graph = buildSeoPageGraphJsonLd({
        path: page.path,
        name: page.title,
        description: page.description,
        dateModified: page.lastModified,
        breadcrumbs,
        faqs: page.faqs,
        ...(isHub
          ? {
              collectionItems: [
                { name: "Item 1", path: `${page.path}/item-1` },
                { name: "Item 2", path: `${page.path}/item-2` },
              ],
            }
          : {}),
      });

      const serialized = serializeJsonLd(graph);
      const parsed = JSON.parse(serialized) as {
        "@context": string;
        "@graph": Array<Record<string, unknown>>;
      };

      expect(parsed["@context"]).toBe("https://schema.org");
      expect(Array.isArray(parsed["@graph"])).toBe(true);

      // Zero nested @context keys inside @graph nodes
      for (const node of parsed["@graph"]) {
        expect(node["@context"]).toBeUndefined();
      }

      const types = parsed["@graph"].map((n) => n["@type"]);
      if (isHub) {
        expect(types).toContain("CollectionPage");
        expect(types).toContain("ItemList");
        expect(types).not.toContain("WebPage");
      } else {
        expect(types).toContain("WebPage");
        expect(types).not.toContain("CollectionPage");
      }
      expect(types).toContain("BreadcrumbList");
      expect(types).toContain("SoftwareApplication");
      expect(types).toContain("FAQPage");

      const breadcrumbNode = parsed["@graph"].find((n) => n["@type"] === "BreadcrumbList") as {
        itemListElement: Array<{ position: number; item: string }>;
      };
      breadcrumbNode.itemListElement.forEach((entry, idx) => {
        expect(entry.position).toBe(idx + 1);
        expect(entry.item.startsWith(SITE_URL)).toBe(true);
      });

      const softwareNode = parsed["@graph"].find((n) => n["@type"] === "SoftwareApplication") as {
        publisher: { "@id": string };
        offers: { offers: Array<{ name: string; price: string }> };
      };
      expect(softwareNode.publisher["@id"]).toBe(`${SITE_URL}/#organization`);
      expect(
        softwareNode.offers.offers.some(
          (o) => o.price === PLAN_CATALOG.pro.annualMonthlyPrice.toFixed(2),
        ),
      ).toBe(true);

      // Verify pure-SSR FAQ markup renders EVERY question & answer verbatim matching FAQPage JSON-LD
      const faqHtml = renderToStaticMarkup(createElement(SeoFaqSection, { faqs: page.faqs }));
      const faqNode = parsed["@graph"].find((n) => n["@type"] === "FAQPage") as {
        mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }>;
      };
      expect(faqNode.mainEntity).toHaveLength(page.faqs.length);
      expect(faqHtml).toContain("<details");
      expect(faqHtml).toContain("<summary");
      for (const faq of page.faqs) {
        const decodedHtml = faqHtml
          .replace(/&#x27;/g, "'")
          .replace(/&apos;/g, "'")
          .replace(/&quot;/g, '"')
          .replace(/&amp;/g, "&");
        expect(decodedHtml).toContain(faq.question);
        expect(decodedHtml).toContain(faq.answer);
      }
    }

    // Breadcrumb SSR check
    const crumbHtml = renderToStaticMarkup(
      createElement(SeoBreadcrumbs, {
        items: [
          { name: "Home", path: "/" },
          { name: "Compare", path: "/compare" },
          { name: "vs Linktree", path: "/compare/linktree" },
        ],
      }),
    );
    expect(crumbHtml).toContain('aria-label="Breadcrumb"');
    expect(crumbHtml).toContain('aria-current="page"');
  });

  test("serializeJsonLd handles XSS breakouts and undefined; toCanonicalUrl rejects off-origin and dot-segment paths", () => {
    const xssPayload = serializeJsonLd({
      bad: "</script></SCRIPT><!--\u2028\u2029",
    });
    expect(xssPayload).not.toContain("</script>");
    expect(xssPayload).not.toContain("</SCRIPT>");
    expect(xssPayload).not.toContain("<!--");
    expect(xssPayload).toContain("\\u003c/script>");
    expect(xssPayload).toContain("\\u2028");
    expect(xssPayload).toContain("\\u2029");
    expect(JSON.parse(xssPayload)).toEqual({ bad: "</script></SCRIPT><!--\u2028\u2029" });
    expect(serializeJsonLd(undefined)).toBe("null");

    expect(toCanonicalUrl("/compare/linktree/")).toBe(`${SITE_URL}/compare/linktree`);
    expect(toCanonicalUrl("/")).toBe(SITE_URL);
    for (const badPath of [
      "//evil.com",
      "/\\evil.com",
      "/.//evil.com",
      "/..//evil.com",
      "/%2e//evil.com",
      "/./\\evil.com",
      "/\t/evil.com",
      "/\n/evil.com",
      "https://evil.com",
      "javascript:alert(1)",
    ]) {
      expect(() => toCanonicalUrl(badPath)).toThrow();
    }
  });
});

describe("Security, routing guards, and PostHog funnel attribution on SEO pages", () => {
  test("sanitizeInternalHref rejects WHATWG control-char, dot-segment, backslash & open-redirect payloads", () => {
    for (const bad of [
      "//evil.com",
      "/\\evil.com",
      "/.//evil.com",
      "/..//evil.com",
      "/%2e//evil.com",
      "/./\\evil.com",
      "/\t/evil.com",
      "/\n/evil.com",
      "/\r/evil.com",
      "https://evil.com",
      "javascript:alert(1)",
      "data:text/html,<script>",
    ]) {
      expect(sanitizeInternalHref(bad)).toBe("/");
      expect(sanitizeInternalHref(bad, "//evil.com")).toBe("/");
    }

    expect(sanitizeInternalHref("/pricing?source=compare_linktree#plans")).toBe(
      "/pricing?source=compare_linktree#plans",
    );
  });

  test("CTA state machine (including loading_plan & legacy Stripe), upsell gating, and PostHog funnel events", async () => {
    expect(
      resolveSeoCtaState({
        authLoaded: false,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: false,
        effectivePlan: "pro",
      }),
    ).toBe("signed_out");
    expect(
      resolveSeoCtaState({
        authLoaded: true,
        isSignedIn: false,
        userId: null,
        isPlanLoaded: true,
        effectivePlan: "free",
      }),
    ).toBe("signed_out");
    expect(
      resolveSeoCtaState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: false,
        effectivePlan: "free",
      }),
    ).toBe("loading_plan");
    expect(
      resolveSeoCtaState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: true,
        effectivePlan: "free",
      }),
    ).toBe("free");
    expect(
      resolveSeoCtaState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: true,
        effectivePlan: "premium",
      }),
    ).toBe("premium");
    expect(
      resolveSeoCtaState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: true,
        effectivePlan: "pro",
      }),
    ).toBe("pro");
    expect(
      resolveSeoCtaState({
        authLoaded: true,
        isSignedIn: true,
        userId: "u1",
        isPlanLoaded: true,
        effectivePlan: "promax",
      }),
    ).toBe("promax");

    expect(
      shouldTrackSeoUpsellImpression({
        variant: "hero",
        isPlanLoaded: true,
        effectivePlan: "free",
      }),
    ).toBe(false);
    expect(
      shouldTrackSeoUpsellImpression({
        variant: "full",
        isPlanLoaded: false,
        effectivePlan: "free",
      }),
    ).toBe(false);
    expect(
      shouldTrackSeoUpsellImpression({
        variant: "full",
        isPlanLoaded: true,
        effectivePlan: "free",
      }),
    ).toBe(true);
    expect(
      shouldTrackSeoUpsellImpression({
        variant: "full",
        isPlanLoaded: true,
        effectivePlan: "premium",
      }),
    ).toBe(true);
    // Legacy Stripe Premium (with Clerk Free) and legacy Pro/ProMax must never fire upsell_viewed
    expect(
      shouldTrackSeoUpsellImpression({
        variant: "full",
        isPlanLoaded: true,
        effectivePlan: "premium",
        hasActiveLegacyPlan: true,
      }),
    ).toBe(false);
    expect(
      shouldTrackSeoUpsellImpression({
        variant: "full",
        isPlanLoaded: true,
        effectivePlan: "pro",
        hasActiveLegacyPlan: true,
      }),
    ).toBe(false);
    expect(
      shouldTrackSeoUpsellImpression({
        variant: "full",
        isPlanLoaded: true,
        effectivePlan: "pro",
      }),
    ).toBe(false);
    expect(
      shouldTrackSeoUpsellImpression({
        variant: "full",
        isPlanLoaded: true,
        effectivePlan: "promax",
      }),
    ).toBe(false);

    const captured: Array<{ event: string; props?: Record<string, unknown> }> = [];
    setAnalyticsClientForTesting({
      capture: (event, props) => captured.push({ event, props }),
    });

    // Test isSignedIn optionality on trackUpsellViewed
    trackUpsellViewed({ surface: "compare_linktree", requiredPlan: "pro", currentPlan: "free" });
    trackUpsellViewed({
      surface: "compare_linktree",
      requiredPlan: "pro",
      currentPlan: "free",
      isSignedIn: false,
    });
    trackUpsellViewed({
      surface: "compare_linktree",
      requiredPlan: "pro",
      currentPlan: "free",
      isSignedIn: true,
    });

    expect(captured[0]?.props).not.toHaveProperty("is_signed_in");
    expect(captured[0]?.props).toMatchObject({
      surface: "compare_linktree",
      source: "compare_linktree",
    });
    expect(captured[1]?.props).toMatchObject({
      surface: "compare_linktree",
      source: "compare_linktree",
      is_signed_in: false,
    });
    expect(captured[2]?.props).toMatchObject({
      surface: "compare_linktree",
      source: "compare_linktree",
      is_signed_in: true,
    });

    // End-to-end SEO source attribution + direct checkout -> /upgraded dedupe
    const source = "compare_stan_store";
    trackLinkClick("seo_compare_plans_cta", `/pricing?source=${source}`, {
      source,
      page_type: "compare",
      slug: "stan-store",
      plan: "pro",
    });
    trackPricingViewed({ source, currentPlan: "free", isSignedIn: true });
    const attempt = createCheckoutAttempt({
      attemptId: "att_seo_1",
      userId: "user_seo_1",
      targetPlan: "pro",
      planPeriod: "annual",
      previousPlan: "free",
      source,
      storage: null,
    });
    trackCheckoutStarted({
      plan: "pro",
      planPeriod: "annual",
      source,
      currentPlan: "free",
      isSignedIn: true,
      attemptId: attempt.attemptId,
    });
    // First subscribed event (e.g. TrackedCheckoutButton onSubscriptionComplete)
    expect(
      trackSubscribed({
        plan: "pro",
        planPeriod: "annual",
        source,
        userId: "user_seo_1",
        attemptId: attempt.attemptId,
        storage: null,
        pendingStorage: null,
      }),
    ).toBe(true);

    // Follow-up arrival at /upgraded with same attemptId deduplicates cleanly
    const decision = evaluateUpgradedConversion({
      userId: "user_seo_1",
      confirmedPlan: "pro",
      expectedPlanParam: "pro",
      queryPeriod: "annual",
      querySource: source,
      queryAttempt: attempt.attemptId,
      pendingCheckout: attempt,
    });
    expect(decision.shouldTrack).toBe(true);
    expect(decision.source).toBe(source);
    expect(
      trackSubscribed({
        plan: decision.confirmedPaidPlan ?? "pro",
        planPeriod: decision.planPeriod,
        source: decision.source,
        userId: "user_seo_1",
        attemptId: decision.attemptId,
        storage: null,
        pendingStorage: null,
      }),
    ).toBe(false);

    const checkoutEvent = captured.find((e) => e.event === "checkout_started");
    const subscribedEvents = captured.filter((e) => e.event === "subscribed");
    expect(subscribedEvents).toHaveLength(1);
    expect(checkoutEvent?.props).toMatchObject({
      plan: "pro",
      price: PLAN_CATALOG.pro.annualMonthlyPrice,
      source,
    });
    expect(subscribedEvents[0]?.props).toMatchObject({
      plan: "pro",
      price: PLAN_CATALOG.pro.annualMonthlyPrice,
      source,
    });

    // PricingBottomCta source propagation + Suspense guard
    expect(sanitizeAnalyticsSource("compare_linktree", "pricing_bottom_cta")).toBe(
      "compare_linktree",
    );
    expect(sanitizeAnalyticsSource(null, "pricing_bottom_cta")).toBe("pricing_bottom_cta");
    expect(sanitizeAnalyticsSource("javascript:alert(1)", "pricing_bottom_cta")).toBe(
      "pricing_bottom_cta",
    );
    const pricingPageSrc = await Bun.file(`${rootDir}/app/pricing/page.tsx`).text();
    expect(pricingPageSrc).toMatch(/<Suspense[\s\S]*?<PricingBottomCta\s*\/>[\s\S]*?<\/Suspense>/);

    // PricingBottomCta & PricingTableSection SSR guard tests across auth/plan/legacy states
    // 1. Signed-out visitor: Get Started Free + Talk to Us, Clerk PricingTable immediate
    mockSearchParamsString = "source=compare_linktree";
    const signedOutBottom = renderToStaticMarkup(createElement(PricingBottomCta));
    const signedOutTable = renderToStaticMarkup(createElement(PricingTableSection));
    expect(signedOutBottom).toContain('href="/register"');
    expect(signedOutBottom).toContain("Get Started Free");
    expect(signedOutBottom).toContain("Talk to Us");
    expect(signedOutBottom).not.toContain("clerk-checkout-button");
    expect(signedOutTable).toContain('data-testid="clerk-pricing-table"');
    expect(signedOutTable).toContain("/upgraded?source=compare_linktree");

    // 2. Signed-in user while Convex auth handoff has not completed (`isAuthenticated: false`)
    //    must fail closed — never flash Clerk CheckoutButton, PricingTable, or /register.
    mockClerkAuth = { isLoaded: true, isSignedIn: true, userId: "user_loading", has: () => false };
    mockConvexState = { isAuthenticated: false, isLoading: false, profile: undefined };
    const loadingBottom = renderToStaticMarkup(createElement(PricingBottomCta));
    const loadingTable = renderToStaticMarkup(createElement(PricingTableSection));
    expect(loadingBottom).toContain("Checking plan");
    expect(loadingBottom).toContain("disabled");
    expect(loadingBottom).not.toContain("clerk-checkout-button");
    expect(loadingBottom).not.toContain('href="/register"');
    expect(loadingTable).not.toContain('data-testid="clerk-pricing-table"');
    expect(loadingTable).toContain('aria-label="Loading subscription plans"');

    // 3. Brand-new signed-in user (`userProfile: null` before onboarding) resolves to CheckoutButton
    mockClerkAuth = { isLoaded: true, isSignedIn: true, userId: "user_new", has: () => false };
    mockConvexState = { isAuthenticated: true, isLoading: false, profile: null };
    const newUserBottom = renderToStaticMarkup(createElement(PricingBottomCta));
    const newUserTable = renderToStaticMarkup(createElement(PricingTableSection));
    expect(newUserBottom).toContain('data-testid="clerk-checkout-button"');
    expect(newUserBottom).toContain(
      `Upgrade to Pro (${PLAN_CATALOG.pro.price.annual} billed annually)`,
    );
    expect(newUserBottom).toContain("source=compare_linktree");
    expect(newUserTable).toContain('data-testid="clerk-pricing-table"');

    // 4. Legacy Stripe Premium payer (Clerk free, `isPro === false`) — MUST NOT see CheckoutButton
    //    or PricingTable (zero double-subscribe path), sees Contact Billing Support + Dashboard + live notice.
    mockClerkAuth = { isLoaded: true, isSignedIn: true, userId: "user_legacy", has: () => false };
    mockConvexState = {
      isAuthenticated: true,
      isLoading: false,
      profile: { userId: "user_legacy", handle: "Alice_One", activeLegacyPlan: "premium" },
    };
    const legacyBottom = renderToStaticMarkup(createElement(PricingBottomCta));
    const legacyTable = renderToStaticMarkup(createElement(PricingTableSection));
    expect(legacyBottom).toContain("Contact Billing Support");
    expect(legacyBottom).toContain('href="/contact"');
    expect(legacyBottom).toContain('href="/alice_one/dashboard"');
    expect(legacyBottom).toContain("Go to Dashboard");
    expect(legacyBottom).toContain("aria-describedby=");
    expect(legacyBottom).toContain("active legacy subscription");
    expect(legacyBottom).not.toContain("Upgrade to Pro");
    expect(legacyBottom).not.toContain("clerk-checkout-button");
    expect(legacyBottom).not.toContain("Talk to Us");
    expect(legacyTable).not.toContain('data-testid="clerk-pricing-table"');
    expect(legacyTable).toContain("Active Legacy Subscription (GetAt.Me Premium)");
    expect(legacyTable).toContain('href="/contact"');
    expect(legacyTable).toContain('href="#compare-plans-heading"');

    // 5. Unmapped active legacy Stripe row (`activeLegacyPlan: "legacy"`, no handle) fails closed
    mockConvexState = {
      isAuthenticated: true,
      isLoading: false,
      profile: { userId: "user_legacy", activeLegacyPlan: "legacy" },
    };
    const unmappedLegacyBottom = renderToStaticMarkup(createElement(PricingBottomCta));
    const unmappedLegacyTable = renderToStaticMarkup(createElement(PricingTableSection));
    expect(unmappedLegacyBottom).toContain("Contact Billing Support");
    expect(unmappedLegacyBottom).toContain('href="/onboarding"');
    expect(unmappedLegacyBottom).toContain("Set Up Profile");
    expect(unmappedLegacyBottom).not.toContain("clerk-checkout-button");
    expect(unmappedLegacyTable).not.toContain('data-testid="clerk-pricing-table"');
    expect(unmappedLegacyTable).toContain(">Active Legacy Subscription<");

    // 6. Clerk Pro subscriber (non-legacy) sees Go to Dashboard + Talk to Us, no CheckoutButton
    mockClerkAuth = {
      isLoaded: true,
      isSignedIn: true,
      userId: "user_pro",
      has: (p) => "plan" in p && p.plan === "pro",
    };
    mockConvexState = {
      isAuthenticated: true,
      isLoading: false,
      profile: { userId: "user_pro", handle: "studio_pro" },
    };
    const proBottom = renderToStaticMarkup(createElement(PricingBottomCta));
    expect(proBottom).toContain('href="/studio_pro/dashboard"');
    expect(proBottom).toContain("Go to Dashboard");
    expect(proBottom).toContain("Talk to Us");
    expect(proBottom).not.toContain("clerk-checkout-button");
    resetSsrMocks();

    // referral_landing_viewed on compare, use_cases, templates surfaces (valid, invalid, dedupe)
    for (const surface of ["compare", "use_cases", "templates"] as const) {
      expect(
        trackReferralLandingViewed({
          surface,
          refHandle: "alice_one",
          hasValidRef: true,
          storage: null,
        }),
      ).toBe(true);
      // Session dedupe
      expect(
        trackReferralLandingViewed({
          surface,
          refHandle: "alice_one",
          hasValidRef: true,
          storage: null,
        }),
      ).toBe(false);
      // Invalid handle omits ref_handle
      expect(
        trackReferralLandingViewed({
          surface,
          refHandle: "invalid!!",
          hasValidRef: false,
          storage: null,
        }),
      ).toBe(true);
    }

    const referralEvents = captured.filter((e) => e.event === "referral_landing_viewed");
    expect(referralEvents).toHaveLength(6);
    for (const surface of ["compare", "use_cases", "templates"] as const) {
      const validEvt = referralEvents.find(
        (e) => e.props?.surface === surface && e.props?.has_valid_ref === true,
      );
      const invalidEvt = referralEvents.find(
        (e) => e.props?.surface === surface && e.props?.has_valid_ref === false,
      );
      expect(validEvt?.props).toMatchObject({
        surface,
        has_valid_ref: true,
        ref_handle: "alice_one",
      });
      expect(invalidEvt?.props).toMatchObject({ surface, has_valid_ref: false });
      expect(invalidEvt?.props).not.toHaveProperty("ref_handle");
    }
  });

  test("app/[handle]/layout.tsx blocks reserved & metadata handles; proxy.ts matcher anchors boundaries", async () => {
    for (const badHandle of [
      "compare",
      " use-cases ",
      "templates",
      "monitoring",
      "opengraph-image",
      "twitter-image",
      "COMPARE",
    ]) {
      await expect(
        HandleLayout({
          children: "ok",
          params: Promise.resolve({ handle: badHandle }),
        }),
      ).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    }

    const okResult = await HandleLayout({
      children: "ok",
      params: Promise.resolve({ handle: "alice_one" }),
    });
    expect(okResult).toBeTruthy();

    const catchAllMatcher = proxyConfig.matcher[0];
    expect(catchAllMatcher).toBeDefined();
    const regex = new RegExp(`^${catchAllMatcher}$`);

    expect(regex.test("/robots.txt")).toBe(false);
    expect(regex.test("/sitemap.xml")).toBe(false);
    expect(regex.test("/monitoring")).toBe(false);
    expect(regex.test("/monitoring/tunnel")).toBe(false);
    expect(regex.test("/max/max45.eot")).toBe(false);

    expect(regex.test("/monitoring-tips")).toBe(true);
    expect(regex.test("/compare/linktree")).toBe(true);
    expect(regex.test("/alice_one")).toBe(true);
  });

  test("dangerouslySetInnerHTML is confined strictly to components/seo/seo-json-ld.tsx", async () => {
    const files = [
      ...Array.from(
        new Bun.Glob("{compare,use-cases,templates}/**/*.{ts,tsx}").scanSync({
          cwd: `${rootDir}/app`,
        }),
      ).map((f) => `app/${f}`),
      ...Array.from(
        new Bun.Glob("**/*.{ts,tsx}").scanSync({ cwd: `${rootDir}/components/seo` }),
      ).map((f) => `components/seo/${f}`),
    ];

    const fileContents = await Promise.all(
      files.map(async (relPath) => ({
        relPath,
        src: await Bun.file(`${rootDir}/${relPath}`).text(),
      })),
    );
    for (const { relPath, src } of fileContents) {
      if (relPath === "components/seo/seo-json-ld.tsx") {
        expect(src).toContain("serializeJsonLd");
      } else {
        expect(src, `${relPath} must not use dangerouslySetInnerHTML`).not.toContain(
          "dangerouslySetInnerHTML",
        );
      }
      expect(src).not.toContain("rehype-raw");
    }
  });
});

describe("Server-side Convex-free guard, static SSG invariants, and Convex alias safety", () => {
  test("all 6 SEO server route modules and lib/seo/** have zero Convex imports and lock static SSG exports", async () => {
    const entryFiles = [
      ...Array.from(
        new Bun.Glob("{compare,use-cases,templates}/**/*.{ts,tsx}").scanSync({
          cwd: `${rootDir}/app`,
        }),
      ).map((f) => `app/${f}`),
      ...Array.from(new Bun.Glob("**/*.ts").scanSync({ cwd: `${rootDir}/lib/seo` })).map(
        (f) => `lib/seo/${f}`,
      ),
    ];

    const visited = new Set<string>();
    const queue = [...entryFiles];
    const importRegex = /(?:from|import)\s+["']([^"']+)["']/g;

    const resolveLocalFile = async (fromRel: string, specifier: string): Promise<string | null> => {
      let baseRel: string;
      if (specifier.startsWith("@/config/")) {
        baseRel = `.config/${specifier.slice("@/config/".length)}`;
      } else if (specifier.startsWith("@/")) {
        baseRel = specifier.slice(2);
      } else if (specifier.startsWith(".")) {
        const dir = fromRel.includes("/") ? fromRel.slice(0, fromRel.lastIndexOf("/")) : "";
        const joined = new URL(specifier, `file:///${dir}/`).pathname.slice(1);
        baseRel = joined;
      } else {
        return null;
      }

      for (const candidate of [
        baseRel,
        `${baseRel}.ts`,
        `${baseRel}.tsx`,
        `${baseRel}/index.ts`,
        `${baseRel}/index.tsx`,
      ]) {
        if (await Bun.file(`${rootDir}/${candidate}`).exists()) {
          return candidate;
        }
      }
      return null;
    };

    while (queue.length > 0) {
      const current = queue.pop();
      if (!current || visited.has(current)) continue;
      visited.add(current);

      const src = await Bun.file(`${rootDir}/${current}`).text();
      // Client islands (e.g. SeoConversionCta using useEffectivePlan for signed-in legacy Stripe safety)
      // execute only in the browser and skip Convex queries when signed out.
      if (
        src.trimStart().startsWith('"use client"') ||
        src.trimStart().startsWith("'use client'")
      ) {
        continue;
      }
      for (const match of src.matchAll(importRegex)) {
        const spec = match[1] ?? "";
        expect(spec, `${current} must not import Convex (${spec})`).not.toMatch(
          /^convex(?:\/|$)|^@\/convex\/|^\.\.?\/.*convex\/|use-effective-plan/,
        );
        const resolved = await resolveLocalFile(current, spec);
        if (resolved && !visited.has(resolved)) {
          queue.push(resolved);
        }
      }
    }

    // All 6 route modules export force-static & all 3 [slug] routes lock dynamicParams = false
    expect(compareHubDynamic).toBe("force-static");
    expect(useCasesHubDynamic).toBe("force-static");
    expect(templatesHubDynamic).toBe("force-static");
    expect(compareSlugDynamic).toBe("force-static");
    expect(useCaseSlugDynamic).toBe("force-static");
    expect(templateSlugDynamic).toBe("force-static");
    expect(compareSlugDynamicParams).toBe(false);
    expect(useCaseSlugDynamicParams).toBe(false);
    expect(templateSlugDynamicParams).toBe(false);

    expect(generateCompareParams().map((p) => p.slug)).toEqual(COMPARISON_PAGES.map((p) => p.slug));
    expect(generateUseCaseParams().map((p) => p.slug)).toEqual(USE_CASE_PAGES.map((p) => p.slug));
    expect(generateTemplateParams().map((p) => p.slug)).toEqual(TEMPLATE_PAGES.map((p) => p.slug));

    // None of the 6 route files import @clerk/nextjs or dynamic Next.js bailout APIs
    const routeFiles = [
      "app/compare/page.tsx",
      "app/compare/[slug]/page.tsx",
      "app/use-cases/page.tsx",
      "app/use-cases/[slug]/page.tsx",
      "app/templates/page.tsx",
      "app/templates/[slug]/page.tsx",
    ];
    const routeSources = await Promise.all(
      routeFiles.map((file) => Bun.file(`${rootDir}/${file}`).text()),
    );
    for (const src of routeSources) {
      expect(src).not.toContain("@clerk/nextjs");
      expect(src).not.toContain("useSearchParams");
      expect(src).not.toContain("cookies(");
      expect(src).not.toContain("headers(");
      expect(src).not.toContain("unstable_noStore");
      expect(src).not.toContain("<main");
    }
  });

  test("Convex-bundled shared modules use relative imports only; root shell keeps plain Convex auth and validated InviteCapture", async () => {
    for (const rel of ["lib/handles.ts", "lib/invite-referrals.ts", "lib/seo/sections.ts"]) {
      const src = await Bun.file(`${rootDir}/${rel}`).text();
      expect(src, `${rel} must not use @/ alias (breaks convex/tsconfig.json)`).not.toContain("@/");
    }

    for (const section of SEO_SECTIONS) {
      expect(RESERVED_HANDLES.has(section.segment)).toBe(true);
      expect(resolveReferralLandingSurface(section.path)).toBe(section.referralSurface);
    }
    expect(RESERVED_HANDLES.has("monitoring")).toBe(true);
    expect(RESERVED_HANDLES.has("opengraph-image")).toBe(true);
    expect(RESERVED_HANDLES.has("twitter-image")).toBe(true);

    const convexSrc = await Bun.file(`${rootDir}/context/convex.tsx`).text();
    const navbarSrc = await Bun.file(`${rootDir}/components/navbar.tsx`).text();
    const inviteCaptureSrc = await Bun.file(
      `${rootDir}/components/invites/invite-capture.tsx`,
    ).text();

    expect(convexSrc).toContain("useAuth={useAuth}");
    expect(convexSrc).not.toContain("useSeoAwareClerkAuth");
    expect(navbarSrc).not.toContain("isSeoPath");
    expect(inviteCaptureSrc).not.toContain("isConvexFreeSeoPath");
    expect(inviteCaptureSrc).toContain("validateReferrerHandleOnce");
  });
});

describe("Sitemap resilience, robots crawlability, and accessibility structural checks", () => {
  test("buildSitemapEntries handles unset env, placeholder host, errors, 25ms abort timeout, and reserved-handle filtering", async () => {
    const baseStatic = getSeoSitemapEntries();
    expect(baseStatic).toHaveLength(EXPECTED_SEO_PAGE_COUNT);

    let called = false;
    const noEnvResult = await buildSitemapEntries({
      staticEntries: baseStatic,
      convexUrl: undefined,
      fetchPublicHandles: async () => {
        called = true;
        return [];
      },
    });
    expect(called).toBe(false);
    expect(noEnvResult).toHaveLength(EXPECTED_SEO_PAGE_COUNT);

    const placeholderResult = await buildSitemapEntries({
      staticEntries: baseStatic,
      convexUrl: "https://placeholder.convex.cloud",
      fetchPublicHandles: async () => {
        called = true;
        return [];
      },
    });
    expect(called).toBe(false);
    expect(placeholderResult).toHaveLength(EXPECTED_SEO_PAGE_COUNT);

    // Timeout cleanly aborts AbortSignal within 25ms
    let observedAborted = false;
    const timedOutResult = await buildSitemapEntries({
      staticEntries: baseStatic,
      convexUrl: "https://example-deployment.convex.cloud",
      timeoutMs: 25,
      fetchPublicHandles: (signal) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener("abort", () => {
            observedAborted = true;
            reject(new Error("aborted"));
          });
        }),
    });
    expect(observedAborted).toBe(true);
    expect(timedOutResult).toHaveLength(EXPECTED_SEO_PAGE_COUNT);

    // Rejecting fetcher falls back cleanly and invokes onError hook
    const sitemapErrors: unknown[] = [];
    const errorResult = await buildSitemapEntries({
      staticEntries: baseStatic,
      convexUrl: "https://example-deployment.convex.cloud",
      fetchPublicHandles: async () => {
        throw new Error("Convex paused");
      },
      onError: (err) => {
        sitemapErrors.push(err);
      },
    });
    expect(errorResult).toHaveLength(EXPECTED_SEO_PAGE_COUNT);
    expect(sitemapErrors).toHaveLength(1);
    expect((sitemapErrors[0] as Error).message).toBe("Convex paused");

    // Filters reserved handles and deduplicates
    const merged = await buildSitemapEntries({
      staticEntries: [...baseStatic, baseStatic[0]!],
      convexUrl: "https://example-deployment.convex.cloud",
      fetchPublicHandles: async () => [
        { handle: "compare", _creationTime: 1_700_000_000_000 },
        { handle: "use-cases", _creationTime: 1_700_000_000_000 },
        { handle: "templates", _creationTime: 1_700_000_000_000 },
        { handle: "opengraph-image", _creationTime: 1_700_000_000_000 },
        { handle: "twitter-image", _creationTime: 1_700_000_000_000 },
        { handle: "alice_one", _creationTime: 1_700_000_000_000 },
        { handle: "ALICE_ONE", _creationTime: 1_700_000_000_000 },
      ],
    });
    expect(merged).toHaveLength(EXPECTED_SEO_PAGE_COUNT + 1);
    expect(merged.some((e) => e.url === `${SITE_URL}/alice_one`)).toBe(true);

    // Real app/sitemap.ts default export with NEXT_PUBLIC_CONVEX_URL unset
    const prevConvexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
    try {
      delete process.env.NEXT_PUBLIC_CONVEX_URL;
      const entries = await sitemap();
      const urls = entries.map((e) => e.url);
      expect(new Set(urls).size).toBe(urls.length);
      for (const page of ALL_SEO_PAGES) {
        expect(urls).toContain(toCanonicalUrl(page.path));
      }
      // Untouched legal/contact pages retain their historical lastModified dates, and /advertising is included
      const privacyEntry = entries.find((e) => e.url === `${SITE_URL}/privacy`);
      const termsEntry = entries.find((e) => e.url === `${SITE_URL}/terms`);
      const contactEntry = entries.find((e) => e.url === `${SITE_URL}/contact`);
      const advertisingEntry = entries.find((e) => e.url === `${SITE_URL}/advertising`);
      expect(privacyEntry?.lastModified).toEqual(new Date("2026-05-15T00:00:00Z"));
      expect(termsEntry?.lastModified).toEqual(new Date("2026-05-15T00:00:00Z"));
      expect(contactEntry?.lastModified).toEqual(new Date("2026-12-06T00:00:00Z"));
      expect(advertisingEntry?.url).toBe(`${SITE_URL}/advertising`);
      expect(advertisingEntry?.lastModified).toEqual(new Date(`${SEO_LAST_MODIFIED}T00:00:00Z`));

      // Disallowed auth & utility routes must never appear in sitemap
      for (const disallowedPath of [
        "/login",
        "/register",
        "/thanks",
        "/account",
        "/upload",
        "/onboarding",
        "/upgraded",
      ]) {
        expect(urls, `${disallowedPath} must stay excluded from sitemap`).not.toContain(
          toCanonicalUrl(disallowedPath),
        );
      }
    } finally {
      if (prevConvexUrl !== undefined) {
        process.env.NEXT_PUBLIC_CONVEX_URL = prevConvexUrl;
      }
    }
  });

  test("FeatureGate and ProFeatures SSR wiring renders previews + LiveTrafficContext on upsell, suppresses prices on legacy_plan, and gates loading/unlocked cleanly", () => {
    mockClerkAuth = { isLoaded: true, isSignedIn: true, userId: "user_free", has: () => false };
    mockConvexState = {
      isAuthenticated: true,
      isLoading: false,
      profile: { userId: "user_free" },
    };

    // 1. Free upsell -> AnalyticsProPreview + LiveTrafficContext + CheckoutButton + PLAN_CATALOG price
    const freeAnalyticsHtml = renderToStaticMarkup(
      createElement(ProFeatures, {
        effectivePlan: "free",
        isPlanLoaded: true,
        activeLegacyPlan: null,
        isLegacyPlanChecked: true,
        basicAnalytics: { pageViews: 42, linkClicks: 11 },
      }),
    );
    expect(freeAnalyticsHtml).toContain("Example Pro preview");
    expect(freeAnalyticsHtml).toContain("42");
    expect(freeAnalyticsHtml).toContain("11");
    expect(freeAnalyticsHtml).toContain(PLAN_CATALOG.pro.price.annual);
    expect(freeAnalyticsHtml).toContain('data-testid="clerk-checkout-button"');

    // 2. Legacy Stripe unmapped plan -> preview rendered with ZERO `$` prices, ZERO CheckoutButton, NEVER labeled Free:
    const legacyAnalyticsHtml = renderToStaticMarkup(
      createElement(ProFeatures, {
        effectivePlan: "free",
        isPlanLoaded: true,
        activeLegacyPlan: "legacy",
        isLegacyPlanChecked: true,
      }),
    );
    expect(legacyAnalyticsHtml).toContain("Example Pro preview");
    expect(legacyAnalyticsHtml).toContain("Contact Billing Support");
    expect(legacyAnalyticsHtml).not.toContain("$");
    expect(legacyAnalyticsHtml).not.toContain("Free:");
    expect(legacyAnalyticsHtml).not.toContain('data-testid="clerk-checkout-button"');

    // 3. Loading state -> fails closed (renders neither preview nor CheckoutButton)
    const loadingAnalyticsHtml = renderToStaticMarkup(
      createElement(ProFeatures, {
        effectivePlan: "free",
        isPlanLoaded: false,
        activeLegacyPlan: null,
        isLegacyPlanChecked: false,
      }),
    );
    expect(loadingAnalyticsHtml).not.toContain("Example Pro preview");
    expect(loadingAnalyticsHtml).not.toContain('data-testid="clerk-checkout-button"');

    // 4. Unlocked Pro -> renders AnalyticsDashboard child, never preview or CheckoutButton
    mockConvexState = {
      isAuthenticated: true,
      isLoading: false,
      profile: undefined,
    };
    const proAnalyticsHtml = renderToStaticMarkup(
      createElement(ProFeatures, {
        effectivePlan: "pro",
        isPlanLoaded: true,
        activeLegacyPlan: null,
        isLegacyPlanChecked: true,
      }),
    );
    expect(proAnalyticsHtml).toContain("View your page performance metrics");
    expect(proAnalyticsHtml).not.toContain("Example Pro preview");
    expect(proAnalyticsHtml).not.toContain('data-testid="clerk-checkout-button"');

    // 5. FeatureGate render-prop contextSlot for #bookings passes authoritative gateState + effectivePlan
    const bookingLegacyHtml = renderToStaticMarkup(
      createElement(
        FeatureGate,
        {
          title: "Booking Form",
          description: "Let visitors book time with you seamlessly",
          requiredPlan: "pro",
          source: "profile_booking",
          effectivePlan: "premium",
          isPlanLoaded: true,
          activeLegacyPlan: "premium",
          isLegacyPlanChecked: true,
          contextSlot: (gateState, resolvedPlan) =>
            createElement(
              "div",
              null,
              createElement(LiveTrafficContext, { pageViews: 19, linkClicks: 5, compact: true }),
              createElement(BookingProPreview, {
                surface: "profile",
                handle: "alice_one",
                currentPlan: resolvedPlan,
                isLegacyPlan: gateState.kind === "legacy_plan",
                legacyPlan: gateState.kind === "legacy_plan" ? gateState.legacyPlan : null,
                trackingEnabled: false,
              }),
            ),
        },
        createElement("div", null, "Unlocked booking widget"),
      ),
    );
    expect(bookingLegacyHtml).toContain("Example Pro preview");
    expect(bookingLegacyHtml).toContain("getat.me/alice_one");
    expect(bookingLegacyHtml).toContain("Premium (Legacy)");
    expect(bookingLegacyHtml).not.toContain("$");
    expect(bookingLegacyHtml).not.toContain('data-testid="clerk-checkout-button"');

    // 6. CustomDomainCard SSR wiring across upsell, legacy_plan, loading, unlocked, and compact sidebar
    const customDomainUpsellHtml = renderToStaticMarkup(
      createElement(CustomDomainCard, {
        handle: "alice_one",
        source: "dashboard_custom_domain",
        surface: "dashboard",
        effectivePlan: "free",
        isPlanLoaded: true,
        activeLegacyPlan: null,
        isLegacyPlanChecked: true,
      }),
    );
    expect(customDomainUpsellHtml).toContain("Example Pro preview");
    expect(customDomainUpsellHtml).toContain("studio.example.com");
    expect(customDomainUpsellHtml).toContain("getat.me/alice_one");
    expect(customDomainUpsellHtml).toContain(PLAN_CATALOG.pro.price.annual);
    expect(customDomainUpsellHtml).toContain('data-testid="clerk-checkout-button"');
    // Preview must be rendered strictly OUTSIDE <form> so preview button toggles never submit checkout
    expect(customDomainUpsellHtml.indexOf("Example Pro preview")).toBeLessThan(
      customDomainUpsellHtml.indexOf("<form"),
    );

    const customDomainLegacyCompactHtml = renderToStaticMarkup(
      createElement(CustomDomainCard, {
        handle: "alice_one",
        source: "profile_custom_domain",
        surface: "profile",
        compact: true,
        effectivePlan: "free",
        isPlanLoaded: true,
        activeLegacyPlan: "legacy",
        isLegacyPlanChecked: true,
      }),
    );
    expect(customDomainLegacyCompactHtml).toContain("Example Pro preview");
    expect(customDomainLegacyCompactHtml).toContain("Contact Billing Support");
    expect(customDomainLegacyCompactHtml).not.toContain("$");
    expect(customDomainLegacyCompactHtml).not.toContain("Free:");
    expect(customDomainLegacyCompactHtml).not.toContain('data-testid="clerk-checkout-button"');

    const customDomainLoadingHtml = renderToStaticMarkup(
      createElement(CustomDomainCard, {
        handle: "alice_one",
        source: "dashboard_custom_domain",
        effectivePlan: "free",
        isPlanLoaded: false,
        activeLegacyPlan: null,
        isLegacyPlanChecked: false,
      }),
    );
    expect(customDomainLoadingHtml).toBe("");

    const customDomainUnlockedHtml = renderToStaticMarkup(
      createElement(CustomDomainCard, {
        handle: "alice_one",
        source: "dashboard_custom_domain",
        effectivePlan: "pro",
        isPlanLoaded: true,
        activeLegacyPlan: null,
        isLegacyPlanChecked: true,
      }),
    );
    expect(customDomainUnlockedHtml).toContain("Request Concierge DNS Setup");
    expect(customDomainUnlockedHtml).not.toContain("Example Pro preview");
    expect(customDomainUnlockedHtml).not.toContain('data-testid="clerk-checkout-button"');

    // 7. InviteFriendsCard SSR wiring across loading, Free upsell, Premium upsell, legacy_plan, and Pro
    const proSavings = computePlanAnnualSavings("pro");
    mockConvexState = {
      isAuthenticated: true,
      isLoading: false,
      profile: undefined,
      inviteStats: undefined,
    };
    const inviteLoadingHtml = renderToStaticMarkup(
      createElement(InviteFriendsCard, {
        handle: "alice_one",
        effectivePlan: "free",
        isPlanLoaded: true,
        activeLegacyPlan: null,
        isLegacyPlanChecked: true,
        hasUnlimitedLinks: false,
        effectiveIsPro: false,
      }),
    );
    expect(inviteLoadingHtml).toContain('aria-busy="true"');

    mockConvexState = {
      isAuthenticated: true,
      isLoading: false,
      profile: undefined,
      inviteStats: {
        handle: "alice_one",
        bonusLinkSlots: 1,
        maxBonusLinkSlots: 3,
        remainingBonusSlots: 2,
        effectiveFreeLinkLimit: 4,
        wasReferred: false,
        referredByHandle: null,
        qualifiedReferralsCount: 1,
        hasMoreReferrals: false,
        recentInvitees: [],
      },
    };
    const inviteFreeHtml = renderToStaticMarkup(
      createElement(InviteFriendsCard, {
        handle: "alice_one",
        effectivePlan: "free",
        isPlanLoaded: true,
        activeLegacyPlan: null,
        isLegacyPlanChecked: true,
        hasUnlimitedLinks: false,
        effectiveIsPro: false,
      }),
    );
    expect(inviteFreeHtml).toContain('href="/pricing?source=referral_invite_card"');
    expect(inviteFreeHtml).toContain(
      `Upgrade to Pro (${PLAN_CATALOG.pro.price.annual} billed annually)`,
    );
    expect(inviteFreeHtml).toContain(`${proSavings.savingsPercent}%`);
    expect(inviteFreeHtml).toContain(proSavings.annualSavingsDisplay);
    expect(inviteFreeHtml).toContain(PLAN_CATALOG.pro.price.month);
    expect(inviteFreeHtml).toContain("text-card-foreground/85");
    expect(inviteFreeHtml).toContain("focus-visible:ring-foreground");

    const invitePremiumHtml = renderToStaticMarkup(
      createElement(InviteFriendsCard, {
        handle: "alice_one",
        effectivePlan: "premium",
        isPlanLoaded: true,
        activeLegacyPlan: null,
        isLegacyPlanChecked: true,
        hasUnlimitedLinks: true,
        effectiveIsPro: false,
      }),
    );
    expect(invitePremiumHtml).toContain(
      "Ready for bookings, 30-day analytics &amp; custom domain?",
    );
    expect(invitePremiumHtml).toContain('href="/pricing?source=referral_invite_card"');

    const inviteLegacyHtml = renderToStaticMarkup(
      createElement(InviteFriendsCard, {
        handle: "alice_one",
        effectivePlan: "free",
        isPlanLoaded: true,
        activeLegacyPlan: "legacy",
        isLegacyPlanChecked: true,
        hasUnlimitedLinks: false,
        effectiveIsPro: false,
      }),
    );
    expect(inviteLegacyHtml).toContain('href="/contact"');
    expect(inviteLegacyHtml).toContain("Contact billing support");
    expect(inviteLegacyHtml).not.toContain('href="/pricing?source=referral_invite_card"');
    expect(inviteLegacyHtml).not.toContain("$");

    const inviteProHtml = renderToStaticMarkup(
      createElement(InviteFriendsCard, {
        handle: "alice_one",
        effectivePlan: "pro",
        isPlanLoaded: true,
        activeLegacyPlan: null,
        isLegacyPlanChecked: true,
        hasUnlimitedLinks: true,
        effectiveIsPro: true,
      }),
    );
    expect(inviteProHtml).not.toContain('href="/pricing?source=referral_invite_card"');
    expect(inviteProHtml).not.toContain("Contact billing support");
    expect(inviteProHtml).not.toContain("$");
  });

  test("robots.ts allows all 30 SEO paths and new UI components enforce table & link-text accessibility", async () => {
    const robotsConfig = robots();
    expect(robotsConfig.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
    const rules = Array.isArray(robotsConfig.rules) ? robotsConfig.rules : [robotsConfig.rules];
    const disallows = rules.flatMap((r) => (Array.isArray(r.disallow) ? r.disallow : []));

    for (const page of ALL_SEO_PAGES) {
      for (const rule of disallows) {
        const cleanRule = rule.replace(/\$$/, "");
        expect(
          page.path.startsWith(cleanRule),
          `${page.path} must not match disallow ${rule}`,
        ).toBe(false);
      }
    }

    for (const utilityPath of ["/contact", "/privacy", "/terms", "/advertising"]) {
      for (const rule of disallows) {
        const cleanRule = rule.replace(/\$$/, "");
        expect(
          utilityPath.startsWith(cleanRule),
          `${utilityPath} must not match disallow ${rule}`,
        ).toBe(false);
      }
    }

    const footerLinksSrc = await Bun.file(`${rootDir}/components/footer.tsx`).text();
    expect(footerLinksSrc).toContain('href: "/advertising"');

    const tableSrc = await Bun.file(`${rootDir}/components/seo/seo-comparison-table.tsx`).text();
    expect(tableSrc).toContain('role="region"');
    expect(tableSrc).toContain("tabIndex={0}");
    expect(tableSrc).toContain("aria-label={caption}");
    expect(tableSrc).toContain("<caption");
    expect(tableSrc).toContain('scope="col"');
    expect(tableSrc).toContain('scope="row"');

    // No generic Lighthouse-flagged link text in new SEO pages/components
    const seoUiFiles = [
      ...Array.from(
        new Bun.Glob("{compare,use-cases,templates}/**/*.tsx").scanSync({ cwd: `${rootDir}/app` }),
      ).map((f) => `app/${f}`),
      ...Array.from(new Bun.Glob("**/*.tsx").scanSync({ cwd: `${rootDir}/components/seo` })).map(
        (f) => `components/seo/${f}`,
      ),
    ];
    const seoUiSources = await Promise.all(
      seoUiFiles.map((file) => Bun.file(`${rootDir}/${file}`).text()),
    );
    for (const src of seoUiSources) {
      expect(src).not.toMatch(/>\s*(Click here|Learn more|Read more|Here)\s*</i);
    }
  });

  test("SSR renders LiveThemePreviewer (hub & detail), MigrationReadinessChecklist (all 9 + Bento), StackSavingsCalculator (/pricing & /compare), and /features JSON-LD cleanly", () => {
    // 1. LiveThemePreviewer hub mode (signed out)
    const hubPreviewHtml = renderToStaticMarkup(
      createElement(LiveThemePreviewer, {
        mode: "hub",
        source: "templates_hub",
      }),
    );
    expect(hubPreviewHtml).toContain('id="live-theme-previewer"');
    expect(hubPreviewHtml).toContain('role="tablist"');
    expect(hubPreviewHtml).toContain('role="tabpanel"');
    expect(hubPreviewHtml).toContain('href="/register"');
    expect(hubPreviewHtml).toContain('href="/pricing?source=templates_hub#plan-fit-estimator"');
    expect(hubPreviewHtml).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
    for (const theme of BUILT_IN_THEMES) {
      expect(hubPreviewHtml).toContain(theme.name);
    }

    // 2. LiveThemePreviewer detail mode omits tablist/tabpanel and highlights Primary/Alt
    const detailPreviewHtml = renderToStaticMarkup(
      createElement(LiveThemePreviewer, {
        mode: "detail",
        source: "template_musician_epk",
        initialTemplateSlug: "musician-artist-epk",
      }),
    );
    expect(detailPreviewHtml).toContain('id="live-theme-previewer"');
    expect(detailPreviewHtml).not.toContain('role="tablist"');
    expect(detailPreviewHtml).not.toContain('role="tabpanel"');
    expect(detailPreviewHtml).toContain("Alt");
    expect(detailPreviewHtml).toContain(
      'href="/pricing?source=template_musician_epk#plan-fit-estimator"',
    );

    // 3. MigrationReadinessChecklist across all 12 competitors (including Bento.me & Koji discontinued framing)
    for (const comp of COMPARISON_PAGES) {
      const checklistHtml = renderToStaticMarkup(
        createElement(MigrationReadinessChecklist, {
          competitorSlug: comp.slug,
          competitorName: comp.competitorName,
          source: comp.source,
          isDiscontinued: comp.isDiscontinued,
          discontinuedDateLabel: comp.discontinuedDateLabel,
          migrationSteps: comp.migrationSteps,
        }),
      );
      expect(checklistHtml).toContain('id="migration-checklist"');
      expect(checklistHtml).toContain('role="progressbar"');
      expect(checklistHtml).toContain("aria-valuetext=");
      expect(checklistHtml).toContain('href="/register"');
      expect(checklistHtml).toContain(`href="/pricing?source=${comp.source}#plan-fit-estimator"`);
      expect(checklistHtml).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
      if (comp.isDiscontinued) {
        expect(checklistHtml).toContain("Post-Shutdown Rebuild Checklist");
        expect(comp.discontinuedDateLabel).toBeTruthy();
        expect(checklistHtml).toContain(comp.discontinuedDateLabel!);
        if (comp.slug === "koji") {
          expect(checklistHtml).not.toContain("February 13, 2026");
        }
        if (comp.slug === "tap-bio") {
          expect(checklistHtml).not.toContain("February 13, 2026");
          expect(checklistHtml).not.toContain("January 31, 2024");
        }
      }
    }

    // 4. Signed-in visitors see pricing + /onboarding (never /register) in both widgets
    mockClerkAuth = {
      isLoaded: true,
      isSignedIn: true,
      userId: "user_signed_in_test",
      has: () => false,
    };
    const signedInPreviewHtml = renderToStaticMarkup(
      createElement(LiveThemePreviewer, {
        mode: "hub",
        source: "templates_hub",
      }),
    );
    expect(signedInPreviewHtml).not.toContain('href="/register"');
    expect(signedInPreviewHtml).toContain('href="/onboarding"');

    const signedInChecklistHtml = renderToStaticMarkup(
      createElement(MigrationReadinessChecklist, {
        competitorSlug: "linktree",
        competitorName: "Linktree",
        source: "compare_linktree",
        migrationSteps: COMPARISON_PAGES[0]!.migrationSteps,
      }),
    );
    expect(signedInChecklistHtml).not.toContain('href="/register"');
    expect(signedInChecklistHtml).toContain('href="/onboarding"');

    // 5. StackSavingsCalculator & PricingStackSavingsSection SSR wiring (signed-out, signed-in, legacy)
    resetSsrMocks();
    const pricingCalcSignedOut = renderToStaticMarkup(createElement(PricingStackSavingsSection));
    expect(pricingCalcSignedOut).toContain('id="stack-savings-calculator"');
    expect(pricingCalcSignedOut).toContain('href="/register"');
    expect(pricingCalcSignedOut).toContain('href="#pro-plan"');
    expect(pricingCalcSignedOut).not.toContain("#free-plan");
    expect(pricingCalcSignedOut).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);

    const compareCalcSignedOut = renderToStaticMarkup(
      createElement(StackSavingsCalculator, { surface: "compare_hub" }),
    );
    expect(compareCalcSignedOut).toContain('id="stack-savings-calculator"');
    expect(compareCalcSignedOut).toContain('href="/register"');
    expect(compareCalcSignedOut).toContain('href="/pricing?source=compare_hub#pro-plan"');
    expect(compareCalcSignedOut).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);

    mockClerkAuth = {
      isLoaded: true,
      isSignedIn: true,
      userId: "user_signed_in_calc",
      has: () => false,
    };
    mockConvexState = {
      isAuthenticated: true,
      isLoading: false,
      profile: { userId: "user_signed_in_calc", handle: "studio_alex" },
    };
    const pricingCalcSignedIn = renderToStaticMarkup(createElement(PricingStackSavingsSection));
    expect(pricingCalcSignedIn).not.toContain('href="/register"');
    expect(pricingCalcSignedIn).toContain('href="#pro-plan"');
    expect(pricingCalcSignedIn).toContain('href="/studio_alex/dashboard"');

    mockConvexState = {
      isAuthenticated: true,
      isLoading: false,
      profile: { userId: "user_signed_in_calc", handle: "studio_alex", activeLegacyPlan: "pro" },
    };
    const pricingCalcLegacy = renderToStaticMarkup(createElement(PricingStackSavingsSection));
    expect(pricingCalcLegacy).toContain('href="#legacy-plan-notice-heading"');
    expect(pricingCalcLegacy).toContain("Review Legacy Plan Options");

    const compareCalcSignedIn = renderToStaticMarkup(
      createElement(StackSavingsCalculator, { surface: "compare_hub" }),
    );
    expect(compareCalcSignedIn).not.toContain('href="/register"');
    expect(compareCalcSignedIn).toContain('href="/pricing?source=compare_hub#pro-plan"');
    expect(compareCalcSignedIn).toContain('href="/onboarding"');

    // 6. /features page SSR renders WebPage + BreadcrumbList + SoftwareApplication JSON-LD & #features-pro-preview
    resetSsrMocks();
    const featuresHtml = renderToStaticMarkup(createElement(FeaturesPage));
    const scriptMatch = featuresHtml.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
    );
    expect(scriptMatch?.[1]).toBeTruthy();
    const parsedLd = JSON.parse(scriptMatch![1]!) as {
      "@context": string;
      "@graph": Array<Record<string, unknown>>;
    };
    expect(parsedLd["@context"]).toBe("https://schema.org");
    const types = parsedLd["@graph"].map((node) => node["@type"]);
    expect(types).toContain("WebPage");
    expect(types).toContain("BreadcrumbList");
    expect(types).toContain("SoftwareApplication");
    const webPage = parsedLd["@graph"].find((node) => node["@type"] === "WebPage");
    expect(webPage?.url).toBe(`${SITE_URL}/features`);
    expect(featuresHtml).toContain('id="features-pro-preview"');
    expect(featuresHtml).toContain('role="tablist"');
    expect(featuresHtml).toContain('role="tabpanel"');
    expect(featuresHtml).toContain('href="/register"');
    expect(featuresHtml).toContain('href="/pricing?source=features"');
    expect(featuresHtml).toContain('href="/pricing?source=features#plan-fit-estimator"');
    expect(featuresHtml).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
    expect(featuresHtml).toContain(PLAN_CATALOG.pro.price.annual);

    // 6b. All 3 /blog/* pillar posts SSR-render single H1, valid BlogPosting JSON-LD & #blog-pro-preview
    const blogCases = [
      {
        component: BestLinkInBioAlternatives2026,
        surface: "blog_alternatives_2026" as const,
        slug: "best-link-in-bio-alternatives-2026",
      },
      {
        component: LinktreeVsGetatMe,
        surface: "blog_linktree_vs_getatme" as const,
        slug: "linktree-vs-getat-me",
      },
      {
        component: LinkInBioForConsultants,
        surface: "blog_consultants" as const,
        slug: "link-in-bio-for-consultants",
      },
    ];
    for (const blogCase of blogCases) {
      resetSsrMocks();
      const blogHtml = renderToStaticMarkup(createElement(blogCase.component));
      expect(blogHtml.match(/<h1\b/g) ?? []).toHaveLength(1);
      const blogLdMatch = blogHtml.match(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
      );
      expect(blogLdMatch?.[1]).toBeTruthy();
      const blogLd = JSON.parse(blogLdMatch![1]!) as { "@type": string; url: string };
      expect(blogLd["@type"]).toBe("BlogPosting");
      expect(blogLd.url).toBe(`${SITE_URL}/blog/${blogCase.slug}`);

      const previewMatch = blogHtml.match(
        /<section[^>]*\bid="blog-pro-preview"[^>]*>[\s\S]*?<\/section>/g,
      );
      expect(
        previewMatch,
        `${blogCase.slug} must render exactly one #blog-pro-preview`,
      ).toHaveLength(1);
      const stripHtml = previewMatch![0]!;
      expect(stripHtml).toContain("not-prose");
      expect(stripHtml).toContain('role="tablist"');
      expect(stripHtml).toContain('role="tabpanel"');
      expect(stripHtml).toContain('href="/register"');
      expect(stripHtml).toContain(`href="/pricing?source=${blogCase.surface}"`);
      expect(stripHtml).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
      expect(stripHtml).toContain(PLAN_CATALOG.pro.price.annual);
      const defaultEval = evaluateProConversionPreview({ surface: blogCase.surface });
      const allowedPreviewDollars = new Set<string>([
        ...PAID_PLAN_ORDER.flatMap((key) => [
          `$${PLAN_CATALOG[key].annualMonthlyPrice.toFixed(2)}`,
          `$${PLAN_CATALOG[key].monthlyPrice.toFixed(2)}`,
        ]),
        defaultEval.proSavings.annualSavingsDisplay,
        defaultEval.proSavings.annualBilledTotalDisplay,
        defaultEval.proSavings.monthlyYearTotalDisplay,
      ]);
      for (const m of stripHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
        expect(
          allowedPreviewDollars.has(m[0]),
          `${blogCase.slug} #blog-pro-preview rendered unexpected dollar figure ${m[0]}`,
        ).toBe(true);
      }
    }

    // 6c. ProConversionPreviewStrip signed-in state renders /onboarding (never /register)
    mockClerkAuth = {
      isLoaded: true,
      isSignedIn: true,
      userId: "user_signed_in_pro_preview",
      has: () => false,
    };
    for (const surface of PRO_CONVERSION_PREVIEW_SURFACES) {
      const signedInStrip = renderToStaticMarkup(
        createElement(ProConversionPreviewStrip, { surface }),
      );
      expect(signedInStrip).not.toContain('href="/register"');
      expect(signedInStrip).toContain('href="/onboarding"');
      expect(signedInStrip).toContain(`href="/pricing?source=${surface}"`);
      expect(signedInStrip).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
    }

    // 7. UseCaseProPreviewStrip SSR wiring across all 7 use-case slugs (signed-out & signed-in)
    for (const uc of USE_CASE_PAGES) {
      resetSsrMocks();
      const signedOutPreview = renderToStaticMarkup(
        createElement(UseCaseProPreviewStrip, { useCaseSlug: uc.slug, source: uc.source }),
      );
      expect(signedOutPreview).toContain('id="use-case-pro-preview"');
      expect(signedOutPreview).toContain('role="tablist"');
      expect(signedOutPreview).toContain('role="tabpanel"');
      expect(signedOutPreview).toContain('href="/register"');
      expect(signedOutPreview).toContain(
        `href="/pricing?source=${uc.source}#stack-savings-calculator"`,
      );
      expect(signedOutPreview).toContain(`href="/pricing?source=${uc.source}#plan-fit-estimator"`);
      expect(signedOutPreview).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
      expect(signedOutPreview).toContain(PLAN_CATALOG.pro.price.annual);
    }

    mockClerkAuth = {
      isLoaded: true,
      isSignedIn: true,
      userId: "user_signed_in_use_case",
      has: () => false,
    };
    const signedInUseCasePreview = renderToStaticMarkup(
      createElement(UseCaseProPreviewStrip, {
        useCaseSlug: "coaches",
        source: "use_case_coaches",
      }),
    );
    expect(signedInUseCasePreview).not.toContain('href="/register"');
    expect(signedInUseCasePreview).toContain('href="/onboarding"');
    expect(signedInUseCasePreview).toContain(
      'href="/pricing?source=use_case_coaches#stack-savings-calculator"',
    );
    expect(signedInUseCasePreview).toContain(
      'href="/pricing?source=use_case_coaches#plan-fit-estimator"',
    );

    // 8. /faq (#faq-pro-matrix) and /blog index (#blog-index-pro-matrix) SSR rendering + signed-in parity
    const matrixEval = evaluateFreeVsProMatrix({ surface: "faq" });
    const allowedMatrixDollars = new Set<string>([
      formatCentsUsd(0),
      ...PAID_PLAN_ORDER.flatMap((key) => [
        `$${PLAN_CATALOG[key].annualMonthlyPrice.toFixed(2)}`,
        `$${PLAN_CATALOG[key].monthlyPrice.toFixed(2)}`,
      ]),
      matrixEval.proSavings.annualSavingsDisplay,
      matrixEval.proSavings.annualBilledTotalDisplay,
      matrixEval.proSavings.monthlyYearTotalDisplay,
    ]);

    resetSsrMocks();
    const faqHtml = renderToStaticMarkup(createElement(FAQPage));
    expect(faqHtml.match(/<h1\b/g) ?? []).toHaveLength(1);
    const faqMatrixMatches =
      faqHtml.match(/<section[^>]*\bid="faq-pro-matrix"[^>]*>[\s\S]*?<\/section>/g) ?? [];
    expect(faqMatrixMatches).toHaveLength(1);
    const faqMatrixHtml = faqMatrixMatches[0]!;
    const faqMatrixInner = faqMatrixHtml.slice(
      faqMatrixHtml.indexOf(">") + 1,
      faqMatrixHtml.lastIndexOf("</section>"),
    );
    expect(faqMatrixInner).not.toContain("<section");
    expect(faqMatrixHtml).toContain("<table");
    expect(faqMatrixHtml).toContain('href="/register"');
    expect(faqMatrixHtml).toContain('href="/pricing?source=faq"');
    expect(faqMatrixHtml).toContain('href="/pricing?source=faq#plan-fit-estimator"');
    expect(faqMatrixHtml).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
    for (const m of faqMatrixHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
      expect(
        allowedMatrixDollars.has(m[0]),
        `/faq #faq-pro-matrix rendered unexpected dollar figure ${m[0]}`,
      ).toBe(true);
    }

    resetSsrMocks();
    const blogIndexHtml = renderToStaticMarkup(createElement(BlogIndex));
    expect(blogIndexHtml.match(/<h1\b/g) ?? []).toHaveLength(1);
    const blogMatrixMatches =
      blogIndexHtml.match(/<section[^>]*\bid="blog-index-pro-matrix"[^>]*>[\s\S]*?<\/section>/g) ??
      [];
    expect(blogMatrixMatches).toHaveLength(1);
    const blogMatrixHtml = blogMatrixMatches[0]!;
    const blogMatrixInner = blogMatrixHtml.slice(
      blogMatrixHtml.indexOf(">") + 1,
      blogMatrixHtml.lastIndexOf("</section>"),
    );
    expect(blogMatrixInner).not.toContain("<section");
    expect(blogMatrixHtml).toContain("<table");
    expect(blogMatrixHtml).toContain('href="/register"');
    expect(blogMatrixHtml).toContain('href="/pricing?source=blog_index"');
    expect(blogMatrixHtml).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
    expect(blogIndexHtml).toContain('id="blog-claim-handle-heading"');
    for (const m of blogMatrixHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
      expect(
        allowedMatrixDollars.has(m[0]),
        `/blog #blog-index-pro-matrix rendered unexpected dollar figure ${m[0]}`,
      ).toBe(true);
    }

    mockClerkAuth = {
      isLoaded: true,
      isSignedIn: true,
      userId: "user_signed_in_matrix",
      has: () => false,
    };
    for (const surface of FREE_VS_PRO_MATRIX_SURFACES) {
      const signedInMatrixHtml = renderToStaticMarkup(
        surface === "compare_detail"
          ? createElement(FreeVsProMatrixStrip, { surface, comparisonSlug: "pensight" })
          : surface === "template_detail"
            ? createElement(FreeVsProMatrixStrip, {
                surface,
                templateSlug: "barber-shop-booking-bio",
              })
            : surface === "use_case_detail"
              ? createElement(FreeVsProMatrixStrip, {
                  surface,
                  useCaseSlug: "consultants",
                })
              : createElement(FreeVsProMatrixStrip, { surface }),
      );
      expect(signedInMatrixHtml).not.toContain('href="/register"');
      expect(signedInMatrixHtml).toContain('href="/onboarding"');
      expect(signedInMatrixHtml).toContain(`href="/pricing?source=${surface}"`);
      expect(signedInMatrixHtml).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
    }

    // 9. /advertising (#advertising-pro-preview) & /contact (#contact-pro-matrix) SSR rendering + no-regression guards
    resetSsrMocks();
    const advertisingHtml = renderToStaticMarkup(createElement(AdvertisingPage));
    expect(advertisingHtml.match(/<h1\b/g) ?? []).toHaveLength(1);
    expect(advertisingHtml).toContain("Why advertise with us");
    expect(advertisingHtml).toContain("How it works");
    expect(advertisingHtml).toContain("Ready to partner?");
    expect(advertisingHtml).toContain('href="/contact"');
    const advertisingPreviewMatches =
      advertisingHtml.match(
        /<section[^>]*\bid="advertising-pro-preview"[^>]*>[\s\S]*?<\/section>/g,
      ) ?? [];
    expect(advertisingPreviewMatches).toHaveLength(1);
    const advertisingPreviewHtml = advertisingPreviewMatches[0]!;
    const advertisingPreviewInner = advertisingPreviewHtml.slice(
      advertisingPreviewHtml.indexOf(">") + 1,
      advertisingPreviewHtml.lastIndexOf("</section>"),
    );
    expect(advertisingPreviewInner).not.toContain("<section");
    expect(advertisingPreviewHtml).toContain('role="tablist"');
    expect(advertisingPreviewHtml).toContain('role="tabpanel"');
    expect(advertisingPreviewHtml).toContain('href="/register"');
    expect(advertisingPreviewHtml).toContain('href="/pricing?source=advertising"');
    expect(advertisingPreviewHtml).toContain(
      'href="/pricing?source=advertising#plan-fit-estimator"',
    );
    expect(advertisingPreviewHtml).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
    const advertisingDefaultEval = evaluateProConversionPreview({ surface: "advertising" });
    const allowedAdvertisingDollars = new Set<string>([
      ...PAID_PLAN_ORDER.flatMap((key) => [
        `$${PLAN_CATALOG[key].annualMonthlyPrice.toFixed(2)}`,
        `$${PLAN_CATALOG[key].monthlyPrice.toFixed(2)}`,
      ]),
      advertisingDefaultEval.proSavings.annualSavingsDisplay,
      advertisingDefaultEval.proSavings.annualBilledTotalDisplay,
      advertisingDefaultEval.proSavings.monthlyYearTotalDisplay,
    ]);
    for (const m of advertisingPreviewHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
      expect(
        allowedAdvertisingDollars.has(m[0]),
        `/advertising #advertising-pro-preview rendered unexpected dollar figure ${m[0]}`,
      ).toBe(true);
    }

    resetSsrMocks();
    const contactHtml = renderToStaticMarkup(createElement(ContactPage));
    expect(contactHtml.match(/<h1\b/g) ?? []).toHaveLength(1);
    expect(contactHtml).toContain("How can we help?");
    expect(contactHtml).toContain('id="contact-name"');
    expect(contactHtml).toContain('id="contact-email"');
    expect(contactHtml).toContain('id="contact-subject"');
    expect(contactHtml).toContain('id="contact-message"');
    expect(contactHtml).toContain('name="website"');
    expect(contactHtml).toContain('href="/faq"');
    const contactMatrixMatches =
      contactHtml.match(/<section[^>]*\bid="contact-pro-matrix"[^>]*>[\s\S]*?<\/section>/g) ?? [];
    expect(contactMatrixMatches).toHaveLength(1);
    const contactMatrixHtml = contactMatrixMatches[0]!;
    const contactMatrixInner = contactMatrixHtml.slice(
      contactMatrixHtml.indexOf(">") + 1,
      contactMatrixHtml.lastIndexOf("</section>"),
    );
    expect(contactMatrixInner).not.toContain("<section");
    expect(contactMatrixHtml).toContain("<table");
    expect(contactMatrixHtml).toContain('href="/register"');
    expect(contactMatrixHtml).toContain('href="/pricing?source=contact"');
    expect(contactMatrixHtml).toContain('href="/pricing?source=contact#plan-fit-estimator"');
    expect(contactMatrixHtml).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
    for (const m of contactMatrixHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
      expect(
        allowedMatrixDollars.has(m[0]),
        `/contact #contact-pro-matrix rendered unexpected dollar figure ${m[0]}`,
      ).toBe(true);
    }

    // 10. /privacy (#privacy-pro-preview) & /terms (#terms-pro-matrix) SSR rendering + legal-clause & zero-?ref= guards
    resetSsrMocks();
    mockSearchParamsString = "ref=alice";
    const privacyHtml = renderToStaticMarkup(createElement(PrivacyPage));
    expect(privacyHtml.match(/<h1\b/g) ?? []).toHaveLength(1);
    expect(privacyHtml).toContain("Last updated: January 27, 2025");
    expect(privacyHtml).toContain('aria-labelledby="privacy-toc-heading"');
    for (const legalId of [
      "info-we-collect",
      "how-we-use",
      "cookies",
      "sharing",
      "retention",
      "security",
      "rights",
      "children",
      "changes",
      "contact",
    ]) {
      expect(privacyHtml).toContain(`id="${legalId}"`);
    }
    expect(privacyHtml).toContain('href="/terms"');
    expect(privacyHtml).toContain('href="mailto:contact@getatme.com"');
    expect(privacyHtml).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
    const privacyPreviewMatches =
      privacyHtml.match(/<section[^>]*\bid="privacy-pro-preview"[^>]*>[\s\S]*?<\/section>/g) ?? [];
    expect(privacyPreviewMatches).toHaveLength(1);
    const privacyPreviewHtml = privacyPreviewMatches[0]!;
    const privacyPreviewInner = privacyPreviewHtml.slice(
      privacyPreviewHtml.indexOf(">") + 1,
      privacyPreviewHtml.lastIndexOf("</section>"),
    );
    expect(privacyPreviewInner).not.toContain("<section");
    expect(privacyPreviewHtml).toContain('role="tablist"');
    expect(privacyPreviewHtml).toContain('role="tabpanel"');
    expect(privacyPreviewHtml).toContain('href="/register"');
    expect(privacyPreviewHtml).toContain('href="/pricing?source=privacy"');
    expect(privacyPreviewHtml).toContain('href="/pricing?source=privacy#plan-fit-estimator"');
    const privacyOutsideStrip = privacyHtml.replace(privacyPreviewHtml, "");
    expect(privacyOutsideStrip).not.toMatch(/\$[0-9]/);
    const privacyDefaultEval = evaluateProConversionPreview({ surface: "privacy" });
    const allowedPrivacyDollars = new Set<string>([
      ...PAID_PLAN_ORDER.flatMap((key) => [
        `$${PLAN_CATALOG[key].annualMonthlyPrice.toFixed(2)}`,
        `$${PLAN_CATALOG[key].monthlyPrice.toFixed(2)}`,
      ]),
      privacyDefaultEval.proSavings.annualSavingsDisplay,
      privacyDefaultEval.proSavings.annualBilledTotalDisplay,
      privacyDefaultEval.proSavings.monthlyYearTotalDisplay,
    ]);
    for (const m of privacyPreviewHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
      expect(
        allowedPrivacyDollars.has(m[0]),
        `/privacy #privacy-pro-preview rendered unexpected dollar figure ${m[0]}`,
      ).toBe(true);
    }

    resetSsrMocks();
    mockSearchParamsString = "ref=alice";
    const termsHtml = renderToStaticMarkup(createElement(TermsPage));
    expect(termsHtml.match(/<h1\b/g) ?? []).toHaveLength(1);
    expect(termsHtml).toContain("Last updated: January 27, 2025");
    expect(termsHtml).toContain('aria-labelledby="terms-toc-heading"');
    for (const legalId of [
      "acceptance",
      "accounts",
      "content",
      "acceptable-use",
      "billing",
      "ip",
      "liability",
      "termination",
      "governing-law",
      "changes",
      "contact",
    ]) {
      expect(termsHtml).toContain(`id="${legalId}"`);
    }
    expect(termsHtml).toContain('href="/privacy"');
    expect(termsHtml).toContain('href="mailto:contact@getatme.com"');
    expect(termsHtml).not.toMatch(/href="\/(?:register|pricing)[^"]*ref=/);
    const termsMatrixMatches =
      termsHtml.match(/<section[^>]*\bid="terms-pro-matrix"[^>]*>[\s\S]*?<\/section>/g) ?? [];
    expect(termsMatrixMatches).toHaveLength(1);
    const termsMatrixHtml = termsMatrixMatches[0]!;
    const termsMatrixInner = termsMatrixHtml.slice(
      termsMatrixHtml.indexOf(">") + 1,
      termsMatrixHtml.lastIndexOf("</section>"),
    );
    expect(termsMatrixInner).not.toContain("<section");
    expect(termsMatrixHtml).toContain("<table");
    expect(termsMatrixHtml).toContain('href="/register"');
    expect(termsMatrixHtml).toContain('href="/pricing?source=terms"');
    expect(termsMatrixHtml).toContain('href="/pricing?source=terms#plan-fit-estimator"');
    const termsOutsideStrip = termsHtml.replace(termsMatrixHtml, "");
    expect(termsOutsideStrip).not.toMatch(/\$[0-9]/);
    for (const m of termsMatrixHtml.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
      expect(
        allowedMatrixDollars.has(m[0]),
        `/terms #terms-pro-matrix rendered unexpected dollar figure ${m[0]}`,
      ).toBe(true);
    }
  });
});
