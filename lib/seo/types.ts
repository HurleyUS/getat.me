import type { LinkTemplateId } from "@/lib/link-templates";
import type { PlanTier } from "@/lib/plans";
import type { ThemeSlug } from "@/lib/themes";

export const COMPARISON_SLUGS = [
  "linktree",
  "beacons",
  "stan-store",
  "carrd",
  "bio-link",
  "campsite",
  "taplink",
  "bento",
  "later-linkinbio",
  "shorby",
  "milkshake",
  "koji",
  "hoo-be",
  "lnk-bio",
  "tap-bio",
  "bio-site",
  "snipfeed",
  "pillar",
  "pensight",
  "zaap",
  "komi",
  "solo-to",
  "hopp",
  "direct-me",
  "allmylinks",
  "liinks",
  "flowcode",
  "bitly",
  "uniqode",
  "hihello",
  "popl",
  "blinq",
  "dot-card",
  "linq",
  "mobilo",
] as const;

export type ComparisonSlug = (typeof COMPARISON_SLUGS)[number];

export const USE_CASE_SLUGS = [
  "consultants",
  "coaches",
  "freelancers",
  "creators",
  "local-businesses",
  "musicians-and-artists",
  "podcasters-and-newsletter-writers",
  "beauty-and-grooming-pros",
  "event-and-wedding-pros",
  "fitness-and-wellness-coaches",
  "home-and-design-pros",
  "educators-and-tutors",
  "pet-and-animal-pros",
  "auto-and-mobile-pros",
  "trades-and-home-service-pros",
  "lawn-care-and-landscaping-pros",
  "cleaning-and-home-organization-pros",
  "home-maintenance-and-recurring-service-pros",
  "mobile-and-field-service-pros",
  "moving-hauling-and-delivery-pros",
  "notaries-and-mobile-signing-pros",
  "bookkeepers-and-tax-pros",
  "insurance-and-financial-pros",
] as const;

export type UseCaseSlug = (typeof USE_CASE_SLUGS)[number];

export const TEMPLATE_SLUGS = [
  "consultant-booking-page",
  "creator-media-kit-bio",
  "freelancer-portfolio-hub",
  "musician-artist-epk",
  "coach-discovery-call-bio",
  "local-service-booking-hub",
  "podcast-newsletter-bio",
  "fitness-trainer-booking-bio",
  "photographer-booking-portfolio",
  "real-estate-agent-bio-hub",
  "hair-stylist-salon-booking-bio",
  "tattoo-artist-booking-bio",
  "dj-event-booking-bio",
  "wedding-planner-booking-bio",
  "esthetician-medspa-booking-bio",
  "nail-tech-lash-studio-booking-bio",
  "barber-shop-booking-bio",
  "massage-therapist-wellness-booking-bio",
  "florist-event-design-booking-bio",
  "interior-designer-staging-booking-bio",
  "personal-chef-catering-booking-bio",
  "tutor-music-teacher-booking-bio",
  "pet-groomer-trainer-booking-bio",
  "auto-detailer-mobile-wash-booking-bio",
  "handyman-pressure-washing-booking-bio",
  "lawn-care-landscaping-quote-bio",
  "house-cleaning-maid-service-quote-bio",
  "hvac-plumbing-electrical-service-bio",
  "pool-pest-exterior-service-bio",
  "moving-junk-removal-delivery-bio",
  "notary-mobile-signing-agent-bio",
  "bookkeeper-tax-prep-cpa-bio",
  "insurance-broker-financial-advisor-bio",
] as const;

export type TemplateSlug = (typeof TEMPLATE_SLUGS)[number];

export type BlogSlug =
  | "best-link-in-bio-alternatives-2026"
  | "linktree-vs-getat-me"
  | "link-in-bio-for-consultants";

export interface SeoFaqItem {
  readonly question: string;
  readonly answer: string;
}

export interface SeoComparisonRow {
  readonly feature: string;
  readonly getAtMe: string;
  readonly competitor: string;
}

export interface SeoBasePageData {
  readonly path: string;
  readonly source: string;
  readonly lastModified: string;
  readonly changeFrequency: "weekly" | "monthly";
  readonly priority: number;
  readonly title: string;
  readonly description: string;
  readonly eyebrow: string;
  readonly h1: string;
  readonly lead: string;
  readonly faqs: readonly SeoFaqItem[];
}

export interface CompetitorComparison extends SeoBasePageData {
  readonly slug: ComparisonSlug;
  readonly competitorName: string;
  readonly competitorCategory: string;
  readonly isDiscontinued?: boolean;
  readonly discontinuedDateLabel?: string;
  readonly discontinuedAlternativeHeading?: string;
  readonly shortSummary: string;
  readonly verdictHeadline: string;
  readonly verdictBody: string;
  readonly competitorFreeTier: string;
  readonly competitorPaidSummary: string;
  readonly competitorCustomDomain: string;
  readonly competitorBooking: string;
  readonly pricingDisclaimer: string;
  readonly rows: readonly SeoComparisonRow[];
  readonly chooseCompetitorPoints: readonly string[];
  readonly chooseGetAtMePoints: readonly string[];
  readonly migrationSteps: readonly {
    readonly title: string;
    readonly description: string;
  }[];
  readonly relatedComparisonSlugs: readonly ComparisonSlug[];
  readonly relatedUseCaseSlugs: readonly UseCaseSlug[];
  readonly relatedTemplateSlugs: readonly TemplateSlug[];
  readonly relatedBlogSlugs: readonly BlogSlug[];
}

export interface UseCasePageData extends SeoBasePageData {
  readonly slug: UseCaseSlug;
  readonly audienceName: string;
  readonly shortSummary: string;
  readonly problemStatement: string;
  readonly outcomeHeadline: string;
  readonly outcomeBody: string;
  readonly featureHighlights: readonly {
    readonly title: string;
    readonly description: string;
    readonly tier: PlanTier;
  }[];
  readonly tierMappingRows: readonly {
    readonly capability: string;
    readonly tier: string;
    readonly details: string;
  }[];
  readonly launchSteps: readonly {
    readonly title: string;
    readonly description: string;
  }[];
  readonly relatedComparisonSlugs: readonly ComparisonSlug[];
  readonly relatedUseCaseSlugs: readonly UseCaseSlug[];
  readonly relatedTemplateSlugs: readonly TemplateSlug[];
  readonly relatedBlogSlugs: readonly BlogSlug[];
}

interface TemplateBlueprintBlock {
  readonly title: string;
  readonly description: string;
  readonly tier: PlanTier;
}

export interface TemplatePageData extends SeoBasePageData {
  readonly slug: TemplateSlug;
  readonly shortName: string;
  readonly shortSummary: string;
  readonly bestFor: string;
  readonly primaryTheme: ThemeSlug;
  readonly alternateTheme: ThemeSlug;
  readonly mockHandle: string;
  readonly mockHeadline: string;
  readonly mockBio: string;
  readonly mockLinks: readonly string[];
  readonly mockHighlightPill: string;
  readonly recommendedLinkTemplateIds: readonly LinkTemplateId[];
  readonly blueprintBlocks: readonly TemplateBlueprintBlock[];
  readonly setupSteps: readonly {
    readonly title: string;
    readonly description: string;
  }[];
  readonly relatedComparisonSlugs: readonly ComparisonSlug[];
  readonly relatedUseCaseSlugs: readonly UseCaseSlug[];
  readonly relatedTemplateSlugs: readonly TemplateSlug[];
  readonly relatedBlogSlugs: readonly BlogSlug[];
}

export interface SeoRelatedLinkCard {
  readonly href: string;
  readonly category: string;
  readonly title: string;
  readonly description: string;
}
