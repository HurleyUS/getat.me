import { describe, expect, test } from "bun:test";
import plans from "../.config/plans";
import { PAID_PLAN_ORDER, PLAN_CATALOG, formatPlanPriceSummary } from "../lib/plans";
import {
  buildOrganizationWebsiteJsonLd,
  buildSoftwareApplicationJsonLd,
  serializeJsonLd,
} from "../lib/structured-data";

const rootDir = `${import.meta.dir}/..`;

describe("pricing and tier consistency across config, JSON-LD, marketing, and comparison blogs", () => {
  test("PLAN_CATALOG, Organization/WebSite JSON-LD, and SoftwareApplication JSON-LD derive exact prices from .config/plans.ts", () => {
    expect(PLAN_CATALOG.premium.id).toBe(plans.premium.id);
    expect(PLAN_CATALOG.pro.id).toBe(plans.pro.id);
    expect(PLAN_CATALOG.promax.id).toBe(plans.promax.id);
    expect(formatPlanPriceSummary("pro")).toBe(
      `${plans.pro.price.annual} billed annually (${plans.pro.price.month} monthly)`,
    );

    const orgLd = buildOrganizationWebsiteJsonLd();
    expect(orgLd["@graph"]).toHaveLength(2);
    expect(orgLd["@graph"][0]["@type"]).toBe("Organization");
    expect(orgLd["@graph"][1]["@type"]).toBe("WebSite");

    const jsonLd = buildSoftwareApplicationJsonLd();
    const expectedMaxMonthly = Math.max(
      ...PAID_PLAN_ORDER.map((k) => PLAN_CATALOG[k].monthlyPrice),
    ).toFixed(2);
    expect(jsonLd.offers.lowPrice).toBe("0");
    expect(jsonLd.offers.highPrice).toBe(expectedMaxMonthly);
    expect(jsonLd.offers.offerCount).toBe(4);
    expect(jsonLd.offers.offers).toHaveLength(4);

    // Verify every nested paid Offer and its annual/monthly UnitPriceSpecification match PLAN_CATALOG
    const [freeOffer, ...paidOffers] = jsonLd.offers.offers;
    expect(freeOffer.price).toBe("0");
    for (let i = 0; i < PAID_PLAN_ORDER.length; i++) {
      const plan = PLAN_CATALOG[PAID_PLAN_ORDER[i]];
      const offer = paidOffers[i] as {
        name: string;
        price: string;
        priceSpecification: Array<{ price: string; billingDuration: number }>;
      };
      expect(offer.name).toBe(`GetAt.Me ${plan.name}`);
      expect(offer.price).toBe(plan.annualMonthlyPrice.toFixed(2));
      expect(offer.priceSpecification).toHaveLength(2);
      expect(offer.priceSpecification[0].price).toBe(plan.annualMonthlyPrice.toFixed(2));
      expect(offer.priceSpecification[0].billingDuration).toBe(12);
      expect(offer.priceSpecification[1].price).toBe(plan.monthlyPrice.toFixed(2));
      expect(offer.priceSpecification[1].billingDuration).toBe(1);
    }

    const serialized = serializeJsonLd({ test: "</script>\u2028\u2029" });
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
    expect(serialized).toContain("\\u2028");
    expect(serialized).toContain("\\u2029");
  });

  test("comparison blog posts derive prices from @/config/plans and contain no stale prices, defunct Koji, or unshipped claims", async () => {
    const alternatives = await Bun.file(
      `${rootDir}/app/blog/best-link-in-bio-alternatives-2026/page.tsx`,
    ).text();
    expect(alternatives).toContain('from "@/config/plans"');
    expect(alternatives).toContain("plans.premium.price.annual");
    expect(alternatives).toContain("plans.pro.price.annual");
    expect(alternatives).toContain("plans.promax.price.annual");
    expect(alternatives).not.toContain("$5/mo Pro");
    expect(alternatives).not.toContain("$15/mo Business");
    expect(alternatives).not.toContain("5. Koji");
    expect(alternatives).not.toContain("direct Stripe appointment payments");
    expect(alternatives).toContain("buildRouteOgImage");
    expect(alternatives).toContain("/pricing?source=blog_alternatives_2026");

    const linktree = await Bun.file(`${rootDir}/app/blog/linktree-vs-getat-me/page.tsx`).text();
    expect(linktree).toContain('from "@/config/plans"');
    expect(linktree).toContain("plans.pro.price.annual");
    expect(linktree).not.toContain("All plans");
    expect(linktree).not.toContain("locks behind their $24/mo Premium plan — bookings");
    expect(linktree).not.toContain("direct Stripe appointment payments");
    expect(linktree).toContain("buildRouteOgImage");
    expect(linktree).toContain("/pricing?source=blog_linktree_vs_getatme");

    const consultants = await Bun.file(
      `${rootDir}/app/blog/link-in-bio-for-consultants/page.tsx`,
    ).text();
    expect(consultants).toContain('from "@/config/plans"');
    expect(consultants).toContain("plans.pro.price.annual");
    expect(consultants).toContain("plans.promax.price.annual");
    expect(consultants).not.toContain("Connect Stripe to charge for appointments");
    expect(consultants).toContain("buildRouteOgImage");
    expect(consultants).toContain("/pricing?source=blog_consultants");
  });

  test("homepage, pricing, FAQ, and booking widget stay aligned with real plan tiers", async () => {
    const home = await Bun.file(`${rootDir}/app/page.tsx`).text();
    expect(home).not.toContain('highPrice: "29"');
    expect(home).not.toContain('offerCount: "3"');
    expect(home).toContain("buildSoftwareApplicationJsonLd");

    const pricing = await Bun.file(`${rootDir}/app/pricing/page.tsx`).text();
    expect(pricing).toContain("buildSoftwareApplicationJsonLd");
    expect(pricing).toContain("PLAN_CATALOG");
    expect(pricing).toContain("buildRouteOgImage");
    expect(pricing).toContain("Compare All Plans");
    expect(pricing).not.toContain("@clerk/nextjs");
    expect(pricing).not.toMatch(/price\.month\}\s+mo\b/);

    const faq = await Bun.file(`${rootDir}/app/faq/page.tsx`).text();
    expect(faq).not.toContain("available on all paid plans");
    expect(faq).not.toContain("sync with your Google Calendar");
    expect(faq).toContain("ProMax plan");
    expect(faq).toContain("buildRouteOgImage");

    const bookingWidget = await Bun.file(
      `${rootDir}/components/features/booking-widget.tsx`,
    ).text();
    expect(bookingWidget).toContain('requiredPlan="promax"');
    expect(bookingWidget).not.toContain('requiredPlan="pro"');
  });
});
