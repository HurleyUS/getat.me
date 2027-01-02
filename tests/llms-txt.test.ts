import { describe, expect, test } from "bun:test";
import robots from "../app/robots";
import sitemap from "../app/sitemap";
import { MAX_REFERRAL_BONUS_LINKS } from "../lib/invite-referrals";
import { LINK_TEMPLATES } from "../lib/link-templates";
import {
  LLMS_TXT_CACHE_CONTROL,
  LLMS_TXT_HEADERS,
  LLMS_TXT_PATH,
  getStaticRouteHeaders,
} from "../lib/llms-headers";
import { computePlanAnnualSavings } from "../lib/plan-fit-estimator";
import { FREE_LINK_LIMIT, PAID_PLAN_ORDER, PLAN_CATALOG } from "../lib/plans";
import { COMPARISON_PAGES } from "../lib/seo/comparisons";
import { TEMPLATE_PAGES } from "../lib/seo/templates";
import { USE_CASE_PAGES } from "../lib/seo/use-cases";
import { SITE_URL } from "../lib/structured-data";
import { BUILT_IN_THEMES } from "../lib/themes";

const rootDir = `${import.meta.dir}/..`;

function extractCanonicalGetAtMeUrls(markdown: string): string[] {
  const matches = markdown.match(/https:\/\/getat\.me(?:\/[^\s)`"'<>]*)?/g) ?? [];
  return matches
    .map((raw) => raw.replace(/[.,;:!?)]+$/, ""))
    .filter((url) => !url.includes("<") && !url.includes(">"));
}

describe("public/llms.txt AI/AEO route parity, truthfulness, security, and next.config.ts headers", () => {
  test("lists 100% of canonical static sitemap routes plus /sitemap.xml and /robots.txt with zero off-allowlist or HTTP URLs", async () => {
    const content = await Bun.file(`${rootDir}/public/llms.txt`).text();
    expect(content.startsWith("# GetAt.Me\n")).toBe(true);
    expect(content).not.toContain("http://getat.me");

    const prevConvexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
    let staticSitemapUrls: string[];
    try {
      delete process.env.NEXT_PUBLIC_CONVEX_URL;
      const entries = await sitemap();
      staticSitemapUrls = entries.map((entry) => entry.url);
    } finally {
      if (prevConvexUrl !== undefined) {
        process.env.NEXT_PUBLIC_CONVEX_URL = prevConvexUrl;
      }
    }

    // 12 core/blog/legal static routes + 3 SEO hubs + 33 comparisons + 21 use cases + 31 templates = 100
    expect(COMPARISON_PAGES).toHaveLength(33);
    expect(USE_CASE_PAGES).toHaveLength(21);
    expect(TEMPLATE_PAGES).toHaveLength(31);
    expect(staticSitemapUrls).toHaveLength(100);

    const expectedAllowedUrls = new Set<string>([
      ...staticSitemapUrls,
      `${SITE_URL}/sitemap.xml`,
      `${SITE_URL}/robots.txt`,
    ]);

    const extractedUrls = extractCanonicalGetAtMeUrls(content);
    const extractedSet = new Set(extractedUrls);

    // Zero duplicate URLs & exact 102 allowlisted URLs (100 static sitemap + sitemap.xml + robots.txt)
    expect(extractedUrls).toHaveLength(102);
    expect(extractedSet.size).toBe(extractedUrls.length);
    expect(content).toContain(`${COMPARISON_PAGES.length} link-in-bio platforms`);
    expect(content).toContain(`${TEMPLATE_PAGES.length} curated bio page setup blueprints`);

    // 100% coverage of every static sitemap URL + /sitemap.xml + /robots.txt
    for (const expectedUrl of expectedAllowedUrls) {
      expect(
        extractedSet.has(expectedUrl),
        `public/llms.txt is missing canonical URL ${expectedUrl}`,
      ).toBe(true);
    }

    // Every extracted getat.me URL belongs strictly to the canonical public allowlist
    for (const url of extractedUrls) {
      expect(
        expectedAllowedUrls.has(url),
        `public/llms.txt contains non-allowlisted URL ${url}`,
      ).toBe(true);
    }
  });

  test("strictly excludes all auth, private, and noindex utility routes and stays crawlable in robots.ts", async () => {
    const content = await Bun.file(`${rootDir}/public/llms.txt`).text();
    const lowerContent = content.toLowerCase();

    const robotsConfig = robots();
    const rules = Array.isArray(robotsConfig.rules) ? robotsConfig.rules : [robotsConfig.rules];
    const disallows = rules.flatMap((rule) => (Array.isArray(rule.disallow) ? rule.disallow : []));

    // robots.ts must allow /llms.txt
    for (const rule of disallows) {
      const cleanRule = rule.replace(/\$$/, "");
      expect(LLMS_TXT_PATH.startsWith(cleanRule), `/llms.txt must not match disallow ${rule}`).toBe(
        false,
      );
    }

    const forbiddenRouteTokens = [
      "/login",
      "/register",
      "/account",
      "/onboarding",
      "/upload",
      "/thanks",
      "/upgraded",
      "/sentry-example-page",
      "/sign-in",
      "/sign-up",
      "/admin",
      "/trpc",
      "/_next",
      "/api/",
      "/monitoring",
      "/dashboard",
    ];

    for (const routeToken of forbiddenRouteTokens) {
      expect(
        lowerContent,
        `public/llms.txt must never expose disallowed/private route ${routeToken}`,
      ).not.toContain(routeToken);
    }
  });

  test("matches live PLAN_CATALOG, Free referral cap, themes, and link templates with zero $12, secrets, PII, unshipped claims, or excluded client names", async () => {
    const content = await Bun.file(`${rootDir}/public/llms.txt`).text();
    const proSavings = computePlanAnnualSavings("pro");
    const maxFreeLinks = FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS;

    // Exact Free tier & product counts
    expect(content).toContain(`${FREE_LINK_LIMIT} base links`);
    expect(content).toContain(`up to ${MAX_REFERRAL_BONUS_LINKS} bonus link slots`);
    expect(content).toContain(`up to ${maxFreeLinks} links total`);
    expect(content).toContain(`${BUILT_IN_THEMES.length} built-in dark themes`);
    expect(content).toContain(`${LINK_TEMPLATES.length} one-click link templates`);
    expect(content).toContain("Clerk Billing");
    expect(content).toContain(`${proSavings.annualSavingsDisplay}/yr`);
    expect(content).toContain(`${proSavings.savingsPercent}% off`);

    // Every paid tier annual & monthly price from PLAN_CATALOG is represented verbatim
    for (const key of PAID_PLAN_ORDER) {
      const plan = PLAN_CATALOG[key];
      expect(content).toContain(plan.name);
      expect(content).toContain(plan.price.annual);
      expect(content).toContain(plan.price.month);
    }

    // Every dollar token in public/llms.txt must belong strictly to the live catalog allowlist
    const allowedDollars = new Set<string>([
      "$0",
      proSavings.annualSavingsDisplay,
      ...PAID_PLAN_ORDER.flatMap((key) => [
        `$${PLAN_CATALOG[key].annualMonthlyPrice.toFixed(2)}`,
        `$${PLAN_CATALOG[key].monthlyPrice.toFixed(2)}`,
      ]),
    ]);

    for (const match of content.matchAll(/\$[0-9]+(?:\.[0-9]+)?/g)) {
      expect(
        allowedDollars.has(match[0]),
        `public/llms.txt contains non-catalog dollar figure ${match[0]}`,
      ).toBe(true);
    }
    expect(content).not.toContain("$12");

    // Zero unshipped claims, revenue/WRR leaks, internal identifiers, secrets, PII, or excluded clients
    const forbiddenSubstrings = [
      "Google Calendar",
      "direct Stripe appointment",
      "Payment processing",
      "one-click full-page template cloning",
      "real-time push notifications",
      "drag-and-drop section reordering",
      "WRR",
      "25 Pro subscribers",
      "cplan_",
      ".convex.cloud",
      "pk_live_",
      "pk_test_",
      "sk_live_",
      "sk_test_",
      "whsec_",
      "phc_",
      "jennings",
      "mack's shack",
      "macks shack",
      "king's roofing",
      "kings roofing",
      "monarch",
      "wnc history tours",
    ];
    const lowerContent = content.toLowerCase();
    for (const forbidden of forbiddenSubstrings) {
      expect(lowerContent, `public/llms.txt must not contain "${forbidden}"`).not.toContain(
        forbidden.toLowerCase(),
      );
    }

    // Zero email addresses or US phone numbers
    expect(content).not.toMatch(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(content).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
  });

  test("lib/llms-headers.ts defines bounded text/plain nosniff headers and next.config.ts wires headers() cleanly", async () => {
    const headerRules = getStaticRouteHeaders();
    expect(headerRules).toHaveLength(1);
    expect(headerRules[0]?.source).toBe(LLMS_TXT_PATH);
    expect(headerRules[0]?.headers).toEqual([
      { key: "Content-Type", value: "text/plain; charset=utf-8" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Cache-Control", value: LLMS_TXT_CACHE_CONTROL },
    ]);

    const cacheControl = LLMS_TXT_CACHE_CONTROL;
    expect(cacheControl).toContain("public");
    expect(cacheControl).toContain("max-age=3600");
    expect(cacheControl).toContain("s-maxage=3600");
    expect(cacheControl).toContain("stale-while-revalidate=86400");
    expect(cacheControl).not.toContain("immutable");
    expect(cacheControl).not.toContain("31536000");

    // Mutating returned array/objects must not corrupt module constants
    headerRules[0]!.headers[0]!.value = "text/html";
    expect(LLMS_TXT_HEADERS[0].value).toBe("text/plain; charset=utf-8");
    expect(getStaticRouteHeaders()[0]!.headers[0]!.value).toBe("text/plain; charset=utf-8");

    // Pure zero-dependency header module & clean next.config.ts wiring (no Sentry load needed in tests)
    const headersSrc = await Bun.file(`${rootDir}/lib/llms-headers.ts`).text();
    expect(headersSrc).not.toContain("@/");
    expect(headersSrc).not.toMatch(/from ["'](?:react|next|convex|posthog|@sentry)/);

    const nextConfigSrc = await Bun.file(`${rootDir}/next.config.ts`).text();
    expect(nextConfigSrc).toContain('from "./lib/llms-headers"');
    expect(nextConfigSrc).toContain("async headers()");
    expect(nextConfigSrc).toContain("return getStaticRouteHeaders();");
    expect(nextConfigSrc).toContain("withSentryConfig(nextConfig");
  });
});
