import { parseArgs } from "node:util";
import { z } from "zod";
import {
  clerkBillingItemSchema,
  highestClerkPlan,
  planFromId,
  type ClerkBillingSnapshotArgs,
  type ClerkBillingSnapshotItem,
} from "./clerk-billing";
import { hasFeatureAccess, normalizePlanTier, type PlanTier } from "./plans";

/**
 * Earliest valid Clerk epoch-millisecond timestamp (2001-09-09).
 * Prevents seconds-vs-milliseconds confusion and ensures every real Clerk
 * subscription strictly outranks baseline free snapshots (`updatedAt: 1`).
 */
export const MIN_CLERK_EPOCH_MS = 1_000_000_000_000;

/**
 * 5-minute clock-skew margin enforced by `--free-only` so slight local-vs-Convex
 * clock drift cannot misclassify a paid subscription near its `periodEnd`.
 */
export const FREE_ONLY_CLOCK_SKEW_BUFFER_MS = 300_000;

const DEPLOYMENT_PATTERN = /^prod:[a-z0-9-]+$/;
const CLERK_APP_PATTERN = /^app_[A-Za-z0-9]+$/;
const STALE_BLOCKED_DEPLOYMENT = "prod:third-oyster-960";

const CLERK_SECRET_ENV_KEYS = new Set([
  "CLERK_SECRET_KEY",
  "CLERK_API_KEY",
  "CLERK_PLATFORM_TOKEN",
  "CLERK_WEBHOOK_SECRET",
  "CLERK_CONVEX_WEBHOOK_SECRET",
]);

const CONVEX_SECRET_ENV_KEYS = new Set([
  "CONVEX_DEPLOY_KEY",
  "CONVEX_DEPLOYMENT",
  "CONVEX_ADMIN_KEY",
  "CONVEX_SELF_HOSTED_ADMIN_KEY",
]);

const PAID_GUARD_STATUSES = new Set(["active", "canceled", "past_due", "incomplete", "upcoming"]);

export interface BackfillCliConfig {
  mode: "dry-run" | "apply";
  deployment: string;
  deploymentSlug: string;
  clerkApp: string;
  instance: "prod";
  freeOnly: boolean;
  rollbackOut?: string;
}

type ParseBackfillCliResult = { kind: "help" } | { kind: "run"; config: BackfillCliConfig };

function parseRollbackOutArg(rawPath: string | undefined): string | undefined {
  if (rawPath === undefined) return undefined;
  if (rawPath.includes("\0")) {
    throw new Error("Invalid --rollback-out path: NUL bytes are not permitted");
  }
  const trimmed = rawPath.trim();
  if (!trimmed) {
    throw new Error("Invalid --rollback-out path: must be a non-empty file path");
  }
  return trimmed;
}

function parseRequiredPatternArg(
  raw: string | undefined,
  pattern: RegExp,
  label: string,
  expectedFormat: string,
): string {
  const value = (raw ?? "").trim();
  if (!pattern.test(value)) {
    throw new Error(
      `Invalid or missing ${label}. Expected ${expectedFormat}, got "${value || "(empty)"}"`,
    );
  }
  return value;
}

export function parseBackfillCliArgs(argv: string[]): ParseBackfillCliResult {
  const { values } = parseArgs({
    args: argv,
    strict: true,
    allowPositionals: false,
    options: {
      "dry-run": { type: "boolean" },
      apply: { type: "boolean" },
      "free-only": { type: "boolean" },
      "rollback-out": { type: "string" },
      deployment: { type: "string" },
      "clerk-app": { type: "string" },
      instance: { type: "string" },
      help: { type: "boolean", short: "h" },
    },
  });

  if (values.help) {
    return { kind: "help" };
  }

  if (values["dry-run"] && values.apply) {
    throw new Error("Cannot combine --dry-run and --apply");
  }

  const deployment = parseRequiredPatternArg(
    values.deployment,
    DEPLOYMENT_PATTERN,
    "--deployment",
    "prod:<slug>",
  );
  if (deployment === STALE_BLOCKED_DEPLOYMENT) {
    throw new Error(`Refusing to target stale deployment ${STALE_BLOCKED_DEPLOYMENT}`);
  }

  const instance = (values.instance ?? "prod").trim();
  if (instance !== "prod") {
    throw new Error(
      `Only --instance prod is supported for production backfill (got "${instance}")`,
    );
  }

  const clerkApp = parseRequiredPatternArg(
    values["clerk-app"],
    CLERK_APP_PATTERN,
    "--clerk-app",
    "app_<id>",
  );

  return {
    kind: "run",
    config: {
      mode: values.apply ? "apply" : "dry-run",
      deployment,
      deploymentSlug: deployment.slice("prod:".length),
      clerkApp,
      instance: "prod",
      freeOnly: values["free-only"] === true,
      rollbackOut: parseRollbackOutArg(values["rollback-out"]),
    },
  };
}

export function buildConvexChildEnv(
  baseEnv: Record<string, string | undefined>,
  deployment: string,
): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(baseEnv)) {
    if (typeof v === "string" && !CLERK_SECRET_ENV_KEYS.has(k)) {
      env[k] = v;
    }
  }

  const inheritedKey = env.CONVEX_DEPLOY_KEY?.trim() ?? "";
  if (inheritedKey) {
    const pipeIndex = inheritedKey.indexOf("|");
    const keyPrefix = pipeIndex > 0 ? inheritedKey.slice(0, pipeIndex) : "";
    const keySecret = pipeIndex > 0 ? inheritedKey.slice(pipeIndex + 1).trim() : "";
    if (pipeIndex <= 0 || keyPrefix !== deployment || keySecret.length === 0) {
      throw new Error(
        `Inherited CONVEX_DEPLOY_KEY target does not match --deployment (${deployment})`,
      );
    }
    env.CONVEX_DEPLOY_KEY = inheritedKey;
  } else {
    // Empty string (not undefined) blocks convex CLI dotenv fallback from loading stale .env keys.
    env.CONVEX_DEPLOY_KEY = "";
  }

  env.CONVEX_DEPLOYMENT = deployment;
  return env;
}

export function buildClerkChildEnv(
  baseEnv: Record<string, string | undefined>,
): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(baseEnv)) {
    if (typeof v === "string" && !CONVEX_SECRET_ENV_KEYS.has(k)) {
      env[k] = v;
    }
  }
  env.CLERK_NO_UPDATE_CHECK = "1";
  return env;
}

export function isPausedConvexDeploymentError(output: string): boolean {
  return /deployment is paused/i.test(stripAnsiCodes(output));
}

export function isSystemicConvexCliError(output: string): boolean {
  const cleaned = stripAnsiCodes(output);
  return /Could not find (?:public |internal )?function|Unauthenticated|Failed to authenticate|Not logged in|deployment is paused/i.test(
    cleaned,
  );
}

export function isFatalConvexCliError(output: string): boolean {
  const cleaned = stripAnsiCodes(output);
  return (
    isSystemicConvexCliError(cleaned) ||
    /ArgumentValidationError|explicit plan mapping|Legacy subscription reconciliation requires review|Cannot specify|not unique|\.unique\(\)/i.test(
      cleaned,
    )
  );
}

const ANSI_CSI_PATTERN = new RegExp(`${String.fromCharCode(0x1b)}\\[[0-9;]*[A-Za-z]`, "g");

/** Strip ANSI CSI color/formatting escape sequences from CLI output. */
export function stripAnsiCodes(raw: string): string {
  return raw.replace(ANSI_CSI_PATTERN, "");
}

function findBalancedJsonEnd(text: string, start: number): number {
  const openChar = text[start];
  if (openChar !== "{" && openChar !== "[") return -1;
  const stack: string[] = [openChar === "{" ? "}" : "]"];
  let inString = false;
  let escaped = false;

  for (let i = start + 1; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      stack.push("}");
    } else if (ch === "[") {
      stack.push("]");
    } else if (ch === "}" || ch === "]") {
      const expected = stack.pop();
      if (expected !== ch) return -1;
      if (stack.length === 0) return i;
    }
  }
  return -1;
}

function scanBalancedJson(text: string, opener: "{" | "["): unknown {
  let idx = text.indexOf(opener);
  while (idx >= 0) {
    const end = findBalancedJsonEnd(text, idx);
    if (end > idx) {
      try {
        return JSON.parse(text.slice(idx, end + 1));
      } catch {
        // Keep scanning subsequent candidate blocks (e.g. skip `[404]` or `[ERROR]`)
      }
    }
    idx = text.indexOf(opener, idx + 1);
  }
  return null;
}

/**
 * Extract the first valid JSON object or array from CLI stdout/stderr, ignoring
 * ANSI escape codes, bracketed CLI prefixes (`[404]`, `[ERROR]`), and trailing notices.
 */
export function extractFirstJsonValue(raw: string, options?: { preferObject?: boolean }): unknown {
  const cleaned = stripAnsiCodes(raw);
  const trimmed = cleaned.trim();
  if (!trimmed) return null;

  try {
    return JSON.parse(trimmed);
  } catch {
    // Fall back to balanced block scanning
  }

  if (options?.preferObject) {
    const obj = scanBalancedJson(cleaned, "{");
    if (obj !== null) return obj;
    return scanBalancedJson(cleaned, "[");
  }

  // Scan candidate `{` and `[` positions in document order
  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch !== "{" && ch !== "[") continue;
    const end = findBalancedJsonEnd(cleaned, i);
    if (end > i) {
      try {
        return JSON.parse(cleaned.slice(i, end + 1));
      } catch {
        // Continue scanning past non-JSON brackets like `[404]`
      }
    }
  }
  return null;
}

/**
 * Extract an HTTP 4xx/5xx status code from a parsed Clerk error object or
 * non-JSON CLI status text without matching arbitrary 3-digit numbers inside
 * trace IDs or JSON payloads.
 */
export function extractHttpStatusFromCliText(
  nonJsonText: string,
  errorBody?: unknown,
): number | undefined {
  if (errorBody && typeof errorBody === "object") {
    const bodyStatus =
      (errorBody as { status?: unknown; statusCode?: unknown }).status ??
      (errorBody as { statusCode?: unknown }).statusCode;
    if (
      typeof bodyStatus === "number" &&
      Number.isInteger(bodyStatus) &&
      bodyStatus >= 400 &&
      bodyStatus <= 599
    ) {
      return bodyStatus;
    }
  }

  const cleaned = stripAnsiCodes(nonJsonText);
  const explicitMatch = cleaned.match(
    /(?:HTTP(?:\/[\d.]+)?|status(?:[ _-]?code)?)\s*[:=]?\s*([45]\d\d)\b/i,
  );
  if (explicitMatch) {
    return Number(explicitMatch[1]);
  }

  const bracketPrefixMatch = cleaned.match(/(?:^|\n)\s*(?:error\s*)?\[([45]\d\d)\]/i);
  if (bracketPrefixMatch) {
    return Number(bracketPrefixMatch[1]);
  }

  return undefined;
}

/** Sanitize and truncate CLI stderr for safe, non-PII operator diagnostics. */
export function sanitizeCliStderrExcerpt(stderr: string, maxLength = 200): string {
  const cleaned = stripAnsiCodes(stderr)
    .replace(
      /\b(?:prod|dev|preview|project|team):[a-z0-9-]+(?::[a-z0-9-]+)*\|[^\s"']+/gi,
      "[REDACTED_CONVEX_KEY]",
    )
    .replace(/\b(?:sk|pk|whsec)_(?:live|test)?_?[A-Za-z0-9_-]{8,}/g, "[REDACTED_KEY]")
    .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, "[REDACTED_JWT]")
    .replace(/\bBearer\s+\S+/gi, "Bearer [REDACTED]")
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[REDACTED_EMAIL]")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "(no stderr)";
  return cleaned.length > maxLength ? `${cleaned.slice(0, maxLength)}...` : cleaned;
}

const clerkApiPayerSchema = z
  .object({
    user_id: z.string().nullable().optional(),
    organization_id: z.string().nullable().optional(),
  })
  .nullable()
  .optional();

const clerkApiSubscriptionSchema = z.object({
  id: z.string().min(1),
  object: z.literal("commerce_subscription"),
  updated_at: z.number().int().nullable().optional(),
  created_at: z.number().int().nullable().optional(),
  payer: clerkApiPayerSchema,
  subscription_items: z.array(clerkBillingItemSchema).max(100).optional(),
  items: z.array(clerkBillingItemSchema).max(100).optional(),
});

const clerkErrorEnvelopeSchema = z.object({
  errors: z
    .array(
      z.object({
        code: z.string().min(1),
      }),
    )
    .min(1),
});

/**
 * Normalize a Clerk Backend API `GET /v1/users/{user_id}/billing/subscription`
 * response into `internal.subscriptions.applyClerkSnapshot` arguments.
 *
 * Returns `null` ONLY for organization-scoped subscriptions (skipped for B2C
 * user billing). Throws loudly on malformed shapes, mismatched payer user IDs,
 * invalid timestamps, or unrecognized active/canceled paid plans.
 */
export function normalizeClerkApiSubscription(
  expectedUserId: string,
  raw: unknown,
): ClerkBillingSnapshotArgs | null {
  const userId = expectedUserId.trim();
  if (!userId) {
    throw new Error("Expected Clerk userId is required");
  }

  const parsed = clerkApiSubscriptionSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error("Invalid Clerk billing subscription payload");
  }

  const data = parsed.data;
  if (data.payer?.organization_id) {
    return null;
  }
  if (data.payer?.user_id && data.payer.user_id !== userId) {
    throw new Error("Clerk billing subscription payer.user_id mismatch");
  }

  const rawItems = data.subscription_items ?? data.items;
  if (!rawItems) {
    throw new Error("Clerk billing subscription is missing subscription_items/items array");
  }

  const rawUpdatedAt = data.updated_at ?? data.created_at;
  if (
    typeof rawUpdatedAt !== "number" ||
    !Number.isInteger(rawUpdatedAt) ||
    rawUpdatedAt < MIN_CLERK_EPOCH_MS
  ) {
    throw new Error("Clerk billing subscription has invalid epoch-ms updated_at/created_at");
  }

  const items: ClerkBillingSnapshotItem[] = [];
  for (const item of rawItems) {
    if (item.payer?.organization_id) {
      return null;
    }
    if (item.payer?.user_id && item.payer.user_id !== userId) {
      throw new Error("Clerk billing subscription item payer.user_id mismatch");
    }

    const planId = item.plan_id ?? item.plan?.id;
    if (!planId) {
      throw new Error("Clerk billing subscription item has no plan ID");
    }

    const mappedPlan = planFromId(planId);
    const isExplicitFreePlan = item.plan?.slug === "free_user" || item.plan?.is_default === true;
    const isActiveOrCanceled = item.status === "active" || item.status === "canceled";

    if (isActiveOrCanceled && !mappedPlan && !isExplicitFreePlan) {
      throw new Error(`Unmapped paid Clerk plan ID: ${planId}`);
    }

    items.push({
      id: item.id,
      planId,
      status: item.status,
      periodEnd: item.period_end ?? null,
    });
  }

  return {
    userId,
    subscriptionId: data.id,
    updatedAt: rawUpdatedAt,
    items,
  };
}

/**
 * Strictly detects Clerk's `payee_not_active` response for users who have never
 * initialized Clerk Billing. Never returns `true` for 401/403/429/5xx,
 * `resource_not_found`, or malformed error bodies.
 */
export function isPayeeNotActiveError(raw: unknown, httpStatus?: number): boolean {
  if (httpStatus !== undefined && httpStatus !== 400 && httpStatus !== 404 && httpStatus !== 422) {
    return false;
  }

  const parsed = clerkErrorEnvelopeSchema.safeParse(raw);
  if (!parsed.success) {
    return false;
  }

  return parsed.data.errors.every((entry) => entry.code === "payee_not_active");
}

/**
 * Deterministic baseline free snapshot (`updatedAt: 1`) for verified
 * `payee_not_active` Convex users:
 * - Idempotent on repeated backfill runs (`previous.updatedAt >= 1`).
 * - Immediately superseded by any real Clerk webhook (`updated_at >= 1e12`).
 * - Activates `hasAuthoritativeSnapshot === true` so server-side gates hold.
 */
export function buildBaselineFreeSnapshot(userId: string): ClerkBillingSnapshotArgs {
  const trimmed = userId.trim();
  if (!trimmed) {
    throw new Error("userId is required for baseline free snapshot");
  }
  return {
    userId: trimmed,
    subscriptionId: `clerk_backfill_free:${trimmed}`,
    updatedAt: 1,
    items: [],
  };
}

export interface BackfillConvexUser {
  userId: string;
  subscriptionPlan?: string;
}

export interface BackfillExistingSnapshot {
  userId: string;
  updatedAt: number;
  subscriptionId?: string;
  items?: ClerkBillingSnapshotItem[];
}

type BackfillActionKind =
  | "apply_subscription"
  | "apply_baseline_free"
  | "skip_up_to_date"
  | "skip_demo_or_non_clerk"
  | "skip_non_convex_free"
  | "skip_legacy_subscription"
  | "skip_org_scoped"
  | "needs_manual_review";

interface BackfillAction {
  userId: string;
  kind: BackfillActionKind;
  derivedPlan: PlanTier;
  snapshot?: ClerkBillingSnapshotArgs;
  willAutoInitBookingAvailability?: boolean;
  reason: string;
}

interface PlanBackfillInput {
  clerkUserIds: ReadonlySet<string>;
  clerkSubscriptionsByUserId: ReadonlyMap<string, ClerkBillingSnapshotArgs>;
  payeeNotActiveUserIds: ReadonlySet<string>;
  orgScopedUserIds?: ReadonlySet<string>;
  convexUsers: readonly BackfillConvexUser[];
  existingSnapshots: readonly BackfillExistingSnapshot[];
  legacySubscriptionUserIds: ReadonlySet<string>;
  existingBookingAvailabilityUserIds: ReadonlySet<string>;
  now?: number;
}

interface BackfillPlanResult {
  actions: BackfillAction[];
  counts: Record<BackfillActionKind, number>;
}

/**
 * Pure two-phase backfill planner. Validates uniqueness invariants required by
 * `convex/subscriptions.ts` (`.unique()` on `users.by_userId` and
 * `clerkBillingSnapshots.by_userId`) and computes exact per-user actions
 * without mutating any state.
 */
export function planBackfillActions(input: PlanBackfillInput): BackfillPlanResult {
  const now = input.now ?? Date.now();

  const convexUsersById = new Map<string, BackfillConvexUser>();
  for (const user of input.convexUsers) {
    if (convexUsersById.has(user.userId)) {
      throw new Error(`Duplicate Convex users row detected for userId=${user.userId}`);
    }
    convexUsersById.set(user.userId, user);
  }

  const snapshotsById = new Map<string, BackfillExistingSnapshot>();
  for (const snapshot of input.existingSnapshots) {
    if (snapshotsById.has(snapshot.userId)) {
      throw new Error(
        `Duplicate Convex clerkBillingSnapshots row detected for userId=${snapshot.userId}`,
      );
    }
    snapshotsById.set(snapshot.userId, snapshot);
  }

  const allUserIds = new Set<string>();
  for (const user of input.convexUsers) allUserIds.add(user.userId);
  for (const userId of input.clerkSubscriptionsByUserId.keys()) allUserIds.add(userId);
  for (const userId of input.payeeNotActiveUserIds) allUserIds.add(userId);
  if (input.orgScopedUserIds) {
    for (const userId of input.orgScopedUserIds) allUserIds.add(userId);
  }

  const actions: BackfillAction[] = [];
  const counts: Record<BackfillActionKind, number> = {
    apply_subscription: 0,
    apply_baseline_free: 0,
    skip_up_to_date: 0,
    skip_demo_or_non_clerk: 0,
    skip_non_convex_free: 0,
    skip_legacy_subscription: 0,
    skip_org_scoped: 0,
    needs_manual_review: 0,
  };

  const pushAction = (action: BackfillAction) => {
    actions.push(action);
    counts[action.kind]++;
  };

  const sortedUserIds = Array.from(allUserIds).sort();

  for (const userId of sortedUserIds) {
    const convexUser = convexUsersById.get(userId);
    const existingSnapshot = snapshotsById.get(userId);
    const subscription = input.clerkSubscriptionsByUserId.get(userId);

    if (userId.startsWith("demo_") || !input.clerkUserIds.has(userId)) {
      pushAction({
        userId,
        kind: "skip_demo_or_non_clerk",
        derivedPlan: normalizePlanTier(convexUser?.subscriptionPlan),
        reason: userId.startsWith("demo_")
          ? "Demo showcase profile"
          : "User not present in Clerk production",
      });
      continue;
    }

    if (subscription) {
      const derivedPlan = highestClerkPlan(subscription.items, now);
      if (!convexUser && derivedPlan === "free") {
        pushAction({
          userId,
          kind: "skip_non_convex_free",
          derivedPlan,
          reason: "Clerk-only user with free/ended subscription (avoid ghost users doc)",
        });
        continue;
      }

      if (existingSnapshot && existingSnapshot.updatedAt >= subscription.updatedAt) {
        pushAction({
          userId,
          kind: "skip_up_to_date",
          derivedPlan,
          reason: `Existing snapshot updatedAt (${existingSnapshot.updatedAt}) >= Clerk (${subscription.updatedAt})`,
        });
        continue;
      }

      const willAutoInitBookingAvailability =
        hasFeatureAccess(derivedPlan, "booking") &&
        !input.existingBookingAvailabilityUserIds.has(userId);

      pushAction({
        userId,
        kind: "apply_subscription",
        derivedPlan,
        snapshot: subscription,
        willAutoInitBookingAvailability,
        reason: existingSnapshot
          ? `Advance snapshot updatedAt ${existingSnapshot.updatedAt} -> ${subscription.updatedAt}`
          : `Insert Clerk subscription snapshot (updatedAt=${subscription.updatedAt})`,
      });
      continue;
    }

    if (input.payeeNotActiveUserIds.has(userId)) {
      if (!convexUser) {
        pushAction({
          userId,
          kind: "skip_non_convex_free",
          derivedPlan: "free",
          reason: "Clerk-only payee_not_active user (avoid ghost users doc)",
        });
        continue;
      }

      if (input.legacySubscriptionUserIds.has(userId)) {
        pushAction({
          userId,
          kind: "skip_legacy_subscription",
          derivedPlan: normalizePlanTier(convexUser.subscriptionPlan),
          reason: "User has legacy Stripe subscription row",
        });
        continue;
      }

      const existingPlan = normalizePlanTier(convexUser.subscriptionPlan);
      if (existingPlan !== "free") {
        pushAction({
          userId,
          kind: "needs_manual_review",
          derivedPlan: existingPlan,
          reason: `Clerk payee_not_active conflicts with Convex users.subscriptionPlan=${existingPlan}`,
        });
        continue;
      }

      const baseline = buildBaselineFreeSnapshot(userId);
      if (existingSnapshot && existingSnapshot.updatedAt >= baseline.updatedAt) {
        pushAction({
          userId,
          kind: "skip_up_to_date",
          derivedPlan: "free",
          reason: `Existing snapshot updatedAt (${existingSnapshot.updatedAt}) >= baseline (${baseline.updatedAt})`,
        });
        continue;
      }

      pushAction({
        userId,
        kind: "apply_baseline_free",
        derivedPlan: "free",
        snapshot: baseline,
        reason: "Verified payee_not_active Convex free user -> baseline snapshot (updatedAt=1)",
      });
      continue;
    }

    if (input.orgScopedUserIds?.has(userId)) {
      pushAction({
        userId,
        kind: "skip_org_scoped",
        derivedPlan: normalizePlanTier(convexUser?.subscriptionPlan),
        reason: "Organization-scoped Clerk billing payer (skipped for B2C user billing)",
      });
      continue;
    }

    // Real Clerk user present in Convex users, not checked in Clerk subscription lookup
    if (convexUser) {
      pushAction({
        userId,
        kind: "needs_manual_review",
        derivedPlan: normalizePlanTier(convexUser.subscriptionPlan),
        reason: "Clerk user missing billing lookup result",
      });
    }
  }

  return { actions, counts };
}

function snapshotItemsEqual(
  leftItems: readonly ClerkBillingSnapshotItem[],
  rightItems: readonly ClerkBillingSnapshotItem[],
): boolean {
  if (leftItems.length !== rightItems.length) return false;
  for (let i = 0; i < leftItems.length; i++) {
    const left = leftItems[i];
    const right = rightItems[i];
    if (
      left.id !== right.id ||
      left.planId !== right.planId ||
      left.status !== right.status ||
      left.periodEnd !== right.periodEnd
    ) {
      return false;
    }
  }
  return true;
}

function isGuardedPaidItem(item: ClerkBillingSnapshotItem): boolean {
  return planFromId(item.planId) !== undefined && PAID_GUARD_STATUSES.has(item.status);
}

function isExpiredMetadataOnlyPaidSync(
  snapshot: ClerkBillingSnapshotArgs,
  existing: BackfillExistingSnapshot | undefined,
  cutoffNow: number,
): boolean {
  if (
    existing === undefined ||
    existing.items === undefined ||
    existing.subscriptionId !== snapshot.subscriptionId ||
    !snapshotItemsEqual(existing.items, snapshot.items)
  ) {
    return false;
  }
  return snapshot.items
    .filter(isGuardedPaidItem)
    .every(
      (item) =>
        (item.status === "active" || item.status === "canceled") &&
        item.periodEnd !== null &&
        item.periodEnd <= cutoffNow,
    );
}

function assertExistingSnapshotSafeForFreeOnly(
  userId: string,
  existing: BackfillExistingSnapshot,
  now: number,
  skewCutoff: number,
): void {
  if (existing.items === undefined) {
    throw new Error(
      `Aborting --free-only: existing snapshot for userId=${userId} is missing items for verification`,
    );
  }
  if (
    highestClerkPlan(existing.items, now) !== "free" ||
    highestClerkPlan(existing.items, skewCutoff) !== "free"
  ) {
    throw new Error(
      `Aborting --free-only: existing snapshot for userId=${userId} currently grants a paid plan`,
    );
  }
}

function assertFreeOnlySnapshotItems(
  userId: string,
  snapshot: ClerkBillingSnapshotArgs,
  existing: BackfillExistingSnapshot | undefined,
  now: number,
): void {
  const skewCutoff = now - FREE_ONLY_CLOCK_SKEW_BUFFER_MS;
  if (
    highestClerkPlan(snapshot.items, now) !== "free" ||
    highestClerkPlan(snapshot.items, skewCutoff) !== "free"
  ) {
    throw new Error(
      `Aborting --free-only: userId=${userId} snapshot evaluates to a paid plan within the clock-skew safety margin`,
    );
  }

  if (snapshot.items.some((item) => item.periodEnd !== null && item.periodEnd > skewCutoff)) {
    throw new Error(
      `Aborting --free-only: userId=${userId} snapshot has a periodEnd within/after the clock-skew margin that could schedule expireClerkPlan`,
    );
  }

  if (existing !== undefined) {
    assertExistingSnapshotSafeForFreeOnly(userId, existing, now, skewCutoff);
  }

  const hasIncomingPaidItem = snapshot.items.some(isGuardedPaidItem);
  const hasExistingPaidItem = existing?.items?.some(isGuardedPaidItem) ?? false;
  if (!hasIncomingPaidItem && !hasExistingPaidItem) return;

  if (!isExpiredMetadataOnlyPaidSync(snapshot, existing, skewCutoff)) {
    throw new Error(
      `Aborting --free-only: userId=${userId} snapshot contains a mapped paid-plan item that is not an updatedAt-only metadata sync on an existing expired snapshot`,
    );
  }
}

function assertFreeOnlyAction(
  action: BackfillAction,
  convexUsersById: ReadonlyMap<string, BackfillConvexUser>,
  existingSnapshotsById: ReadonlyMap<string, BackfillExistingSnapshot>,
  legacySubscriptionUserIds: ReadonlySet<string>,
  now: number,
): void {
  if (action.derivedPlan !== "free") {
    throw new Error(
      `Aborting --free-only: planned write for userId=${action.userId} has non-free derivedPlan=${action.derivedPlan}`,
    );
  }

  if (action.willAutoInitBookingAvailability === true) {
    throw new Error(
      `Aborting --free-only: planned write for userId=${action.userId} would auto-initialize bookingAvailability`,
    );
  }

  if (!action.snapshot || action.snapshot.userId !== action.userId) {
    throw new Error(
      `Aborting --free-only: planned write for userId=${action.userId} has missing or mismatched snapshot payload`,
    );
  }

  const convexUser = convexUsersById.get(action.userId);
  if (!convexUser) {
    throw new Error(
      `Aborting --free-only: planned write for userId=${action.userId} has no existing Convex users row`,
    );
  }

  if (
    convexUser.subscriptionPlan !== undefined &&
    convexUser.subscriptionPlan.trim().toLowerCase() !== "free"
  ) {
    throw new Error(
      `Aborting --free-only: userId=${action.userId} has non-free raw users.subscriptionPlan="${convexUser.subscriptionPlan}"`,
    );
  }

  if (legacySubscriptionUserIds.has(action.userId)) {
    throw new Error(
      `Aborting --free-only: userId=${action.userId} has a legacy Stripe subscriptions row`,
    );
  }

  assertFreeOnlySnapshotItems(
    action.userId,
    action.snapshot,
    existingSnapshotsById.get(action.userId),
    now,
  );
}

/**
 * Fail-closed guard for `--free-only` reconciliation runs.
 * Rejects any planned write that could grant, revoke, or mutate a paid subscription,
 * touch a legacy Stripe user, insert a ghost `users` row, schedule an `expireClerkPlan`
 * job, or overwrite a non-free raw `users.subscriptionPlan` string.
 */
export function assertFreeOnlyPlan(input: {
  plan: BackfillPlanResult;
  convexUsers: readonly BackfillConvexUser[];
  existingSnapshots: readonly BackfillExistingSnapshot[];
  legacySubscriptionUserIds: ReadonlySet<string>;
  now: number;
}): void {
  if (!Number.isFinite(input.now)) {
    throw new Error("Aborting --free-only: valid finite timestamp `now` is required");
  }

  const convexUsersById = new Map(input.convexUsers.map((user) => [user.userId, user]));
  const existingSnapshotsById = new Map(
    input.existingSnapshots.map((snapshot) => [snapshot.userId, snapshot]),
  );

  for (const action of input.plan.actions) {
    if (action.kind !== "apply_subscription" && action.kind !== "apply_baseline_free") {
      continue;
    }
    assertFreeOnlyAction(
      action,
      convexUsersById,
      existingSnapshotsById,
      input.legacySubscriptionUserIds,
      input.now,
    );
  }
}

interface RollbackUserRecord {
  _id: string;
  _creationTime: number | null;
  userId: string;
  hadSubscriptionPlanField: boolean;
  previousSubscriptionPlan: string | null;
}

interface RollbackSnapshotRecord {
  _id: string;
  _creationTime: number | null;
  userId: string;
  subscriptionId: string;
  updatedAt: number;
  items: ClerkBillingSnapshotItem[];
}

interface RollbackLegacySubscriptionRecord {
  _id: string;
  _creationTime: number | null;
  userId: string;
  subscriptionId: string;
  priceId: string;
  expires: number;
}

interface RollbackBookingAvailabilityRecord {
  _id: string;
  _creationTime: number | null;
  userId: string;
  enabled: boolean;
}

interface RollbackPlannedActionRecord {
  userId: string;
  kind: "apply_subscription" | "apply_baseline_free";
  derivedPlan: PlanTier;
  reason: string;
  plannedSnapshot: ClerkBillingSnapshotArgs;
}

export interface BackfillRollbackSnapshot {
  schemaVersion: 1;
  capturedAtMs: number;
  capturedAtIso: string;
  mode: "dry-run" | "apply";
  deployment: string;
  clerkApp: string;
  instance: "prod";
  counts: Record<BackfillActionKind, number>;
  affectedUserIds: string[];
  rollbackRunbook: string[];
  affectedUsers: RollbackUserRecord[];
  existingSnapshots: RollbackSnapshotRecord[];
  existingSubscriptions: RollbackLegacySubscriptionRecord[];
  existingBookingAvailability: RollbackBookingAvailabilityRecord[];
  plannedActions: RollbackPlannedActionRecord[];
}

export function projectExistingSnapshotRow(row: Record<string, unknown>): BackfillExistingSnapshot {
  if (
    typeof row.userId !== "string" ||
    typeof row.updatedAt !== "number" ||
    typeof row.subscriptionId !== "string" ||
    !Array.isArray(row.items)
  ) {
    throw new Error(
      "Convex clerkBillingSnapshots row missing userId/subscriptionId/updatedAt/items",
    );
  }
  return {
    userId: row.userId,
    updatedAt: row.updatedAt,
    subscriptionId: row.subscriptionId,
    items: projectSnapshotItems(row.items),
  };
}

function projectSnapshotItems(rawItems: unknown): ClerkBillingSnapshotItem[] {
  if (!Array.isArray(rawItems)) {
    throw new Error("Convex clerkBillingSnapshots row missing items array");
  }
  return rawItems.map((entry) => {
    if (!entry || typeof entry !== "object") {
      throw new Error("Convex clerkBillingSnapshots item is not an object");
    }
    const item = entry as Record<string, unknown>;
    const statusResult = clerkBillingItemSchema.shape.status.safeParse(item.status);
    if (
      typeof item.id !== "string" ||
      typeof item.planId !== "string" ||
      !statusResult.success ||
      (item.periodEnd !== null && typeof item.periodEnd !== "number")
    ) {
      throw new Error("Convex clerkBillingSnapshots item has invalid billing fields");
    }
    return {
      id: item.id,
      planId: item.planId,
      status: statusResult.data,
      periodEnd: item.periodEnd,
    };
  });
}

function toRollbackUserRecord(row: Record<string, unknown>, userId: string): RollbackUserRecord {
  if (typeof row._id !== "string" || !row._id) {
    throw new Error(`Convex users row missing _id for userId=${userId}`);
  }
  const hasField =
    Object.prototype.hasOwnProperty.call(row, "subscriptionPlan") &&
    row.subscriptionPlan !== undefined;
  return {
    _id: row._id,
    _creationTime: typeof row._creationTime === "number" ? row._creationTime : null,
    userId,
    hadSubscriptionPlanField: hasField,
    previousSubscriptionPlan:
      hasField && typeof row.subscriptionPlan === "string" ? row.subscriptionPlan : null,
  };
}

function projectRollbackUsers(
  rawUsers: readonly Record<string, unknown>[],
  affectedSet: ReadonlySet<string>,
): RollbackUserRecord[] {
  const result: RollbackUserRecord[] = [];
  for (const row of rawUsers) {
    if (typeof row.userId !== "string" || !affectedSet.has(row.userId)) continue;
    result.push(toRollbackUserRecord(row, row.userId));
  }
  return result.sort((a, b) => a.userId.localeCompare(b.userId));
}

function projectRollbackSnapshots(
  rawSnapshots: readonly Record<string, unknown>[],
  affectedSet: ReadonlySet<string>,
): RollbackSnapshotRecord[] {
  const result: RollbackSnapshotRecord[] = [];
  for (const row of rawSnapshots) {
    const userId = typeof row.userId === "string" ? row.userId : "";
    if (!affectedSet.has(userId)) continue;
    if (
      typeof row._id !== "string" ||
      typeof row.subscriptionId !== "string" ||
      typeof row.updatedAt !== "number"
    ) {
      throw new Error(
        `Convex clerkBillingSnapshots row missing required fields for userId=${userId}`,
      );
    }
    result.push({
      _id: row._id,
      _creationTime: typeof row._creationTime === "number" ? row._creationTime : null,
      userId,
      subscriptionId: row.subscriptionId,
      updatedAt: row.updatedAt,
      items: projectSnapshotItems(row.items),
    });
  }
  return result.sort((a, b) => a.userId.localeCompare(b.userId));
}

function projectRollbackSubscriptions(
  rawSubscriptions: readonly Record<string, unknown>[],
  affectedSet: ReadonlySet<string>,
): RollbackLegacySubscriptionRecord[] {
  const result: RollbackLegacySubscriptionRecord[] = [];
  for (const row of rawSubscriptions) {
    const userId = typeof row.userId === "string" ? row.userId : "";
    if (!affectedSet.has(userId)) continue;
    if (
      typeof row._id !== "string" ||
      typeof row.subscriptionId !== "string" ||
      typeof row.priceId !== "string" ||
      typeof row.expires !== "number"
    ) {
      throw new Error(`Convex subscriptions row missing required fields for userId=${userId}`);
    }
    result.push({
      _id: row._id,
      _creationTime: typeof row._creationTime === "number" ? row._creationTime : null,
      userId,
      subscriptionId: row.subscriptionId,
      priceId: row.priceId,
      expires: row.expires,
    });
  }
  return result.sort((a, b) => a.userId.localeCompare(b.userId) || a._id.localeCompare(b._id));
}

function projectRollbackBookingAvailability(
  rawBookingAvailability: readonly Record<string, unknown>[],
  affectedSet: ReadonlySet<string>,
): RollbackBookingAvailabilityRecord[] {
  const result: RollbackBookingAvailabilityRecord[] = [];
  for (const row of rawBookingAvailability) {
    const userId = typeof row.userId === "string" ? row.userId : "";
    if (!affectedSet.has(userId)) continue;
    if (typeof row._id !== "string" || typeof row.enabled !== "boolean") {
      throw new Error(
        `Convex bookingAvailability row missing required fields for userId=${userId}`,
      );
    }
    result.push({
      _id: row._id,
      _creationTime: typeof row._creationTime === "number" ? row._creationTime : null,
      userId,
      enabled: row.enabled,
    });
  }
  return result.sort((a, b) => a.userId.localeCompare(b.userId) || a._id.localeCompare(b._id));
}

/**
 * Strictly allowlist-projected, non-PII pre-apply rollback snapshot scoped ONLY
 * to users scheduled for mutation in `plan`.
 */
export function buildRollbackSnapshot(input: {
  capturedAtMs: number;
  mode: "dry-run" | "apply";
  deployment: string;
  clerkApp: string;
  instance: "prod";
  plan: BackfillPlanResult;
  rawUsers: readonly Record<string, unknown>[];
  rawSnapshots: readonly Record<string, unknown>[];
  rawSubscriptions: readonly Record<string, unknown>[];
  rawBookingAvailability: readonly Record<string, unknown>[];
}): BackfillRollbackSnapshot {
  const plannedWriteActions = input.plan.actions.filter(
    (
      action,
    ): action is BackfillAction & {
      kind: "apply_subscription" | "apply_baseline_free";
      snapshot: ClerkBillingSnapshotArgs;
    } =>
      (action.kind === "apply_subscription" || action.kind === "apply_baseline_free") &&
      action.snapshot !== undefined,
  );

  const affectedUserIds = plannedWriteActions
    .map((action) => action.userId)
    .sort((a, b) => a.localeCompare(b));
  const affectedSet = new Set(affectedUserIds);

  const plannedActions: RollbackPlannedActionRecord[] = plannedWriteActions
    .map((action) => ({
      userId: action.userId,
      kind: action.kind,
      derivedPlan: action.derivedPlan,
      reason: action.reason,
      plannedSnapshot: action.snapshot,
    }))
    .sort((a, b) => a.userId.localeCompare(b.userId));

  return {
    schemaVersion: 1,
    capturedAtMs: input.capturedAtMs,
    capturedAtIso: new Date(input.capturedAtMs).toISOString(),
    mode: input.mode,
    deployment: input.deployment,
    clerkApp: input.clerkApp,
    instance: input.instance,
    counts: { ...input.plan.counts },
    affectedUserIds,
    rollbackRunbook: [
      "1. applyClerkSnapshot is strictly monotonic (previous.updatedAt >= args.updatedAt no-ops) and cannot lower updatedAt or delete snapshots.",
      "2. NEVER run `convex import --replace` on the `users` table; this rollback file intentionally omits PII/profile fields.",
      "3. Live-webhook guard: before reverting any userId, verify the live clerkBillingSnapshots row still matches plannedActions[i].plannedSnapshot.subscriptionId and plannedSnapshot.updatedAt so a post-backfill real Clerk upgrade is never overwritten.",
      "4. Restore via Convex Dashboard Data UI or a targeted one-off internalMutation: delete clerkBillingSnapshots rows that were absent in existingSnapshots, restore subscriptionId/updatedAt/items on rows present in existingSnapshots by _id, and patch users by _id with { subscriptionPlan: undefined } when hadSubscriptionPlanField is false (or previousSubscriptionPlan when true).",
    ],
    affectedUsers: projectRollbackUsers(input.rawUsers, affectedSet),
    existingSnapshots: projectRollbackSnapshots(input.rawSnapshots, affectedSet),
    existingSubscriptions: projectRollbackSubscriptions(input.rawSubscriptions, affectedSet),
    existingBookingAvailability: projectRollbackBookingAvailability(
      input.rawBookingAvailability,
      affectedSet,
    ),
    plannedActions,
  };
}
