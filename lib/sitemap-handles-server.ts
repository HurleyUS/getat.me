import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { createAbortableFetch, type AbortableFetchBase } from "@/lib/abortable-fetch";
import { isValidConvexSitemapUrl, type PublicHandleSitemapRow } from "@/lib/seo/sitemap";

interface FetchPublicSitemapHandlesOptions {
  readonly limit?: number;
  readonly noStore?: boolean;
  readonly fetchImpl?: AbortableFetchBase;
}

function isArgumentValidationError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return /ArgumentValidationError|Extra field `limit`/i.test(error.message);
}

/**
 * Shared server-side Convex query helper for public sitemap handles used by
 * `app/sitemap.ts` and `app/api/health/route.ts`.
 */
export async function fetchPublicSitemapHandlesFromConvex(
  convexUrl: string,
  signal: AbortSignal,
  options?: FetchPublicSitemapHandlesOptions,
): Promise<readonly PublicHandleSitemapRow[]> {
  const trimmedUrl = convexUrl.trim();
  if (!isValidConvexSitemapUrl(trimmedUrl)) {
    throw new Error("Invalid Convex URL for public sitemap handle lookup");
  }

  const abortableFetch = createAbortableFetch(signal, {
    baseFetch: options?.fetchImpl,
    noStore: options?.noStore,
  });

  const client = new ConvexHttpClient(trimmedUrl, {
    logger: false,
    fetch: abortableFetch,
  });

  if (options?.limit === undefined) {
    return await client.query(api.users.getAllPublicHandles, {});
  }

  try {
    return await client.query(api.users.getAllPublicHandles, { limit: options.limit });
  } catch (error) {
    // Graceful fallback when targeting a deployment that does not yet accept optional `limit`.
    if (!signal.aborted && isArgumentValidationError(error)) {
      return await client.query(api.users.getAllPublicHandles, {});
    }
    throw error;
  }
}
