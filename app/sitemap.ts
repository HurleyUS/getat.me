import type { MetadataRoute } from "next";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { getSeoSitemapEntries } from "@/lib/seo/registry";
import { SEO_LAST_MODIFIED } from "@/lib/seo/sections";
import { buildSitemapEntries } from "@/lib/seo/sitemap";
import { SITE_URL, toCanonicalUrl } from "@/lib/structured-data";

export const revalidate = 3600;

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

  return buildSitemapEntries({
    staticEntries: staticPages,
    convexUrl,
    timeoutMs: 5000,
    onError: (error) => {
      const message = error instanceof Error ? error.message : String(error);
      console.error("[sitemap] Failed to fetch public handles:", message);
    },
    fetchPublicHandles: async (signal) => {
      if (!convexUrl) return [];
      const abortableFetch: typeof fetch = Object.assign(
        (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) =>
          fetch(input, { ...init, signal }),
        { preconnect: fetch.preconnect },
      );
      const client = new ConvexHttpClient(convexUrl, {
        logger: false,
        fetch: abortableFetch,
      });
      return await client.query(api.users.getAllPublicHandles);
    },
  });
}
