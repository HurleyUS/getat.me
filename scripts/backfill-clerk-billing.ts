#!/usr/bin/env bun
/**
 * One-shot, idempotent Clerk Billing -> Convex `clerkBillingSnapshots` backfill.
 *
 * Security & safety guarantees:
 * - Strictly targets an explicit `prod:<slug>` Convex deployment (rejects stale
 *   `prod:third-oyster-960`, clears ambient `CONVEX_DEPLOY_KEY` unless verified,
 *   and scrubs cross-tool secrets between Clerk and Convex subprocesses).
 * - Two-phase read+plan-all before ANY mutation; `--dry-run` is the default.
 * - Optional `--free-only` fail-closed guard blocks any paid-tier mutation,
 *   legacy Stripe row, ghost `users` insert, or future `periodEnd` schedule.
 * - Optional `--rollback-out <path>` writes a non-PII, owner-only (`0o600`),
 *   exclusive no-clobber (`O_EXCL | O_NOFOLLOW`), gitignored pre-apply snapshot
 *   and `fsync`s it strictly before Phase 2 mutates any Convex row.
 * - Uses `Bun.spawn([...argv])` only with `stdin: "ignore"` and timeouts
 *   (zero shell interpolation, no secrets on argv).
 * - Projects Convex & Clerk user records down to non-PII billing fields
 *   immediately; never prints emails, names, phones, raw error bodies, or secrets.
 */
import {
  closeSync,
  constants,
  existsSync,
  fchmodSync,
  fsyncSync,
  lstatSync,
  mkdirSync,
  openSync,
  realpathSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import type { ClerkBillingSnapshotArgs } from "../lib/clerk-billing";
import {
  assertFreeOnlyPlan,
  buildClerkChildEnv,
  buildConvexChildEnv,
  buildRollbackSnapshot,
  extractFirstJsonValue,
  extractHttpStatusFromCliText,
  isFatalConvexCliError,
  isPausedConvexDeploymentError,
  isPayeeNotActiveError,
  isSystemicConvexCliError,
  normalizeClerkApiSubscription,
  parseBackfillCliArgs,
  planBackfillActions,
  projectExistingSnapshotRow,
  sanitizeCliStderrExcerpt,
  stripAnsiCodes,
  type BackfillCliConfig,
  type BackfillConvexUser,
  type BackfillExistingSnapshot,
  type BackfillRollbackSnapshot,
} from "../lib/clerk-billing-backfill";

const CLERK_USER_ID_PATTERN = /^user_[A-Za-z0-9]+$/;
const CONVEX_DATA_LIMIT = 1000;
const CLERK_PAGE_LIMIT = 100;
const MAX_CLERK_PAGES = 100;
const MAX_RETRIES = 4;
const SUBPROCESS_TIMEOUT_MS = 45_000;

class ConvexApplyError extends Error {
  readonly isPaused: boolean;
  readonly isSystemicFatal: boolean;

  constructor(message: string, options: { isPaused: boolean; isSystemicFatal: boolean }) {
    super(message);
    this.name = "ConvexApplyError";
    this.isPaused = options.isPaused;
    this.isSystemicFatal = options.isSystemicFatal;
  }
}

function printHelp(): void {
  console.log(`Usage: bun scripts/backfill-clerk-billing.ts [options]

Options:
  --deployment <prod:slug>  Target Convex production deployment (required; e.g. prod:quiet-elephant-218)
  --clerk-app <app_id>      Clerk application ID (required; e.g. app_...)
  --instance <prod>         Clerk instance (only "prod" is permitted; default: prod)
  --dry-run                 Read and print planned backfill actions without writing (default)
  --apply                   Execute planned applyClerkSnapshot writes on Convex
  --free-only               Fail closed before any write if any planned mutation touches a paid/legacy/non-free row
  --rollback-out <path>     Write a non-PII pre-apply rollback snapshot exclusively (0o600, no-clobber, gitignored)
  -h, --help                Show this help message
`);
}

function getConvexBin(): string {
  const cwdBin = resolve(process.cwd(), "node_modules/.bin/convex");
  if (existsSync(cwdBin)) return cwdBin;
  const repoBin = resolve(import.meta.dir, "..", "node_modules/.bin/convex");
  if (existsSync(repoBin)) return repoBin;
  return "convex";
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolvePromise) => setTimeout(resolvePromise, ms));
}

async function spawnCapture(
  cmd: string,
  args: string[],
  env: Record<string, string>,
  timeoutMs = SUBPROCESS_TIMEOUT_MS,
): Promise<{ exitCode: number; stdout: string; stderr: string }> {
  const proc = Bun.spawn([cmd, ...args], {
    cwd: process.cwd(),
    env,
    stdin: "ignore",
    stdout: "pipe",
    stderr: "pipe",
  });

  let timedOut = false;
  let forceKillTimer: ReturnType<typeof setTimeout> | undefined;
  const timeoutTimer = setTimeout(() => {
    timedOut = true;
    try {
      proc.kill("SIGTERM");
    } catch {
      // Child already exited
    }
    forceKillTimer = setTimeout(() => {
      try {
        proc.kill("SIGKILL");
      } catch {
        // Child already exited
      }
    }, 2_000);
  }, timeoutMs);

  try {
    const [stdout, stderr, exitCode] = await Promise.all([
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
      proc.exited,
    ]);
    if (timedOut) {
      throw new Error(`Command "${cmd}" timed out after ${timeoutMs}ms`);
    }
    return { exitCode, stdout, stderr };
  } finally {
    clearTimeout(timeoutTimer);
    if (forceKillTimer !== undefined) {
      clearTimeout(forceKillTimer);
    }
  }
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

function findNearestExistingAncestor(absPath: string): {
  existingAncestor: string;
  missingSegments: string[];
} {
  let cursor = absPath;
  const missingSegments: string[] = [];

  while (!existsSync(cursor)) {
    const parent = dirname(cursor);
    if (parent === cursor) {
      throw new Error(`Rollback target has no existing ancestor directory: ${absPath}`);
    }
    missingSegments.unshift(cursor.slice(parent.length).replace(/^\/+/, ""));
    cursor = parent;
  }

  return { existingAncestor: cursor, missingSegments };
}

const GIT_ENV_SCRUB_KEYS = new Set([
  "GIT_DIR",
  "GIT_WORK_TREE",
  "GIT_INDEX_FILE",
  "GIT_COMMON_DIR",
  "CLERK_SECRET_KEY",
  "CLERK_API_KEY",
  "CLERK_PLATFORM_TOKEN",
  "CLERK_WEBHOOK_SECRET",
  "CLERK_CONVEX_WEBHOOK_SECRET",
  "CONVEX_DEPLOY_KEY",
  "CONVEX_DEPLOYMENT",
  "CONVEX_ADMIN_KEY",
  "CONVEX_SELF_HOSTED_ADMIN_KEY",
]);

function buildScrubbedGitEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (typeof v === "string" && !GIT_ENV_SCRUB_KEYS.has(k)) {
      env[k] = v;
    }
  }
  return env;
}

function isAllowedSystemRootSymlink(pathValue: string): boolean {
  return process.platform === "darwin" && (pathValue === "/tmp" || pathValue === "/var");
}

function resolveCanonicalRollbackPaths(resolvedTargetPath: string): {
  realAncestor: string;
  missingSegments: string[];
  canonicalParent: string;
  canonicalTarget: string;
} {
  const parentDir = dirname(resolvedTargetPath);
  const { existingAncestor, missingSegments } = findNearestExistingAncestor(parentDir);
  const ancestorLstat = lstatSync(existingAncestor);
  if (ancestorLstat.isSymbolicLink() && !isAllowedSystemRootSymlink(existingAncestor)) {
    throw new Error(`Refusing --rollback-out: ancestor "${existingAncestor}" is a symbolic link`);
  }
  const realAncestor = realpathSync(existingAncestor);
  if (!lstatSync(realAncestor).isDirectory()) {
    throw new Error(`Rollback parent path is not a directory: ${parentDir}`);
  }
  const canonicalParent =
    missingSegments.length > 0 ? join(realAncestor, ...missingSegments) : realAncestor;
  const canonicalTarget = join(canonicalParent, basename(resolvedTargetPath));
  return { realAncestor, missingSegments, canonicalParent, canonicalTarget };
}

async function assertPathGitIgnoredIfInRepo(
  realAncestor: string,
  canonicalTarget: string,
): Promise<void> {
  const gitEnv = buildScrubbedGitEnv();

  const insideGitDirRes = await spawnCapture(
    "git",
    ["-C", realAncestor, "rev-parse", "--is-inside-git-dir"],
    gitEnv,
    10_000,
  );
  if (insideGitDirRes.exitCode === 0 && insideGitDirRes.stdout.trim() === "true") {
    throw new Error("Refusing --rollback-out inside a .git directory");
  }

  const topLevelRes = await spawnCapture(
    "git",
    ["-C", realAncestor, "rev-parse", "--show-toplevel"],
    gitEnv,
    10_000,
  );
  if (topLevelRes.exitCode !== 0) {
    if (/not a git repository/i.test(topLevelRes.stderr)) {
      return;
    }
    throw new Error(
      `Unable to verify gitignore status for rollback path: ${sanitizeCliStderrExcerpt(topLevelRes.stderr)}`,
    );
  }

  const repoRoot = realpathSync(topLevelRes.stdout.trim());
  const relFromRoot = relative(repoRoot, canonicalTarget);
  if (
    !relFromRoot ||
    relFromRoot === ".." ||
    relFromRoot.startsWith(`..${sep}`) ||
    isAbsolute(relFromRoot)
  ) {
    return;
  }

  const ignoreRes = await spawnCapture(
    "git",
    ["-C", repoRoot, "check-ignore", "-q", "--", relFromRoot],
    gitEnv,
    10_000,
  );
  if (ignoreRes.exitCode !== 0) {
    throw new Error(
      `Refusing --rollback-out inside git repository: "${relFromRoot}" is not gitignored (use .billing-snapshots/ or *billing-rollback*.json)`,
    );
  }
}

function assertTargetDoesNotExist(resolvedPath: string): void {
  try {
    lstatSync(resolvedPath);
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "ENOENT") return;
    throw err;
  }
  throw new Error(
    `Refusing to overwrite existing path or symlink "${resolvedPath}". Choose a fresh path so prior pre-apply snapshots are never clobbered.`,
  );
}

function createMissingDirsSafely(realAncestor: string, missingSegments: readonly string[]): void {
  let cursor = realAncestor;
  for (const segment of missingSegments) {
    cursor = join(cursor, segment);
    if (!existsSync(cursor)) {
      mkdirSync(cursor, { mode: 0o700 });
    }
    const stat = lstatSync(cursor);
    if (stat.isSymbolicLink() || !stat.isDirectory()) {
      throw new Error(
        `Refusing --rollback-out: parent "${cursor}" is a symlink or not a directory`,
      );
    }
  }
}

export async function writeRollbackSnapshotExclusive(
  targetPath: string,
  payload: BackfillRollbackSnapshot,
): Promise<string> {
  if (targetPath.includes("\0") || !targetPath.trim()) {
    throw new Error("Invalid --rollback-out path");
  }

  const resolved = resolve(process.cwd(), targetPath.trim());
  assertTargetDoesNotExist(resolved);
  const { realAncestor, missingSegments, canonicalTarget } =
    resolveCanonicalRollbackPaths(resolved);
  assertTargetDoesNotExist(canonicalTarget);
  await assertPathGitIgnoredIfInRepo(realAncestor, canonicalTarget);
  createMissingDirsSafely(realAncestor, missingSegments);

  const serialized = `${JSON.stringify(payload, null, 2)}\n`;
  let fd: number | undefined;
  let createdByUs = false;
  try {
    fd = openSync(
      canonicalTarget,
      constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | constants.O_NOFOLLOW,
      0o600,
    );
    createdByUs = true;
    fchmodSync(fd, 0o600);
    writeFileSync(fd, serialized, "utf8");
    fsyncSync(fd);
    return canonicalTarget;
  } catch (err) {
    if (createdByUs) {
      try {
        unlinkSync(canonicalTarget);
      } catch {
        // Best-effort cleanup of partially written file we created
      }
    }
    throw err;
  } finally {
    if (fd !== undefined) {
      closeSync(fd);
    }
  }
}

async function fetchClerkJson(
  config: BackfillCliConfig,
  apiPath: string,
): Promise<{ ok: true; data: unknown } | { ok: false; status?: number; errorBody: unknown }> {
  const env = buildClerkChildEnv(process.env);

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

async function fetchAllClerkUserIds(config: BackfillCliConfig): Promise<Set<string>> {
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

async function fetchClerkSubscriptionItemUserIds(config: BackfillCliConfig): Promise<Set<string>> {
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
  config: BackfillCliConfig,
  table: string,
): Promise<Array<Record<string, unknown>>> {
  const convexBin = getConvexBin();
  const env = buildConvexChildEnv(process.env, config.deployment);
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
    // Never include res.stdout here: `convex data users` streams raw JSONL PII rows on stdout.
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
  config: BackfillCliConfig,
  snapshot: ClerkBillingSnapshotArgs,
): Promise<void> {
  const convexBin = getConvexBin();
  const env = buildConvexChildEnv(process.env, config.deployment);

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

    const combinedOutput = [res.stderr, res.stdout].filter(Boolean).join("\n");
    const stderrExcerpt = sanitizeCliStderrExcerpt(combinedOutput);
    const isPaused = isPausedConvexDeploymentError(combinedOutput);
    const isSystemicFatal = isSystemicConvexCliError(combinedOutput);

    if (isFatalConvexCliError(combinedOutput)) {
      throw new ConvexApplyError(
        `applyClerkSnapshot fatal error for userId=${snapshot.userId} (exit=${res.exitCode}): ${stderrExcerpt}`,
        { isPaused, isSystemicFatal },
      );
    }

    if (attempt < 2) {
      await sleep(500 * 2 ** attempt);
      continue;
    }

    throw new ConvexApplyError(
      `applyClerkSnapshot failed for userId=${snapshot.userId} (exit=${res.exitCode}): ${stderrExcerpt}`,
      { isPaused, isSystemicFatal },
    );
  }
}

function rethrowIfFatalApplyError(deployment: string, err: unknown, message: string): void {
  if (!(err instanceof ConvexApplyError)) return;
  if (err.isPaused) {
    throw new Error(
      `Aborting backfill: Convex deployment ${deployment} is paused. Resume it in Convex Dashboard Settings, then re-run --apply.`,
    );
  }
  if (err.isSystemicFatal) {
    throw new Error(`Aborting backfill on systemic Convex error: ${message}`);
  }
}

async function executeBackfillWrites(
  config: BackfillCliConfig,
  plan: ReturnType<typeof planBackfillActions>,
): Promise<void> {
  const writeActions = plan.actions.filter(
    (action) =>
      (action.kind === "apply_subscription" || action.kind === "apply_baseline_free") &&
      action.snapshot !== undefined,
  );
  const failedUserIds: string[] = [];
  let appliedCount = 0;

  for (const action of writeActions) {
    const snapshot = action.snapshot!;
    try {
      await applySnapshotOnConvex(config, snapshot);
      appliedCount++;
      console.log(
        `[backfill] APPLIED userId=${action.userId} kind=${action.kind} plan=${action.derivedPlan} updatedAt=${snapshot.updatedAt}`,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "unknown error";
      failedUserIds.push(action.userId);
      console.error(`[backfill] ERROR userId=${action.userId}: ${message}`);
      rethrowIfFatalApplyError(config.deployment, err, message);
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

async function fetchClerkBillingStates(
  config: BackfillCliConfig,
  userIdsToQuery: ReadonlySet<string>,
): Promise<{
  clerkSubscriptionsByUserId: Map<string, ClerkBillingSnapshotArgs>;
  payeeNotActiveUserIds: Set<string>;
  orgScopedUserIds: Set<string>;
}> {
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

  return { clerkSubscriptionsByUserId, payeeNotActiveUserIds, orgScopedUserIds };
}

async function main(): Promise<void> {
  const parsedArgs = parseBackfillCliArgs(process.argv.slice(2));
  if (parsedArgs.kind === "help") {
    printHelp();
    process.exit(0);
  }
  const config = parsedArgs.config;

  console.log(
    `[backfill] mode=${config.mode} deployment=${config.deployment} clerkApp=${config.clerkApp} instance=${config.instance} freeOnly=${config.freeOnly}`,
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

  const existingSnapshots: BackfillExistingSnapshot[] = rawSnapshots.map(
    projectExistingSnapshotRow,
  );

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

  const { clerkSubscriptionsByUserId, payeeNotActiveUserIds, orgScopedUserIds } =
    await fetchClerkBillingStates(config, userIdsToQuery);

  const planNow = Date.now();
  const plan = planBackfillActions({
    clerkUserIds,
    clerkSubscriptionsByUserId,
    payeeNotActiveUserIds,
    orgScopedUserIds,
    convexUsers,
    existingSnapshots,
    legacySubscriptionUserIds,
    existingBookingAvailabilityUserIds,
    now: planNow,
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

  if (config.freeOnly) {
    assertFreeOnlyPlan({
      plan,
      convexUsers,
      existingSnapshots,
      legacySubscriptionUserIds,
      now: planNow,
    });
  }

  if (config.rollbackOut) {
    const rollbackPayload = buildRollbackSnapshot({
      capturedAtMs: planNow,
      mode: config.mode,
      deployment: config.deployment,
      clerkApp: config.clerkApp,
      instance: config.instance,
      plan,
      rawUsers,
      rawSnapshots,
      rawSubscriptions,
      rawBookingAvailability,
    });
    const writtenPath = await writeRollbackSnapshotExclusive(config.rollbackOut, rollbackPayload);
    console.log(
      `[backfill] wrote rollback snapshot (${rollbackPayload.affectedUserIds.length} affected user(s)) to ${writtenPath}`,
    );
  }

  if (config.mode === "dry-run") {
    const toWrite = plan.counts.apply_subscription + plan.counts.apply_baseline_free;
    console.log(`[backfill] DRY RUN complete. Would write ${toWrite} snapshot(s).`);
    return;
  }

  // Phase 2: Execute writes only after full plan passed validation and rollback snapshot was fsynced
  await executeBackfillWrites(config, plan);
}

if (import.meta.main) {
  await main();
}
