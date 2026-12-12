/**
 * Zero-dependency SEO section manifest & canonical last-modified date.
 * Imported via relative paths by `lib/handles.ts` and `lib/invite-referrals.ts`
 * (which are bundled by Convex without TypeScript path aliases).
 * Keep this module strictly free of imports.
 */
interface SeoSectionDefinition {
  readonly segment: "compare" | "use-cases" | "templates";
  readonly path: `/${"compare" | "use-cases" | "templates"}`;
  readonly referralSurface: "compare" | "use_cases" | "templates";
}

export const SEO_LAST_MODIFIED = "2026-12-12";

export const SEO_SECTIONS: readonly SeoSectionDefinition[] = [
  {
    segment: "compare",
    path: "/compare",
    referralSurface: "compare",
  },
  {
    segment: "use-cases",
    path: "/use-cases",
    referralSurface: "use_cases",
  },
  {
    segment: "templates",
    path: "/templates",
    referralSurface: "templates",
  },
] as const;
