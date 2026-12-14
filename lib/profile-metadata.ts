import type { Metadata } from "next";
import { RESERVED_HANDLES, getHandleError } from "./handles";
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE, toCanonicalUrl } from "./structured-data";
import { BUILT_IN_THEME_BY_SLUG, type ThemeSlug } from "./themes";

export interface PublicProfileMetadata {
  readonly handle: string;
  readonly bio?: string;
  readonly theme?: string;
  readonly brandColor?: string;
  readonly avatarUrl?: string;
}

export type PublicProfileMetadataFetchResult =
  | { readonly status: "ok"; readonly profile: PublicProfileMetadata }
  | { readonly status: "not_found"; readonly profile: null }
  | { readonly status: "error"; readonly profile: null };

export interface ProfileCardPalette {
  readonly themeSlug: ThemeSlug;
  readonly bg: string;
  readonly card: string;
  readonly text: string;
  readonly accent: string;
  readonly accentText: string;
  readonly secondary: string;
  readonly ambientGlowHex: string;
}

interface InspectedRasterImage {
  readonly mime: "image/png" | "image/jpeg" | "image/gif";
  readonly width: number;
  readonly height: number;
}

export const PROFILE_OG_IMAGE_WIDTH = 1200;
export const PROFILE_OG_IMAGE_HEIGHT = 630;
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const MAX_AVATAR_DIMENSION = 4096;
const MAX_AVATAR_PIXELS = 16_777_216;

const HEX_COLOR_REGEX = /^#[0-9a-f]{6}$/i;
const CONVEX_CLOUD_HOST_REGEX = /^[a-z0-9-]+\.convex\.cloud$/i;
const PLACEHOLDER_CONVEX_HOSTS = new Set(["placeholder.convex.cloud"]);
const BIDI_AND_INVISIBLE_FORMAT_REGEX = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

/**
 * Validates that a route handle is already in exact canonical lowercase form and non-reserved.
 * Does NOT strip `@` or lowercase mixed-case paths so metadata, OG cards, sitemap, and
 * `ProfilePage`'s exact `by_handle` lookup agree 100%.
 */
export function normalizeMetadataHandle(rawHandle?: string | null): string | null {
  if (typeof rawHandle !== "string") return null;
  const normalized = rawHandle.trim().toLowerCase();
  if (rawHandle !== normalized) return null;
  if (getHandleError(normalized) !== null) return null;
  return normalized;
}

export function isReservedMetadataHandle(rawHandle?: string | null): boolean {
  if (typeof rawHandle !== "string") return false;
  return RESERVED_HANDLES.has(rawHandle.trim().toLowerCase());
}

/**
 * Strips ASCII control characters (converting newlines/tabs into spaces first) and Unicode
 * bidirectional override/isolate characters to prevent visual spoofing in previews and PNG cards.
 */
function sanitizeProfilePreviewText(raw: string): string {
  const spaced = raw.replace(/[\r\n\t]+/g, " ").replace(BIDI_AND_INVISIBLE_FORMAT_REGEX, "");
  let cleaned = "";
  for (const ch of spaced) {
    const code = ch.codePointAt(0) ?? 0;
    if (code <= 0x1f || code === 0x7f) continue;
    cleaned += ch;
  }
  return cleaned.replace(/\s+/g, " ").trim();
}

/**
 * Formats a public profile bio for `<meta>` descriptions and 1200x630 social cards using
 * code-point-safe (`Array.from`) truncation at word boundaries (never splitting surrogate pairs).
 */
export function formatProfileBioPreview(
  rawBio?: string | null,
  maxCodePoints = 160,
): string | null {
  if (typeof rawBio !== "string") return null;
  const cleaned = sanitizeProfilePreviewText(rawBio);
  if (!cleaned) return null;

  const limit = Math.max(20, Math.floor(maxCodePoints));
  const codePoints = Array.from(cleaned);
  if (codePoints.length <= limit) {
    return cleaned;
  }

  const sliced = codePoints.slice(0, limit - 1).join("");
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace >= Math.floor((limit - 1) * 0.6) ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[,.;:!?-]+$/, "").trimEnd()}…`;
}

/**
 * Restricts fallback render strings to printable ASCII so emergency fallback cards render cleanly
 * with bundled Latin fonts and zero external emoji/font network fetches.
 */
export function toAsciiSafePreviewText(raw: string): string {
  return sanitizeProfilePreviewText(raw)
    .replace(/[^\x20-\x7e]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isValidHexBrandColor(rawColor?: string | null): rawColor is string {
  return typeof rawColor === "string" && HEX_COLOR_REGEX.test(rawColor.trim());
}

/**
 * Maps stored profile theme names (including Title-Case names saved by `ThemeSelector` such as
 * `"Dracula"` or `"Rosepine"`) onto WCAG AA palette tokens from `lib/themes.ts`. Confines
 * optional `brandColor` strictly to decorative low-opacity ambient glow so `#000000`/`#ffffff`
 * presets never degrade text or monogram contrast.
 */
export function resolveProfileCardPalette(
  rawTheme?: string | null,
  rawBrandColor?: string | null,
): ProfileCardPalette {
  const normalizedTheme = rawTheme?.trim().toLowerCase() as ThemeSlug | undefined;
  const theme =
    (normalizedTheme ? BUILT_IN_THEME_BY_SLUG.get(normalizedTheme) : undefined) ??
    BUILT_IN_THEME_BY_SLUG.get("mocha")!;
  const ambientGlowHex = isValidHexBrandColor(rawBrandColor)
    ? rawBrandColor.trim().toLowerCase()
    : theme.previewAccent;

  return {
    themeSlug: theme.slug,
    bg: theme.previewBg,
    card: theme.previewCard,
    text: theme.previewText,
    accent: theme.previewAccent,
    accentText: theme.previewAccentText,
    secondary: theme.previewSecondary,
    ambientGlowHex,
  };
}

/**
 * Validates `NEXT_PUBLIC_CONVEX_URL` for server-side metadata & OG fetches, mirroring
 * `lib/seo/sitemap.ts` (HTTPS only, excluding `placeholder.convex.cloud`).
 */
export function isValidPublicConvexUrl(rawUrl?: string | null): boolean {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    if (parsed.username || parsed.password || parsed.port) return false;
    if (PLACEHOLDER_CONVEX_HOSTS.has(parsed.hostname.toLowerCase())) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Strict SSRF guard for avatar pre-fetches inside `app/[handle]/og.png/route.tsx`.
 * Pins to HTTPS `/api/storage/*` on the configured Convex deployment origin (or `*.convex.cloud`
 * when no deployment URL is supplied), rejecting `*.convex.site`, `getat.me`, credentials,
 * non-default ports, and arbitrary third-party hosts.
 */
export function isTrustedProfileImageUrl(
  rawUrl?: string | null,
  convexUrl?: string | null,
): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") return null;
  if (parsed.username || parsed.password || parsed.port) return null;
  if (!parsed.pathname.startsWith("/api/storage/")) return null;

  const host = parsed.hostname.toLowerCase();
  if (PLACEHOLDER_CONVEX_HOSTS.has(host)) return null;

  if (convexUrl !== undefined) {
    if (!isValidPublicConvexUrl(convexUrl)) return null;
    const expectedOrigin = new URL(convexUrl!.trim()).origin;
    if (parsed.origin !== expectedOrigin) return null;
    return parsed.href;
  }

  if (!CONVEX_CLOUD_HOST_REGEX.test(host)) return null;
  return parsed.href;
}

function readUint16BE(bytes: Uint8Array, offset: number): number {
  return (bytes[offset] << 8) | bytes[offset + 1];
}

function readUint16LE(bytes: Uint8Array, offset: number): number {
  return bytes[offset] | (bytes[offset + 1] << 8);
}

function readUint32BE(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) |
      (bytes[offset + 1] << 16) |
      (bytes[offset + 2] << 8) |
      bytes[offset + 3]) >>>
    0
  );
}

const JPEG_SOF_MARKERS = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
]);

const JPEG_STANDALONE_MARKERS = new Set([
  0x00, 0x01, 0xd0, 0xd1, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8,
]);

function skipJpegFillBytes(bytes: Uint8Array, start: number): number {
  let offset = start;
  while (offset < bytes.length && bytes[offset] === 0xff) {
    offset += 1;
  }
  return offset;
}

type JpegStep =
  | { readonly kind: "dimensions"; readonly width: number; readonly height: number }
  | { readonly kind: "next"; readonly offset: number }
  | { readonly kind: "stop" };

function stepJpegSegment(bytes: Uint8Array, start: number): JpegStep {
  if (bytes[start] !== 0xff) return { kind: "stop" };
  const markerPos = skipJpegFillBytes(bytes, start);
  if (markerPos >= bytes.length) return { kind: "stop" };

  const marker = bytes[markerPos];
  const payloadOffset = markerPos + 1;

  if (JPEG_STANDALONE_MARKERS.has(marker)) {
    return { kind: "next", offset: payloadOffset };
  }
  if (marker === 0xd9 || marker === 0xda || payloadOffset + 2 > bytes.length) {
    return { kind: "stop" };
  }

  const segmentLength = readUint16BE(bytes, payloadOffset);
  if (segmentLength < 2 || payloadOffset + segmentLength > bytes.length) {
    return { kind: "stop" };
  }

  if (JPEG_SOF_MARKERS.has(marker)) {
    if (segmentLength < 7 || payloadOffset + 7 > bytes.length) {
      return { kind: "stop" };
    }
    return {
      kind: "dimensions",
      height: readUint16BE(bytes, payloadOffset + 3),
      width: readUint16BE(bytes, payloadOffset + 5),
    };
  }

  return { kind: "next", offset: payloadOffset + segmentLength };
}

function parseJpegDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;

  let offset = 2;
  for (let guard = 0; guard < 2048 && offset + 1 < bytes.length; guard += 1) {
    const step = stepJpegSegment(bytes, offset);
    if (step.kind === "dimensions") return { width: step.width, height: step.height };
    if (step.kind === "stop") return null;
    offset = step.offset;
  }

  return null;
}

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;
const PNG_IHDR = [0x49, 0x48, 0x44, 0x52] as const;

function matchesBytesAt(bytes: Uint8Array, offset: number, expected: readonly number[]): boolean {
  if (bytes.length < offset + expected.length) return false;
  return expected.every((value, idx) => bytes[offset + idx] === value);
}

function parsePngHeader(bytes: Uint8Array): InspectedRasterImage | null {
  if (
    bytes.length < 24 ||
    !matchesBytesAt(bytes, 0, PNG_MAGIC) ||
    !matchesBytesAt(bytes, 12, PNG_IHDR)
  ) {
    return null;
  }
  return { mime: "image/png", width: readUint32BE(bytes, 16), height: readUint32BE(bytes, 20) };
}

function parseGifHeader(bytes: Uint8Array): InspectedRasterImage | null {
  const isGif87 = matchesBytesAt(bytes, 0, [0x47, 0x49, 0x46, 0x38, 0x37, 0x61]);
  const isGif89 = matchesBytesAt(bytes, 0, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);
  if (bytes.length < 10 || (!isGif87 && !isGif89)) return null;
  return { mime: "image/gif", width: readUint16LE(bytes, 6), height: readUint16LE(bytes, 8) };
}

function isWithinSafeDimensions(image: InspectedRasterImage): boolean {
  return (
    image.width > 0 &&
    image.height > 0 &&
    image.width <= MAX_AVATAR_DIMENSION &&
    image.height <= MAX_AVATAR_DIMENSION &&
    image.width * image.height <= MAX_AVATAR_PIXELS
  );
}

/**
 * Sniffs PNG, JPEG, and GIF magic bytes and parses intrinsic width/height directly from the
 * binary header so spoofed Content-Types, WebP/AVIF/SVG uploads, and decompression bombs
 * (`> 4096px` or `> 16_777_216` total pixels) are rejected cleanly before Satori/resvg decoding.
 */
export function inspectRasterImageBytes(bytes: Uint8Array): InspectedRasterImage | null {
  if (bytes.length < 10) return null;

  const detected =
    parsePngHeader(bytes) ??
    parseGifHeader(bytes) ??
    (matchesBytesAt(bytes, 0, [0xff, 0xd8, 0xff])
      ? (() => {
          const dims = parseJpegDimensions(bytes);
          return dims ? { mime: "image/jpeg" as const, ...dims } : null;
        })()
      : null);

  if (!detected || !isWithinSafeDimensions(detected)) {
    return null;
  }
  return detected;
}

/**
 * Computes a deterministic 8-hex-character cache-bust hash strictly from the 5 non-PII public
 * profile display fields so profile edits immediately invalidate URL-keyed social/CDN caches.
 */
export function computeProfileOgVersionHash(profile: PublicProfileMetadata): string {
  const canonicalPayload = [
    profile.handle,
    formatProfileBioPreview(profile.bio, 160) ?? "",
    profile.theme?.trim().toLowerCase() ?? "",
    isValidHexBrandColor(profile.brandColor) ? profile.brandColor.trim().toLowerCase() : "",
    profile.avatarUrl?.trim() ?? "",
  ].join("\x1f");

  let hash = 0x811c9dc5;
  for (let i = 0; i < canonicalPayload.length; i += 1) {
    hash ^= canonicalPayload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

/**
 * Builds the canonical absolute PNG social card URL (`https://getat.me/<handle>/og.png?v=<hash>`),
 * appending `?v=` after `toCanonicalUrl` (which strips search parameters).
 */
export function buildPublicProfileOgImageUrl(profile: PublicProfileMetadata): string {
  const baseUrl = toCanonicalUrl(`/${profile.handle}/og.png`);
  const version = computeProfileOgVersionHash(profile);
  return `${baseUrl}?v=${version}`;
}

export function buildProfileDefaultBioFallback(handle: string): string {
  return `View @${handle}'s links and connect on GetAt.Me.`;
}

function buildNoIndexWebsiteMetadata(params: { title: string; description: string }): Metadata {
  const fullTitle = `${params.title} | GetAt.Me`;
  return {
    title: params.title,
    description: params.description,
    alternates: { canonical: null },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "GetAt.Me",
      title: fullTitle,
      description: params.description,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: params.description,
      images: [DEFAULT_TWITTER_IMAGE],
    },
    robots: {
      index: false,
      follow: false,
    },
  };
}

/**
 * Builds Next.js `Metadata` for `/[handle]` covering all 4 states:
 * - Invalid / non-canonical handles (e.g. mixed-case `/Alex`, `/ab`, `/@alex`): `noindex, nofollow`,
 *   no canonical, generic site card (matches `ProfilePage`'s exact-case not-found state).
 * - Confirmed unclaimed valid lowercase handles (`not_found`): `noindex, nofollow`, no canonical,
 *   claim-handle description, generic site card.
 * - Transient backend errors (`error`): graceful `@handle` fallback with canonical URL and default
 *   site card so transient outages never 500 or deindex live profiles.
 * - Live profiles (`ok`): `@handle | GetAt.Me`, bio preview, `og:type="profile"`, canonical URL,
 *   and versioned `https://getat.me/<handle>/og.png?v=<hash>` (`type: "image/png"`) without root
 *   `twitter.creator`.
 */
export function buildPublicProfileMetadata(params: {
  handle: string;
  result: PublicProfileMetadataFetchResult;
}): Metadata {
  const canonicalHandle = normalizeMetadataHandle(params.handle);
  if (!canonicalHandle) {
    return buildNoIndexWebsiteMetadata({
      title: "Profile Not Found",
      description: "This GetAt.Me profile could not be found.",
    });
  }

  if (params.result.status === "not_found") {
    return buildNoIndexWebsiteMetadata({
      title: `@${canonicalHandle}`,
      description: `Claim @${canonicalHandle} on GetAt.Me — the relationship-first link-in-bio platform.`,
    });
  }

  const canonicalUrl = toCanonicalUrl(`/${canonicalHandle}`);

  if (params.result.status === "error") {
    const title = `@${canonicalHandle}`;
    const fullTitle = `${title} | GetAt.Me`;
    const description = buildProfileDefaultBioFallback(canonicalHandle);
    return {
      title,
      description,
      alternates: { canonical: canonicalUrl },
      openGraph: {
        type: "profile",
        username: canonicalHandle,
        locale: "en_US",
        siteName: "GetAt.Me",
        url: canonicalUrl,
        title: fullTitle,
        description,
        images: [DEFAULT_OG_IMAGE],
      },
      twitter: {
        card: "summary_large_image",
        title: fullTitle,
        description,
        images: [DEFAULT_TWITTER_IMAGE],
      },
      robots: {
        index: true,
        follow: true,
      },
    };
  }

  const { profile } = params.result;
  const title = `@${profile.handle}`;
  const fullTitle = `${title} | GetAt.Me`;
  const description =
    formatProfileBioPreview(profile.bio, 160) ?? buildProfileDefaultBioFallback(profile.handle);
  const ogImageUrl = buildPublicProfileOgImageUrl(profile);
  const imageAlt = `@${profile.handle} profile card on GetAt.Me`;
  const imageDescriptor = {
    url: ogImageUrl,
    width: PROFILE_OG_IMAGE_WIDTH,
    height: PROFILE_OG_IMAGE_HEIGHT,
    type: "image/png",
    alt: imageAlt,
  };

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "profile",
      username: profile.handle,
      locale: "en_US",
      siteName: "GetAt.Me",
      url: canonicalUrl,
      title: fullTitle,
      description,
      images: [imageDescriptor],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [imageDescriptor],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

/**
 * Explicitly clears parent `app/[handle]/layout.tsx` canonical, profile OG, and bio inheritance
 * on private owner subroutes (`/dashboard`, `/account`).
 */
export function buildPrivateHandleSubrouteMetadata(params: {
  title: string;
  description: string;
}): Metadata {
  return buildNoIndexWebsiteMetadata(params);
}
