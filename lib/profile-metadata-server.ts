import { cache } from "react";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import {
  MAX_AVATAR_BYTES,
  inspectRasterImageBytes,
  isTrustedProfileImageUrl,
  isValidPublicConvexUrl,
  normalizeMetadataHandle,
  type PublicProfileMetadata,
  type PublicProfileMetadataFetchResult,
} from "./profile-metadata";

const DEFAULT_PROFILE_FETCH_TIMEOUT_MS = 2500;
const DEFAULT_AVATAR_FETCH_TIMEOUT_MS = 1500;

/**
 * Fetches public profile display metadata from Convex with strict canonical handle validation,
 * bounded abort timeout (`Promise.race` with `.catch()` so Node 24 never emits unhandled
 * rejections), and fail-safe `{ status: "ok" | "not_found" | "error" }` discrimination.
 */
export async function fetchPublicProfileMetadataUncached(
  rawHandle: string,
  options?: {
    convexUrl?: string | null;
    timeoutMs?: number;
    queryProfile?: (handle: string, signal: AbortSignal) => Promise<PublicProfileMetadata | null>;
  },
): Promise<PublicProfileMetadataFetchResult> {
  const normalizedHandle = normalizeMetadataHandle(rawHandle);
  if (!normalizedHandle) {
    return { status: "not_found", profile: null };
  }

  const convexUrl =
    options?.convexUrl !== undefined ? options.convexUrl : process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!options?.queryProfile && !isValidPublicConvexUrl(convexUrl)) {
    return { status: "error", profile: null };
  }

  const timeoutMs = options?.timeoutMs ?? DEFAULT_PROFILE_FETCH_TIMEOUT_MS;
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    let timedOut = false;
    const timeoutPromise = new Promise<{ readonly timedOut: true }>((resolve) => {
      timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
        resolve({ timedOut: true });
      }, timeoutMs);
    });

    const queryPromise = Promise.resolve()
      .then(async () => {
        if (options?.queryProfile) {
          return await options.queryProfile(normalizedHandle, controller.signal);
        }
        const abortableFetch: typeof fetch = Object.assign(
          (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) =>
            fetch(input, { ...init, signal: controller.signal }),
          { preconnect: fetch.preconnect },
        );
        const client = new ConvexHttpClient(convexUrl!.trim(), {
          logger: false,
          fetch: abortableFetch,
        });
        return await client.query(api.users.getPublicProfileMetadata, {
          handle: normalizedHandle,
        });
      })
      .then((profile) => ({ timedOut: false as const, failed: false as const, profile }))
      .catch(() => ({ timedOut, failed: true as const, profile: null }));

    const settled = await Promise.race([queryPromise, timeoutPromise]);
    if (settled.timedOut || settled.failed) {
      return { status: "error", profile: null };
    }
    if (!settled.profile) {
      return { status: "not_found", profile: null };
    }
    return { status: "ok", profile: settled.profile };
  } catch {
    return { status: "error", profile: null };
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

/**
 * Request-scoped React `cache` keyed on primitive `normalizedHandle: string`.
 */
export const fetchPublicProfileMetadata = cache(
  async (normalizedHandle: string): Promise<PublicProfileMetadataFetchResult> => {
    return await fetchPublicProfileMetadataUncached(normalizedHandle);
  },
);

async function readBoundedBytes(
  body: ReadableStream<Uint8Array>,
  maxBytes: number,
): Promise<Uint8Array | null> {
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return null;
      }
      chunks.push(value);
    }
  } catch {
    await reader.cancel().catch(() => undefined);
    return null;
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined;
}

/**
 * Safely pre-fetches a trusted Convex storage avatar for `ImageResponse`:
 * - Pins strictly to `NEXT_PUBLIC_CONVEX_URL` `/api/storage/*` (`isTrustedProfileImageUrl`).
 * - Blocks redirects (`redirect: "error"`).
 * - Enforces a single timeout across BOTH headers and streaming body read (`finally { clearTimeout }`).
 * - Enforces a 2MB streaming byte cap (`reader.cancel()` on overflow).
 * - Sniffs PNG/JPEG/GIF magic bytes + intrinsic header dimensions (`<= 4096px`, `<= 16_777_216` px).
 * - Returns `null` on WebP/AVIF/SVG/corrupt/oversized/timeout so the card falls back to monogram.
 */
export async function fetchSafeAvatarDataUri(
  rawAvatarUrl?: string | null,
  options?: {
    convexUrl?: string | null;
    timeoutMs?: number;
    maxBytes?: number;
    fetchImpl?: (input: string | URL | Request, init?: RequestInit) => Promise<Response>;
  },
): Promise<string | null> {
  const convexUrl =
    options?.convexUrl !== undefined ? options.convexUrl : process.env.NEXT_PUBLIC_CONVEX_URL;
  const trustedUrl = isTrustedProfileImageUrl(rawAvatarUrl, convexUrl);
  if (!trustedUrl) return null;

  const timeoutMs = options?.timeoutMs ?? DEFAULT_AVATAR_FETCH_TIMEOUT_MS;
  const maxBytes = options?.maxBytes ?? MAX_AVATAR_BYTES;
  const fetchFn = options?.fetchImpl ?? fetch;

  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetchFn(trustedUrl, {
      redirect: "error",
      signal: controller.signal,
    });
    if (!response.ok || !response.body) {
      await response.body?.cancel().catch(() => undefined);
      return null;
    }

    const contentLengthHeader = response.headers.get("content-length");
    if (contentLengthHeader) {
      const declaredLength = Number(contentLengthHeader);
      if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
        await response.body.cancel().catch(() => undefined);
        return null;
      }
    }

    const bytes = await readBoundedBytes(response.body, maxBytes);
    if (!bytes) return null;

    const inspected = inspectRasterImageBytes(bytes);
    if (!inspected) return null;

    const base64 = Buffer.from(bytes).toString("base64");
    return `data:${inspected.mime};base64,${base64}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
