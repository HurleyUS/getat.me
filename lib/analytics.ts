import posthog from "posthog-js";
import {
  ACTIVATION_ENTRY_METHODS,
  ACTIVATION_EVENTS,
  isFreeActivationEligible,
  resolveLinkActivationMilestones,
  type ActivationEntryMethod,
  type ActivationLinkMilestoneEvent,
} from "./activation";
import {
  INVITE_SHARE_METHODS,
  MAX_REFERRAL_BONUS_LINKS,
  clampBonusLinkSlots,
  getEffectiveFreeLinkLimit,
  normalizeReferralHandle,
  type InviteShareMethod,
} from "./invite-referrals";
import { LINK_TEMPLATE_BY_ID } from "./link-templates";
import {
  PLAN_CATALOG,
  PLAN_RANK,
  getPlanNumericPrice,
  hasActiveLegacySubscription,
  hasPlanAccess,
  normalizePlanTier,
  parsePaidPlanKey,
  type PaidPlanKey,
  type PlanPeriod,
  type PlanTier,
} from "./plans";
import {
  FIRST_VIEW_MILESTONE_EVENTS,
  FIRST_VIEW_MILESTONE_SURFACE,
  FIRST_VIEW_MILESTONE_TARGETS,
  FIRST_VIEW_MILESTONE_UPSELL_SOURCE_BY_TARGET,
  type FirstViewMilestoneTarget,
} from "./first-view-milestone";
import {
  PROFILE_TRACTION_PROMPT_EVENTS,
  PROFILE_TRACTION_PROMPT_SURFACE,
  PROFILE_TRACTION_PROMPT_TARGETS,
  PROFILE_TRACTION_PROMPT_UPSELL_SOURCE_BY_TARGET,
  resolveProfileTractionTriggerReason,
  type ProfileTractionPromptTarget,
  type ProfileTractionTriggerReason,
} from "./profile-traction-prompt";
import {
  PROFILE_SHARE_CHANNELS,
  PROFILE_SHARED_EVENT,
  type ProfileShareChannel,
} from "./share-nudge";
import { HANDLE_CLAIM_STATUSES, type HandleClaimStatus } from "./pending-handle";
import { PLAN_FIT_BILLING_INTERVALS, PLAN_FIT_TIERS } from "./plan-fit-estimator";
import {
  PROFILE_VIRAL_CLAIM_SURFACES,
  UNCLAIMED_HANDLE_SURFACES,
  type ProfileViralClaimSurface,
  type UnclaimedHandleSurface,
} from "./profile-claim-cta";
import {
  PRO_PREVIEW_INTERACTED_EVENT,
  PRO_PREVIEW_SURFACES,
  PRO_PREVIEW_TYPES,
  PRO_SUMMARY_BILLING_PLANS,
  PRO_SUMMARY_BILLING_SURFACES,
  PRO_SUMMARY_BILLING_TOGGLED_EVENT,
  type ProPreviewSurface,
  type ProPreviewType,
  type ProSummaryBillingPlan,
  type ProSummaryBillingSurface,
} from "./pro-upsell-previews";
import {
  MIGRATION_CHECKLIST_CTA_ACTIONS,
  MIGRATION_CHECKLIST_CTA_CLICKED_EVENT,
  MIGRATION_CHECKLIST_INTERACTED_EVENT,
  MIGRATION_CHECKLIST_INTERACTION_ACTIONS,
  type MigrationChecklistCtaAction,
  type MigrationChecklistInteractionAction,
} from "./seo/migration-checklist";
import {
  THEME_PREVIEWER_CTA_ACTIONS,
  THEME_PREVIEWER_CTA_CLICKED_EVENT,
  THEME_PREVIEWER_INTERACTED_EVENT,
  THEME_PREVIEWER_INTERACTION_ACTIONS,
  THEME_PREVIEWER_MODULES,
  THEME_PREVIEWER_RECOMMENDED_TIERS,
  THEME_PREVIEWER_SURFACES,
  type ThemePreviewerCtaAction,
  type ThemePreviewerInteractionAction,
  type ThemePreviewerModule,
  type ThemePreviewerRecommendedTier,
  type ThemePreviewerSurface,
} from "./seo/theme-previewer";
import {
  COMPARISON_SLUGS,
  TEMPLATE_SLUGS,
  USE_CASE_SLUGS,
  type ComparisonSlug,
  type TemplateSlug,
  type UseCaseSlug,
} from "./seo/types";
import {
  FREE_VS_PRO_MATRIX_ACTIONS,
  FREE_VS_PRO_MATRIX_CTA_ACTIONS,
  FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT,
  FREE_VS_PRO_MATRIX_FOCUSES,
  FREE_VS_PRO_MATRIX_INTERACTED_EVENT,
  FREE_VS_PRO_MATRIX_SURFACES,
  type FreeVsProMatrixAction,
  type FreeVsProMatrixCtaAction,
  type FreeVsProMatrixFocus,
  type FreeVsProMatrixSurface,
} from "./seo/free-vs-pro-matrix";
import {
  PRO_CONVERSION_PREVIEW_ACTIONS,
  PRO_CONVERSION_PREVIEW_CAPABILITIES,
  PRO_CONVERSION_PREVIEW_CTA_ACTIONS,
  PRO_CONVERSION_PREVIEW_CTA_CLICKED_EVENT,
  PRO_CONVERSION_PREVIEW_INTERACTED_EVENT,
  PRO_CONVERSION_PREVIEW_SURFACES,
  type ProConversionPreviewAction,
  type ProConversionPreviewCapability,
  type ProConversionPreviewCtaAction,
  type ProConversionPreviewSurface,
} from "./seo/pro-conversion-preview";
import {
  USE_CASE_PREVIEW_VOLUME_TIERS,
  USE_CASE_PRO_PREVIEW_ACTIONS,
  USE_CASE_PRO_PREVIEW_CTA_ACTIONS,
  USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT,
  USE_CASE_PRO_PREVIEW_INTERACTED_EVENT,
  USE_CASE_PRO_PREVIEW_MODES,
  type UseCasePreviewVolumeTier,
  type UseCaseProPreviewAction,
  type UseCaseProPreviewCtaAction,
  type UseCaseProPreviewMode,
} from "./seo/use-case-pro-preview";
import {
  STACK_CALCULATOR_ACTIONS,
  STACK_CALCULATOR_CTA_ACTIONS,
  STACK_CALCULATOR_SURFACES,
  STACK_COMPARISON_OUTCOMES,
  STACK_SAVINGS_CTA_CLICKED_EVENT,
  STACK_SAVINGS_INTERACTED_EVENT,
  STACK_TELEMETRY_PRESETS,
  type StackCalculatorAction,
  type StackCalculatorCtaAction,
  type StackCalculatorSurface,
  type StackComparisonOutcome,
  type StackTelemetryPreset,
} from "./stack-savings-calculator";
import { BUILT_IN_THEMES, type ThemeSlug } from "./themes";

interface AnalyticsClient {
  capture: (eventName: string, properties?: Record<string, unknown>) => void;
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem?: (key: string) => void;
}

interface PendingCheckoutRecord {
  attemptId: string;
  userId: string;
  targetPlan: PaidPlanKey;
  targetPlanId: string;
  planPeriod: PlanPeriod;
  price: number;
  priceDisplay: string;
  previousPlan: PlanTier;
  source: string;
  ts: number;
}

export interface ActiveSubscriptionItemSummary {
  id: string;
  planKey: PaidPlanKey;
  planId: string;
  planPeriod: PlanPeriod;
  createdAtMs?: number | null;
}

const PENDING_CHECKOUT_STORAGE_KEY = "getatme_pending_checkout_v1";
const SUBSCRIBED_DEDUPE_PREFIX = "getatme_subscribed_v1:";
const REFERRAL_LANDING_DEDUPE_PREFIX = "getatme_ref_landing_v1:";
const ACTIVATION_DEDUPE_PREFIX = "getatme_activation_v1:";
const ACTIVATION_CONTEXT_PREFIX = "getatme_activation_ctx_v1:";
const FIRST_VIEW_MILESTONE_VIEWED_DEDUPE_PREFIX = "getatme_first_view_milestone_viewed_v1:";
const PROFILE_TRACTION_PROMPT_VIEWED_DEDUPE_PREFIX = "getatme_profile_traction_prompt_viewed_v1:";
const PROFILE_TRACTION_PROMPT_DISMISSED_DEDUPE_PREFIX =
  "getatme_profile_traction_prompt_dismissed_v1:";
const PENDING_CHECKOUT_TTL_MS = 30 * 60 * 1000;
const RECENT_SUBSCRIPTION_WINDOW_MS = 10 * 60 * 1000;
const ACTIVATION_FUTURE_SKEW_TOLERANCE_MS = 60 * 1000;
const ACTIVATION_MAX_SECONDS_SINCE_ONBOARDING = 365 * 24 * 60 * 60;

const ALLOWED_INVITE_SHARE_METHODS = new Set<string>(INVITE_SHARE_METHODS);
const ALLOWED_ACTIVATION_ENTRY_METHODS = new Set<string>(ACTIVATION_ENTRY_METHODS);
const ALLOWED_PROFILE_SHARE_CHANNELS = new Set<string>(PROFILE_SHARE_CHANNELS);
const ALLOWED_FIRST_VIEW_MILESTONE_TARGETS = new Set<string>(FIRST_VIEW_MILESTONE_TARGETS);
const ALLOWED_PROFILE_TRACTION_PROMPT_TARGETS = new Set<string>(PROFILE_TRACTION_PROMPT_TARGETS);
const ALLOWED_HANDLE_CLAIM_STATUSES = new Set<string>(HANDLE_CLAIM_STATUSES);
const ALLOWED_ESTIMATOR_TIERS = new Set<string>(PLAN_FIT_TIERS);
const ALLOWED_ESTIMATOR_INTERVALS = new Set<string>(PLAN_FIT_BILLING_INTERVALS);
const ALLOWED_UNCLAIMED_HANDLE_SURFACES = new Set<string>(UNCLAIMED_HANDLE_SURFACES);
const ALLOWED_PROFILE_VIRAL_CLAIM_SURFACES = new Set<string>(PROFILE_VIRAL_CLAIM_SURFACES);
const ALLOWED_PRO_PREVIEW_TYPES = new Set<string>(PRO_PREVIEW_TYPES);
const ALLOWED_PRO_PREVIEW_SURFACES = new Set<string>(PRO_PREVIEW_SURFACES);
const ALLOWED_PRO_SUMMARY_BILLING_PLANS = new Set<string>(PRO_SUMMARY_BILLING_PLANS);
const ALLOWED_PRO_SUMMARY_BILLING_SURFACES = new Set<string>(PRO_SUMMARY_BILLING_SURFACES);
const ALLOWED_THEME_PREVIEWER_SURFACES = new Set<string>(THEME_PREVIEWER_SURFACES);
const ALLOWED_THEME_PREVIEWER_INTERACTION_ACTIONS = new Set<string>(
  THEME_PREVIEWER_INTERACTION_ACTIONS,
);
const ALLOWED_THEME_PREVIEWER_CTA_ACTIONS = new Set<string>(THEME_PREVIEWER_CTA_ACTIONS);
const ALLOWED_THEME_PREVIEWER_MODULES = new Set<string>(THEME_PREVIEWER_MODULES);
const ALLOWED_THEME_PREVIEWER_TIERS = new Set<string>(THEME_PREVIEWER_RECOMMENDED_TIERS);
const ALLOWED_TEMPLATE_SLUGS = new Set<string>(TEMPLATE_SLUGS);
const ALLOWED_THEME_SLUGS = new Set<string>(BUILT_IN_THEMES.map((theme) => theme.slug));
const ALLOWED_COMPARISON_SLUGS = new Set<string>(COMPARISON_SLUGS);
const ALLOWED_MIGRATION_CHECKLIST_INTERACTION_ACTIONS = new Set<string>(
  MIGRATION_CHECKLIST_INTERACTION_ACTIONS,
);
const ALLOWED_MIGRATION_CHECKLIST_CTA_ACTIONS = new Set<string>(MIGRATION_CHECKLIST_CTA_ACTIONS);
const ALLOWED_STACK_CALCULATOR_SURFACES = new Set<string>(STACK_CALCULATOR_SURFACES);
const ALLOWED_STACK_CALCULATOR_ACTIONS = new Set<string>(STACK_CALCULATOR_ACTIONS);
const ALLOWED_STACK_CALCULATOR_CTA_ACTIONS = new Set<string>(STACK_CALCULATOR_CTA_ACTIONS);
const ALLOWED_STACK_TELEMETRY_PRESETS = new Set<string>(STACK_TELEMETRY_PRESETS);
const ALLOWED_STACK_COMPARISON_OUTCOMES = new Set<string>(STACK_COMPARISON_OUTCOMES);
const ALLOWED_USE_CASE_SLUGS = new Set<string>(USE_CASE_SLUGS);
const ALLOWED_USE_CASE_PRO_PREVIEW_MODES = new Set<string>(USE_CASE_PRO_PREVIEW_MODES);
const ALLOWED_USE_CASE_PRO_PREVIEW_VOLUME_TIERS = new Set<string>(USE_CASE_PREVIEW_VOLUME_TIERS);
const ALLOWED_USE_CASE_PRO_PREVIEW_ACTIONS = new Set<string>(USE_CASE_PRO_PREVIEW_ACTIONS);
const ALLOWED_USE_CASE_PRO_PREVIEW_CTA_ACTIONS = new Set<string>(USE_CASE_PRO_PREVIEW_CTA_ACTIONS);
const ALLOWED_PRO_CONVERSION_PREVIEW_SURFACES = new Set<string>(PRO_CONVERSION_PREVIEW_SURFACES);
const ALLOWED_PRO_CONVERSION_PREVIEW_CAPABILITIES = new Set<string>(
  PRO_CONVERSION_PREVIEW_CAPABILITIES,
);
const ALLOWED_PRO_CONVERSION_PREVIEW_ACTIONS = new Set<string>(PRO_CONVERSION_PREVIEW_ACTIONS);
const ALLOWED_PRO_CONVERSION_PREVIEW_CTA_ACTIONS = new Set<string>(
  PRO_CONVERSION_PREVIEW_CTA_ACTIONS,
);
const ALLOWED_FREE_VS_PRO_MATRIX_SURFACES = new Set<string>(FREE_VS_PRO_MATRIX_SURFACES);
const ALLOWED_FREE_VS_PRO_MATRIX_FOCUSES = new Set<string>(FREE_VS_PRO_MATRIX_FOCUSES);
const ALLOWED_FREE_VS_PRO_MATRIX_ACTIONS = new Set<string>(FREE_VS_PRO_MATRIX_ACTIONS);
const ALLOWED_FREE_VS_PRO_MATRIX_CTA_ACTIONS = new Set<string>(FREE_VS_PRO_MATRIX_CTA_ACTIONS);

interface ActivationContextRecord {
  userId: string;
  onboardingCompletedAtMs: number;
  wasReferred: boolean;
}

let testingClient: AnalyticsClient | null = null;
const memoryStorage = new Map<string, string>();
const memoryDedupeSet = new Set<string>();
const memoryReferralLandingDedupeSet = new Set<string>();
const memoryActivationDedupeSet = new Set<string>();
const memoryFirstViewMilestoneViewedSet = new Set<string>();
const memoryProfileTractionPromptViewedSet = new Set<string>();
const memoryProfileTractionPromptDismissedSet = new Set<string>();
const memoryActivationContextMap = new Map<string, ActivationContextRecord>();

export function setAnalyticsClientForTesting(client: AnalyticsClient | null): void {
  testingClient = client;
}

export function resetAnalyticsStateForTesting(): void {
  testingClient = null;
  memoryStorage.clear();
  memoryDedupeSet.clear();
  memoryReferralLandingDedupeSet.clear();
  memoryActivationDedupeSet.clear();
  memoryFirstViewMilestoneViewedSet.clear();
  memoryProfileTractionPromptViewedSet.clear();
  memoryProfileTractionPromptDismissedSet.clear();
  memoryActivationContextMap.clear();
}

export function ensurePostHogInitialized(): boolean {
  if (typeof window === "undefined") return false;

  if (posthog.__loaded) return true;

  const apiKey = process.env.NEXT_PUBLIC_POSTHOG_API_KEY?.trim();
  if (!apiKey) return false;

  const apiHost = process.env.NEXT_PUBLIC_POSTHOG_API_HOST?.trim() || "https://us.i.posthog.com";

  try {
    posthog.init(apiKey, {
      api_host: apiHost,
      person_profiles: "identified_only",
      respect_dnt: true,
      mask_all_text: true,
      mask_all_element_attributes: true,
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: "*",
      },
    });
    return Boolean(posthog.__loaded);
  } catch {
    return false;
  }
}

function safeCapture(eventName: string, properties?: Record<string, unknown>): void {
  try {
    if (testingClient) {
      testingClient.capture(eventName, properties);
      return;
    }
    if (!ensurePostHogInitialized()) return;
    posthog.capture(eventName, properties);
  } catch {
    // Analytics must never break UI or checkout flows.
  }
}

function safeCaptureForUser(
  eventName: string,
  userId: string,
  properties?: Record<string, unknown>,
): void {
  try {
    if (testingClient) {
      testingClient.capture(eventName, properties);
      return;
    }
    if (!ensurePostHogInitialized()) return;
    if (typeof posthog._isIdentified === "function" && !posthog._isIdentified()) {
      posthog.identify(userId);
    }
    posthog.capture(eventName, properties);
  } catch {
    // Analytics must never break UI or checkout flows.
  }
}

type PostHogIdentityAction = "noop" | "identify" | "reset" | "reset_and_identify";

export function resolvePostHogIdentityAction(
  prevUserId: string | null,
  nextUserId: string | null,
  isLoaded: boolean,
): PostHogIdentityAction {
  if (!isLoaded) return "noop";
  if (prevUserId === nextUserId) return "noop";
  if (prevUserId === null && nextUserId !== null) return "identify";
  if (prevUserId !== null && nextUserId === null) return "reset";
  return "reset_and_identify";
}

const SOURCE_ALLOWLIST_REGEX = /^[a-z0-9_-]{1,64}$/i;

export function sanitizeAnalyticsSource(raw?: string | null, fallback = "direct"): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!SOURCE_ALLOWLIST_REGEX.test(trimmed)) return fallback;
  return trimmed.toLowerCase();
}

export function generateAttemptId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    // Fallback below
  }
  return `att_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function getBrowserSessionStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function getBrowserLocalStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function safeStorageGet(storage: StorageLike | null, key: string): string | null {
  if (storage) {
    try {
      const value = storage.getItem(key);
      if (value !== null) return value;
    } catch {
      // Fall through to memory storage
    }
  }
  return memoryStorage.get(key) ?? null;
}

function safeStorageSet(storage: StorageLike | null, key: string, value: string): void {
  memoryStorage.set(key, value);
  if (storage) {
    try {
      storage.setItem(key, value);
    } catch {
      // Safari Private Mode / QuotaExceededError — memory fallback already recorded.
    }
  }
}

function safeStorageRemove(storage: StorageLike | null, key: string): void {
  memoryStorage.delete(key);
  if (storage && typeof storage.removeItem === "function") {
    try {
      storage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }
}

export function createCheckoutAttempt(params: {
  attemptId?: string;
  userId: string;
  targetPlan: PaidPlanKey;
  planPeriod: PlanPeriod;
  previousPlan: PlanTier;
  source: string;
  now?: number;
  storage?: StorageLike | null;
}): PendingCheckoutRecord {
  const attemptId = params.attemptId?.trim() || generateAttemptId();
  const plan = PLAN_CATALOG[params.targetPlan];
  const record: PendingCheckoutRecord = {
    attemptId,
    userId: params.userId,
    targetPlan: params.targetPlan,
    targetPlanId: plan.id,
    planPeriod: params.planPeriod,
    price: getPlanNumericPrice(params.targetPlan, params.planPeriod),
    priceDisplay: plan.price[params.planPeriod],
    previousPlan: params.previousPlan,
    source: sanitizeAnalyticsSource(params.source, "app"),
    ts: params.now ?? Date.now(),
  };

  const targetStorage = params.storage !== undefined ? params.storage : getBrowserSessionStorage();
  safeStorageSet(targetStorage, PENDING_CHECKOUT_STORAGE_KEY, JSON.stringify(record));
  return record;
}

export function readPendingCheckout(
  storage?: StorageLike | null,
  now = Date.now(),
): PendingCheckoutRecord | null {
  const targetStorage = storage !== undefined ? storage : getBrowserSessionStorage();
  const raw = safeStorageGet(targetStorage, PENDING_CHECKOUT_STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<PendingCheckoutRecord>;
    const targetPlan = parsePaidPlanKey(parsed?.targetPlan);
    if (
      !parsed ||
      typeof parsed.attemptId !== "string" ||
      !parsed.attemptId ||
      typeof parsed.userId !== "string" ||
      !parsed.userId ||
      !targetPlan ||
      (parsed.planPeriod !== "annual" && parsed.planPeriod !== "month") ||
      typeof parsed.ts !== "number"
    ) {
      return null;
    }

    if (now - parsed.ts > PENDING_CHECKOUT_TTL_MS || parsed.ts - now > 60_000) {
      safeStorageRemove(targetStorage, PENDING_CHECKOUT_STORAGE_KEY);
      return null;
    }

    const plan = PLAN_CATALOG[targetPlan];
    return {
      attemptId: parsed.attemptId,
      userId: parsed.userId,
      targetPlan,
      targetPlanId: plan.id,
      planPeriod: parsed.planPeriod,
      price: getPlanNumericPrice(targetPlan, parsed.planPeriod),
      priceDisplay: plan.price[parsed.planPeriod],
      previousPlan: normalizePlanTier(parsed.previousPlan),
      source: sanitizeAnalyticsSource(parsed.source, "app"),
      ts: parsed.ts,
    };
  } catch {
    return null;
  }
}

export function clearPendingCheckout(storage?: StorageLike | null): void {
  const targetStorage = storage !== undefined ? storage : getBrowserSessionStorage();
  safeStorageRemove(targetStorage, PENDING_CHECKOUT_STORAGE_KEY);
}

function hasDedupeKey(key: string, storage: StorageLike | null): boolean {
  if (memoryDedupeSet.has(key)) return true;
  if (!storage) return false;
  try {
    return storage.getItem(`${SUBSCRIBED_DEDUPE_PREFIX}${key}`) !== null;
  } catch {
    return false;
  }
}

function storeDedupeKey(key: string, storage: StorageLike | null): void {
  memoryDedupeSet.add(key);
  if (!storage) return;
  try {
    storage.setItem(`${SUBSCRIBED_DEDUPE_PREFIX}${key}`, "1");
  } catch {
    // Ignore storage errors
  }
}

function resolveDefaultDedupeStorage(): StorageLike | null {
  return getBrowserLocalStorage() ?? getBrowserSessionStorage();
}

// ── Funnel Events ────────────────────────────────────────────────────────────

export function trackPricingViewed(params: {
  source?: string | null;
  currentPlan: PlanTier;
  isSignedIn: boolean;
}): void {
  safeCapture("pricing_viewed", {
    source: sanitizeAnalyticsSource(params.source, "direct"),
    current_plan: params.currentPlan,
    is_signed_in: params.isSignedIn,
  });
}

export function trackUpsellViewed(params: {
  surface: string;
  requiredPlan: PaidPlanKey;
  currentPlan: PlanTier;
  isSignedIn?: boolean;
}): void {
  const safeSurface = sanitizeAnalyticsSource(params.surface, "app");
  safeCapture("upsell_viewed", {
    surface: safeSurface,
    source: safeSurface,
    required_plan: params.requiredPlan,
    current_plan: params.currentPlan,
    ...(params.isSignedIn !== undefined ? { is_signed_in: params.isSignedIn } : {}),
  });
}

export function trackCheckoutStarted(params: {
  plan: PaidPlanKey;
  planId?: string;
  planPeriod: PlanPeriod;
  source: string;
  currentPlan?: PlanTier;
  isSignedIn?: boolean;
  attemptId?: string;
}): void {
  const entry = PLAN_CATALOG[params.plan];
  safeCapture("checkout_started", {
    plan: params.plan,
    plan_id: params.planId ?? entry.id,
    plan_period: params.planPeriod,
    price: getPlanNumericPrice(params.plan, params.planPeriod),
    price_display: entry.price[params.planPeriod],
    currency: "USD",
    source: sanitizeAnalyticsSource(params.source, "app"),
    current_plan: params.currentPlan ?? "free",
    is_signed_in: params.isSignedIn ?? true,
    ...(params.attemptId ? { attempt_id: params.attemptId } : {}),
  });
}

export function trackSubscribed(params: {
  plan: PaidPlanKey | PlanTier | string;
  planId?: string;
  planPeriod?: PlanPeriod;
  source?: string | null;
  previousPlan?: PlanTier;
  userId?: string | null;
  attemptId?: string | null;
  subscriptionItemId?: string | null;
  storage?: StorageLike | null;
  pendingStorage?: StorageLike | null;
}): boolean {
  const userId = params.userId?.trim();
  if (!userId) return false;
  const planKey = parsePaidPlanKey(params.plan);
  if (!planKey) return false;

  const entry = PLAN_CATALOG[planKey];
  const planId = params.planId?.trim() || entry.id;
  if (!planId) return false;

  const period: PlanPeriod | undefined =
    params.planPeriod === "annual" || params.planPeriod === "month" ? params.planPeriod : undefined;

  const rawAttemptId = params.attemptId?.trim();
  const attemptId =
    rawAttemptId && SOURCE_ALLOWLIST_REGEX.test(rawAttemptId) ? rawAttemptId : undefined;
  const subscriptionItemId = params.subscriptionItemId?.trim() || undefined;
  const dedupeStorage =
    params.storage !== undefined ? params.storage : resolveDefaultDedupeStorage();

  // Canonical deduplication precedence:
  // 1) `${userId}:${attemptId}` whenever `attemptId` is present (and also mark item key if known)
  // 2) `${userId}:${subscriptionItemId}:${period ?? "unknown"}` when no `attemptId` exists
  // 3) `${userId}:${planId}` final fallback
  const primaryKey = attemptId
    ? `${userId}:${attemptId}`
    : subscriptionItemId
      ? `${userId}:${subscriptionItemId}:${period ?? "unknown"}`
      : `${userId}:${planId}`;
  const secondaryItemKey =
    attemptId && subscriptionItemId
      ? `${userId}:${subscriptionItemId}:${period ?? "unknown"}`
      : null;

  if (
    hasDedupeKey(primaryKey, dedupeStorage) ||
    (secondaryItemKey && hasDedupeKey(secondaryItemKey, dedupeStorage))
  ) {
    // Backfill both keys so a follow-up arrival with only the other identifier still deduplicates.
    storeDedupeKey(primaryKey, dedupeStorage);
    if (secondaryItemKey) {
      storeDedupeKey(secondaryItemKey, dedupeStorage);
    }
    return false;
  }

  storeDedupeKey(primaryKey, dedupeStorage);
  if (secondaryItemKey) {
    storeDedupeKey(secondaryItemKey, dedupeStorage);
  }

  clearPendingCheckout(params.pendingStorage);

  const numericPrice = period ? getPlanNumericPrice(planKey, period) : undefined;
  const priceDisplay = period ? entry.price[period] : undefined;

  safeCapture("subscribed", {
    plan: planKey,
    plan_id: planId,
    ...(period ? { plan_period: period } : {}),
    ...(numericPrice !== undefined ? { price: numericPrice } : {}),
    ...(priceDisplay ? { price_display: priceDisplay } : {}),
    currency: "USD",
    source: sanitizeAnalyticsSource(params.source, "pricing_page"),
    ...(params.previousPlan ? { previous_plan: params.previousPlan } : {}),
    ...(attemptId ? { attempt_id: attemptId } : {}),
  });

  return true;
}

interface UpgradedConversionDecision {
  shouldTrack: boolean;
  confirmedPaidPlan: PaidPlanKey | null;
  expectedPlan: PaidPlanKey | null;
  planPeriod?: PlanPeriod;
  source: string;
  previousPlan?: PlanTier;
  attemptId?: string;
  subscriptionItemId?: string;
  planId?: string;
  waitingForExpectedPlan: boolean;
}

export function evaluateUpgradedConversion(params: {
  userId?: string | null;
  confirmedPlan: PlanTier;
  expectedPlanParam?: string | null;
  queryPeriod?: string | null;
  querySource?: string | null;
  queryAttempt?: string | null;
  pendingCheckout: PendingCheckoutRecord | null;
  activeSubscriptionItem?: ActiveSubscriptionItemSummary | null;
  now?: number;
}): UpgradedConversionDecision {
  const now = params.now ?? Date.now();
  const matchingPending =
    params.pendingCheckout && params.userId && params.pendingCheckout.userId === params.userId
      ? params.pendingCheckout
      : null;

  const validatedUrlPlan: PaidPlanKey | null = parsePaidPlanKey(params.expectedPlanParam);

  const expectedPlan: PaidPlanKey | null = validatedUrlPlan ?? matchingPending?.targetPlan ?? null;

  // Choose the higher-ranked paid tier between Clerk JWT `has()` and `useSubscription()` so
  // paid-to-paid upgrades (e.g. Premium -> Pro) confirm cleanly even if one refreshes first.
  const subItemPlan = params.activeSubscriptionItem?.planKey ?? null;
  const confirmedPaidPlan: PaidPlanKey | null =
    subItemPlan && PLAN_RANK[subItemPlan] > PLAN_RANK[params.confirmedPlan]
      ? subItemPlan
      : params.confirmedPlan !== "free"
        ? params.confirmedPlan
        : null;

  // Only source period / item ID / planId / createdAt from `activeSubscriptionItem` when it
  // actually matches `confirmedPaidPlan` (never mix a stale lower-tier item into an upgrade).
  const matchingActiveItem =
    confirmedPaidPlan && params.activeSubscriptionItem?.planKey === confirmedPaidPlan
      ? params.activeSubscriptionItem
      : null;

  const source = sanitizeAnalyticsSource(
    matchingPending?.source ?? params.querySource,
    "pricing_page",
  );
  const rawQueryAttempt = params.queryAttempt?.trim();
  const safeQueryAttempt =
    rawQueryAttempt && SOURCE_ALLOWLIST_REGEX.test(rawQueryAttempt) ? rawQueryAttempt : undefined;
  const attemptId = matchingPending?.attemptId || safeQueryAttempt || undefined;

  const validatedQueryPeriod: PlanPeriod | undefined =
    params.queryPeriod === "annual" || params.queryPeriod === "month"
      ? params.queryPeriod
      : undefined;

  const planPeriod: PlanPeriod | undefined =
    matchingActiveItem?.planPeriod ?? matchingPending?.planPeriod ?? validatedQueryPeriod;

  const subscriptionItemId = matchingActiveItem?.id;
  const previousPlan = matchingPending?.previousPlan;

  if (!confirmedPaidPlan) {
    return {
      shouldTrack: false,
      confirmedPaidPlan: null,
      expectedPlan,
      planPeriod,
      source,
      previousPlan,
      attemptId,
      subscriptionItemId,
      waitingForExpectedPlan: Boolean(expectedPlan),
    };
  }

  // If checkout targeted a higher tier (e.g., Premium -> Pro), wait until Clerk reflects it.
  if (expectedPlan && !hasPlanAccess(confirmedPaidPlan, expectedPlan)) {
    return {
      shouldTrack: false,
      confirmedPaidPlan,
      expectedPlan,
      planPeriod,
      source,
      previousPlan,
      attemptId,
      subscriptionItemId,
      planId: PLAN_CATALOG[confirmedPaidPlan].id,
      waitingForExpectedPlan: true,
    };
  }

  // Require real checkout context so existing subscribers opening `/upgraded` in a fresh tab
  // or bookmark never log phantom `subscribed` events.
  const hasPendingCheckout = Boolean(matchingPending);
  const hasRedirectParams = Boolean(safeQueryAttempt || params.querySource?.trim());
  const itemCreatedAtMs = matchingActiveItem?.createdAtMs;
  const isRecentItem =
    typeof itemCreatedAtMs === "number" &&
    now - itemCreatedAtMs >= -60_000 &&
    now - itemCreatedAtMs <= RECENT_SUBSCRIPTION_WINDOW_MS;

  const hasValidContext = hasPendingCheckout || (hasRedirectParams && isRecentItem);

  if (!hasValidContext) {
    return {
      shouldTrack: false,
      confirmedPaidPlan,
      expectedPlan,
      planPeriod,
      source,
      previousPlan,
      attemptId,
      subscriptionItemId,
      planId: PLAN_CATALOG[confirmedPaidPlan].id,
      waitingForExpectedPlan: false,
    };
  }

  // If upgrading from a previous paid tier to a higher target tier, never track the old tier.
  if (
    matchingPending &&
    matchingPending.previousPlan !== "free" &&
    matchingPending.targetPlan !== matchingPending.previousPlan &&
    confirmedPaidPlan === matchingPending.previousPlan
  ) {
    return {
      shouldTrack: false,
      confirmedPaidPlan,
      expectedPlan,
      planPeriod,
      source,
      previousPlan,
      attemptId,
      subscriptionItemId,
      planId: PLAN_CATALOG[confirmedPaidPlan].id,
      waitingForExpectedPlan: true,
    };
  }

  // If switching billing period on the same paid tier (e.g., Pro Monthly -> Pro Annual),
  // require Clerk's active subscription item to reflect the target period recently so an
  // abandoned period-switch checkout never logs a false conversion.
  if (
    matchingPending &&
    matchingPending.previousPlan !== "free" &&
    matchingPending.targetPlan === matchingPending.previousPlan
  ) {
    const periodMatches = matchingActiveItem?.planPeriod === matchingPending.planPeriod;
    if (!periodMatches || !isRecentItem) {
      return {
        shouldTrack: false,
        confirmedPaidPlan,
        expectedPlan,
        planPeriod,
        source,
        previousPlan,
        attemptId,
        subscriptionItemId,
        planId: matchingActiveItem?.planId ?? PLAN_CATALOG[confirmedPaidPlan].id,
        waitingForExpectedPlan: !periodMatches,
      };
    }
  }

  return {
    shouldTrack: true,
    confirmedPaidPlan,
    expectedPlan,
    planPeriod,
    source,
    previousPlan,
    attemptId,
    subscriptionItemId,
    planId: matchingActiveItem?.planId ?? PLAN_CATALOG[confirmedPaidPlan].id,
    waitingForExpectedPlan: false,
  };
}

// ── Referral Loop Events (GETATME-FUNNEL-PHASE2) ─────────────────────────────

export function trackReferralLandingViewed(params: {
  surface?: string | null;
  refHandle?: string | null;
  hasValidRef: boolean;
  storage?: StorageLike | null;
}): boolean {
  const surface = sanitizeAnalyticsSource(params.surface, "other");
  const safeHandle = params.hasValidRef ? normalizeReferralHandle(params.refHandle) : null;
  const hasValidRef = Boolean(params.hasValidRef && safeHandle);
  const dedupeKey = `${surface}:${safeHandle ?? "invalid"}`;
  const storageKey = `${REFERRAL_LANDING_DEDUPE_PREFIX}${dedupeKey}`;
  const dedupeStorage = params.storage !== undefined ? params.storage : getBrowserSessionStorage();

  if (memoryReferralLandingDedupeSet.has(dedupeKey)) return false;
  if (dedupeStorage) {
    try {
      if (dedupeStorage.getItem(storageKey) !== null) {
        memoryReferralLandingDedupeSet.add(dedupeKey);
        return false;
      }
    } catch {
      // Ignore storage read errors
    }
  }

  memoryReferralLandingDedupeSet.add(dedupeKey);
  if (dedupeStorage) {
    try {
      dedupeStorage.setItem(storageKey, "1");
    } catch {
      // Ignore storage write errors (Safari Private Mode)
    }
  }

  safeCapture("referral_landing_viewed", {
    surface,
    has_valid_ref: hasValidRef,
    ...(safeHandle ? { ref_handle: safeHandle } : {}),
  });
  return true;
}

export function trackReferralWidgetViewed(params: {
  surface: string;
  currentPlan: PlanTier;
  bonusLinksEarned: number;
  bonusLinksCap?: number;
}): void {
  safeCapture("referral_widget_viewed", {
    surface: sanitizeAnalyticsSource(params.surface, "dashboard"),
    current_plan: params.currentPlan,
    bonus_links_earned: Math.max(0, Math.floor(params.bonusLinksEarned)),
    bonus_links_cap: params.bonusLinksCap ?? MAX_REFERRAL_BONUS_LINKS,
  });
}

export function trackReferralLinkCopied(params: {
  surface: string;
  method: InviteShareMethod;
  currentPlan: PlanTier;
  bonusLinksEarned: number;
}): void {
  const method: InviteShareMethod = ALLOWED_INVITE_SHARE_METHODS.has(params.method)
    ? params.method
    : "copy";
  safeCapture("referral_link_copied", {
    surface: sanitizeAnalyticsSource(params.surface, "dashboard"),
    method,
    current_plan: params.currentPlan,
    bonus_links_earned: Math.max(0, Math.floor(params.bonusLinksEarned)),
  });
}

export function trackReferralAttributed(params: {
  refHandle: string;
  inviteeBonusLinks: number;
  referrerAwarded: boolean;
}): boolean {
  const safeHandle = normalizeReferralHandle(params.refHandle);
  if (!safeHandle) return false;
  safeCapture("referral_attributed", {
    ref_handle: safeHandle,
    reward_type: "bonus_link_slot",
    invitee_bonus_links: Math.max(0, Math.floor(params.inviteeBonusLinks)),
    referrer_awarded: Boolean(params.referrerAwarded),
  });
  return true;
}

// ── Free User Activation Funnel Events ───────────────────────────────────────

function resolveCascadeStorages(
  storage?: StorageLike | null,
  fallbackStorage?: StorageLike | null,
): StorageLike[] {
  const candidates: Array<StorageLike | null | undefined> =
    storage !== undefined || fallbackStorage !== undefined
      ? [storage, fallbackStorage]
      : [getBrowserLocalStorage(), getBrowserSessionStorage()];
  const resolved: StorageLike[] = [];
  for (const candidate of candidates) {
    if (candidate && !resolved.includes(candidate)) {
      resolved.push(candidate);
    }
  }
  return resolved;
}

function hasCascadeDedupeKey(
  memorySet: Set<string>,
  prefix: string,
  key: string,
  storages: readonly StorageLike[],
): boolean {
  if (memorySet.has(key)) return true;
  const fullKey = `${prefix}${key}`;
  for (const storage of storages) {
    try {
      if (storage.getItem(fullKey) !== null) {
        memorySet.add(key);
        return true;
      }
    } catch {
      // Continue down the storage cascade.
    }
  }
  return false;
}

function writeCascadeDedupeKey(
  memorySet: Set<string>,
  prefix: string,
  key: string,
  storages: readonly StorageLike[],
): void {
  memorySet.add(key);
  const fullKey = `${prefix}${key}`;
  for (const storage of storages) {
    try {
      storage.setItem(fullKey, "1");
      return;
    } catch {
      // Try the next storage tier (e.g. sessionStorage when localStorage throws QuotaExceededError).
    }
  }
}

function removeCascadeKey(fullKey: string, storages: readonly StorageLike[]): void {
  for (const storage of storages) {
    if (typeof storage.removeItem !== "function") continue;
    try {
      storage.removeItem(fullKey);
    } catch {
      // Ignore storage removal errors.
    }
  }
}

function writeActivationContext(
  record: ActivationContextRecord,
  storages: readonly StorageLike[],
): void {
  memoryActivationContextMap.set(record.userId, record);
  const fullKey = `${ACTIVATION_CONTEXT_PREFIX}${record.userId}`;
  const serialized = JSON.stringify(record);
  for (const storage of storages) {
    try {
      storage.setItem(fullKey, serialized);
      return;
    } catch {
      // Fall through to next tier.
    }
  }
}

function readActivationContext(
  userId: string,
  now: number,
  storages: readonly StorageLike[],
): { wasReferred: boolean; secondsSinceOnboarding?: number } | null {
  const fullKey = `${ACTIVATION_CONTEXT_PREFIX}${userId}`;
  let record: ActivationContextRecord | null = memoryActivationContextMap.get(userId) ?? null;

  if (!record) {
    for (const storage of storages) {
      let raw: string | null = null;
      try {
        raw = storage.getItem(fullKey);
      } catch {
        continue;
      }
      if (raw === null) continue;
      try {
        const parsed = JSON.parse(raw) as Partial<ActivationContextRecord>;
        if (
          parsed &&
          parsed.userId === userId &&
          typeof parsed.onboardingCompletedAtMs === "number" &&
          Number.isFinite(parsed.onboardingCompletedAtMs) &&
          typeof parsed.wasReferred === "boolean"
        ) {
          record = {
            userId,
            onboardingCompletedAtMs: parsed.onboardingCompletedAtMs,
            wasReferred: parsed.wasReferred,
          };
          memoryActivationContextMap.set(userId, record);
          break;
        }
      } catch {
        // Corrupted JSON entry below will be cleaned up.
      }
      memoryActivationContextMap.delete(userId);
      removeCascadeKey(fullKey, storages);
      return null;
    }
  }

  if (!record || record.userId !== userId) return null;

  const deltaMs = now - record.onboardingCompletedAtMs;
  if (!Number.isFinite(deltaMs) || deltaMs < -ACTIVATION_FUTURE_SKEW_TOLERANCE_MS) {
    memoryActivationContextMap.delete(userId);
    removeCascadeKey(fullKey, storages);
    return null;
  }

  const rawSeconds = deltaMs < 0 ? 0 : Math.floor(deltaMs / 1000);
  const secondsSinceOnboarding =
    rawSeconds <= ACTIVATION_MAX_SECONDS_SINCE_ONBOARDING ? rawSeconds : undefined;

  return {
    wasReferred: record.wasReferred,
    ...(secondsSinceOnboarding !== undefined ? { secondsSinceOnboarding } : {}),
  };
}

function buildSharedActivationProperties(params: {
  surface: string;
  defaultSurface: string;
  linkCount: number;
  bonusLinksEarned: number;
}) {
  const bonusLinksEarned = clampBonusLinkSlots(params.bonusLinksEarned);
  const freeLinkLimit = getEffectiveFreeLinkLimit(bonusLinksEarned);
  const linkCount = Number.isFinite(params.linkCount)
    ? Math.max(0, Math.floor(params.linkCount))
    : 0;
  return {
    current_plan: "free" as const,
    is_signed_in: true as const,
    surface: sanitizeAnalyticsSource(params.surface, params.defaultSurface),
    link_count: linkCount,
    free_link_limit: freeLinkLimit,
    bonus_links_earned: bonusLinksEarned,
    has_bonus_slots: bonusLinksEarned > 0,
    at_free_limit: linkCount >= freeLinkLimit,
  };
}

export function trackOnboardingCompleted(params: {
  userId?: string | null;
  isSignedIn: boolean;
  effectivePlan: PlanTier;
  isPlanLoaded: boolean;
  isLegacyPlanChecked: boolean;
  activeLegacyPlan?: string | null;
  hasUnlimitedLinks?: boolean;
  wasReferred: boolean;
  bonusLinksEarned: number;
  surface?: string;
  now?: number;
  storage?: StorageLike | null;
  fallbackStorage?: StorageLike | null;
}): boolean {
  if (!isFreeActivationEligible(params)) return false;
  const userId = params.userId!.trim();
  const storages = resolveCascadeStorages(params.storage, params.fallbackStorage);
  const dedupeKey = `${userId}:${ACTIVATION_EVENTS.onboardingCompleted}`;
  if (
    hasCascadeDedupeKey(memoryActivationDedupeSet, ACTIVATION_DEDUPE_PREFIX, dedupeKey, storages)
  ) {
    return false;
  }

  const now = params.now ?? Date.now();
  const wasReferred = Boolean(params.wasReferred);
  writeCascadeDedupeKey(memoryActivationDedupeSet, ACTIVATION_DEDUPE_PREFIX, dedupeKey, storages);
  writeActivationContext(
    {
      userId,
      onboardingCompletedAtMs: now,
      wasReferred,
    },
    storages,
  );

  safeCaptureForUser(ACTIVATION_EVENTS.onboardingCompleted, userId, {
    ...buildSharedActivationProperties({
      surface: params.surface ?? "onboarding",
      defaultSurface: "onboarding",
      linkCount: 0,
      bonusLinksEarned: params.bonusLinksEarned,
    }),
    was_referred: wasReferred,
  });

  return true;
}

export function trackActivationLinkMilestone(params: {
  userId?: string | null;
  isSignedIn: boolean;
  effectivePlan: PlanTier;
  isPlanLoaded: boolean;
  isLegacyPlanChecked: boolean;
  activeLegacyPlan?: string | null;
  hasUnlimitedLinks?: boolean;
  previousLinkCount: number;
  nextLinkCount: number;
  bonusLinksEarned: number;
  entryMethod?: ActivationEntryMethod | string;
  templateId?: string | null;
  surface?: string;
  now?: number;
  storage?: StorageLike | null;
  fallbackStorage?: StorageLike | null;
}): ActivationLinkMilestoneEvent[] {
  if (!isFreeActivationEligible(params)) return [];
  const milestones = resolveLinkActivationMilestones({
    previousLinkCount: params.previousLinkCount,
    nextLinkCount: params.nextLinkCount,
  });
  if (milestones.length === 0) return [];

  const userId = params.userId!.trim();
  const storages = resolveCascadeStorages(params.storage, params.fallbackStorage);
  const now = params.now ?? Date.now();
  const context = readActivationContext(userId, now, storages);

  const entryMethod: ActivationEntryMethod =
    params.entryMethod && ALLOWED_ACTIVATION_ENTRY_METHODS.has(params.entryMethod)
      ? (params.entryMethod as ActivationEntryMethod)
      : "manual";
  const rawTemplateId = params.templateId?.trim();
  const safeTemplateId =
    entryMethod !== "manual" && rawTemplateId && LINK_TEMPLATE_BY_ID.has(rawTemplateId)
      ? rawTemplateId
      : undefined;

  const emitted: ActivationLinkMilestoneEvent[] = [];
  for (const milestone of milestones) {
    const dedupeKey = `${userId}:${milestone}`;
    if (
      hasCascadeDedupeKey(memoryActivationDedupeSet, ACTIVATION_DEDUPE_PREFIX, dedupeKey, storages)
    ) {
      continue;
    }

    writeCascadeDedupeKey(memoryActivationDedupeSet, ACTIVATION_DEDUPE_PREFIX, dedupeKey, storages);

    safeCaptureForUser(milestone, userId, {
      ...buildSharedActivationProperties({
        surface: params.surface ?? "profile_add_link",
        defaultSurface: "profile_add_link",
        linkCount: params.nextLinkCount,
        bonusLinksEarned: params.bonusLinksEarned,
      }),
      entry_method: entryMethod,
      ...(safeTemplateId ? { template_id: safeTemplateId } : {}),
      ...(context?.secondsSinceOnboarding !== undefined
        ? { seconds_since_onboarding: context.secondsSinceOnboarding }
        : {}),
      ...(context !== null ? { was_referred: context.wasReferred } : {}),
    });

    emitted.push(milestone);
  }

  return emitted;
}

function sanitizeProfileShareChannel(raw?: string | null): ProfileShareChannel {
  const normalized = raw?.trim().toLowerCase() ?? "";
  return ALLOWED_PROFILE_SHARE_CHANNELS.has(normalized)
    ? (normalized as ProfileShareChannel)
    : "copy_link";
}

function toOptionalNonNegativeInt(raw?: number | null): number | undefined {
  if (typeof raw !== "number" || !Number.isFinite(raw) || raw < 0) return undefined;
  return Math.floor(raw);
}

function resolveProfileSharePlanProperty(params: {
  isSignedIn: boolean;
  isPlanLoaded?: boolean;
  isLegacyPlanChecked?: boolean;
  currentPlan?: PlanTier | string | null;
  activeLegacyPlan?: string | null;
}): PlanTier | "legacy" | undefined {
  if (!params.isSignedIn || params.isPlanLoaded === false || params.isLegacyPlanChecked === false) {
    return undefined;
  }
  const normalizedPlan = normalizePlanTier(params.currentPlan);
  if (normalizedPlan === "free" && hasActiveLegacySubscription(params.activeLegacyPlan)) {
    return "legacy";
  }
  return normalizedPlan;
}

function buildProfileSharedProperties(params: {
  channel: ProfileShareChannel;
  surface: string;
  isSignedIn: boolean;
  isOwner: boolean;
  planProperty?: PlanTier | "legacy";
  linkCount?: number;
  pageViews?: number;
  linkClicks?: number;
  activationContext: { wasReferred: boolean; secondsSinceOnboarding?: number } | null;
}): Record<string, unknown> {
  const properties: Record<string, unknown> = {
    channel: params.channel,
    surface: params.surface,
    is_signed_in: params.isSignedIn,
    is_owner: params.isOwner,
  };
  if (params.planProperty !== undefined) properties.current_plan = params.planProperty;
  if (params.linkCount !== undefined) properties.link_count = params.linkCount;
  if (params.pageViews !== undefined) {
    properties.page_views = params.pageViews;
    properties.has_views = params.pageViews > 0;
  }
  if (params.linkClicks !== undefined) properties.link_clicks = params.linkClicks;
  if (params.activationContext?.secondsSinceOnboarding !== undefined) {
    properties.seconds_since_onboarding = params.activationContext.secondsSinceOnboarding;
  }
  if (params.activationContext !== null) {
    properties.was_referred = params.activationContext.wasReferred;
  }
  return properties;
}

/**
 * Tracks a user-initiated profile share (`profile_shared`) with a closed-enum `channel` property.
 * - Zero PII: omits handle, URL, email, and userId from event properties.
 * - Omits `source` so it never collides with SEO or limit-upsell `source` breakdowns.
 * - Only identifies via `safeCaptureForUser` when signed in with the actor's own `userId`.
 * - Only attaches same-browser activation context and traffic counts for confirmed signed-in owners.
 * - Guards `current_plan` so unloaded or active legacy Stripe accounts never pollute `"free"` cohorts.
 */
export function trackProfileShared(params: {
  channel: ProfileShareChannel | string;
  surface: string;
  currentPlan?: PlanTier | string | null;
  isSignedIn: boolean;
  isOwner: boolean;
  userId?: string | null;
  isPlanLoaded?: boolean;
  isLegacyPlanChecked?: boolean;
  activeLegacyPlan?: string | null;
  linkCount?: number | null;
  pageViews?: number | null;
  linkClicks?: number | null;
  now?: number;
  storage?: StorageLike | null;
  fallbackStorage?: StorageLike | null;
}): boolean {
  const isSignedIn = Boolean(params.isSignedIn);
  const isOwner = Boolean(isSignedIn && params.isOwner);
  const trimmedUserId = isSignedIn ? params.userId?.trim() || null : null;

  const activationContext =
    isOwner && trimmedUserId
      ? readActivationContext(
          trimmedUserId,
          params.now ?? Date.now(),
          resolveCascadeStorages(params.storage, params.fallbackStorage),
        )
      : null;

  const properties = buildProfileSharedProperties({
    channel: sanitizeProfileShareChannel(params.channel),
    surface: sanitizeAnalyticsSource(params.surface, "profile_share_nudge"),
    isSignedIn,
    isOwner,
    planProperty: resolveProfileSharePlanProperty({ ...params, isSignedIn }),
    linkCount: toOptionalNonNegativeInt(params.linkCount),
    pageViews: isOwner ? toOptionalNonNegativeInt(params.pageViews) : undefined,
    linkClicks: isOwner ? toOptionalNonNegativeInt(params.linkClicks) : undefined,
    activationContext,
  });

  if (trimmedUserId) {
    safeCaptureForUser(PROFILE_SHARED_EVENT, trimmedUserId, properties);
  } else {
    safeCapture(PROFILE_SHARED_EVENT, properties);
  }

  return true;
}

interface FirstViewMilestoneTelemetryBaseParams {
  isOwner: boolean;
  userId?: string | null;
  isSignedIn: boolean;
  effectivePlan: PlanTier;
  isPlanLoaded: boolean;
  isLegacyPlanChecked: boolean;
  activeLegacyPlan?: string | null;
  hasUnlimitedLinks?: boolean;
  pageViews: number;
  linkClicks?: number | null;
  linkCount?: number | null;
  surface?: string;
  now?: number;
  storage?: StorageLike | null;
  fallbackStorage?: StorageLike | null;
}

function normalizeMilestoneMetric(raw?: number | null): number {
  return typeof raw === "number" && Number.isInteger(raw) && raw >= 0 ? raw : 0;
}

function buildFirstViewMilestoneProperties(
  userId: string,
  storages: readonly StorageLike[],
  params: FirstViewMilestoneTelemetryBaseParams,
): Record<string, unknown> {
  const linkClicks = normalizeMilestoneMetric(params.linkClicks);
  const linkCount = normalizeMilestoneMetric(params.linkCount);
  const activationContext = readActivationContext(userId, params.now ?? Date.now(), storages);

  return {
    current_plan: "free" as const,
    is_signed_in: true as const,
    surface: sanitizeAnalyticsSource(
      params.surface ?? FIRST_VIEW_MILESTONE_SURFACE,
      FIRST_VIEW_MILESTONE_SURFACE,
    ),
    page_views: params.pageViews,
    link_clicks: linkClicks,
    has_link_clicks: linkClicks > 0,
    link_count: linkCount,
    ...(activationContext?.secondsSinceOnboarding !== undefined
      ? { seconds_since_onboarding: activationContext.secondsSinceOnboarding }
      : {}),
    ...(activationContext !== null ? { was_referred: activationContext.wasReferred } : {}),
  };
}

function isEligibleFirstViewMilestonePayload(
  params: FirstViewMilestoneTelemetryBaseParams,
): boolean {
  return Boolean(
    params.isOwner &&
      isFreeActivationEligible(params) &&
      Number.isInteger(params.pageViews) &&
      params.pageViews >= 1,
  );
}

/**
 * Emits `first_view_milestone_viewed` once per signed-in Free owner (`localStorage` ->
 * `sessionStorage` -> memory `Set` dedupe) when live 30-day `pageViews >= 1`.
 * Strictly zero PII (no handle, URL, email, name, or `user_id` property) and omits `source`.
 */
export function trackFirstViewMilestoneViewed(
  params: FirstViewMilestoneTelemetryBaseParams,
): boolean {
  if (!isEligibleFirstViewMilestonePayload(params)) {
    return false;
  }

  const userId = params.userId!.trim();
  const storages = resolveCascadeStorages(params.storage, params.fallbackStorage);
  if (
    hasCascadeDedupeKey(
      memoryFirstViewMilestoneViewedSet,
      FIRST_VIEW_MILESTONE_VIEWED_DEDUPE_PREFIX,
      userId,
      storages,
    )
  ) {
    return false;
  }

  writeCascadeDedupeKey(
    memoryFirstViewMilestoneViewedSet,
    FIRST_VIEW_MILESTONE_VIEWED_DEDUPE_PREFIX,
    userId,
    storages,
  );

  safeCaptureForUser(
    FIRST_VIEW_MILESTONE_EVENTS.viewed,
    userId,
    buildFirstViewMilestoneProperties(userId, storages, params),
  );

  return true;
}

/**
 * Emits `first_view_milestone_clicked` when a signed-in Free owner clicks one of the milestone
 * jump CTAs (`"bookings"` or `"analytics"`). Validates target BEFORE ensuring the idempotent
 * `first_view_milestone_viewed` event has been recorded so ordered funnels remain intact.
 */
export function trackFirstViewMilestoneClicked(
  params: FirstViewMilestoneTelemetryBaseParams & {
    target: FirstViewMilestoneTarget | string;
  },
): boolean {
  const normalizedTarget =
    typeof params.target === "string" ? params.target.trim().toLowerCase() : "";
  if (!ALLOWED_FIRST_VIEW_MILESTONE_TARGETS.has(normalizedTarget)) {
    return false;
  }
  if (!isEligibleFirstViewMilestonePayload(params)) {
    return false;
  }

  const target = normalizedTarget as FirstViewMilestoneTarget;
  trackFirstViewMilestoneViewed(params);

  const userId = params.userId!.trim();
  const storages = resolveCascadeStorages(params.storage, params.fallbackStorage);

  safeCaptureForUser(FIRST_VIEW_MILESTONE_EVENTS.clicked, userId, {
    ...buildFirstViewMilestoneProperties(userId, storages, params),
    target,
    target_upsell_source: FIRST_VIEW_MILESTONE_UPSELL_SOURCE_BY_TARGET[target],
  });

  return true;
}

interface ProfileTractionPromptTelemetryBaseParams {
  isOwner: boolean;
  userId?: string | null;
  isSignedIn: boolean;
  effectivePlan: PlanTier;
  isPlanLoaded: boolean;
  isLegacyPlanChecked: boolean;
  activeLegacyPlan?: string | null;
  hasUnlimitedLinks?: boolean;
  pageViews: number;
  linkClicks: number;
  linkCount: number;
  surface?: string;
  now?: number;
  storage?: StorageLike | null;
  fallbackStorage?: StorageLike | null;
}

interface ValidatedProfileTractionPayload {
  userId: string;
  pageViews: number;
  linkClicks: number;
  linkCount: number;
  triggerReason: ProfileTractionTriggerReason;
}

function isValidNonNegativeInt(value: number): boolean {
  return Number.isInteger(value) && value >= 0;
}

function validateProfileTractionPromptPayload(
  params: ProfileTractionPromptTelemetryBaseParams,
): ValidatedProfileTractionPayload | null {
  if (!params.isOwner || !isFreeActivationEligible(params)) return null;
  if (
    !isValidNonNegativeInt(params.pageViews) ||
    !isValidNonNegativeInt(params.linkClicks) ||
    !isValidNonNegativeInt(params.linkCount) ||
    params.linkCount < 1
  ) {
    return null;
  }

  const triggerReason = resolveProfileTractionTriggerReason(params.pageViews, params.linkClicks);
  if (!triggerReason) return null;

  return {
    userId: params.userId!.trim(),
    pageViews: params.pageViews,
    linkClicks: params.linkClicks,
    linkCount: params.linkCount,
    triggerReason,
  };
}

function buildProfileTractionPromptProperties(
  validated: ValidatedProfileTractionPayload,
  storages: readonly StorageLike[],
  params: ProfileTractionPromptTelemetryBaseParams,
): Record<string, unknown> {
  const activationContext = readActivationContext(
    validated.userId,
    params.now ?? Date.now(),
    storages,
  );

  return {
    current_plan: "free" as const,
    is_signed_in: true as const,
    surface: sanitizeAnalyticsSource(
      params.surface ?? PROFILE_TRACTION_PROMPT_SURFACE,
      PROFILE_TRACTION_PROMPT_SURFACE,
    ),
    trigger_reason: validated.triggerReason,
    page_views: validated.pageViews,
    link_clicks: validated.linkClicks,
    has_link_clicks: validated.linkClicks > 0,
    link_count: validated.linkCount,
    ...(activationContext?.secondsSinceOnboarding !== undefined
      ? { seconds_since_onboarding: activationContext.secondsSinceOnboarding }
      : {}),
    ...(activationContext !== null ? { was_referred: activationContext.wasReferred } : {}),
  };
}

/**
 * Emits `profile_traction_prompt_viewed` once per signed-in Free owner (`localStorage` ->
 * `sessionStorage` -> memory `Set` dedupe) when live 30-day traffic meets
 * `pageViews >= 5 || linkClicks >= 1` and `linkCount >= 1`.
 * Strictly zero PII (no handle, URL, email, name, or `user_id` property) and omits `source`.
 */
export function trackProfileTractionPromptViewed(
  params: ProfileTractionPromptTelemetryBaseParams,
): boolean {
  const validated = validateProfileTractionPromptPayload(params);
  if (!validated) return false;

  const storages = resolveCascadeStorages(params.storage, params.fallbackStorage);
  if (
    hasCascadeDedupeKey(
      memoryProfileTractionPromptViewedSet,
      PROFILE_TRACTION_PROMPT_VIEWED_DEDUPE_PREFIX,
      validated.userId,
      storages,
    )
  ) {
    return false;
  }

  writeCascadeDedupeKey(
    memoryProfileTractionPromptViewedSet,
    PROFILE_TRACTION_PROMPT_VIEWED_DEDUPE_PREFIX,
    validated.userId,
    storages,
  );

  safeCaptureForUser(
    PROFILE_TRACTION_PROMPT_EVENTS.viewed,
    validated.userId,
    buildProfileTractionPromptProperties(validated, storages, params),
  );

  return true;
}

/**
 * Emits `profile_traction_prompt_clicked` when a signed-in Free owner clicks **Preview Bookings**
 * or **Preview 30-Day Analytics** inside the `/[handle]` traction prompt. Validates the closed
 * `target` enum BEFORE ensuring `profile_traction_prompt_viewed` has been emitted first.
 */
export function trackProfileTractionPromptClicked(
  params: ProfileTractionPromptTelemetryBaseParams & {
    target: ProfileTractionPromptTarget | string;
  },
): boolean {
  const normalizedTarget =
    typeof params.target === "string" ? params.target.trim().toLowerCase() : "";
  if (!ALLOWED_PROFILE_TRACTION_PROMPT_TARGETS.has(normalizedTarget)) {
    return false;
  }
  const validated = validateProfileTractionPromptPayload(params);
  if (!validated) return false;

  const target = normalizedTarget as ProfileTractionPromptTarget;
  trackProfileTractionPromptViewed(params);

  const storages = resolveCascadeStorages(params.storage, params.fallbackStorage);
  safeCaptureForUser(PROFILE_TRACTION_PROMPT_EVENTS.clicked, validated.userId, {
    ...buildProfileTractionPromptProperties(validated, storages, params),
    target,
    target_upsell_source: PROFILE_TRACTION_PROMPT_UPSELL_SOURCE_BY_TARGET[target],
  });

  return true;
}

/**
 * Emits `profile_traction_prompt_dismissed` once per signed-in Free owner when they dismiss the
 * `/[handle]` traction prompt, ensuring `profile_traction_prompt_viewed` precedes dismissal for
 * ordered funnel integrity and deduplicating rapid double-clicks via the 3-tier storage cascade.
 */
export function trackProfileTractionPromptDismissed(
  params: ProfileTractionPromptTelemetryBaseParams,
): boolean {
  const validated = validateProfileTractionPromptPayload(params);
  if (!validated) return false;

  const storages = resolveCascadeStorages(params.storage, params.fallbackStorage);
  if (
    hasCascadeDedupeKey(
      memoryProfileTractionPromptDismissedSet,
      PROFILE_TRACTION_PROMPT_DISMISSED_DEDUPE_PREFIX,
      validated.userId,
      storages,
    )
  ) {
    return false;
  }

  trackProfileTractionPromptViewed(params);
  writeCascadeDedupeKey(
    memoryProfileTractionPromptDismissedSet,
    PROFILE_TRACTION_PROMPT_DISMISSED_DEDUPE_PREFIX,
    validated.userId,
    storages,
  );

  safeCaptureForUser(
    PROFILE_TRACTION_PROMPT_EVENTS.dismissed,
    validated.userId,
    buildProfileTractionPromptProperties(validated, storages, params),
  );

  return true;
}

// ── Handle-Claim Acquisition Widget & Onboarding Prefill Events ──────────────

function resolveHandleClaimStatus(raw: HandleClaimStatus | string): HandleClaimStatus | null {
  if (typeof raw !== "string") return null;
  const normalized = raw.trim().toLowerCase();
  return ALLOWED_HANDLE_CLAIM_STATUSES.has(normalized) ? (normalized as HandleClaimStatus) : null;
}

/**
 * Emits `handle_claim_widget_checked` on settled availability/validation outcomes.
 * Strictly zero PII: never includes typed handle text, length, email, or error strings.
 */
export function trackHandleClaimWidgetChecked(params: {
  surface: string;
  status: HandleClaimStatus | string;
  hasRef: boolean;
}): boolean {
  const status = resolveHandleClaimStatus(params.status);
  if (!status) return false;
  safeCapture("handle_claim_widget_checked", {
    surface: sanitizeAnalyticsSource(params.surface, "home"),
    status,
    has_ref: Boolean(params.hasRef),
  });
  return true;
}

/**
 * Emits `handle_claim_widget_submitted` when a visitor submits a handle in the claim widget.
 * Strictly zero PII: never includes typed handle text, email, or arbitrary text.
 */
export function trackHandleClaimWidgetSubmitted(params: {
  surface: string;
  status: HandleClaimStatus | string;
  hasRef: boolean;
}): boolean {
  const status = resolveHandleClaimStatus(params.status);
  if (!status) return false;
  safeCapture("handle_claim_widget_submitted", {
    surface: sanitizeAnalyticsSource(params.surface, "home"),
    status,
    has_ref: Boolean(params.hasRef),
  });
  return true;
}

/**
 * Emits `onboarding_handle_prefilled` once an unclaimed signed-in user's prefilled handle
 * settles on `/onboarding` (`available` | `taken` | `invalid`). Strictly zero PII.
 */
export function trackOnboardingHandlePrefilled(params: {
  surface?: string | null;
  status: HandleClaimStatus | string;
  hasRef: boolean;
}): boolean {
  const status = resolveHandleClaimStatus(params.status);
  if (!status) return false;
  safeCapture("onboarding_handle_prefilled", {
    surface: sanitizeAnalyticsSource(params.surface, "onboarding"),
    status,
    has_ref: Boolean(params.hasRef),
  });
  return true;
}

// ── Plan Fit Estimator & Viral Handle-Claim Events ──────────────────────────

function resolveEstimatorTier(raw: PlanTier | string): PlanTier | null {
  if (typeof raw !== "string") return null;
  const normalized = raw.trim().toLowerCase();
  return ALLOWED_ESTIMATOR_TIERS.has(normalized) ? (normalized as PlanTier) : null;
}

function resolveEstimatorInterval(raw: PlanPeriod | string): PlanPeriod | null {
  if (typeof raw !== "string") return null;
  const normalized = raw.trim().toLowerCase();
  return ALLOWED_ESTIMATOR_INTERVALS.has(normalized) ? (normalized as PlanPeriod) : null;
}

function resolveUnclaimedHandleSurface(
  raw: UnclaimedHandleSurface | string,
): UnclaimedHandleSurface | null {
  if (typeof raw !== "string") return null;
  const normalized = raw.trim().toLowerCase();
  return ALLOWED_UNCLAIMED_HANDLE_SURFACES.has(normalized)
    ? (normalized as UnclaimedHandleSurface)
    : null;
}

function resolveProfileViralClaimSurface(
  raw: ProfileViralClaimSurface | string,
): ProfileViralClaimSurface | null {
  if (typeof raw !== "string") return null;
  const normalized = raw.trim().toLowerCase();
  return ALLOWED_PROFILE_VIRAL_CLAIM_SURFACES.has(normalized)
    ? (normalized as ProfileViralClaimSurface)
    : null;
}

/**
 * Emits `pricing_estimator_interacted` when a visitor toggles a need or billing cadence
 * on `/pricing`. Strictly zero PII: closed allowlists on tier and interval plus `has_ref` only.
 */
export function trackPricingEstimatorInteracted(params: {
  recommendedTier: PlanTier | string;
  billingInterval: PlanPeriod | string;
  hasRef: boolean;
}): boolean {
  const recommendedTier = resolveEstimatorTier(params.recommendedTier);
  const billingInterval = resolveEstimatorInterval(params.billingInterval);
  if (!recommendedTier || !billingInterval) return false;
  safeCapture("pricing_estimator_interacted", {
    recommended_tier: recommendedTier,
    billing_interval: billingInterval,
    has_ref: Boolean(params.hasRef),
  });
  return true;
}

/**
 * Emits `pricing_estimator_cta_clicked` when a visitor clicks the recommended-tier CTA
 * inside the `/pricing` Plan Fit Estimator. Strictly zero PII.
 */
export function trackPricingEstimatorCtaClicked(params: {
  recommendedTier: PlanTier | string;
  billingInterval: PlanPeriod | string;
  hasRef: boolean;
}): boolean {
  const recommendedTier = resolveEstimatorTier(params.recommendedTier);
  const billingInterval = resolveEstimatorInterval(params.billingInterval);
  if (!recommendedTier || !billingInterval) return false;
  safeCapture("pricing_estimator_cta_clicked", {
    recommended_tier: recommendedTier,
    billing_interval: billingInterval,
    has_ref: Boolean(params.hasRef),
  });
  return true;
}

/**
 * Emits `unclaimed_handle_cta_clicked` when a signed-out visitor clicks to claim an unclaimed
 * handle from `/[handle]`. Closed surface allowlist + `has_ref` only — zero PII.
 */
export function trackUnclaimedHandleCtaClicked(params: {
  surface: UnclaimedHandleSurface | string;
  hasRef: boolean;
}): boolean {
  const surface = resolveUnclaimedHandleSurface(params.surface);
  if (!surface) return false;
  safeCapture("unclaimed_handle_cta_clicked", {
    surface,
    has_ref: Boolean(params.hasRef),
  });
  return true;
}

/**
 * Emits `profile_viral_claim_submitted` when a signed-out visitor submits or clicks through
 * the public profile viral invite banner. Closed surface allowlist + `has_ref` only — zero PII.
 */
export function trackProfileViralClaimSubmitted(params: {
  surface: ProfileViralClaimSurface | string;
  hasRef: boolean;
}): boolean {
  const surface = resolveProfileViralClaimSurface(params.surface);
  if (!surface) return false;
  safeCapture("profile_viral_claim_submitted", {
    surface,
    has_ref: Boolean(params.hasRef),
  });
  return true;
}

// ── Pro Upsell Preview Events ────────────────────────────────────────────────

function resolveProPreviewType(raw: unknown): ProPreviewType | null {
  if (typeof raw !== "string") return null;
  const normalized = raw.trim().toLowerCase();
  return ALLOWED_PRO_PREVIEW_TYPES.has(normalized) ? (normalized as ProPreviewType) : null;
}

function resolveProPreviewSurface(raw: unknown): ProPreviewSurface | null {
  if (typeof raw !== "string") return null;
  const normalized = raw.trim().toLowerCase();
  return ALLOWED_PRO_PREVIEW_SURFACES.has(normalized) ? (normalized as ProPreviewSurface) : null;
}

/**
 * Emits `pro_preview_interacted` when a self-serve non-Pro owner interacts with an
 * illustrative Pro preview (`bookings`, `analytics`, `custom_domain`, `messaging`, or
 * `social_proof`) inside a locked Pro upsell gate.
 * Strictly zero PII: closed allowlists on `preview` and `surface` only (2 keys max;
 * never includes user IDs, handles, domains, emails, slot titles, or arbitrary strings).
 */
export function trackProPreviewInteracted(params: {
  preview: ProPreviewType | string;
  surface: ProPreviewSurface | string;
}): boolean {
  if (!params || typeof params !== "object") return false;
  const preview = resolveProPreviewType(params.preview);
  const surface = resolveProPreviewSurface(params.surface);
  if (!preview || !surface) return false;
  safeCapture(PRO_PREVIEW_INTERACTED_EVENT, {
    preview,
    surface,
  });
  return true;
}

function resolveProSummaryBillingPlan(raw: unknown): ProSummaryBillingPlan | null {
  if (typeof raw !== "string") return null;
  const normalized = raw.trim().toLowerCase();
  return ALLOWED_PRO_SUMMARY_BILLING_PLANS.has(normalized)
    ? (normalized as ProSummaryBillingPlan)
    : null;
}

function resolveProSummaryBillingSurface(raw: unknown): ProSummaryBillingSurface | null {
  if (typeof raw !== "string") return null;
  const normalized = raw.trim().toLowerCase();
  return ALLOWED_PRO_SUMMARY_BILLING_SURFACES.has(normalized)
    ? (normalized as ProSummaryBillingSurface)
    : null;
}

/**
 * Emits `pro_summary_billing_toggled` when a confirmed self-serve non-Pro owner switches
 * between Monthly and Annual pricing inside `DashboardProUnlockSummary`.
 * Strictly zero PII: closed allowlists on `billing_interval`, `current_plan`, and `surface`
 * only (3 keys max; rejects non-objects, arrays, prototype-pollution keys, and legacy/Pro plans).
 */
export function trackProSummaryBillingToggled(params: {
  billingInterval: PlanPeriod | string;
  currentPlan: ProSummaryBillingPlan | string;
  surface: ProSummaryBillingSurface | string;
}): boolean {
  if (!params || typeof params !== "object" || Array.isArray(params)) return false;
  const rawInterval = Object.hasOwn(params, "billingInterval")
    ? (params as Record<string, unknown>).billingInterval
    : undefined;
  const rawPlan = Object.hasOwn(params, "currentPlan")
    ? (params as Record<string, unknown>).currentPlan
    : undefined;
  const rawSurface = Object.hasOwn(params, "surface")
    ? (params as Record<string, unknown>).surface
    : undefined;

  const billingInterval =
    typeof rawInterval === "string" ? resolveEstimatorInterval(rawInterval) : null;
  const currentPlan = resolveProSummaryBillingPlan(rawPlan);
  const surface = resolveProSummaryBillingSurface(rawSurface);
  if (!billingInterval || !currentPlan || !surface) return false;

  safeCapture(PRO_SUMMARY_BILLING_TOGGLED_EVENT, {
    billing_interval: billingInterval,
    current_plan: currentPlan,
    surface,
  });
  return true;
}

// ── Interactive SEO Theme Previewer & Migration Checklist Events ─────────────

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readOwnValue(record: Record<string, unknown>, key: string): unknown {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

function resolveAllowlistedString<T extends string>(
  raw: unknown,
  allowlist: ReadonlySet<string>,
): T | null {
  if (typeof raw !== "string") return null;
  const normalized = raw.trim().toLowerCase();
  return allowlist.has(normalized) ? (normalized as T) : null;
}

/**
 * Emits `theme_previewer_interacted` when a visitor selects a blueprint, switches a theme,
 * or toggles a Pro conversion module inside `#live-theme-previewer`.
 * Strictly zero PII: closed allowlists on all enum values, strict boolean types, and never
 * captures typed handle text or free-form strings.
 */
export function trackThemePreviewerInteracted(params: {
  surface: ThemePreviewerSurface | string;
  templateSlug: TemplateSlug | string;
  themeSlug: ThemeSlug | string;
  action: ThemePreviewerInteractionAction | string;
  module?: ThemePreviewerModule | string;
  recommendedTier: ThemePreviewerRecommendedTier | string;
  hasCustomHandle: boolean;
  hasRef: boolean;
}): boolean {
  if (!isPlainRecord(params)) return false;

  const surface = resolveAllowlistedString<ThemePreviewerSurface>(
    readOwnValue(params, "surface"),
    ALLOWED_THEME_PREVIEWER_SURFACES,
  );
  const templateSlug = resolveAllowlistedString<TemplateSlug>(
    readOwnValue(params, "templateSlug"),
    ALLOWED_TEMPLATE_SLUGS,
  );
  const themeSlug = resolveAllowlistedString<ThemeSlug>(
    readOwnValue(params, "themeSlug"),
    ALLOWED_THEME_SLUGS,
  );
  const action = resolveAllowlistedString<ThemePreviewerInteractionAction>(
    readOwnValue(params, "action"),
    ALLOWED_THEME_PREVIEWER_INTERACTION_ACTIONS,
  );
  const recommendedTier = resolveAllowlistedString<ThemePreviewerRecommendedTier>(
    readOwnValue(params, "recommendedTier"),
    ALLOWED_THEME_PREVIEWER_TIERS,
  );
  const hasCustomHandle = readOwnValue(params, "hasCustomHandle");
  const hasRef = readOwnValue(params, "hasRef");

  if (
    !surface ||
    !templateSlug ||
    !themeSlug ||
    !action ||
    !recommendedTier ||
    typeof hasCustomHandle !== "boolean" ||
    typeof hasRef !== "boolean"
  ) {
    return false;
  }

  const rawModule = readOwnValue(params, "module");
  let resolvedModule: ThemePreviewerModule | undefined;
  if (action === "module_toggled") {
    const parsedModule = resolveAllowlistedString<ThemePreviewerModule>(
      rawModule,
      ALLOWED_THEME_PREVIEWER_MODULES,
    );
    if (!parsedModule) return false;
    resolvedModule = parsedModule;
  } else if (rawModule !== undefined) {
    return false;
  }

  safeCapture(THEME_PREVIEWER_INTERACTED_EVENT, {
    surface,
    template_slug: templateSlug,
    theme_slug: themeSlug,
    action,
    ...(resolvedModule ? { module: resolvedModule } : {}),
    recommended_tier: recommendedTier,
    has_custom_handle: hasCustomHandle,
    has_ref: hasRef,
  });
  return true;
}

/**
 * Emits `theme_previewer_cta_clicked` when a visitor clicks a Register or Pricing CTA
 * inside `#live-theme-previewer`. Strictly zero PII and closed allowlists only.
 */
export function trackThemePreviewerCtaClicked(params: {
  surface: ThemePreviewerSurface | string;
  templateSlug: TemplateSlug | string;
  themeSlug: ThemeSlug | string;
  action: ThemePreviewerCtaAction | string;
  recommendedTier: ThemePreviewerRecommendedTier | string;
  hasCustomHandle: boolean;
  hasRef: boolean;
}): boolean {
  if (!isPlainRecord(params)) return false;
  if (readOwnValue(params, "module") !== undefined) return false;

  const surface = resolveAllowlistedString<ThemePreviewerSurface>(
    readOwnValue(params, "surface"),
    ALLOWED_THEME_PREVIEWER_SURFACES,
  );
  const templateSlug = resolveAllowlistedString<TemplateSlug>(
    readOwnValue(params, "templateSlug"),
    ALLOWED_TEMPLATE_SLUGS,
  );
  const themeSlug = resolveAllowlistedString<ThemeSlug>(
    readOwnValue(params, "themeSlug"),
    ALLOWED_THEME_SLUGS,
  );
  const action = resolveAllowlistedString<ThemePreviewerCtaAction>(
    readOwnValue(params, "action"),
    ALLOWED_THEME_PREVIEWER_CTA_ACTIONS,
  );
  const recommendedTier = resolveAllowlistedString<ThemePreviewerRecommendedTier>(
    readOwnValue(params, "recommendedTier"),
    ALLOWED_THEME_PREVIEWER_TIERS,
  );
  const hasCustomHandle = readOwnValue(params, "hasCustomHandle");
  const hasRef = readOwnValue(params, "hasRef");

  if (
    !surface ||
    !templateSlug ||
    !themeSlug ||
    !action ||
    !recommendedTier ||
    typeof hasCustomHandle !== "boolean" ||
    typeof hasRef !== "boolean"
  ) {
    return false;
  }

  safeCapture(THEME_PREVIEWER_CTA_CLICKED_EVENT, {
    surface,
    template_slug: templateSlug,
    theme_slug: themeSlug,
    action,
    recommended_tier: recommendedTier,
    has_custom_handle: hasCustomHandle,
    has_ref: hasRef,
  });
  return true;
}

/**
 * Emits `migration_checklist_interacted` when a visitor checks a migration step or
 * toggles a feature capability inside `#migration-checklist` on `/compare/[slug]`.
 * Strictly zero PII, closed allowlists, finite bounded step count, and strict booleans.
 */
export function trackMigrationChecklistInteracted(params: {
  competitor: ComparisonSlug | string;
  action: MigrationChecklistInteractionAction | string;
  recommendedTier: PlanTier | string;
  stepsCompleted: number;
  hasRef: boolean;
}): boolean {
  if (!isPlainRecord(params)) return false;

  const competitor = resolveAllowlistedString<ComparisonSlug>(
    readOwnValue(params, "competitor"),
    ALLOWED_COMPARISON_SLUGS,
  );
  const action = resolveAllowlistedString<MigrationChecklistInteractionAction>(
    readOwnValue(params, "action"),
    ALLOWED_MIGRATION_CHECKLIST_INTERACTION_ACTIONS,
  );
  const recommendedTier = resolveAllowlistedString<PlanTier>(
    readOwnValue(params, "recommendedTier"),
    ALLOWED_ESTIMATOR_TIERS,
  );
  const rawStepsCompleted = readOwnValue(params, "stepsCompleted");
  const hasRef = readOwnValue(params, "hasRef");

  if (
    !competitor ||
    !action ||
    !recommendedTier ||
    typeof rawStepsCompleted !== "number" ||
    !Number.isFinite(rawStepsCompleted) ||
    typeof hasRef !== "boolean"
  ) {
    return false;
  }

  const stepsCompleted = Math.min(3, Math.max(0, Math.floor(rawStepsCompleted)));

  safeCapture(MIGRATION_CHECKLIST_INTERACTED_EVENT, {
    competitor,
    action,
    recommended_tier: recommendedTier,
    steps_completed: stepsCompleted,
    has_ref: hasRef,
  });
  return true;
}

/**
 * Emits `migration_checklist_cta_clicked` when a visitor clicks a Register or Pricing CTA
 * inside `#migration-checklist` on `/compare/[slug]`. Strictly zero PII.
 */
export function trackMigrationChecklistCtaClicked(params: {
  competitor: ComparisonSlug | string;
  action: MigrationChecklistCtaAction | string;
  recommendedTier: PlanTier | string;
  stepsCompleted: number;
  hasRef: boolean;
}): boolean {
  if (!isPlainRecord(params)) return false;

  const competitor = resolveAllowlistedString<ComparisonSlug>(
    readOwnValue(params, "competitor"),
    ALLOWED_COMPARISON_SLUGS,
  );
  const action = resolveAllowlistedString<MigrationChecklistCtaAction>(
    readOwnValue(params, "action"),
    ALLOWED_MIGRATION_CHECKLIST_CTA_ACTIONS,
  );
  const recommendedTier = resolveAllowlistedString<PlanTier>(
    readOwnValue(params, "recommendedTier"),
    ALLOWED_ESTIMATOR_TIERS,
  );
  const rawStepsCompleted = readOwnValue(params, "stepsCompleted");
  const hasRef = readOwnValue(params, "hasRef");

  if (
    !competitor ||
    !action ||
    !recommendedTier ||
    typeof rawStepsCompleted !== "number" ||
    !Number.isFinite(rawStepsCompleted) ||
    typeof hasRef !== "boolean"
  ) {
    return false;
  }

  const stepsCompleted = Math.min(3, Math.max(0, Math.floor(rawStepsCompleted)));

  safeCapture(MIGRATION_CHECKLIST_CTA_CLICKED_EVENT, {
    competitor,
    action,
    recommended_tier: recommendedTier,
    steps_completed: stepsCompleted,
    has_ref: hasRef,
  });
  return true;
}

// ── Creator Tool-Consolidation & Savings Calculator Events ───────────────────

/**
 * Emits `stack_savings_calculator_interacted` when a visitor picks an archetype preset,
 * toggles a capability, switches billing cadence, or commits a budget adjustment inside
 * `#stack-savings-calculator`. Strictly zero PII: closed allowlists on all enums, strict
 * boolean `has_ref`, zero free-form strings, and zero raw user-entered dollar amounts.
 */
export function trackStackSavingsCalculatorInteracted(params: {
  surface: StackCalculatorSurface | string;
  action: StackCalculatorAction | string;
  preset: StackTelemetryPreset | string;
  recommendedTier: PlanTier | string;
  billingInterval: PlanPeriod | string;
  comparisonOutcome: StackComparisonOutcome | string;
  hasRef: boolean;
}): boolean {
  if (!isPlainRecord(params)) return false;

  const surface = resolveAllowlistedString<StackCalculatorSurface>(
    readOwnValue(params, "surface"),
    ALLOWED_STACK_CALCULATOR_SURFACES,
  );
  const action = resolveAllowlistedString<StackCalculatorAction>(
    readOwnValue(params, "action"),
    ALLOWED_STACK_CALCULATOR_ACTIONS,
  );
  const preset = resolveAllowlistedString<StackTelemetryPreset>(
    readOwnValue(params, "preset"),
    ALLOWED_STACK_TELEMETRY_PRESETS,
  );
  const recommendedTier = resolveAllowlistedString<PlanTier>(
    readOwnValue(params, "recommendedTier"),
    ALLOWED_ESTIMATOR_TIERS,
  );
  const billingInterval = resolveAllowlistedString<PlanPeriod>(
    readOwnValue(params, "billingInterval"),
    ALLOWED_ESTIMATOR_INTERVALS,
  );
  const comparisonOutcome = resolveAllowlistedString<StackComparisonOutcome>(
    readOwnValue(params, "comparisonOutcome"),
    ALLOWED_STACK_COMPARISON_OUTCOMES,
  );
  const hasRef = readOwnValue(params, "hasRef");

  if (
    !surface ||
    !action ||
    !preset ||
    !recommendedTier ||
    !billingInterval ||
    !comparisonOutcome ||
    typeof hasRef !== "boolean"
  ) {
    return false;
  }

  safeCapture(STACK_SAVINGS_INTERACTED_EVENT, {
    surface,
    action,
    preset,
    recommended_tier: recommendedTier,
    billing_interval: billingInterval,
    comparison_outcome: comparisonOutcome,
    has_ref: hasRef,
  });
  return true;
}

/**
 * Emits `stack_savings_calculator_cta_clicked` when a visitor clicks a Register, Plan-Tier,
 * or Dashboard CTA inside `#stack-savings-calculator`. Strictly zero PII.
 */
export function trackStackSavingsCalculatorCtaClicked(params: {
  surface: StackCalculatorSurface | string;
  action: StackCalculatorCtaAction | string;
  preset: StackTelemetryPreset | string;
  recommendedTier: PlanTier | string;
  billingInterval: PlanPeriod | string;
  comparisonOutcome: StackComparisonOutcome | string;
  hasRef: boolean;
}): boolean {
  if (!isPlainRecord(params)) return false;

  const surface = resolveAllowlistedString<StackCalculatorSurface>(
    readOwnValue(params, "surface"),
    ALLOWED_STACK_CALCULATOR_SURFACES,
  );
  const action = resolveAllowlistedString<StackCalculatorCtaAction>(
    readOwnValue(params, "action"),
    ALLOWED_STACK_CALCULATOR_CTA_ACTIONS,
  );
  const preset = resolveAllowlistedString<StackTelemetryPreset>(
    readOwnValue(params, "preset"),
    ALLOWED_STACK_TELEMETRY_PRESETS,
  );
  const recommendedTier = resolveAllowlistedString<PlanTier>(
    readOwnValue(params, "recommendedTier"),
    ALLOWED_ESTIMATOR_TIERS,
  );
  const billingInterval = resolveAllowlistedString<PlanPeriod>(
    readOwnValue(params, "billingInterval"),
    ALLOWED_ESTIMATOR_INTERVALS,
  );
  const comparisonOutcome = resolveAllowlistedString<StackComparisonOutcome>(
    readOwnValue(params, "comparisonOutcome"),
    ALLOWED_STACK_COMPARISON_OUTCOMES,
  );
  const hasRef = readOwnValue(params, "hasRef");

  if (
    !surface ||
    !action ||
    !preset ||
    !recommendedTier ||
    !billingInterval ||
    !comparisonOutcome ||
    typeof hasRef !== "boolean"
  ) {
    return false;
  }

  safeCapture(STACK_SAVINGS_CTA_CLICKED_EVENT, {
    surface,
    action,
    preset,
    recommended_tier: recommendedTier,
    billing_interval: billingInterval,
    comparison_outcome: comparisonOutcome,
    has_ref: hasRef,
  });
  return true;
}

// ── Use-Case Pro Booking & Client-Review Preview Strip Events ────────────────

/**
 * Emits `use_case_pro_preview_interacted` when a visitor switches preview modes,
 * toggles billing cadence, steps the illustrative volume, or selects a sample slot inside
 * `#use-case-pro-preview` on `/use-cases/[slug]`.
 * Strictly zero PII: closed allowlists on all enums, strict boolean `has_ref`, zero free-form
 * strings, and zero raw numeric volume counts.
 */
export function trackUseCaseProPreviewInteracted(params: {
  useCaseSlug: UseCaseSlug | string;
  mode: UseCaseProPreviewMode | string;
  billingInterval: PlanPeriod | string;
  volumeTier: UseCasePreviewVolumeTier | string;
  action: UseCaseProPreviewAction | string;
  hasRef: boolean;
}): boolean {
  if (!isPlainRecord(params)) return false;

  const useCaseSlug = resolveAllowlistedString<UseCaseSlug>(
    readOwnValue(params, "useCaseSlug"),
    ALLOWED_USE_CASE_SLUGS,
  );
  const mode = resolveAllowlistedString<UseCaseProPreviewMode>(
    readOwnValue(params, "mode"),
    ALLOWED_USE_CASE_PRO_PREVIEW_MODES,
  );
  const billingInterval = resolveAllowlistedString<PlanPeriod>(
    readOwnValue(params, "billingInterval"),
    ALLOWED_ESTIMATOR_INTERVALS,
  );
  const volumeTier = resolveAllowlistedString<UseCasePreviewVolumeTier>(
    readOwnValue(params, "volumeTier"),
    ALLOWED_USE_CASE_PRO_PREVIEW_VOLUME_TIERS,
  );
  const action = resolveAllowlistedString<UseCaseProPreviewAction>(
    readOwnValue(params, "action"),
    ALLOWED_USE_CASE_PRO_PREVIEW_ACTIONS,
  );
  const hasRef = readOwnValue(params, "hasRef");

  if (
    !useCaseSlug ||
    !mode ||
    !billingInterval ||
    !volumeTier ||
    !action ||
    typeof hasRef !== "boolean"
  ) {
    return false;
  }

  safeCapture(USE_CASE_PRO_PREVIEW_INTERACTED_EVENT, {
    use_case_slug: useCaseSlug,
    mode,
    billing_interval: billingInterval,
    volume_tier: volumeTier,
    action,
    has_ref: hasRef,
  });
  return true;
}

/**
 * Emits `use_case_pro_preview_cta_clicked` when a visitor clicks a Register, Pricing Calculator,
 * Plan-Fit Estimator, or Dashboard CTA inside `#use-case-pro-preview` on `/use-cases/[slug]`.
 * Strictly zero PII: closed allowlists and disjoint CTA actions only.
 */
export function trackUseCaseProPreviewCtaClicked(params: {
  useCaseSlug: UseCaseSlug | string;
  mode: UseCaseProPreviewMode | string;
  billingInterval: PlanPeriod | string;
  volumeTier: UseCasePreviewVolumeTier | string;
  action: UseCaseProPreviewCtaAction | string;
  hasRef: boolean;
}): boolean {
  if (!isPlainRecord(params)) return false;

  const useCaseSlug = resolveAllowlistedString<UseCaseSlug>(
    readOwnValue(params, "useCaseSlug"),
    ALLOWED_USE_CASE_SLUGS,
  );
  const mode = resolveAllowlistedString<UseCaseProPreviewMode>(
    readOwnValue(params, "mode"),
    ALLOWED_USE_CASE_PRO_PREVIEW_MODES,
  );
  const billingInterval = resolveAllowlistedString<PlanPeriod>(
    readOwnValue(params, "billingInterval"),
    ALLOWED_ESTIMATOR_INTERVALS,
  );
  const volumeTier = resolveAllowlistedString<UseCasePreviewVolumeTier>(
    readOwnValue(params, "volumeTier"),
    ALLOWED_USE_CASE_PRO_PREVIEW_VOLUME_TIERS,
  );
  const action = resolveAllowlistedString<UseCaseProPreviewCtaAction>(
    readOwnValue(params, "action"),
    ALLOWED_USE_CASE_PRO_PREVIEW_CTA_ACTIONS,
  );
  const hasRef = readOwnValue(params, "hasRef");

  if (
    !useCaseSlug ||
    !mode ||
    !billingInterval ||
    !volumeTier ||
    !action ||
    typeof hasRef !== "boolean"
  ) {
    return false;
  }

  safeCapture(USE_CASE_PRO_PREVIEW_CTA_CLICKED_EVENT, {
    use_case_slug: useCaseSlug,
    mode,
    billing_interval: billingInterval,
    volume_tier: volumeTier,
    action,
    has_ref: hasRef,
  });
  return true;
}

// ── Features, Compare, Use Cases, Advertising, Privacy & Blog Pro Preview ────

/**
 * Emits `pro_conversion_preview_interacted` when a visitor switches Pro capability tabs,
 * toggles billing cadence, or picks a sample booking slot inside `#features-pro-preview`,
 * `#compare-hub-handle-preview`, `#use-cases-hub-pro-preview`, `#advertising-pro-preview`,
 * `#privacy-pro-preview`, or `#blog-pro-preview`. Strictly zero PII: closed allowlists on
 * all enums, strict booleans `has_custom_handle` and `has_ref`, and never transmits typed handle text.
 */
export function trackProConversionPreviewInteracted(params: {
  surface: ProConversionPreviewSurface | string;
  capability: ProConversionPreviewCapability | string;
  billingInterval: PlanPeriod | string;
  action: ProConversionPreviewAction | string;
  hasCustomHandle: boolean;
  hasRef: boolean;
}): boolean {
  if (!isPlainRecord(params)) return false;

  const surface = resolveAllowlistedString<ProConversionPreviewSurface>(
    readOwnValue(params, "surface"),
    ALLOWED_PRO_CONVERSION_PREVIEW_SURFACES,
  );
  const capability = resolveAllowlistedString<ProConversionPreviewCapability>(
    readOwnValue(params, "capability"),
    ALLOWED_PRO_CONVERSION_PREVIEW_CAPABILITIES,
  );
  const billingInterval = resolveAllowlistedString<PlanPeriod>(
    readOwnValue(params, "billingInterval"),
    ALLOWED_ESTIMATOR_INTERVALS,
  );
  const action = resolveAllowlistedString<ProConversionPreviewAction>(
    readOwnValue(params, "action"),
    ALLOWED_PRO_CONVERSION_PREVIEW_ACTIONS,
  );
  const hasCustomHandle = readOwnValue(params, "hasCustomHandle");
  const hasRef = readOwnValue(params, "hasRef");

  if (
    !surface ||
    !capability ||
    !billingInterval ||
    !action ||
    typeof hasCustomHandle !== "boolean" ||
    typeof hasRef !== "boolean"
  ) {
    return false;
  }

  safeCapture(PRO_CONVERSION_PREVIEW_INTERACTED_EVENT, {
    surface,
    capability,
    billing_interval: billingInterval,
    action,
    has_custom_handle: hasCustomHandle,
    has_ref: hasRef,
  });
  return true;
}

/**
 * Emits `pro_conversion_preview_cta_clicked` when a visitor clicks a Register, Pricing,
 * Plan-Fit, or Dashboard CTA inside `#features-pro-preview`, `#compare-hub-handle-preview`,
 * `#use-cases-hub-pro-preview`, `#advertising-pro-preview`, `#privacy-pro-preview`,
 * or `#blog-pro-preview`.
 * Strictly zero PII: closed allowlists, disjoint CTA actions, and never transmits typed handles.
 */
export function trackProConversionPreviewCtaClicked(params: {
  surface: ProConversionPreviewSurface | string;
  capability: ProConversionPreviewCapability | string;
  billingInterval: PlanPeriod | string;
  action: ProConversionPreviewCtaAction | string;
  hasCustomHandle: boolean;
  hasRef: boolean;
}): boolean {
  if (!isPlainRecord(params)) return false;

  const surface = resolveAllowlistedString<ProConversionPreviewSurface>(
    readOwnValue(params, "surface"),
    ALLOWED_PRO_CONVERSION_PREVIEW_SURFACES,
  );
  const capability = resolveAllowlistedString<ProConversionPreviewCapability>(
    readOwnValue(params, "capability"),
    ALLOWED_PRO_CONVERSION_PREVIEW_CAPABILITIES,
  );
  const billingInterval = resolveAllowlistedString<PlanPeriod>(
    readOwnValue(params, "billingInterval"),
    ALLOWED_ESTIMATOR_INTERVALS,
  );
  const action = resolveAllowlistedString<ProConversionPreviewCtaAction>(
    readOwnValue(params, "action"),
    ALLOWED_PRO_CONVERSION_PREVIEW_CTA_ACTIONS,
  );
  const hasCustomHandle = readOwnValue(params, "hasCustomHandle");
  const hasRef = readOwnValue(params, "hasRef");

  if (
    !surface ||
    !capability ||
    !billingInterval ||
    !action ||
    typeof hasCustomHandle !== "boolean" ||
    typeof hasRef !== "boolean"
  ) {
    return false;
  }

  safeCapture(PRO_CONVERSION_PREVIEW_CTA_CLICKED_EVENT, {
    surface,
    capability,
    billing_interval: billingInterval,
    action,
    has_custom_handle: hasCustomHandle,
    has_ref: hasRef,
  });
  return true;
}

// ── FAQ, Blog Index, Templates Hub, Contact, Terms, Compare & Template Matrix ─

/**
 * Emits `free_vs_pro_matrix_interacted` when a visitor toggles Annual/Monthly billing
 * or switches the plan focus filter inside `#faq-pro-matrix`, `#blog-index-pro-matrix`,
 * `#templates-hub-pro-matrix`, `#contact-pro-matrix`, `#terms-pro-matrix`,
 * `#compare-detail-pro-matrix` (on `/compare/[slug]`), `#template-detail-pro-matrix`
 * (on `/templates/[slug]`), or `#use-case-detail-pro-matrix` (on `/use-cases/[slug]`).
 * Strictly zero PII: closed allowlists on all enums (including required `comparisonSlug`
 * strictly on `compare_detail`, required `templateSlug` strictly on `template_detail`,
 * required `useCaseSlug` strictly on `use_case_detail`, and 3-way mutual rejection on
 * other surfaces), strict booleans `has_custom_handle` and `has_ref`, and never transmits
 * typed handle text.
 */
export function trackFreeVsProMatrixInteracted(params: {
  surface: FreeVsProMatrixSurface | string;
  comparisonSlug?: ComparisonSlug | string;
  templateSlug?: TemplateSlug | string;
  useCaseSlug?: UseCaseSlug | string;
  focus: FreeVsProMatrixFocus | string;
  billingInterval: PlanPeriod | string;
  action: FreeVsProMatrixAction | string;
  hasCustomHandle: boolean;
  hasRef: boolean;
}): boolean {
  if (!isPlainRecord(params)) return false;

  const surface = resolveAllowlistedString<FreeVsProMatrixSurface>(
    readOwnValue(params, "surface"),
    ALLOWED_FREE_VS_PRO_MATRIX_SURFACES,
  );
  const rawComparisonSlug = readOwnValue(params, "comparisonSlug");
  const rawTemplateSlug = readOwnValue(params, "templateSlug");
  const rawUseCaseSlug = readOwnValue(params, "useCaseSlug");
  const focus = resolveAllowlistedString<FreeVsProMatrixFocus>(
    readOwnValue(params, "focus"),
    ALLOWED_FREE_VS_PRO_MATRIX_FOCUSES,
  );
  const billingInterval = resolveAllowlistedString<PlanPeriod>(
    readOwnValue(params, "billingInterval"),
    ALLOWED_ESTIMATOR_INTERVALS,
  );
  const action = resolveAllowlistedString<FreeVsProMatrixAction>(
    readOwnValue(params, "action"),
    ALLOWED_FREE_VS_PRO_MATRIX_ACTIONS,
  );
  const hasCustomHandle = readOwnValue(params, "hasCustomHandle");
  const hasRef = readOwnValue(params, "hasRef");

  if (
    !surface ||
    !focus ||
    !billingInterval ||
    !action ||
    typeof hasCustomHandle !== "boolean" ||
    typeof hasRef !== "boolean"
  ) {
    return false;
  }

  let comparisonSlug: ComparisonSlug | null = null;
  let templateSlug: TemplateSlug | null = null;
  let useCaseSlug: UseCaseSlug | null = null;
  if (surface === "compare_detail") {
    if (rawTemplateSlug !== undefined || rawUseCaseSlug !== undefined) return false;
    comparisonSlug = resolveAllowlistedString<ComparisonSlug>(
      rawComparisonSlug,
      ALLOWED_COMPARISON_SLUGS,
    );
    if (!comparisonSlug) return false;
  } else if (surface === "template_detail") {
    if (rawComparisonSlug !== undefined || rawUseCaseSlug !== undefined) return false;
    templateSlug = resolveAllowlistedString<TemplateSlug>(rawTemplateSlug, ALLOWED_TEMPLATE_SLUGS);
    if (!templateSlug) return false;
  } else if (surface === "use_case_detail") {
    if (rawComparisonSlug !== undefined || rawTemplateSlug !== undefined) return false;
    useCaseSlug = resolveAllowlistedString<UseCaseSlug>(rawUseCaseSlug, ALLOWED_USE_CASE_SLUGS);
    if (!useCaseSlug) return false;
  } else if (
    rawComparisonSlug !== undefined ||
    rawTemplateSlug !== undefined ||
    rawUseCaseSlug !== undefined
  ) {
    return false;
  }

  safeCapture(FREE_VS_PRO_MATRIX_INTERACTED_EVENT, {
    surface,
    ...(comparisonSlug ? { comparison_slug: comparisonSlug } : {}),
    ...(templateSlug ? { template_slug: templateSlug } : {}),
    ...(useCaseSlug ? { use_case_slug: useCaseSlug } : {}),
    focus,
    billing_interval: billingInterval,
    action,
    has_custom_handle: hasCustomHandle,
    has_ref: hasRef,
  });
  return true;
}

/**
 * Emits `free_vs_pro_matrix_cta_clicked` when a visitor clicks a Register, Pricing,
 * Plan-Fit, or Dashboard CTA inside `#faq-pro-matrix`, `#blog-index-pro-matrix`,
 * `#templates-hub-pro-matrix`, `#contact-pro-matrix`, `#terms-pro-matrix`,
 * `#compare-detail-pro-matrix` (on `/compare/[slug]`), `#template-detail-pro-matrix`
 * (on `/templates/[slug]`), or `#use-case-detail-pro-matrix` (on `/use-cases/[slug]`).
 * Strictly zero PII: closed allowlists (including required `comparisonSlug` strictly on
 * `compare_detail`, required `templateSlug` strictly on `template_detail`, required
 * `useCaseSlug` strictly on `use_case_detail`, and 3-way mutual rejection on other
 * surfaces), disjoint CTA actions, and never transmits typed handles.
 */
export function trackFreeVsProMatrixCtaClicked(params: {
  surface: FreeVsProMatrixSurface | string;
  comparisonSlug?: ComparisonSlug | string;
  templateSlug?: TemplateSlug | string;
  useCaseSlug?: UseCaseSlug | string;
  focus: FreeVsProMatrixFocus | string;
  billingInterval: PlanPeriod | string;
  action: FreeVsProMatrixCtaAction | string;
  hasCustomHandle: boolean;
  hasRef: boolean;
}): boolean {
  if (!isPlainRecord(params)) return false;

  const surface = resolveAllowlistedString<FreeVsProMatrixSurface>(
    readOwnValue(params, "surface"),
    ALLOWED_FREE_VS_PRO_MATRIX_SURFACES,
  );
  const rawComparisonSlug = readOwnValue(params, "comparisonSlug");
  const rawTemplateSlug = readOwnValue(params, "templateSlug");
  const rawUseCaseSlug = readOwnValue(params, "useCaseSlug");
  const focus = resolveAllowlistedString<FreeVsProMatrixFocus>(
    readOwnValue(params, "focus"),
    ALLOWED_FREE_VS_PRO_MATRIX_FOCUSES,
  );
  const billingInterval = resolveAllowlistedString<PlanPeriod>(
    readOwnValue(params, "billingInterval"),
    ALLOWED_ESTIMATOR_INTERVALS,
  );
  const action = resolveAllowlistedString<FreeVsProMatrixCtaAction>(
    readOwnValue(params, "action"),
    ALLOWED_FREE_VS_PRO_MATRIX_CTA_ACTIONS,
  );
  const hasCustomHandle = readOwnValue(params, "hasCustomHandle");
  const hasRef = readOwnValue(params, "hasRef");

  if (
    !surface ||
    !focus ||
    !billingInterval ||
    !action ||
    typeof hasCustomHandle !== "boolean" ||
    typeof hasRef !== "boolean"
  ) {
    return false;
  }

  let comparisonSlug: ComparisonSlug | null = null;
  let templateSlug: TemplateSlug | null = null;
  let useCaseSlug: UseCaseSlug | null = null;
  if (surface === "compare_detail") {
    if (rawTemplateSlug !== undefined || rawUseCaseSlug !== undefined) return false;
    comparisonSlug = resolveAllowlistedString<ComparisonSlug>(
      rawComparisonSlug,
      ALLOWED_COMPARISON_SLUGS,
    );
    if (!comparisonSlug) return false;
  } else if (surface === "template_detail") {
    if (rawComparisonSlug !== undefined || rawUseCaseSlug !== undefined) return false;
    templateSlug = resolveAllowlistedString<TemplateSlug>(rawTemplateSlug, ALLOWED_TEMPLATE_SLUGS);
    if (!templateSlug) return false;
  } else if (surface === "use_case_detail") {
    if (rawComparisonSlug !== undefined || rawTemplateSlug !== undefined) return false;
    useCaseSlug = resolveAllowlistedString<UseCaseSlug>(rawUseCaseSlug, ALLOWED_USE_CASE_SLUGS);
    if (!useCaseSlug) return false;
  } else if (
    rawComparisonSlug !== undefined ||
    rawTemplateSlug !== undefined ||
    rawUseCaseSlug !== undefined
  ) {
    return false;
  }

  safeCapture(FREE_VS_PRO_MATRIX_CTA_CLICKED_EVENT, {
    surface,
    ...(comparisonSlug ? { comparison_slug: comparisonSlug } : {}),
    ...(templateSlug ? { template_slug: templateSlug } : {}),
    ...(useCaseSlug ? { use_case_slug: useCaseSlug } : {}),
    focus,
    billing_interval: billingInterval,
    action,
    has_custom_handle: hasCustomHandle,
    has_ref: hasRef,
  });
  return true;
}

// ── Existing Analytics Helpers (preserved for backwards compatibility) ───────

export function trackPageView(path: string, properties?: Record<string, unknown>) {
  safeCapture("$pageview", { path, ...properties });
}

export function trackButtonClick(buttonName: string, properties?: Record<string, unknown>) {
  safeCapture("button_clicked", { button_name: buttonName, ...properties });
}

export function trackFormSubmit(formName: string, properties?: Record<string, unknown>) {
  safeCapture("form_submitted", { form_name: formName, ...properties });
}

export function trackLinkClick(
  linkName: string,
  href: string,
  properties?: Record<string, unknown>,
) {
  safeCapture("link_clicked", { link_name: linkName, href, ...properties });
}

export function trackSignUp(method?: string) {
  safeCapture("user_signed_up", { method });
}

export function trackSignIn(method?: string) {
  safeCapture("user_signed_in", { method });
}

export function trackProfileCreated(
  handle: string,
  options?: { wasReferred?: boolean; refHandle?: string | null },
) {
  const safeRef = options?.wasReferred ? normalizeReferralHandle(options.refHandle) : null;
  safeCapture("profile_created", {
    handle,
    ...(options?.wasReferred !== undefined ? { was_referred: Boolean(options.wasReferred) } : {}),
    ...(safeRef ? { ref_handle: safeRef } : {}),
  });
}

export function trackLinkAdded(linkType?: string) {
  safeCapture("link_added", { link_type: linkType });
}

export function trackProfileLinkClicked(handle: string, linkUrl: string) {
  safeCapture("profile_link_clicked", { handle, link_url: linkUrl });
}

export function trackUpgradeStarted(plan: string) {
  safeCapture("upgrade_started", { plan });
}

export function trackUpgradeCompleted(plan: string) {
  safeCapture("upgrade_completed", { plan });
}

export function trackContactFormSubmitted() {
  safeCapture("contact_form_submitted");
}

export function track(eventName: string, properties?: Record<string, unknown>) {
  safeCapture(eventName, properties);
}
