import {
  computePlanAnnualSavings,
  formatCentsUsd,
  type PlanAnnualSavingsSummary,
} from "../plan-fit-estimator";
import { PLAN_CATALOG, type PlanPeriod } from "../plans";

export const USE_CASE_PRO_PREVIEW_SLUGS = [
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

export type UseCaseProPreviewSlug = (typeof USE_CASE_PRO_PREVIEW_SLUGS)[number];

export const USE_CASE_PRO_PREVIEW_MODES = ["combined", "booking", "reviews"] as const;
export type UseCaseProPreviewMode = (typeof USE_CASE_PRO_PREVIEW_MODES)[number];

export const USE_CASE_PRO_PREVIEW_ACTIONS = [
  "mode_selected",
  "billing_toggled",
  "volume_adjusted",
  "slot_selected",
] as const;
export type UseCaseProPreviewAction = (typeof USE_CASE_PRO_PREVIEW_ACTIONS)[number];

export const USE_CASE_PRO_PREVIEW_CTA_ACTIONS = [
  "cta_register",
  "cta_stack_calculator",
  "cta_plan_fit",
  "cta_dashboard",
] as const;
export type UseCaseProPreviewCtaAction = (typeof USE_CASE_PRO_PREVIEW_CTA_ACTIONS)[number];

export const USE_CASE_PREVIEW_VOLUME_STEPS = [2, 4, 8, 12, 20, 30] as const;
export type UseCasePreviewVolumeStep = (typeof USE_CASE_PREVIEW_VOLUME_STEPS)[number];

export const DEFAULT_USE_CASE_VOLUME_INDEX = 2; // 8 illustrative monthly inquiries/bookings

export const USE_CASE_PREVIEW_VOLUME_TIERS = ["low", "medium", "high"] as const;
export type UseCasePreviewVolumeTier = (typeof USE_CASE_PREVIEW_VOLUME_TIERS)[number];

export const USE_CASE_PREVIEW_SLOTS = ["Tue · 10:00 AM", "Wed · 1:30 PM", "Thu · 3:00 PM"] as const;

export const USE_CASE_PRO_PREVIEW_INTERACTED_EVENT = "use_case_pro_preview_interacted" as const;
export const USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT = "use_case_pro_preview_cta_clicked" as const;

export const USE_CASE_PRO_PREVIEW_MODE_TABS: readonly {
  readonly id: UseCaseProPreviewMode;
  readonly label: string;
}[] = [
  { id: "combined", label: "Combined" },
  { id: "booking", label: "Booking" },
  { id: "reviews", label: "Reviews" },
] as const;

export interface UseCaseProPreviewProfile {
  readonly slug: UseCaseProPreviewSlug;
  readonly audienceLabel: string;
  readonly sampleHandle: string;
  readonly sampleCustomDomain: string;
  readonly bookingHeading: string;
  readonly bookingSubline: string;
  readonly reviewRatingLabel: string;
  readonly reviewCountLabel: string;
  readonly reviewQuote: string;
  readonly reviewAttribution: string;
  readonly inquiryUnitSingular: string;
  readonly inquiryUnitPlural: string;
  readonly trustSignalNote: string;
}

const USE_CASE_PRO_PREVIEW_PROFILES: Readonly<
  Record<UseCaseProPreviewSlug, UseCaseProPreviewProfile>
> = {
  consultants: {
    slug: "consultants",
    audienceLabel: "Consultants",
    sampleHandle: "getat.me/sample_advisor",
    sampleCustomDomain: "advisory-hub.example",
    bookingHeading: "30-Min Discovery Call Request",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "14 sample reviews",
    reviewQuote:
      "Reviewed the case studies and booked a 30-min discovery call from LinkedIn in under a minute.",
    reviewAttribution: "Sample Operations Lead · Illustrative review",
    inquiryUnitSingular: "discovery call",
    inquiryUnitPlural: "discovery calls",
    trustSignalNote:
      "Pairs native discovery-call booking with client reviews, referrals, live chat & concierge custom domain.",
  },
  coaches: {
    slug: "coaches",
    audienceLabel: "Coaches & Advisors",
    sampleHandle: "getat.me/sample_coach",
    sampleCustomDomain: "coaching-hub.example",
    bookingHeading: "30-Min Intro Coaching Session",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "18 sample reviews",
    reviewQuote:
      "Read client outcomes on the bio page and grabbed a Tuesday intro slot without DM tag.",
    reviewAttribution: "Sample Coaching Client · Illustrative review",
    inquiryUnitSingular: "intro session",
    inquiryUnitPlural: "intro sessions",
    trustSignalNote:
      "Lets followers read coaching testimonials, ask quick questions in live chat & request an intro call.",
  },
  freelancers: {
    slug: "freelancers",
    audienceLabel: "Freelancers & Creatives",
    sampleHandle: "getat.me/sample_studio",
    sampleCustomDomain: "portfolio-hub.example",
    bookingHeading: "30-Min Project Scoping Call",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "12 sample reviews",
    reviewQuote:
      "Clicked from portfolio work straight into a scoping slot and got a fast reply in live chat.",
    reviewAttribution: "Sample Product Founder · Illustrative review",
    inquiryUnitSingular: "scoping call",
    inquiryUnitPlural: "scoping calls",
    trustSignalNote:
      "Turns portfolio visitors into booked scoping calls backed by client ratings, live chat & 30-day analytics.",
  },
  creators: {
    slug: "creators",
    audienceLabel: "Creators & Influencers",
    sampleHandle: "getat.me/sample_creator",
    sampleCustomDomain: "creator-hub.example",
    bookingHeading: "30-Min Brand & Collab Call",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "16 sample reviews",
    reviewQuote:
      "Checked the media kit links, saw partner feedback, and booked a collab call in one click.",
    reviewAttribution: "Sample Brand Partner · Illustrative review",
    inquiryUnitSingular: "collab call",
    inquiryUnitPlural: "collab calls",
    trustSignalNote:
      "Combines 30-day click analytics, partner reviews, live messaging & sponsor booking on your custom domain.",
  },
  "local-businesses": {
    slug: "local-businesses",
    audienceLabel: "Local & Service Businesses",
    sampleHandle: "getat.me/sample_local",
    sampleCustomDomain: "local-shop.example",
    bookingHeading: "30-Min Local Appointment Request",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "4.9 / 5",
    reviewCountLabel: "22 sample reviews",
    reviewQuote:
      "Scanned the counter QR code, read local ratings, and requested a weekday slot in seconds.",
    reviewAttribution: "Sample Local Customer · Illustrative review",
    inquiryUnitSingular: "appointment",
    inquiryUnitPlural: "appointments",
    trustSignalNote:
      "Connects QR scans and Instagram bios directly to local ratings, live Q&A chat & native appointment intake.",
  },
  "musicians-and-artists": {
    slug: "musicians-and-artists",
    audienceLabel: "Musicians & Artists",
    sampleHandle: "getat.me/sample_artist",
    sampleCustomDomain: "artist-epk.example",
    bookingHeading: "30-Min Gig & Promoter Call",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "11 sample reviews",
    reviewQuote:
      "Streamed tracks from the EPK links and sent a venue booking request from the same page.",
    reviewAttribution: "Sample Venue Booker · Illustrative review",
    inquiryUnitSingular: "booking inquiry",
    inquiryUnitPlural: "booking inquiries",
    trustSignalNote:
      "Pairs streaming EPK links and 30-day click trends with venue reviews, live chat & promoter booking requests.",
  },
  "podcasters-and-newsletter-writers": {
    slug: "podcasters-and-newsletter-writers",
    audienceLabel: "Podcasters & Writers",
    sampleHandle: "getat.me/sample_show",
    sampleCustomDomain: "show-hub.example",
    bookingHeading: "30-Min Sponsor & Guest Intro",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "15 sample reviews",
    reviewQuote:
      "Found the latest episode, read listener reviews, and booked a guest prep call on one hub.",
    reviewAttribution: "Sample Podcast Guest · Illustrative review",
    inquiryUnitSingular: "sponsor/guest call",
    inquiryUnitPlural: "sponsor & guest calls",
    trustSignalNote:
      "Unites episode links, 30-day click trends, listener/sponsor reviews & guest booking on your show domain.",
  },
  "beauty-and-grooming-pros": {
    slug: "beauty-and-grooming-pros",
    audienceLabel: "Beauty & Grooming Pros",
    sampleHandle: "getat.me/sample_beauty",
    sampleCustomDomain: "beauty-booking.example",
    bookingHeading: "30-Min Chair or Consult Slot",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "24 sample reviews",
    reviewQuote:
      "Scanned the mirror QR card, read client ratings, and booked a consult slot in seconds.",
    reviewAttribution: "Sample Salon Client · Illustrative review",
    inquiryUnitSingular: "client booking",
    inquiryUnitPlural: "client bookings",
    trustSignalNote:
      "Pairs station QR cards and menus with native 30-min bookings, star ratings, live chat & custom domain.",
  },
  "event-and-wedding-pros": {
    slug: "event-and-wedding-pros",
    audienceLabel: "Event & Wedding Pros",
    sampleHandle: "getat.me/sample_events",
    sampleCustomDomain: "event-booking.example",
    bookingHeading: "30-Min Event Consult Request",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "19 sample reviews",
    reviewQuote:
      "Browsed the seasonal lookbook, checked past couple reviews, and booked a consult slot fast.",
    reviewAttribution: "Sample Wedding Client · Illustrative review",
    inquiryUnitSingular: "event consult",
    inquiryUnitPlural: "event consults",
    trustSignalNote:
      "Pairs expo QR cards and portfolios with 30-min consults, star ratings, partner referrals & domain.",
  },
  "fitness-and-wellness-coaches": {
    slug: "fitness-and-wellness-coaches",
    audienceLabel: "Fitness & Wellness Pros",
    sampleHandle: "getat.me/sample_fitpro",
    sampleCustomDomain: "fit-wellness.example",
    bookingHeading: "30-Min Fitness & Wellness Intro",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "21 sample reviews",
    reviewQuote:
      "Scanned the studio QR card, read client results, and booked a 30-min intro call fast.",
    reviewAttribution: "Sample Wellness Client · Illustrative review",
    inquiryUnitSingular: "intro consult",
    inquiryUnitPlural: "intro consults",
    trustSignalNote:
      "Pairs gym QR cards and menus with 30-min intro calls, star ratings, partner referrals & domain.",
  },
  "home-and-design-pros": {
    slug: "home-and-design-pros",
    audienceLabel: "Home & Design Pros",
    sampleHandle: "getat.me/sample_home",
    sampleCustomDomain: "home-design.example",
    bookingHeading: "30-Min Project & Staging Call",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "20 sample reviews",
    reviewQuote:
      "Scanned the open-house QR card, browsed room reveals, and booked a staging call fast.",
    reviewAttribution: "Sample Homeowner · Illustrative review",
    inquiryUnitSingular: "project consult",
    inquiryUnitPlural: "project consults",
    trustSignalNote:
      "Pairs open-house QR cards & lookbooks with 30-min consults, star ratings, partner referrals & domain.",
  },
  "educators-and-tutors": {
    slug: "educators-and-tutors",
    audienceLabel: "Educators & Tutors",
    sampleHandle: "getat.me/sample_tutor",
    sampleCustomDomain: "educators-tutors.example",
    bookingHeading: "30-Min Trial Lesson Intro",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "20 sample reviews",
    reviewQuote:
      "Scanned the recital QR card, browsed lesson info, and booked a 30-min trial slot fast.",
    reviewAttribution: "Sample Music Parent · Illustrative review",
    inquiryUnitSingular: "trial lesson",
    inquiryUnitPlural: "trial lessons",
    trustSignalNote:
      "Pairs recital & studio QR cards with 30-min trial intros, star ratings, parent referrals & domain.",
  },
  "pet-and-animal-pros": {
    slug: "pet-and-animal-pros",
    audienceLabel: "Pet & Animal Pros",
    sampleHandle: "getat.me/sample_petpro",
    sampleCustomDomain: "pet-care-pros.example",
    bookingHeading: "30-Min Groom & Train Intro",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "22 sample reviews",
    reviewQuote:
      "Scanned the grooming van QR, checked coat care info, and booked a 30-min intro fast.",
    reviewAttribution: "Sample Pet Parent · Illustrative review",
    inquiryUnitSingular: "pet intro",
    inquiryUnitPlural: "pet intros",
    trustSignalNote:
      "Pairs van & kennel QR cards with 30-min intros, star ratings, local vet/pro referrals & domain.",
  },
  "auto-and-mobile-pros": {
    slug: "auto-and-mobile-pros",
    audienceLabel: "Auto & Mobile Pros",
    sampleHandle: "getat.me/sample_detail",
    sampleCustomDomain: "auto-pros.example",
    bookingHeading: "30-Min Ceramic & Detail Consult",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "21 sample reviews",
    reviewQuote:
      "Scanned the rig QR decal, checked water/power info, and booked a ceramic consult fast.",
    reviewAttribution: "Sample Car Owner · Illustrative review",
    inquiryUnitSingular: "detail consult",
    inquiryUnitPlural: "detail consults",
    trustSignalNote:
      "Pairs rig QR decals & package menus with 30-min consults, star ratings, partner referrals & domain.",
  },
  "trades-and-home-service-pros": {
    slug: "trades-and-home-service-pros",
    audienceLabel: "Trades & Home Service Pros",
    sampleHandle: "getat.me/sample_trades",
    sampleCustomDomain: "trades-pros.example",
    bookingHeading: "30-Min Home Estimate Consult",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "23 sample reviews",
    reviewQuote:
      "Scanned the yard-sign QR, sent deck wash photos, and booked a 30-min estimate call fast.",
    reviewAttribution: "Sample Homeowner · Illustrative review",
    inquiryUnitSingular: "estimate call",
    inquiryUnitPlural: "estimate calls",
    trustSignalNote:
      "Pairs truck & yard-sign QR codes with 30-min estimates, star ratings, local pro referrals & domain.",
  },
  "lawn-care-and-landscaping-pros": {
    slug: "lawn-care-and-landscaping-pros",
    audienceLabel: "Lawn & Landscaping Pros",
    sampleHandle: "getat.me/sample_lawn",
    sampleCustomDomain: "lawn-pros.example",
    bookingHeading: "30-Min Yard Quote Consult",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "24 sample reviews",
    reviewQuote:
      "Scanned the yard-sign QR, sent lawn photos, and booked a 30-min quote consult fast.",
    reviewAttribution: "Sample Homeowner · Illustrative review",
    inquiryUnitSingular: "yard quote",
    inquiryUnitPlural: "yard quotes",
    trustSignalNote:
      "Pairs truck, door-hanger & yard-sign QR codes with 30-min consults, star ratings, referrals & domain.",
  },
  "cleaning-and-home-organization-pros": {
    slug: "cleaning-and-home-organization-pros",
    audienceLabel: "Cleaning & Organizing Pros",
    sampleHandle: "getat.me/sample_clean",
    sampleCustomDomain: "sparkle-clean.example",
    bookingHeading: "30-Min Cleaning Walkthrough",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "25 sample reviews",
    reviewQuote:
      "Scanned the fridge-magnet QR, shared bed/bath details, and booked a walkthrough fast.",
    reviewAttribution: "Sample Homeowner · Illustrative review",
    inquiryUnitSingular: "cleaning quote",
    inquiryUnitPlural: "cleaning quotes",
    trustSignalNote:
      "Pairs magnet, door-hanger & invoice QR codes with 30-min walkthroughs, ratings, referrals & domain.",
  },
  "home-maintenance-and-recurring-service-pros": {
    slug: "home-maintenance-and-recurring-service-pros",
    audienceLabel: "Home Maintenance Pros",
    sampleHandle: "getat.me/sample_care",
    sampleCustomDomain: "home-care-pro.example",
    bookingHeading: "30-Min Home Service Consult",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "26 sample reviews",
    reviewQuote: "Scanned the magnet QR, checked seasonal plans, and booked a 30-min consult fast.",
    reviewAttribution: "Sample Homeowner · Illustrative review",
    inquiryUnitSingular: "service consult",
    inquiryUnitPlural: "service consults",
    trustSignalNote:
      "Pairs van, magnet & invoice QR codes with 30-min consults, ratings, referrals & domain.",
  },
  "mobile-and-field-service-pros": {
    slug: "mobile-and-field-service-pros",
    audienceLabel: "Mobile & Field Pros",
    sampleHandle: "getat.me/sample_field",
    sampleCustomDomain: "field-route.example",
    bookingHeading: "30-Min Field Service Consult",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "27 sample reviews",
    reviewQuote:
      "Scanned the truck-decal QR, checked service coverage, and booked a 30-min consult fast.",
    reviewAttribution: "Sample Homeowner · Illustrative review",
    inquiryUnitSingular: "field consult",
    inquiryUnitPlural: "field consults",
    trustSignalNote:
      "Pairs truck, gate-hanger & invoice QR codes with 30-min consults, ratings, referrals & domain.",
  },
  "moving-hauling-and-delivery-pros": {
    slug: "moving-hauling-and-delivery-pros",
    audienceLabel: "Moving & Hauling Pros",
    sampleHandle: "getat.me/sample_hauler",
    sampleCustomDomain: "local-haul-pro.example",
    bookingHeading: "30-Min Move & Haul Quote Call",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "28 sample reviews",
    reviewQuote:
      "Scanned the box-truck QR, shared room counts, and booked a 30-min walk-through fast.",
    reviewAttribution: "Sample Homeowner · Illustrative review",
    inquiryUnitSingular: "move quote",
    inquiryUnitPlural: "move quotes",
    trustSignalNote:
      "Pairs truck, yard-sign & invoice QR codes with 30-min quotes, ratings, referrals & domain.",
  },
  "notaries-and-mobile-signing-pros": {
    slug: "notaries-and-mobile-signing-pros",
    audienceLabel: "Notaries & Signing Pros",
    sampleHandle: "getat.me/sample_notary",
    sampleCustomDomain: "mobile-notary.example",
    bookingHeading: "30-Min Signing Window Request",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "29 sample reviews",
    reviewQuote:
      "Scanned the closing-folder QR, checked commission links, and booked a signing slot fast.",
    reviewAttribution: "Sample Escrow Officer · Illustrative review",
    inquiryUnitSingular: "signing slot",
    inquiryUnitPlural: "signing slots",
    trustSignalNote:
      "Pairs business-card, folder & invoice QR codes with 30-min slots, ratings, referrals & domain.",
  },
  "bookkeepers-and-tax-pros": {
    slug: "bookkeepers-and-tax-pros",
    audienceLabel: "Bookkeepers & Tax Pros",
    sampleHandle: "getat.me/sample_taxpro",
    sampleCustomDomain: "clearbooks-tax.example",
    bookingHeading: "30-Min Tax & Books Consult",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "26 sample reviews",
    reviewQuote: "Scanned the folder QR, checked PTIN links, and booked a 30-min consult fast.",
    reviewAttribution: "Sample Business Owner · Illustrative review",
    inquiryUnitSingular: "tax consult",
    inquiryUnitPlural: "tax consults",
    trustSignalNote:
      "Pairs card, email & folder QR codes with 30-min consults, ratings, referrals & domain.",
  },
  "insurance-and-financial-pros": {
    slug: "insurance-and-financial-pros",
    audienceLabel: "Insurance & Financial Pros",
    sampleHandle: "getat.me/sample_inspro",
    sampleCustomDomain: "harborview-ins.example",
    bookingHeading: "30-Min Policy & Advisory Call",
    bookingSubline: "Default Mon–Fri 9:00 AM–5:00 PM · Owner .ics calendar export",
    reviewRatingLabel: "5.0 / 5",
    reviewCountLabel: "24 sample reviews",
    reviewQuote:
      "Scanned the folder QR, checked NIPR & FINRA links, and booked a 30-min intro fast.",
    reviewAttribution: "Sample Advisory Client · Illustrative review",
    inquiryUnitSingular: "policy review",
    inquiryUnitPlural: "policy reviews",
    trustSignalNote:
      "Pairs card, email & folder QR codes with 30-min consults, ratings, referrals & domain.",
  },
};

const USE_CASE_PRO_PREVIEW_PROFILE_BY_SLUG: ReadonlyMap<string, UseCaseProPreviewProfile> = new Map(
  Object.entries(USE_CASE_PRO_PREVIEW_PROFILES),
);

export interface UseCaseProPreviewState {
  readonly mode: UseCaseProPreviewMode;
  readonly billingInterval: PlanPeriod;
  readonly volumeIndex: number;
  readonly selectedSlotIndex: number;
}

export const DEFAULT_USE_CASE_PRO_PREVIEW_STATE: UseCaseProPreviewState = {
  mode: "combined",
  billingInterval: "annual",
  volumeIndex: DEFAULT_USE_CASE_VOLUME_INDEX,
  selectedSlotIndex: 0,
};

export interface UseCaseProPreviewEvaluation {
  readonly profile: UseCaseProPreviewProfile;
  readonly mode: UseCaseProPreviewMode;
  readonly billingInterval: PlanPeriod;
  readonly volumeIndex: number;
  readonly monthlyVolume: UseCasePreviewVolumeStep;
  readonly annualVolume: number;
  readonly volumeTier: UseCasePreviewVolumeTier;
  readonly selectedSlotIndex: number;
  readonly selectedSlotLabel: string;
  readonly proPlanName: string;
  readonly activePriceDisplay: string;
  readonly alternatePriceDisplay: string;
  readonly activeMonthlyCents: number;
  readonly activeAnnualTotalDisplay: string;
  readonly proSavings: PlanAnnualSavingsSummary;
  readonly costPerInquiryCents: number;
  readonly costPerInquiryDisplay: string;
  readonly annualToggleLabel: string;
  readonly cadenceDetailText: string;
  readonly valueSummaryHeadline: string;
  readonly valueSummaryBody: string;
}

/**
 * Resolves the tailored illustrative sample profile for any of the 23 use-case slugs.
 * Uses a `ReadonlyMap` lookup so prototype keys (`__proto__`, `constructor`, `toString`)
 * safely fall back to the default `consultants` profile.
 */
export function getUseCaseProPreviewProfile(slug: UseCaseProPreviewSlug): UseCaseProPreviewProfile {
  return (
    USE_CASE_PRO_PREVIEW_PROFILE_BY_SLUG.get(slug) ?? USE_CASE_PRO_PREVIEW_PROFILES.consultants
  );
}

/**
 * Clamps a volume-step index strictly into `[0, USE_CASE_PREVIEW_VOLUME_STEPS.length - 1]`,
 * guarding `NaN`, `Infinity`, `-Infinity`, and non-integer inputs cleanly.
 */
export function clampUseCaseVolumeIndex(rawIndex: number): number {
  if (typeof rawIndex !== "number" || !Number.isFinite(rawIndex)) {
    return DEFAULT_USE_CASE_VOLUME_INDEX;
  }
  const rounded = Math.round(rawIndex);
  if (rounded < 0) return 0;
  if (rounded >= USE_CASE_PREVIEW_VOLUME_STEPS.length) {
    return USE_CASE_PREVIEW_VOLUME_STEPS.length - 1;
  }
  return rounded;
}

/**
 * Clamps the sample booking slot index into `[0, USE_CASE_PREVIEW_SLOTS.length - 1]`.
 */
export function clampUseCaseSlotIndex(rawIndex: number): number {
  if (typeof rawIndex !== "number" || !Number.isFinite(rawIndex)) {
    return 0;
  }
  const rounded = Math.round(rawIndex);
  if (rounded < 0) return 0;
  if (rounded >= USE_CASE_PREVIEW_SLOTS.length) {
    return USE_CASE_PREVIEW_SLOTS.length - 1;
  }
  return rounded;
}

/**
 * Maps a bounded monthly inquiry step into a closed zero-PII telemetry tier (`low | medium | high`).
 */
export function resolveUseCaseVolumeTier(
  monthlyVolume: UseCasePreviewVolumeStep,
): UseCasePreviewVolumeTier {
  if (monthlyVolume <= 4) return "low";
  if (monthlyVolume <= 12) return "medium";
  return "high";
}

/**
 * Evaluates the Use-Case Pro Booking & Client-Review preview strictly against `PLAN_CATALOG.pro`
 * and `computePlanAnnualSavings("pro")` using integer-cent math with zero hardcoded dollar values.
 */
export function evaluateUseCaseProPreview(params: {
  readonly useCaseSlug: UseCaseProPreviewSlug;
  readonly mode?: UseCaseProPreviewMode;
  readonly billingInterval?: PlanPeriod;
  readonly volumeIndex?: number;
  readonly selectedSlotIndex?: number;
}): UseCaseProPreviewEvaluation {
  const profile = getUseCaseProPreviewProfile(params.useCaseSlug);
  const mode: UseCaseProPreviewMode =
    params.mode === "booking" || params.mode === "reviews" ? params.mode : "combined";
  const billingInterval: PlanPeriod = params.billingInterval === "month" ? "month" : "annual";

  const volumeIndex = clampUseCaseVolumeIndex(params.volumeIndex ?? DEFAULT_USE_CASE_VOLUME_INDEX);
  const monthlyVolume = USE_CASE_PREVIEW_VOLUME_STEPS[volumeIndex] ?? 8;
  const annualVolume = monthlyVolume * 12;
  const volumeTier = resolveUseCaseVolumeTier(monthlyVolume);

  const selectedSlotIndex = clampUseCaseSlotIndex(params.selectedSlotIndex ?? 0);
  const selectedSlotLabel = USE_CASE_PREVIEW_SLOTS[selectedSlotIndex] ?? USE_CASE_PREVIEW_SLOTS[0];

  const proEntry = PLAN_CATALOG.pro;
  const proSavings = computePlanAnnualSavings("pro");
  const isAnnual = billingInterval === "annual";
  const activePriceDisplay = isAnnual ? proEntry.price.annual : proEntry.price.month;
  const alternatePriceDisplay = isAnnual ? proEntry.price.month : proEntry.price.annual;
  const activeMonthlyCents = isAnnual ? proSavings.annualMonthlyCents : proSavings.monthlyCents;
  const activeAnnualTotalDisplay = isAnnual
    ? proSavings.annualBilledTotalDisplay
    : proSavings.monthlyYearTotalDisplay;

  const costPerInquiryCents = Math.max(1, Math.round(activeMonthlyCents / monthlyVolume));
  const costPerInquiryDisplay = `~${formatCentsUsd(costPerInquiryCents)}`;

  const hasSavings = proSavings.annualSavingsCents > 0;
  const annualToggleLabel = hasSavings ? `Annual (Save ${proSavings.savingsPercent}%)` : "Annual";

  const cadenceDetailText = isAnnual
    ? hasSavings
      ? `${proEntry.name} billed annually (${activeAnnualTotalDisplay}/yr) — saves ${proSavings.annualSavingsDisplay}/yr (${proSavings.savingsPercent}% off monthly).`
      : `${proEntry.name} billed annually (${activeAnnualTotalDisplay}/yr).`
    : hasSavings
      ? `${proEntry.name} billed monthly (${activeAnnualTotalDisplay}/yr) — switch to annual (${proEntry.price.annual}) to save ${proSavings.annualSavingsDisplay}/yr (${proSavings.savingsPercent}% off).`
      : `${proEntry.name} billed monthly (${activeAnnualTotalDisplay}/yr).`;

  const valueSummaryHeadline = `${costPerInquiryDisplay} per ${profile.inquiryUnitSingular} at ${monthlyVolume}/mo`;
  const valueSummaryBody = `Flat-rate ${proEntry.name} (${activePriceDisplay}) across ${annualVolume} illustrative ${profile.inquiryUnitPlural}/yr with zero GetAt.Me booking commissions.`;

  return {
    profile,
    mode,
    billingInterval,
    volumeIndex,
    monthlyVolume,
    annualVolume,
    volumeTier,
    selectedSlotIndex,
    selectedSlotLabel,
    proPlanName: proEntry.name,
    activePriceDisplay,
    alternatePriceDisplay,
    activeMonthlyCents,
    activeAnnualTotalDisplay,
    proSavings,
    costPerInquiryCents,
    costPerInquiryDisplay,
    annualToggleLabel,
    cadenceDetailText,
    valueSummaryHeadline,
    valueSummaryBody,
  };
}

const ANALYTICS_SOURCE_REGEX = /^[a-z0-9_-]{1,64}$/i;

export type UseCaseProPreviewPricingTarget = "stack-savings-calculator" | "plan-fit-estimator";

/**
 * Builds a canonical `/pricing?source=<safeSource>#<hash>` cross-link while preserving
 * SEO source attribution and failing closed to `/pricing#<hash>` on unsafe sources.
 */
export function buildUseCaseProPreviewPricingHref(
  source: string,
  target: UseCaseProPreviewPricingTarget,
): string {
  const hash =
    target === "stack-savings-calculator" ? "stack-savings-calculator" : "plan-fit-estimator";
  if (typeof source !== "string") {
    return `/pricing#${hash}`;
  }
  const trimmed = source.trim().toLowerCase();
  if (!ANALYTICS_SOURCE_REGEX.test(trimmed)) {
    return `/pricing#${hash}`;
  }
  return `/pricing?source=${encodeURIComponent(trimmed)}#${hash}`;
}
