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
    .replace(/\b(?:prod|dev):[a-z0-9-]+\|[^\s"']+/gi, "[REDACTED_CONVEX_KEY]")
    .replace(/\b(?:sk|pk|whsec)_(?:live|test)?_?[A-Za-z0-9_-]{8,}/g, "[REDACTED_KEY]")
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
