import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import { BUILT_IN_THEME_BY_SLUG, type ThemeSlug } from "@/lib/themes";
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from "@/lib/structured-data";

export const OG_CARD_SIZE = {
  width: OG_IMAGE_WIDTH,
  height: OG_IMAGE_HEIGHT,
} as const;

export const OG_CARD_CONTENT_TYPE = "image/png" as const;

export const OG_ROUTE_LABEL_MAX_CHARS = 64;

/**
 * Bounded CDN/browser caching for unhashed route-level marketing OG cards.
 * Intentionally avoids `@vercel/og`'s default `immutable, max-age=31536000` so plan pricing
 * updates propagate cleanly within hours rather than being pinned for a year.
 */
export const OG_STATIC_CACHE_CONTROL =
  "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";

export const OG_NOT_FOUND_CACHE_CONTROL = "no-store";

export interface MarketingOgCardPalette {
  readonly bg: string;
  readonly card: string;
  readonly text: string;
  readonly muted: string;
  readonly accent: string;
  readonly secondary: string;
}

export const DEFAULT_MARKETING_OG_PALETTE: MarketingOgCardPalette = {
  bg: "#11111b",
  card: "#1e1e2e",
  text: "#f8fafc",
  muted: "#cbd5e1",
  accent: "#74c7ec",
  secondary: "#a855f7",
};

export function resolveThemeOgPalette(themeSlug: ThemeSlug): MarketingOgCardPalette {
  const theme = BUILT_IN_THEME_BY_SLUG.get(themeSlug);
  if (!theme) return DEFAULT_MARKETING_OG_PALETTE;
  return {
    bg: theme.previewBg,
    card: theme.previewCard,
    text: theme.previewText,
    muted: theme.previewText,
    accent: theme.previewAccent,
    secondary: theme.previewSecondary,
  };
}

export interface MarketingOgCardProps {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly pills: readonly string[];
  readonly routeLabel: string;
  readonly palette?: MarketingOgCardPalette;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(clean)) {
    return `rgba(116, 199, 236, ${alpha})`;
  }
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function truncateText(raw: string, maxChars: number): string {
  const cleaned = raw.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxChars) return cleaned;
  const sliced = cleaned.slice(0, Math.max(1, maxChars - 3));
  const lastSpace = sliced.lastIndexOf(" ");
  const boundary = lastSpace >= Math.floor(maxChars * 0.6) ? lastSpace : sliced.length;
  return `${sliced.slice(0, boundary).trimEnd()}...`;
}

function resolveTitleFontSize(title: string): number {
  if (title.length <= 28) return 60;
  if (title.length <= 44) return 52;
  if (title.length <= 64) return 44;
  return 38;
}

function buildMarketingCardElement(props: MarketingOgCardProps): ReactElement {
  const palette = props.palette ?? DEFAULT_MARKETING_OG_PALETTE;
  const eyebrow = truncateText(props.eyebrow, 42);
  const title = truncateText(props.title, 88);
  const subtitle = truncateText(props.subtitle, 148);
  const routeLabel = truncateText(props.routeLabel, OG_ROUTE_LABEL_MAX_CHARS);
  const routeLabelFontSize = routeLabel.length > 56 ? "20px" : "22px";
  const pills = props.pills.slice(0, 4).map((pill) => truncateText(pill, 34));

  const titleFontSize = resolveTitleFontSize(title);
  const glowPrimary = hexToRgba(palette.accent, 0.12);
  const glowSecondary = hexToRgba(palette.secondary, 0.1);
  const subtitleColor = hexToRgba(palette.muted, 0.9);
  const borderAccent = hexToRgba(palette.accent, 0.42);
  const borderSoft = hexToRgba(palette.text, 0.16);
  const pillAccentBg = hexToRgba(palette.accent, 0.16);

  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "54px 64px",
        backgroundColor: palette.bg,
        color: palette.text,
        fontFamily: "system-ui, sans-serif",
        position: "relative",
      }}
    >
      {/* Decorative low-opacity ambient glows (viewport clips naturally; avoids Resvg clipPath + radial-gradient overhead) */}
      <div
        style={{
          position: "absolute",
          top: "-130px",
          right: "-80px",
          width: "540px",
          height: "540px",
          borderRadius: "999px",
          backgroundColor: glowPrimary,
          display: "flex",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-150px",
          left: "-60px",
          width: "440px",
          height: "440px",
          borderRadius: "999px",
          backgroundColor: glowSecondary,
          display: "flex",
        }}
      />

      {/* Top bar: Category eyebrow + GetAt.Me brand badge */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px 22px",
            borderRadius: "999px",
            backgroundColor: pillAccentBg,
            border: `1px solid ${borderAccent}`,
            color: palette.accent,
            fontSize: "20px",
            fontWeight: 700,
            letterSpacing: "0.5px",
          }}
        >
          {eyebrow}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px 24px",
            borderRadius: "999px",
            backgroundColor: palette.card,
            border: `1px solid ${borderAccent}`,
            fontSize: "26px",
            fontWeight: 800,
          }}
        >
          <span style={{ color: palette.text }}>GetAt</span>
          <span style={{ color: palette.accent }}>.Me</span>
        </div>
      </div>

      {/* Main editorial content */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          width: "100%",
          maxWidth: "1040px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: `${titleFontSize}px`,
            fontWeight: 800,
            letterSpacing: "-1.2px",
            lineHeight: 1.12,
            color: palette.text,
          }}
        >
          {title}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: "26px",
            lineHeight: 1.4,
            color: subtitleColor,
          }}
        >
          {subtitle}
        </div>

        {pills.length > 0 ? (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
              marginTop: "6px",
            }}
          >
            {pills.map((pill, idx) => (
              <div
                key={pill}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "10px 20px",
                  borderRadius: "999px",
                  backgroundColor: idx === 0 ? pillAccentBg : palette.card,
                  border: `1px solid ${idx === 0 ? borderAccent : borderSoft}`,
                  color: idx === 0 ? palette.accent : palette.text,
                  fontSize: "19px",
                  fontWeight: 600,
                }}
              >
                {pill}
              </div>
            ))}
          </div>
        ) : null}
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
            backgroundColor: palette.card,
            border: `1px solid ${borderAccent}`,
            color: palette.text,
            fontSize: routeLabelFontSize,
            fontWeight: 600,
          }}
        >
          {routeLabel}
        </div>
      </div>
    </div>
  );
}

/**
 * Materializes a deterministic `1200x630` PNG Response eagerly via `arrayBuffer()`
 * so Satori errors surface at build time and `@vercel/og`'s `immutable, max-age=31536000`
 * default header never leaks onto unhashed marketing/pricing routes.
 */
export async function renderMarketingOgCard(props: MarketingOgCardProps): Promise<Response> {
  const imageResponse = new ImageResponse(buildMarketingCardElement(props), {
    ...OG_CARD_SIZE,
  });
  const pngBuffer = await imageResponse.arrayBuffer();
  return new Response(pngBuffer, {
    status: 200,
    headers: {
      "Content-Type": OG_CARD_CONTENT_TYPE,
      "Cache-Control": OG_STATIC_CACHE_CONTROL,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function ogNotFoundResponse(): Response {
  return new Response("Not Found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": OG_NOT_FOUND_CACHE_CONTROL,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
