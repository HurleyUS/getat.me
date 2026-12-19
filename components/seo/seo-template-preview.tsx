import { BUILT_IN_THEME_BY_SLUG, type ThemeSlug } from "@/lib/themes";

interface SeoTemplatePreviewProps {
  readonly themeSlug: ThemeSlug;
  readonly mockHandle: string;
  readonly mockHeadline: string;
  readonly mockBio: string;
  readonly mockLinks: readonly string[];
  readonly mockHighlightPill: string;
}

/**
 * Pure static wireframe preview card (`aria-hidden="true"`, zero headings, zero
 * anchors/buttons, zero `button > span > span.theme-*` hover traps). Uses WCAG AA
 * preview tokens from `lib/themes.ts` so every built-in theme maintains crisp contrast.
 */
export function SeoTemplatePreview({
  themeSlug,
  mockHandle,
  mockHeadline,
  mockBio,
  mockLinks,
  mockHighlightPill,
}: SeoTemplatePreviewProps) {
  const theme = BUILT_IN_THEME_BY_SLUG.get(themeSlug);
  if (!theme) return null;

  return (
    <div
      aria-hidden="true"
      className="rounded-2xl border border-border/70 p-5 shadow-md"
      style={{ backgroundColor: theme.previewBg, color: theme.previewText }}
    >
      <div className="mx-auto max-w-xs space-y-4">
        <div className="flex items-center justify-between gap-2 min-w-0 text-xs opacity-90">
          <span className="font-mono truncate min-w-0">
            getat.me/{mockHandle.replace(/^@/, "")}
          </span>
          <span
            className="shrink-0 rounded-full px-2.5 py-0.5 font-semibold"
            style={{ backgroundColor: theme.previewAccent, color: theme.previewAccentText }}
          >
            {theme.name}
          </span>
        </div>

        <div
          className="rounded-xl p-4 text-center space-y-2"
          style={{ backgroundColor: theme.previewCard }}
        >
          <div
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold"
            style={{ backgroundColor: theme.previewAccent, color: theme.previewAccentText }}
          >
            {mockHeadline.slice(0, 2).toUpperCase()}
          </div>
          <p className="mb-0 text-sm font-bold" style={{ color: theme.previewText }}>
            {mockHeadline}
          </p>
          <p className="mb-0 text-xs opacity-90" style={{ color: theme.previewText }}>
            {mockBio}
          </p>
          <div className="pt-1">
            <span
              className="inline-block rounded-full px-3 py-1 text-[11px] font-semibold"
              style={{ backgroundColor: theme.previewAccent, color: theme.previewAccentText }}
            >
              {mockHighlightPill}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          {mockLinks.map((label) => (
            <div
              key={label}
              className="rounded-lg border px-3.5 py-2.5 text-center text-xs font-semibold"
              style={{
                backgroundColor: theme.previewCard,
                borderColor: theme.previewAccent,
                color: theme.previewText,
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
