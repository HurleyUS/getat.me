/**
 * Pure, zero-dependency static route HTTP header definitions imported by `next.config.ts`.
 * Kept separate from `next.config.ts` so unit tests can verify exact header rules without
 * loading `@sentry/nextjs` or triggering webpack plugin side effects.
 */

export const LLMS_TXT_PATH = "/llms.txt" as const;

export const LLMS_TXT_CACHE_CONTROL =
  "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400" as const;

export const LLMS_TXT_HEADERS = [
  { key: "Content-Type", value: "text/plain; charset=utf-8" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Cache-Control", value: LLMS_TXT_CACHE_CONTROL },
] as const;

export interface StaticRouteHeaderRule {
  source: string;
  headers: Array<{ key: string; value: string }>;
}

/** Returns fresh mutable header rule objects compatible with Next.js `NextConfig["headers"]`. */
export function getStaticRouteHeaders(): StaticRouteHeaderRule[] {
  return [
    {
      source: LLMS_TXT_PATH,
      headers: LLMS_TXT_HEADERS.map((header) => ({ ...header })),
    },
  ];
}
