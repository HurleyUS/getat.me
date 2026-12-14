import { clampBonusLinkSlots, getEffectiveFreeLinkLimit } from "./invite-referrals";
import { LINK_TEMPLATES, LINK_TEMPLATE_BY_ID, type LinkTemplate } from "./link-templates";
import { FREE_LINK_LIMIT, hasActiveLegacySubscription, type PlanTier } from "./plans";

export const ACTIVATION_EVENTS = {
  onboardingCompleted: "onboarding_completed",
  firstLinkAdded: "first_link_added",
  threeLinksAdded: "three_links_added",
} as const;

export type ActivationLinkMilestoneEvent =
  | typeof ACTIVATION_EVENTS.firstLinkAdded
  | typeof ACTIVATION_EVENTS.threeLinksAdded;

export const ACTIVATION_TARGET_LINK_COUNT = FREE_LINK_LIMIT;

export const ACTIVATION_ENTRY_METHODS = ["manual", "template_modal", "starter_nudge"] as const;
export type ActivationEntryMethod = (typeof ACTIVATION_ENTRY_METHODS)[number];

export const ACTIVATION_STARTER_TEMPLATE_IDS = [
  "website",
  "instagram",
  "linkedin",
  "youtube",
] as const;

const STARTER_BASE_PREFIXES: Readonly<Record<string, string>> = {
  instagram: "instagram.com/",
  linkedin: "linkedin.com/in/",
  youtube: "youtube.com/@",
  tiktok: "tiktok.com/@",
  "x-twitter": "x.com/",
  threads: "threads.net/@",
  facebook: "facebook.com/",
  pinterest: "pinterest.com/",
  snapchat: "snapchat.com/add/",
  reddit: "reddit.com/u/",
  calendly: "calendly.com/",
  venmo: "venmo.com/",
  cashapp: "cash.app/$",
  paypal: "paypal.me/",
  buymeacoffee: "buymeacoffee.com/",
};

const STARTER_MATCH_HOSTS: Readonly<Record<string, readonly string[]>> = {
  instagram: ["instagram.com"],
  linkedin: ["linkedin.com"],
  youtube: ["youtube.com", "youtu.be"],
};

interface FreeActivationEligibilityInput {
  isSignedIn: boolean;
  userId?: string | null;
  effectivePlan: PlanTier;
  isPlanLoaded: boolean;
  isLegacyPlanChecked: boolean;
  activeLegacyPlan?: string | null;
  hasUnlimitedLinks?: boolean;
}

interface LinkActivationMilestoneInput {
  previousLinkCount: number;
  nextLinkCount: number;
}

interface ProfileActivationNudgeInput extends FreeActivationEligibilityInput {
  isOwner: boolean;
  linkCount: number;
  bonusLinkSlots: number;
  approachingLinkState: { readonly kind: string };
  atLinkLimitState: { readonly kind: string };
  proGateState: { readonly kind: string };
  bypassGates?: boolean;
}

interface DashboardActivationNudgeInput extends FreeActivationEligibilityInput {
  isOwner: boolean;
  linkCount: number;
  bonusLinkSlots: number;
  linkLimitState: { readonly kind: string };
  atLinkLimitState: { readonly kind: string };
  proGateState: { readonly kind: string };
  bypassGates?: boolean;
}

export type ProfileActivationNudgeState =
  | { readonly kind: "hidden" }
  | {
      readonly kind: "empty";
      readonly linkCount: 0;
      readonly targetLinks: number;
      readonly remainingLinks: number;
      readonly freeLinkLimit: number;
      readonly showProFeatureLinks: false;
    }
  | {
      readonly kind: "next_step";
      readonly linkCount: number;
      readonly targetLinks: number;
      readonly remainingLinks: number;
      readonly freeLinkLimit: number;
      readonly showProFeatureLinks: boolean;
    };

type DashboardActivationNudgeState =
  | { readonly kind: "hidden" }
  | {
      readonly kind: "active";
      readonly linkCount: number;
      readonly targetLinks: number;
      readonly remainingLinks: number;
      readonly freeLinkLimit: number;
      readonly showProFeatureLinks: boolean;
    };

interface TemplatePrefill {
  readonly anchor: string;
  readonly icon: string;
  readonly hrefValue: string;
  readonly hrefPlaceholder: string;
}

/**
 * Strictly fail-closed check for whether a user belongs to the signed-in Free activation cohort.
 * Excludes signed-out users, loading/unchecked states, paid Clerk tiers, `unlimited_links`
 * feature entitlements, and active (mapped or unmapped) legacy Stripe subscriptions.
 */
export function isFreeActivationEligible(params: FreeActivationEligibilityInput): boolean {
  return Boolean(
    params.isSignedIn &&
      params.userId?.trim() &&
      params.isPlanLoaded &&
      params.isLegacyPlanChecked &&
      params.effectivePlan === "free" &&
      !params.hasUnlimitedLinks &&
      !hasActiveLegacySubscription(params.activeLegacyPlan),
  );
}

/**
 * Resolves which link-count activation milestone(s) were crossed when adding a link.
 * Validates strict non-negative integers and monotonic increase so misconfigured callers fail closed.
 */
export function resolveLinkActivationMilestones(
  params: LinkActivationMilestoneInput,
): ActivationLinkMilestoneEvent[] {
  const { previousLinkCount, nextLinkCount } = params;
  if (
    !Number.isInteger(previousLinkCount) ||
    previousLinkCount < 0 ||
    !Number.isInteger(nextLinkCount) ||
    nextLinkCount <= previousLinkCount
  ) {
    return [];
  }

  const milestones: ActivationLinkMilestoneEvent[] = [];
  if (previousLinkCount === 0 && nextLinkCount >= 1) {
    milestones.push(ACTIVATION_EVENTS.firstLinkAdded);
  }
  if (
    previousLinkCount < ACTIVATION_TARGET_LINK_COUNT &&
    nextLinkCount >= ACTIVATION_TARGET_LINK_COUNT
  ) {
    milestones.push(ACTIVATION_EVENTS.threeLinksAdded);
  }
  return milestones;
}

/**
 * Resolves the profile-page activation nudge state for signed-in Free owners below 3 links.
 * - Never stacks on top of approaching-limit or hard-limit banners (`kind !== "hidden"`).
 * - Keeps the 0-link empty state distraction-free (zero Pro links until Link #1 is live).
 * - Exposes subtle `#bookings` / `#analytics` jump links at 1-2 links strictly when `proGateState`
 *   resolves to `"upsell"` (preserving the fail-closed `activeLegacyPlan` guard).
 */
export function resolveProfileActivationNudgeState(
  params: ProfileActivationNudgeInput,
): ProfileActivationNudgeState {
  if (
    !params.isOwner ||
    params.bypassGates ||
    !isFreeActivationEligible(params) ||
    !Number.isInteger(params.linkCount) ||
    params.linkCount < 0 ||
    params.linkCount >= ACTIVATION_TARGET_LINK_COUNT ||
    params.approachingLinkState.kind !== "hidden" ||
    params.atLinkLimitState.kind !== "hidden"
  ) {
    return { kind: "hidden" };
  }

  const freeLinkLimit = getEffectiveFreeLinkLimit(clampBonusLinkSlots(params.bonusLinkSlots));
  if (params.linkCount === 0) {
    return {
      kind: "empty",
      linkCount: 0,
      targetLinks: ACTIVATION_TARGET_LINK_COUNT,
      remainingLinks: ACTIVATION_TARGET_LINK_COUNT,
      freeLinkLimit,
      showProFeatureLinks: false,
    };
  }

  return {
    kind: "next_step",
    linkCount: params.linkCount,
    targetLinks: ACTIVATION_TARGET_LINK_COUNT,
    remainingLinks: ACTIVATION_TARGET_LINK_COUNT - params.linkCount,
    freeLinkLimit,
    showProFeatureLinks: params.proGateState.kind === "upsell",
  };
}

/**
 * Resolves the dashboard-page activation next-step prompt for signed-in Free owners below 3 links.
 * Fails closed on loading, paid/Premium unlimited-links accounts, and active legacy Stripe accounts,
 * and hides whenever any link-limit alert is active.
 */
export function resolveDashboardActivationNudgeState(
  params: DashboardActivationNudgeInput,
): DashboardActivationNudgeState {
  if (
    !params.isOwner ||
    params.bypassGates ||
    !isFreeActivationEligible(params) ||
    !Number.isInteger(params.linkCount) ||
    params.linkCount < 0 ||
    params.linkCount >= ACTIVATION_TARGET_LINK_COUNT ||
    params.linkLimitState.kind !== "hidden" ||
    params.atLinkLimitState.kind !== "hidden"
  ) {
    return { kind: "hidden" };
  }

  const freeLinkLimit = getEffectiveFreeLinkLimit(clampBonusLinkSlots(params.bonusLinkSlots));
  return {
    kind: "active",
    linkCount: params.linkCount,
    targetLinks: ACTIVATION_TARGET_LINK_COUNT,
    remainingLinks: ACTIVATION_TARGET_LINK_COUNT - params.linkCount,
    freeLinkLimit,
    showProFeatureLinks: params.proGateState.kind === "upsell",
  };
}

/**
 * Strips leading `http://` or `https://` protocol prefixes (including repeated copies)
 * for display inside inputs that render an inline `https://` prefix.
 */
export function stripHttpProtocolForInput(raw: string): string {
  return raw.trim().replace(/^(?:https?:\/\/)+/i, "");
}

/**
 * Returns a clean prefill payload for starter chips and template picker selections:
 * - Handle-based templates prefill only the base prefix (e.g. `instagram.com/`) with caret at end.
 * - Generic URL templates (e.g. `Website`) leave `hrefValue` empty and set a helpful `hrefPlaceholder`.
 */
export function buildTemplatePrefill(template: LinkTemplate): TemplatePrefill {
  const placeholder = stripHttpProtocolForInput(template.urlPlaceholder) || "example.com";
  const basePrefix = STARTER_BASE_PREFIXES[template.id] ?? "";
  return {
    anchor: template.name,
    icon: template.icon,
    hrefValue: basePrefix,
    hrefPlaceholder: placeholder,
  };
}

function normalizeUrlComparisonKey(url: URL): string {
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const path = url.pathname.replace(/\/+$/, "").toLowerCase();
  const search = url.search.toLowerCase();
  return `${host}${path}${search}`;
}

const UNCHANGED_TEMPLATE_PLACEHOLDER_KEYS: ReadonlySet<string> = new Set(
  LINK_TEMPLATES.filter((t) => /^https?:\/\//i.test(t.urlPlaceholder)).flatMap((t) => {
    try {
      return [normalizeUrlComparisonKey(new URL(t.urlPlaceholder))];
    } catch {
      return [];
    }
  }),
);

const BARE_STARTER_PREFIX_KEYS: ReadonlySet<string> = new Set(
  Object.values(STARTER_BASE_PREFIXES).flatMap((prefix) => {
    try {
      return [normalizeUrlComparisonKey(new URL(`https://${prefix}`))];
    } catch {
      return [];
    }
  }),
);

/**
 * Validates and normalizes a user-entered link URL for `AddLinkForm`:
 * - Uses `/^https?:\/\//i` so domains like `httpbin.org` and uppercase `HTTPS://` work cleanly.
 * - Rejects non-HTTP(S) schemes, dotless hostnames (e.g. `https://alex`), bare starter prefixes
 *   (e.g. `instagram.com/`), and unchanged template placeholder URLs (e.g. `yourwebsite.com`).
 */
export function normalizeLinkHrefInput(
  rawHref: string,
):
  | { readonly valid: true; readonly normalizedHref: string }
  | { readonly valid: false; readonly error: string } {
  const trimmed = rawHref.trim();
  if (!trimmed) {
    return { valid: false, error: "Please enter a valid URL" };
  }

  // Reject explicit non-HTTP(S) schemes (e.g. javascript:, mailto:, tel:, data:) before prefixing,
  // while still allowing dotted host:port inputs (e.g. example.com:8080/demo after https:// strip).
  const looksLikeHostPort = /^[a-z0-9-]+\.[a-z0-9.-]+:\d+(?:[/?#]|$)/i.test(trimmed);
  if (
    !looksLikeHostPort &&
    /^[a-z][a-z0-9+.-]*:/i.test(trimmed) &&
    !/^https?:\/\//i.test(trimmed)
  ) {
    return { valid: false, error: "Link URLs must start with http:// or https://" };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { valid: false, error: "Please enter a valid URL" };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { valid: false, error: "Link URLs must start with http:// or https://" };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname.includes(".") || hostname.startsWith(".") || hostname.endsWith(".")) {
    return { valid: false, error: "Enter your full URL or username (for example, yoursite.com)" };
  }

  const comparisonKey = normalizeUrlComparisonKey(parsed);
  if (
    BARE_STARTER_PREFIX_KEYS.has(comparisonKey) ||
    UNCHANGED_TEMPLATE_PLACEHOLDER_KEYS.has(comparisonKey)
  ) {
    return { valid: false, error: "Enter your full URL or username" };
  }

  return { valid: true, normalizedHref: parsed.href };
}

function extractHostname(rawHref: string): string | null {
  try {
    const candidate = /^https?:\/\//i.test(rawHref.trim())
      ? rawHref.trim()
      : `https://${rawHref.trim()}`;
    return new URL(candidate).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

/**
 * Returns remaining starter templates for the profile activation nudge, matching existing links
 * by both normalized hostname (e.g. `instagram.com`, `linkedin.com`, `youtube.com`/`youtu.be`)
 * and label/icon so renamed links don't leave stale chips behind.
 */
export function selectStarterTemplates(
  existingLinks: ReadonlyArray<{ anchor: string; href: string; icon?: string }>,
): LinkTemplate[] {
  const existingHosts = new Set<string>();
  const existingAnchors = new Set<string>();
  const existingIcons = new Set<string>();

  for (const link of existingLinks) {
    const host = extractHostname(link.href);
    if (host) existingHosts.add(host);
    const anchor = link.anchor.trim().toLowerCase();
    if (anchor) existingAnchors.add(anchor);
    if (link.icon) existingIcons.add(link.icon);
  }

  const templates: LinkTemplate[] = [];
  for (const id of ACTIVATION_STARTER_TEMPLATE_IDS) {
    const template = LINK_TEMPLATE_BY_ID.get(id);
    if (!template) continue;

    const matchHosts = STARTER_MATCH_HOSTS[id];
    const matchedByHost =
      matchHosts !== undefined &&
      Array.from(existingHosts).some((host) =>
        matchHosts.some((target) => host === target || host.endsWith(`.${target}`)),
      );
    const matchedByAnchor = existingAnchors.has(template.name.toLowerCase());
    const matchedByIcon = id === "website" && existingIcons.has(template.icon);

    if (!matchedByHost && !matchedByAnchor && !matchedByIcon) {
      templates.push(template);
    }
  }

  return templates;
}
