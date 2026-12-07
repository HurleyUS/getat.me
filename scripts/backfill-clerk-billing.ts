#!/usr/bin/env bun
/**
 * One-shot, idempotent Clerk Billing -> Convex `clerkBillingSnapshots` backfill.
 *
 * Security & safety guarantees:
 * - Strictly targets an explicit `prod:<slug>` Convex deployment (rejects stale
 *   `prod:third-oyster-960` and clears ambient `CONVEX_DEPLOY_KEY` unless verified).
 * - Two-phase read+plan-all before ANY mutation; `--dry-run` is the default.
 * - Uses `Bun.spawn([...argv])` only (zero shell interpolation, no secrets on argv).
 * - Projects Convex & Clerk user records down to `{ userId, subscriptionPlan }`
 *   immediately; never prints emails, names, phones, raw error bodies, or secrets.
 */
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import type { ClerkBillingSnapshotArgs } from "../lib/clerk-billing";
import {
  extractFirstJsonValue,
  extractHttpStatusFromCliText,
  isPayeeNotActiveError,
  normalizeClerkApiSubscription,
  planBackfillActions,
  sanitizeCliStderrExcerpt,
  stripAnsiCodes,
  type BackfillConvexUser,
  type BackfillExistingSnapshot,
} from "../lib/clerk-billing-backfill";

const DEPLOYMENT_PATTERN = /^prod:[a-z0-9-]+$/;
const CLERK_APP_PATTERN = /^app_[A-Za-z0-9]+$/;
const CLERK_USER_ID_PATTERN = /^user_[A-Za-z0-9]+$/;
const STALE_BLOCKED_DEPLOYMENT = "prod:third-oyster-960";
const CONVEX_DATA_LIMIT = 1000;
const CLERK_PAGE_LIMIT = 100;
const MAX_CLERK_PAGES = 100;
const MAX_RETRIES = 4;

interface CliConfig {
  mode: "dry-run" | "apply";
  deployment: string;
  deploymentSlug: string;
  clerkApp: string;
  instance: "prod";
}

function printHelp(): void {
  console.log(`Usage: bun scripts/backfill-clerk-billing.ts [options]

Options:
  --deployment <prod:slug>  Target Convex production deployment (required; e.g. prod:quiet-elephant-218)
  --clerk-app <app_id>      Clerk application ID (required; e.g. app_...)
  --instance <prod>         Clerk instance (only "prod" is permitted; default: prod)
  --dry-run                 Read and print planned backfill actions without writing (default)
  --apply                   Execute planned applyClerkSnapshot writes on Convex
  -h, --help                Show this help message
`);
}

function parseCliArgs(argv: string[]): CliConfig {
  const { values } = parseArgs({
    args: argv,
    strict: true,
    allowPositionals: false,
    options: {
      "dry-run": { type: "boolean" },
      apply: { type: "boolean" },
      deployment: { type: "string" },
      "clerk-app": { type: "string" },
      instance: { type: "string" },
      help: { type: "boolean", short: "h" },
    },
  });

  if (values.help) {
    printHelp();
    process.exit(0);
  }

  if (values["dry-run"] && values.apply) {
    throw new Error("Cannot combine --dry-run and --apply");
  }

  const deployment = (values.deployment ?? "").trim();
  if (!DEPLOYMENT_PATTERN.test(deployment)) {
    throw new Error(
      `Invalid or missing --deployment. Expected prod:<slug>, got "${deployment || "(empty)"}"`,
    );
  }
  if (deployment === STALE_BLOCKED_DEPLOYMENT) {
    throw new Error(`Refusing to target stale deployment ${STALE_BLOCKED_DEPLOYMENT}`);
  }

  const instance = (values.instance ?? "prod").trim();
  if (instance !== "prod") {
    throw new Error(
      `Only --instance prod is supported for production backfill (got "${instance}")`,
    );
  }

  const clerkApp = (values["clerk-app"] ?? "").trim();
  if (!CLERK_APP_PATTERN.test(clerkApp)) {
    throw new Error(
      `Invalid or missing --clerk-app. Expected app_<id>, got "${clerkApp || "(empty)"}"`,
    );
  }

  return {
    mode: values.apply ? "apply" : "dry-run",
    deployment,
    deploymentSlug: deployment.slice("prod:".length),
    clerkApp,
    instance: "prod",
  };
}

function getConvexBin(): string {
  const localBin = resolve(process.cwd(), "node_modules/.bin/convex");
  if (existsSync(localBin)) return localBin;
  return "convex";
}

function buildConvexChildEnv(config: CliConfig): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (typeof v === "string") env[k] = v;
  }

  const inheritedKey = env.CONVEX_DEPLOY_KEY?.trim() ?? "";
  if (inheritedKey) {
    const keyPrefix = inheritedKey.split("|")[0];
    if (keyPrefix !== config.deployment) {
      throw new Error(
        `Inherited CONVEX_DEPLOY_KEY target does not match --deployment (${config.deployment})`,
      );
    }
    env.CONVEX_DEPLOY_KEY = inheritedKey;
  } else {
    // Empty string (not undefined) blocks convex CLI dotenv fallback from loading stale .env keys.
    env.CONVEX_DEPLOY_KEY = "";
  }

  env.CONVEX_DEPLOYMENT = config.deployment;
  return env;
}

function buildClerkChildEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (typeof v === "string") env[k] = v;
  }
  env.CLERK_NO_UPDATE_CHECK = "1";
  return env;
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolvePromise) => setTimeout(resolvePromise, ms));
}

async function spawnCapture(
  cmd: string,
  args: string[],
  env: Record<string, string>,
): Promise<{ exitCode: number; stdout: string; stderr: string }> {
  const proc = Bun.spawn([cmd, ...args], {
    cwd: process.cwd(),
    env,
    stdout: "pipe",
    stderr: "pipe",
  });
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  return { exitCode, stdout, stderr };
}

function extractClerkErrorCodes(payload: unknown): string[] {
  if (!payload || typeof payload !== "object") return [];
  const errors = (payload as { errors?: unknown }).errors;
  if (!Array.isArray(errors)) return [];
  return errors
    .map((entry) =>
      entry && typeof entry === "object" && typeof (entry as { code?: unknown }).code === "string"
        ? (entry as { code: string }).code
        : null,
    )
    .filter((code): code is string => code !== null);
}

function parseRetryAfterMs(text: string): number | null {
  const match = stripAnsiCodes(text).match(/retry-after\s*[:=]\s*(\d+(?:\.\d+)?)/i);
  if (!match) return null;
  const seconds = Number(match[1]);
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  return Math.min(30_000, Math.ceil(seconds * 1000));
}

function isFatalConvexCliError(stderr: string): boolean {
  const cleaned = stripAnsiCodes(stderr);
  return /ArgumentValidationError|Could not find (?:public |internal )?function|Unauthenticated|explicit plan mapping|not unique|\.unique\(\)|deployment is paused/i.test(
    cleaned,
  );
}

async function fetchClerkJson(
  config: CliConfig,
  apiPath: string,
): Promise<{ ok: true; data: unknown } | { ok: false; status?: number; errorBody: unknown }> {
  const env = buildClerkChildEnv();

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await spawnCapture(
      "clerk",
      ["api", apiPath, "--app", config.clerkApp, "--instance", config.instance],
      env,
    );

    if (res.exitCode === 0) {
      const parsed = extractFirstJsonValue(res.stdout);
      if (parsed === null) {
        throw new Error(`Clerk API returned non-JSON payload for ${apiPath}`);
      }
      return { ok: true, data: parsed };
    }

    const errorBody =
      extractFirstJsonValue(res.stdout, { preferObject: true }) ??
      extractFirstJsonValue(res.stderr, { preferObject: true });
    const stdoutPreamble = stripAnsiCodes(res.stdout).split("{", 1)[0] ?? "";
    const statusText = `${res.stderr}\n${stdoutPreamble}`;
    const status = extractHttpStatusFromCliText(statusText, errorBody);

    // Detect deterministic payee_not_active immediately before any transient retry logic
    if (isPayeeNotActiveError(errorBody, status)) {
      return { ok: false, status, errorBody };
    }

    const codes = extractClerkErrorCodes(errorBody);
    const cleanedStderr = stripAnsiCodes(res.stderr);

    // Retry only on transient rate-limit / 5xx / network signals
    const isRateLimited =
      codes.includes("too_many_requests") ||
      status === 429 ||
      /rate[ _-]?limit|too many requests/i.test(cleanedStderr);
    const isServerTransient =
      (status !== undefined && status >= 500 && status <= 599) ||
      /ECONNRESET|ETIMEDOUT|EAI_AGAIN|fetch failed|socket hang up/i.test(cleanedStderr);

    if ((isRateLimited || isServerTransient) && attempt < MAX_RETRIES) {
      const retryAfterMs = isRateLimited ? parseRetryAfterMs(statusText) : null;
      // 1s -> 2s -> 4s -> 8s (15s total) on 429 clears Clerk's 10s rate-limit window
      const delayMs = retryAfterMs ?? (isRateLimited ? 1000 : 500) * 2 ** attempt;
      await sleep(delayMs);
      continue;
    }

    return { ok: false, status, errorBody };
  }

  throw new Error(`Clerk API retries exhausted for ${apiPath}`);
}

async function fetchAllClerkUserIds(config: CliConfig): Promise<Set<string>> {
  const userIds = new Set<string>();
  let offset = 0;

  for (let pageIndex = 0; pageIndex < MAX_CLERK_PAGES; pageIndex++) {
    const result = await fetchClerkJson(
      config,
      `/users?limit=${CLERK_PAGE_LIMIT}&offset=${offset}`,
    );
    if (!result.ok) {
      const codes = extractClerkErrorCodes(result.errorBody);
      throw new Error(
        `Failed to list Clerk users at offset=${offset} (status=${result.status ?? "unknown"}, codes=${codes.join(",") || "none"})`,
      );
    }

    if (!Array.isArray(result.data)) {
      throw new Error("Unexpected non-array response from Clerk /users");
    }

    for (const row of result.data) {
      const id =
        row && typeof row === "object" && typeof (row as { id?: unknown }).id === "string"
          ? (row as { id: string }).id
          : null;
      if (!id || !CLERK_USER_ID_PATTERN.test(id)) {
        throw new Error("Clerk /users returned an invalid user ID format");
      }
      userIds.add(id);
    }

    if (result.data.length < CLERK_PAGE_LIMIT) {
      return userIds;
    }
    offset += CLERK_PAGE_LIMIT;
  }

  throw new Error(`Clerk /users pagination exceeded ${MAX_CLERK_PAGES} pages`);
}

async function fetchClerkSubscriptionItemUserIds(config: CliConfig): Promise<Set<string>> {
  const userIds = new Set<string>();
  let offset = 0;
  let totalRead = 0;
  let expectedTotal: number | null = null;

  for (let pageIndex = 0; pageIndex < MAX_CLERK_PAGES; pageIndex++) {
    const result = await fetchClerkJson(
      config,
      `/billing/subscription_items?limit=${CLERK_PAGE_LIMIT}&offset=${offset}`,
    );
    if (!result.ok) {
      const codes = extractClerkErrorCodes(result.errorBody);
      throw new Error(
        `Failed to list Clerk billing subscription_items at offset=${offset} (status=${result.status ?? "unknown"}, codes=${codes.join(",") || "none"})`,
      );
    }

    const body = result.data as { data?: unknown; total_count?: unknown };
    if (!body || !Array.isArray(body.data)) {
      throw new Error("Unexpected response from Clerk /billing/subscription_items");
    }

    if (typeof body.total_count === "number") {
      expectedTotal = body.total_count;
    }

    totalRead += body.data.length;
    for (const item of body.data) {
      const payer =
        item && typeof item === "object" ? (item as { payer?: unknown }).payer : undefined;
      if (!payer || typeof payer !== "object") continue;
      const orgId = (payer as { organization_id?: unknown }).organization_id;
      const userId = (payer as { user_id?: unknown }).user_id;
      if (orgId) continue;
      if (typeof userId === "string" && CLERK_USER_ID_PATTERN.test(userId)) {
        userIds.add(userId);
      }
    }

    if (body.data.length < CLERK_PAGE_LIMIT) {
      if (expectedTotal !== null && totalRead < expectedTotal) {
        throw new Error(
          `Clerk /billing/subscription_items short read (${totalRead} < total_count ${expectedTotal})`,
        );
      }
      return userIds;
    }
    offset += CLERK_PAGE_LIMIT;
  }

  throw new Error(`Clerk /billing/subscription_items pagination exceeded ${MAX_CLERK_PAGES} pages`);
}

async function fetchConvexTable(
  config: CliConfig,
  table: string,
): Promise<Array<Record<string, unknown>>> {
  const convexBin = getConvexBin();
  const env = buildConvexChildEnv(config);
  const res = await spawnCapture(
    convexBin,
    [
      "data",
      table,
      "--deployment-name",
      config.deploymentSlug,
      "--limit",
      String(CONVEX_DATA_LIMIT),
      "--format",
      "jsonLines",
    ],
    env,
  );

  if (res.exitCode !== 0) {
    throw new Error(
      `Failed to read Convex table "${table}" on ${config.deployment} (exit=${res.exitCode}): ${sanitizeCliStderrExcerpt(res.stderr)}`,
    );
  }

  const rows: Array<Record<string, unknown>> = [];
  for (const line of res.stdout.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("{")) continue;
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("non-object JSON line");
      }
      rows.push(parsed as Record<string, unknown>);
    } catch {
      throw new Error(`Failed to parse JSON line from Convex table "${table}"`);
    }
  }

  if (rows.length >= CONVEX_DATA_LIMIT) {
    throw new Error(
      `Convex table "${table}" hit --limit ${CONVEX_DATA_LIMIT}; paginate before running backfill`,
    );
  }

  return rows;
}

async function applySnapshotOnConvex(
  config: CliConfig,
  snapshot: ClerkBillingSnapshotArgs,
): Promise<void> {
  const convexBin = getConvexBin();
  const env = buildConvexChildEnv(config);

  for (let attempt = 0; attempt <= 2; attempt++) {
    const res = await spawnCapture(
      convexBin,
      [
        "run",
        "--deployment-name",
        config.deploymentSlug,
        "subscriptions:applyClerkSnapshot",
        JSON.stringify(snapshot),
      ],
      env,
    );

    if (res.exitCode === 0) return;

    const stderrExcerpt = sanitizeCliStderrExcerpt(res.stderr);
    if (isFatalConvexCliError(res.stderr)) {
      throw new Error(
        `applyClerkSnapshot fatal error for userId=${snapshot.userId} (exit=${res.exitCode}): ${stderrExcerpt}`,
      );
    }

    if (attempt < 2) {
      await sleep(500 * 2 ** attempt);
      continue;
    }

    throw new Error(
      `applyClerkSnapshot failed for userId=${snapshot.userId} (exit=${res.exitCode}): ${stderrExcerpt}`,
    );
  }
}

async function main(): Promise<void> {
  const config = parseCliArgs(process.argv.slice(2));
  console.log(
    `[backfill] mode=${config.mode} deployment=${config.deployment} clerkApp=${config.clerkApp} instance=${config.instance}`,
  );

  // Phase 1: Read ALL Convex & Clerk state before mutating anything
  const [rawUsers, rawSubscriptions, rawSnapshots, rawBookingAvailability] = await Promise.all([
    fetchConvexTable(config, "users"),
    fetchConvexTable(config, "subscriptions"),
    fetchConvexTable(config, "clerkBillingSnapshots"),
    fetchConvexTable(config, "bookingAvailability"),
  ]);

  // Immediately project Convex records down to non-PII billing fields only
  const convexUsers: BackfillConvexUser[] = rawUsers.map((row) => {
    if (typeof row.userId !== "string" || !row.userId) {
      throw new Error("Convex users row missing userId");
    }
    return {
      userId: row.userId,
      subscriptionPlan: typeof row.subscriptionPlan === "string" ? row.subscriptionPlan : undefined,
    };
  });

  const existingSnapshots: BackfillExistingSnapshot[] = rawSnapshots.map((row) => {
    if (typeof row.userId !== "string" || typeof row.updatedAt !== "number") {
      throw new Error("Convex clerkBillingSnapshots row missing userId/updatedAt");
    }
    return { userId: row.userId, updatedAt: row.updatedAt };
  });

  const legacySubscriptionUserIds = new Set<string>();
  for (const row of rawSubscriptions) {
    if (typeof row.userId === "string") legacySubscriptionUserIds.add(row.userId);
  }

  const existingBookingAvailabilityUserIds = new Set<string>();
  for (const row of rawBookingAvailability) {
    if (typeof row.userId === "string") existingBookingAvailabilityUserIds.add(row.userId);
  }

  const [clerkUserIds, subscriptionItemUserIds] = await Promise.all([
    fetchAllClerkUserIds(config),
    fetchClerkSubscriptionItemUserIds(config),
  ]);

  console.log(
    `[backfill] loaded clerkUsers=${clerkUserIds.size} clerkSubItemUsers=${subscriptionItemUserIds.size} convexUsers=${convexUsers.length} existingSnapshots=${existingSnapshots.length} legacySubs=${legacySubscriptionUserIds.size}`,
  );

  // Target all real Clerk users who exist in Convex OR appear in Clerk subscription_items
  const userIdsToQuery = new Set<string>();
  for (const user of convexUsers) {
    if (CLERK_USER_ID_PATTERN.test(user.userId) && clerkUserIds.has(user.userId)) {
      userIdsToQuery.add(user.userId);
    }
  }
  for (const userId of subscriptionItemUserIds) {
    if (clerkUserIds.has(userId)) {
      userIdsToQuery.add(userId);
    }
  }

  const clerkSubscriptionsByUserId = new Map<string, ClerkBillingSnapshotArgs>();
  const payeeNotActiveUserIds = new Set<string>();
  const orgScopedUserIds = new Set<string>();

  for (const userId of Array.from(userIdsToQuery).sort()) {
    const encoded = encodeURIComponent(userId);
    const result = await fetchClerkJson(config, `/users/${encoded}/billing/subscription`);

    if (result.ok) {
      const normalized = normalizeClerkApiSubscription(userId, result.data);
      if (normalized) {
        clerkSubscriptionsByUserId.set(userId, normalized);
      } else {
        orgScopedUserIds.add(userId);
      }
      continue;
    }

    if (isPayeeNotActiveError(result.errorBody, result.status)) {
      payeeNotActiveUserIds.add(userId);
      continue;
    }

    const codes = extractClerkErrorCodes(result.errorBody);
    throw new Error(
      `Clerk billing lookup failed for userId=${userId} (status=${result.status ?? "unknown"}, codes=${codes.join(",") || "none"})`,
    );
  }

  const plan = planBackfillActions({
    clerkUserIds,
    clerkSubscriptionsByUserId,
    payeeNotActiveUserIds,
    orgScopedUserIds,
    convexUsers,
    existingSnapshots,
    legacySubscriptionUserIds,
    existingBookingAvailabilityUserIds,
  });

  console.log("[backfill] planned counts:", JSON.stringify(plan.counts));
  for (const action of plan.actions) {
    const bookingNote =
      action.willAutoInitBookingAvailability === true
        ? " [WILL_AUTO_INIT_BOOKING_AVAILABILITY]"
        : "";
    const itemsNote = action.snapshot ? ` items=${action.snapshot.items.length}` : "";
    console.log(
      `  - ${action.userId}: ${action.kind} plan=${action.derivedPlan}${itemsNote}${bookingNote} (${action.reason})`,
    );
  }

  if (plan.counts.needs_manual_review > 0) {
    throw new Error(
      `Aborting: ${plan.counts.needs_manual_review} user(s) flagged needs_manual_review`,
    );
  }

  if (config.mode === "dry-run") {
    const toWrite = plan.counts.apply_subscription + plan.counts.apply_baseline_free;
    console.log(`[backfill] DRY RUN complete. Would write ${toWrite} snapshot(s).`);
    return;
  }

  // Phase 2: Execute writes only after full plan passed validation
  const failedUserIds: string[] = [];
  let appliedCount = 0;

  for (const action of plan.actions) {
    if (
      (action.kind === "apply_subscription" || action.kind === "apply_baseline_free") &&
      action.snapshot
    ) {
      try {
        await applySnapshotOnConvex(config, action.snapshot);
        appliedCount++;
        console.log(
          `[backfill] APPLIED userId=${action.userId} kind=${action.kind} plan=${action.derivedPlan} updatedAt=${action.snapshot.updatedAt}`,
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : "unknown error";
        failedUserIds.push(action.userId);
        console.error(`[backfill] ERROR userId=${action.userId}: ${message}`);
        if (/deployment is paused/i.test(message)) {
          throw new Error(
            `Aborting backfill: Convex deployment ${config.deployment} is paused. Resume it in Convex Dashboard Settings, then re-run --apply.`,
          );
        }
      }
    }
  }

  console.log(
    `[backfill] APPLY summary: applied=${appliedCount} skipped_up_to_date=${plan.counts.skip_up_to_date} failed=${failedUserIds.length}`,
  );

  if (failedUserIds.length > 0) {
    throw new Error(
      `Backfill failed for ${failedUserIds.length} user(s): ${failedUserIds.join(", ")}`,
    );
  }
}

await main();
