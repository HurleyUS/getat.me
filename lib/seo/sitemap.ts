import type { MetadataRoute } from "next";
import { getHandleError } from "@/lib/handles";
import { toCanonicalUrl } from "@/lib/structured-data";

export interface PublicHandleSitemapRow {
  readonly handle: string;
  readonly _creationTime: number;
}

type SitemapHandlesStatus =
  | "ok"
  | "skipped_unconfigured"
  | "degraded_fetch_error"
  | "degraded_empty_handles";

interface SitemapEvaluationResult {
  readonly entries: MetadataRoute.Sitemap;
  readonly staticCount: number;
  readonly profileCount: number;
  readonly rawProfileCount: number;
  readonly status: SitemapHandlesStatus;
}

interface BuildSitemapEntriesParams {
  staticEntries: MetadataRoute.Sitemap;
  convexUrl?: string | null;
  timeoutMs?: number;
  fetchPublicHandles: (signal: AbortSignal) => Promise<readonly PublicHandleSitemapRow[]>;
  onError?: (error: unknown) => void;
}

const BLOCKED_CONVEX_HOSTS = new Set(["placeholder.convex.cloud", "third-oyster-960.convex.cloud"]);

/**
 * Parses and validates a clean HTTPS Convex origin for server-side public sitemap
 * queries (rejects placeholders, stale deployments, `.convex.site` HTTP action hosts,
 * credentials, ports, non-root paths, queries, and hashes).
 */
export function parseValidConvexSitemapOrigin(rawUrl?: string | null): string | null {
  const candidate = rawUrl?.trim();
  if (!candidate || !URL.canParse(candidate)) return null;
  const parsed = new URL(candidate);
  const host = parsed.hostname.toLowerCase();
  const hasForbiddenParts =
    parsed.protocol !== "https:" ||
    Boolean(parsed.username || parsed.password || parsed.port || parsed.search || parsed.hash) ||
    parsed.pathname !== "/";
  if (hasForbiddenParts || BLOCKED_CONVEX_HOSTS.has(host) || host.endsWith(".convex.site")) {
    return null;
  }
  return parsed.origin;
}

export function isValidConvexSitemapUrl(rawUrl?: string | null): boolean {
  return parseValidConvexSitemapOrigin(rawUrl) !== null;
}

type FetchHandlesOutcome =
  | { readonly kind: "resolved"; readonly profiles: unknown }
  | { readonly kind: "failed" };

async function fetchHandlesWithTimeout(
  fetchPublicHandles: (signal: AbortSignal) => Promise<readonly PublicHandleSitemapRow[]>,
  timeoutMs: number,
  onError?: (error: unknown) => void,
): Promise<FetchHandlesOutcome> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let timedOut = false;

  try {
    const timeoutPromise = new Promise<FetchHandlesOutcome>((resolve) => {
      timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
        onError?.(new Error(`Timed out after ${timeoutMs}ms`));
        resolve({ kind: "failed" });
      }, timeoutMs);
    });

    const handlesPromise: Promise<FetchHandlesOutcome> = Promise.resolve()
      .then(() => fetchPublicHandles(controller.signal))
      .then((profiles): FetchHandlesOutcome => ({ kind: "resolved", profiles }))
      .catch((error: unknown): FetchHandlesOutcome => {
        if (!timedOut) {
          onError?.(error);
        }
        return { kind: "failed" };
      });

    return await Promise.race([handlesPromise, timeoutPromise]);
  } catch (error) {
    onError?.(error);
    return { kind: "failed" };
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

function collectProfileSitemapEntries(
  profiles: readonly PublicHandleSitemapRow[],
  seenUrls: Set<string>,
): MetadataRoute.Sitemap {
  const profileEntries: MetadataRoute.Sitemap = [];
  for (const profile of profiles) {
    if (!profile || typeof profile.handle !== "string") continue;
    const normalized = profile.handle.trim().toLowerCase();
    // Require exact canonical lowercase to match `by_handle` lookups and prevent soft-404 URLs.
    if (profile.handle !== normalized || getHandleError(normalized) !== null) continue;
    const url = toCanonicalUrl(`/${normalized}`);
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);
    profileEntries.push({
      url,
      ...(Number.isFinite(profile._creationTime)
        ? { lastModified: new Date(profile._creationTime) }
        : {}),
      changeFrequency: "weekly",
      priority: 0.7,
    });
  }
  return profileEntries;
}

/**
 * Pure, Convex-SDK-free sitemap evaluator with bounded abort timeout, exact canonical
 * lowercase handle validation, reserved-handle filtering, deduplication, and explicit
 * degradation status (`degraded_fetch_error` vs `degraded_empty_handles`) so zero-handle
 * regressions never happen silently.
 */
export async function evaluateSitemapEntries(
  params: BuildSitemapEntriesParams,
): Promise<SitemapEvaluationResult> {
  const seenUrls = new Set<string>();
  const dedupedStatic: MetadataRoute.Sitemap = [];

  for (const entry of params.staticEntries) {
    if (!seenUrls.has(entry.url)) {
      seenUrls.add(entry.url);
      dedupedStatic.push(entry);
    }
  }

  const staticOnly = (
    status: Exclude<SitemapHandlesStatus, "ok">,
    rawProfileCount = 0,
  ): SitemapEvaluationResult => ({
    entries: dedupedStatic,
    staticCount: dedupedStatic.length,
    profileCount: 0,
    rawProfileCount,
    status,
  });

  if (!isValidConvexSitemapUrl(params.convexUrl)) {
    return staticOnly("skipped_unconfigured");
  }

  const outcome = await fetchHandlesWithTimeout(
    params.fetchPublicHandles,
    params.timeoutMs ?? 3000,
    params.onError,
  );
  if (outcome.kind === "failed") {
    return staticOnly("degraded_fetch_error");
  }

  if (!Array.isArray(outcome.profiles)) {
    params.onError?.(new Error("Convex returned a non-array public handles payload"));
    return staticOnly("degraded_fetch_error");
  }

  const profiles = outcome.profiles as readonly PublicHandleSitemapRow[];
  const profileEntries = collectProfileSitemapEntries(profiles, seenUrls);
  if (profileEntries.length === 0) {
    params.onError?.(new Error(`Convex returned 0 valid public handles (raw=${profiles.length})`));
    return staticOnly("degraded_empty_handles", profiles.length);
  }

  return {
    entries: [...dedupedStatic, ...profileEntries],
    staticCount: dedupedStatic.length,
    profileCount: profileEntries.length,
    rawProfileCount: profiles.length,
    status: "ok",
  };
}

/**
 * Pure, Convex-SDK-free sitemap builder returning deduplicated static and public profile entries.
 */
export async function buildSitemapEntries(
  params: BuildSitemapEntriesParams,
): Promise<MetadataRoute.Sitemap> {
  const result = await evaluateSitemapEntries(params);
  return result.entries;
}
