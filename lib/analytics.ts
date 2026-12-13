import posthog from "posthog-js";
import {
  INVITE_SHARE_METHODS,
  MAX_REFERRAL_BONUS_LINKS,
  normalizeReferralHandle,
  type InviteShareMethod,
} from "./invite-referrals";
import {
  PLAN_CATALOG,
  PLAN_RANK,
  getPlanNumericPrice,
  hasPlanAccess,
  normalizePlanTier,
  parsePaidPlanKey,
  type PaidPlanKey,
  type PlanPeriod,
  type PlanTier,
} from "./plans";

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
const PENDING_CHECKOUT_TTL_MS = 30 * 60 * 1000;
const RECENT_SUBSCRIPTION_WINDOW_MS = 10 * 60 * 1000;

const ALLOWED_INVITE_SHARE_METHODS = new Set<string>(INVITE_SHARE_METHODS);

let testingClient: AnalyticsClient | null = null;
const memoryStorage = new Map<string, string>();
const memoryDedupeSet = new Set<string>();
const memoryReferralLandingDedupeSet = new Set<string>();

export function setAnalyticsClientForTesting(client: AnalyticsClient | null): void {
  testingClient = client;
}

export function resetAnalyticsStateForTesting(): void {
  testingClient = null;
  memoryStorage.clear();
  memoryDedupeSet.clear();
  memoryReferralLandingDedupeSet.clear();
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
