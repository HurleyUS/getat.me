import type { MetadataRoute } from "next";
import { getSeoSitemapEntries } from "@/lib/seo/registry";
import { SEO_LAST_MODIFIED } from "@/lib/seo/sections";
import { evaluateSitemapEntries } from "@/lib/seo/sitemap";
import { fetchPublicSitemapHandlesFromConvex } from "@/lib/sitemap-handles-server";
import { SITE_URL, toCanonicalUrl } from "@/lib/structured-data";

export const revalidate = 900;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const updatedLastMod = new Date(`${SEO_LAST_MODIFIED}T00:00:00Z`);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: updatedLastMod,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: toCanonicalUrl("/features"),
      lastModified: updatedLastMod,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: toCanonicalUrl("/pricing"),
      lastModified: updatedLastMod,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: toCanonicalUrl("/faq"),
      lastModified: updatedLastMod,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: toCanonicalUrl("/contact"),
      lastModified: new Date("2026-12-06T00:00:00Z"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: toCanonicalUrl("/advertising"),
      lastModified: updatedLastMod,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: toCanonicalUrl("/privacy"),
      lastModified: new Date("2026-05-15T00:00:00Z"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: toCanonicalUrl("/terms"),
      lastModified: new Date("2026-05-15T00:00:00Z"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: toCanonicalUrl("/blog"),
      lastModified: updatedLastMod,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: toCanonicalUrl("/blog/best-link-in-bio-alternatives-2026"),
      lastModified: updatedLastMod,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: toCanonicalUrl("/blog/linktree-vs-getat-me"),
      lastModified: updatedLastMod,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: toCanonicalUrl("/blog/link-in-bio-for-consultants"),
      lastModified: updatedLastMod,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...getSeoSitemapEntries(),
  ];

  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL?.trim();
  const isProdRuntime =
    process.env.VERCEL_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";

  const result = await evaluateSitemapEntries({
    staticEntries: staticPages,
    convexUrl,
    timeoutMs: 5000,
    onError: (error) => {
      const message = error instanceof Error ? error.message : String(error);
      console.error("[sitemap] Public handles degraded:", message);
    },
    fetchPublicHandles: async (signal) => {
      if (!convexUrl) return [];
      return await fetchPublicSitemapHandlesFromConvex(convexUrl, signal);
    },
  });

  if (result.status === "skipped_unconfigured" && isProdRuntime) {
    console.error(
      "[sitemap] NEXT_PUBLIC_CONVEX_URL is missing or invalid; serving static-only sitemap",
    );
  }

  if (
    isProdRuntime &&
    (result.status === "degraded_fetch_error" || result.status === "degraded_empty_handles")
  ) {
    // Throw during production ISR revalidation so Next.js retains the last-known-good cached
    // sitemap (with profile handles) instead of overwriting the cache with a 0-handle snapshot.
    throw new Error("Sitemap public handles unavailable during production revalidation");
  }

  return result.entries;
}
