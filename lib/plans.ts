import plans from "../.config/plans";

export const FREE_LINK_LIMIT = 3;

export type PaidPlanKey = keyof typeof plans;
export type PlanTier = "free" | PaidPlanKey;
export type PlanPeriod = keyof typeof plans.pro.price;

/** Strictly matches Clerk's discriminated-union `useAuth().has` signature. */
export type ClerkHasCheck = (params: { plan: string } | { feature: string }) => boolean;

export const PLAN_RANK: Record<PlanTier, number> = {
  free: 0,
  premium: 1,
  pro: 2,
  promax: 3,
};

export const PAID_PLAN_ORDER: readonly PaidPlanKey[] = ["premium", "pro", "promax"];

export const LEGACY_PLAN_IDS = {
  pro: "cplan_34mvyFU9PuD9UMnKRtBd8SKF8Lf",
  promax: "cplan_34mwfWNyDG0w7w1feCVi4tmm6y9",
} as const;

/** Keep historical plan IDs compatible without changing any customer subscriptions. */
export function planFromId(planId: string): PaidPlanKey | undefined {
  if (planId === plans.premium.id) return "premium";
  if (planId === plans.pro.id || planId === LEGACY_PLAN_IDS.pro) return "pro";
  if (planId === plans.promax.id || planId === LEGACY_PLAN_IDS.promax) return "promax";
}

function parseMonthlyPrice(priceLabel: string): number {
  const match = priceLabel.match(/([0-9]+(?:\.[0-9]+)?)/);
  if (!match) {
    throw new Error(`Unable to parse plan price: ${priceLabel}`);
  }
  return Number.parseFloat(match[1]);
}

interface PlanCatalogEntry {
  key: PaidPlanKey;
  id: string;
  name: string;
  slug: string;
  price: {
    annual: string;
    month: string;
  };
  annualMonthlyPrice: number;
  monthlyPrice: number;
  tagline: string;
  recommended?: boolean;
}

export const PLAN_CATALOG: Record<PaidPlanKey, PlanCatalogEntry> = {
  premium: {
    key: "premium",
    id: plans.premium.id,
    name: plans.premium.name,
    slug: plans.premium.slug,
    price: plans.premium.price,
    annualMonthlyPrice: parseMonthlyPrice(plans.premium.price.annual),
    monthlyPrice: parseMonthlyPrice(plans.premium.price.month),
    tagline: "Unlimited links for growing creators.",
  },
  pro: {
    key: "pro",
    id: plans.pro.id,
    name: plans.pro.name,
    slug: plans.pro.slug,
    price: plans.pro.price,
    annualMonthlyPrice: parseMonthlyPrice(plans.pro.price.annual),
    monthlyPrice: parseMonthlyPrice(plans.pro.price.month),
    tagline: "Unlimited links, bookings, analytics, custom domain & live chat.",
    recommended: true,
  },
  promax: {
    key: "promax",
    id: plans.promax.id,
    name: plans.promax.name,
    slug: plans.promax.slug,
    price: plans.promax.price,
    annualMonthlyPrice: parseMonthlyPrice(plans.promax.price.annual),
    monthlyPrice: parseMonthlyPrice(plans.promax.price.month),
    tagline: "Appointment payment settings, custom availability, rich posts & badge applications.",
  },
};

const FEATURE_REQUIRED_PLAN: Record<string, PaidPlanKey> = {
  unlimited_links: "premium",
  booking: "pro",
  analytics: "pro",
  custom_domain: "pro",
  referrals: "pro",
  social_proof: "pro",
  live_messaging: "pro",
  notifications: "pro",
  payments: "promax",
  custom_availability: "promax",
  rich_posts: "promax",
  verified_badge: "promax",
  vetted_badge: "promax",
  referral_commissions: "promax",
};

export function normalizePlanTier(raw?: string | null): PlanTier {
  if (!raw) return "free";
  const normalized = raw.trim().toLowerCase();
  if (normalized === plans.premium.slug || normalized === "premium") return "premium";
  if (normalized === plans.pro.slug || normalized === "pro") return "pro";
  if (normalized === plans.promax.slug || normalized === "promax") return "promax";
  return "free";
}

export function parsePaidPlanKey(raw?: string | null): PaidPlanKey | null {
  const tier = normalizePlanTier(raw);
  return tier === "free" ? null : tier;
}

/**
 * Returns true for any active legacy Stripe subscription indicator — including both
 * mapped tiers (`"premium"`, `"permium"`, `"pro"`, `"promax"`) and an unmapped
 * unexpired legacy Stripe sentinel (`"legacy"`) — while ignoring empty/`"free"` values.
 */
export function hasActiveLegacySubscription(activeLegacyPlan?: string | null): boolean {
  if (!activeLegacyPlan) return false;
  const normalized = activeLegacyPlan.trim().toLowerCase();
  return normalized.length > 0 && normalized !== "free";
}

export function isSafeHttpUrl(raw: unknown): raw is string {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function hasPlanAccess(currentPlan: PlanTier, requiredPlan: PaidPlanKey): boolean {
  return PLAN_RANK[currentPlan] >= PLAN_RANK[requiredPlan];
}

export function hasFeatureAccess(currentPlan: PlanTier, feature: string): boolean {
  const required = FEATURE_REQUIRED_PLAN[feature];
  if (!required) return false;
  return hasPlanAccess(currentPlan, required);
}

export function resolveClerkPlan(has?: ClerkHasCheck | null): PlanTier {
  if (!has) return "free";
  if (has({ plan: plans.promax.slug }) || has({ plan: "promax" })) return "promax";
  if (has({ plan: plans.pro.slug }) || has({ plan: "pro" })) return "pro";
  if (has({ plan: plans.premium.slug }) || has({ plan: "premium" })) return "premium";
  return "free";
}

/**
 * Resolves the signed-in owner's active plan by taking live Clerk `has()` as authoritative
 * for Clerk Billing subscriptions and unioning ONLY with live time-verified unexpired
 * legacy Stripe `activeLegacyPlan` (never raw `users.subscriptionPlan`).
 */
export function resolveEffectivePlan({
  has,
  activeLegacyPlan,
}: {
  has?: ClerkHasCheck | null;
  activeLegacyPlan?: string | null;
}): PlanTier {
  const clerkPlan = resolveClerkPlan(has);
  const legacyPlan = normalizePlanTier(activeLegacyPlan);
  return PLAN_RANK[clerkPlan] >= PLAN_RANK[legacyPlan] ? clerkPlan : legacyPlan;
}

export function hasUnlimitedLinksEntitlement({
  has,
  activeLegacyPlan,
}: {
  has?: ClerkHasCheck | null;
  activeLegacyPlan?: string | null;
}): boolean {
  if (has?.({ feature: "unlimited_links" })) return true;
  return hasPlanAccess(resolveEffectivePlan({ has, activeLegacyPlan }), "premium");
}

/**
 * Production builds dead-code-eliminate the bypass completely; in dev it is strictly opt-in.
 */
export function isPlanGateBypassed(): boolean {
  return (
    process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_BYPASS_PLAN_GATES === "true"
  );
}

export function getPlanNumericPrice(planKey: PaidPlanKey, period: PlanPeriod): number {
  const entry = PLAN_CATALOG[planKey];
  return period === "annual" ? entry.annualMonthlyPrice : entry.monthlyPrice;
}

export function formatPlanPriceSummary(planKey: PaidPlanKey): string {
  const entry = PLAN_CATALOG[planKey];
  return `${entry.price.annual} billed annually (${entry.price.month} monthly)`;
}

export function formatPlanDisplayName(plan: PlanTier): string {
  if (plan === "free") return "Free";
  return PLAN_CATALOG[plan].name;
}

function resolvePaidPlanKeyFromCard(
  classes: readonly string[],
  normalizedTitle: string,
): PaidPlanKey | null {
  const joinedClasses = classes.join(" ");
  if (
    joinedClasses.includes("pricingtablecard__free_user") ||
    joinedClasses.includes("pricingtablecard__free") ||
    normalizedTitle === "free"
  ) {
    return null;
  }

  // Match promax BEFORE pro to avoid substring collisions.
  if (
    classes.some((c) => c.endsWith("__promax")) ||
    normalizedTitle === "promax" ||
    normalizedTitle.includes("promax")
  ) {
    return "promax";
  }
  if (
    classes.some((c) => c.endsWith(`__${plans.premium.slug}`) || c.endsWith("__premium")) ||
    normalizedTitle === "premium" ||
    normalizedTitle === plans.premium.slug
  ) {
    return "premium";
  }
  if (classes.some((c) => c.endsWith("__pro")) || normalizedTitle === "pro") {
    return "pro";
  }
  return null;
}

function resolvePlanPeriodFromCard(
  annualSwitchChecked?: boolean | null,
  periodText?: string | null,
): PlanPeriod {
  if (typeof annualSwitchChecked === "boolean") {
    return annualSwitchChecked ? "annual" : "month";
  }
  const periodLower = (periodText ?? "").toLowerCase();
  if (periodLower.includes("annual") || periodLower.includes("year")) {
    return "annual";
  }
  return periodLower.includes("month") ? "month" : "annual";
}

export function resolvePricingCardSelection(input: {
  classNames: Iterable<string>;
  titleText?: string | null;
  periodText?: string | null;
  annualSwitchChecked?: boolean | null;
  disabled?: boolean;
}): { planKey: PaidPlanKey; planPeriod: PlanPeriod } | null {
  if (input.disabled) return null;

  const classes = Array.from(input.classNames, (c) => c.toLowerCase());
  const normalizedTitle = (input.titleText ?? "").trim().toLowerCase();
  const planKey = resolvePaidPlanKeyFromCard(classes, normalizedTitle);
  if (!planKey) return null;

  return {
    planKey,
    planPeriod: resolvePlanPeriodFromCard(input.annualSwitchChecked, input.periodText),
  };
}

const DOMAIN_HOSTNAME_REGEX =
  /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

export function validateCustomDomain(
  raw: string,
): { valid: true; normalized: string } | { valid: false; error: string } {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) {
    return { valid: false, error: "Enter a domain name such as yourname.com." };
  }

  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return { valid: false, error: "Enter a valid domain name such as yourname.com." };
  }

  const withoutProtocol = trimmed.replace(/^https?:\/\//, "").replace(/\/+$/, "");

  if (
    withoutProtocol.includes("/") ||
    withoutProtocol.includes("?") ||
    withoutProtocol.includes("#") ||
    withoutProtocol.includes(" ") ||
    withoutProtocol.includes("..")
  ) {
    return {
      valid: false,
      error: "Enter a hostname only (for example, yourname.com or links.yourbrand.com).",
    };
  }

  if (!DOMAIN_HOSTNAME_REGEX.test(withoutProtocol)) {
    return {
      valid: false,
      error: "Enter a valid domain name such as yourname.com.",
    };
  }

  if (
    withoutProtocol === "getat.me" ||
    withoutProtocol.endsWith(".getat.me") ||
    withoutProtocol.endsWith(".localhost") ||
    withoutProtocol.endsWith(".local") ||
    withoutProtocol.endsWith(".internal")
  ) {
    return {
      valid: false,
      error: "Enter your own public domain name (not getat.me or a local hostname).",
    };
  }

  return { valid: true, normalized: withoutProtocol };
}

export function buildCustomDomainContactHref(domain: string, handle: string): string {
  const params = new URLSearchParams({
    topic: "custom-domain",
    domain,
    handle,
  });
  return `/contact?${params.toString()}`;
}
