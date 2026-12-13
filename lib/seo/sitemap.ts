import type { MetadataRoute } from "next";
import { getHandleError } from "@/lib/handles";
import { toCanonicalUrl } from "@/lib/structured-data";

interface PublicHandleSitemapRow {
  readonly handle: string;
  readonly _creationTime: number;
}

const PLACEHOLDER_CONVEX_HOSTS = new Set(["placeholder.convex.cloud"]);

function isValidConvexSitemapUrl(rawUrl?: string | null): boolean {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    if (PLACEHOLDER_CONVEX_HOSTS.has(parsed.hostname.toLowerCase())) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Pure, Convex-SDK-free sitemap builder with bounded abort timeout, reserved-handle
 * filtering, and canonical deduplication so `app/sitemap.ts` never hangs or emits
 * invalid URLs while Convex is paused or misconfigured.
 */
export async function buildSitemapEntries(params: {
  staticEntries: MetadataRoute.Sitemap;
  convexUrl?: string | null;
  timeoutMs?: number;
  fetchPublicHandles: (signal: AbortSignal) => Promise<readonly PublicHandleSitemapRow[]>;
  onError?: (error: unknown) => void;
}): Promise<MetadataRoute.Sitemap> {
  const seenUrls = new Set<string>();
  const dedupedStatic: MetadataRoute.Sitemap = [];

  for (const entry of params.staticEntries) {
    if (!seenUrls.has(entry.url)) {
      seenUrls.add(entry.url);
      dedupedStatic.push(entry);
    }
  }

  if (!isValidConvexSitemapUrl(params.convexUrl)) {
    return dedupedStatic;
  }

  const timeoutMs = params.timeoutMs ?? 3000;
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    let timedOut = false;
    const timeoutPromise = new Promise<null>((resolve) => {
      timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
        params.onError?.(new Error(`Timed out after ${timeoutMs}ms`));
        resolve(null);
      }, timeoutMs);
    });

    const handlesPromise = Promise.resolve()
      .then(() => params.fetchPublicHandles(controller.signal))
      .catch((error: unknown) => {
        if (!timedOut) {
          params.onError?.(error);
        }
        return null;
      });

    const profiles = await Promise.race([handlesPromise, timeoutPromise]);
    if (!profiles || profiles.length === 0) {
      return dedupedStatic;
    }

    const profileEntries: MetadataRoute.Sitemap = [];
    for (const profile of profiles) {
      const normalized = profile.handle?.trim().toLowerCase();
      if (!normalized || getHandleError(normalized) !== null) {
        continue;
      }
      const url = toCanonicalUrl(`/${normalized}`);
      if (seenUrls.has(url)) {
        continue;
      }
      seenUrls.add(url);
      profileEntries.push({
        url,
        lastModified: new Date(profile._creationTime),
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }

    return [...dedupedStatic, ...profileEntries];
  } catch (error) {
    params.onError?.(error);
    return dedupedStatic;
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}
