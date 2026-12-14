import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import {
  PROFILE_OG_IMAGE_HEIGHT,
  PROFILE_OG_IMAGE_WIDTH,
  buildProfileDefaultBioFallback,
  formatProfileBioPreview,
  normalizeMetadataHandle,
  resolveProfileCardPalette,
  toAsciiSafePreviewText,
  type ProfileCardPalette,
} from "@/lib/profile-metadata";
import {
  fetchPublicProfileMetadataUncached,
  fetchSafeAvatarDataUri,
} from "@/lib/profile-metadata-server";

export const runtime = "nodejs";

const FOUND_CACHE_CONTROL = "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400";
const NOT_FOUND_CACHE_CONTROL = "public, max-age=60, s-maxage=60";
const NO_STORE_CACHE_CONTROL = "no-store";

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getHandleFontSize(handle: string): number {
  if (handle.length <= 14) return 68;
  if (handle.length <= 20) return 54;
  if (handle.length <= 26) return 44;
  return 36;
}

function renderProfileCardElement(params: {
  handle: string;
  bio: string;
  palette: ProfileCardPalette;
  avatarDataUri: string | null;
}): ReactElement {
  const { handle, bio, palette, avatarDataUri } = params;
  const monogram = (handle.match(/[a-z0-9]/i)?.[0] ?? handle[0] ?? "@").toUpperCase();
  const handleFontSize = getHandleFontSize(handle);
  const glowPrimary = hexToRgba(palette.ambientGlowHex, 0.24);
  const glowSecondary = hexToRgba(palette.secondary, 0.16);
  const cardBorder = hexToRgba(palette.accent, 0.35);
  const pillBg = hexToRgba(palette.accent, 0.14);

  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "56px 64px",
        backgroundColor: palette.bg,
        color: palette.text,
        fontFamily: "system-ui, sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative ambient glows (low-opacity only so text contrast stays WCAG AA) */}
      <div
        style={{
          position: "absolute",
          top: "-120px",
          right: "-80px",
          width: "520px",
          height: "520px",
          borderRadius: "999px",
          background: `radial-gradient(circle, ${glowPrimary} 0%, transparent 70%)`,
          display: "flex",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-140px",
          left: "-60px",
          width: "420px",
          height: "420px",
          borderRadius: "999px",
          background: `radial-gradient(circle, ${glowSecondary} 0%, transparent 70%)`,
          display: "flex",
        }}
      />

      {/* Top bar: GetAt.Me badge top-right */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px 22px",
            borderRadius: "999px",
            backgroundColor: palette.card,
            border: `1px solid ${cardBorder}`,
            fontSize: "24px",
            fontWeight: 700,
          }}
        >
          <span style={{ color: palette.text }}>GetAt</span>
          <span style={{ color: palette.accent }}>.Me</span>
        </div>
      </div>

      {/* Center profile identity */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "44px",
          width: "100%",
        }}
      >
        {avatarDataUri ? (
          <img
            src={avatarDataUri}
            alt=""
            width={176}
            height={176}
            style={{
              width: "176px",
              height: "176px",
              borderRadius: "999px",
              objectFit: "cover",
              border: `4px solid ${palette.accent}`,
              backgroundColor: palette.card,
              flexShrink: 0,
            }}
          />
        ) : (
          <div
            style={{
              width: "176px",
              height: "176px",
              borderRadius: "999px",
              backgroundColor: palette.accent,
              color: palette.accentText,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "78px",
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            {monogram}
          </div>
        )}

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            flex: 1,
            minWidth: 0,
          }}
        >
          <div
            style={{
              fontSize: `${handleFontSize}px`,
              fontWeight: 800,
              letterSpacing: "-1.5px",
              lineHeight: 1.1,
              color: palette.text,
              display: "flex",
              wordBreak: "break-word",
            }}
          >
            {`@${handle}`}
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: palette.text,
              opacity: 0.9,
              display: "flex",
            }}
          >
            {bio}
          </div>
        </div>
      </div>

      {/* Bottom bar: keep bottom-left clear for X/Twitter domain badge overlay */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px 24px",
            borderRadius: "999px",
            backgroundColor: pillBg,
            border: `1px solid ${cardBorder}`,
            color: palette.text,
            fontSize: "24px",
            fontWeight: 600,
          }}
        >
          {`getat.me/${handle}`}
        </div>
      </div>
    </div>
  );
}

function renderGenericBrandCardElement(): ReactElement {
  const palette = resolveProfileCardPalette("mocha");
  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "24px",
        padding: "64px",
        backgroundColor: palette.bg,
        color: palette.text,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div style={{ display: "flex", fontSize: "76px", fontWeight: 800, letterSpacing: "-2px" }}>
        <span style={{ color: palette.text }}>GetAt</span>
        <span style={{ color: palette.accent }}>.Me</span>
      </div>
      <div style={{ display: "flex", fontSize: "30px", color: palette.text, opacity: 0.9 }}>
        The Relationship-First Link-In-Bio
      </div>
    </div>
  );
}

/**
 * Materializes `ImageResponse` into an ArrayBuffer and constructs a clean `Response` so
 * `@vercel/og`'s default lowercase `cache-control: public, immutable, no-transform, max-age=31536000`
 * can never leak or merge with our Cache-Control headers, and mid-stream Satori errors are caught.
 */
async function materializePngResponse(
  element: ReactElement,
  cacheControl: string,
): Promise<Response> {
  const imageResponse = new ImageResponse(element, {
    width: PROFILE_OG_IMAGE_WIDTH,
    height: PROFILE_OG_IMAGE_HEIGHT,
  });
  const pngBuffer = await imageResponse.arrayBuffer();
  return new Response(pngBuffer, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function notFoundTextResponse(cacheControl: string): Response {
  return new Response("Not Found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ handle: string }> },
): Promise<Response> {
  const { handle } = await context.params;
  const canonicalHandle = normalizeMetadataHandle(handle);
  if (!canonicalHandle) {
    return notFoundTextResponse(NO_STORE_CACHE_CONTROL);
  }

  const fetched = await fetchPublicProfileMetadataUncached(canonicalHandle);
  if (fetched.status === "not_found") {
    return notFoundTextResponse(NOT_FOUND_CACHE_CONTROL);
  }

  if (fetched.status === "error") {
    return await materializePngResponse(renderGenericBrandCardElement(), NO_STORE_CACHE_CONTROL);
  }

  const { profile } = fetched;
  const palette = resolveProfileCardPalette(profile.theme, profile.brandColor);
  const bio =
    formatProfileBioPreview(profile.bio, 135) ?? buildProfileDefaultBioFallback(profile.handle);
  const avatarDataUri = await fetchSafeAvatarDataUri(profile.avatarUrl);

  try {
    return await materializePngResponse(
      renderProfileCardElement({
        handle: profile.handle,
        bio,
        palette,
        avatarDataUri,
      }),
      FOUND_CACHE_CONTROL,
    );
  } catch {
    // Emergency pure-ASCII monogram fallback (zero network fetches, zero emoji fetches).
    const asciiBio = toAsciiSafePreviewText(bio) || buildProfileDefaultBioFallback(profile.handle);
    return await materializePngResponse(
      renderProfileCardElement({
        handle: profile.handle,
        bio: asciiBio,
        palette,
        avatarDataUri: null,
      }),
      NO_STORE_CACHE_CONTROL,
    );
  }
}
