import { fetchPublicSitemapHandlesFromConvex } from "@/lib/sitemap-handles-server";
import {
  createCachedSitemapHealthChecker,
  createHealthGetHandler,
  HEALTH_SITEMAP_SAMPLE_LIMIT,
} from "@/lib/sitemap-health";

export const dynamic = "force-dynamic";

const checkSitemapHealth = createCachedSitemapHealthChecker({
  fetchPublicHandles: (convexUrl, signal) =>
    fetchPublicSitemapHandlesFromConvex(convexUrl, signal, {
      limit: HEALTH_SITEMAP_SAMPLE_LIMIT,
      noStore: true,
    }),
  onError: (error) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[health] Sitemap handle probe degraded:", message);
  },
});

const handleHealthGet = createHealthGetHandler({
  checkSitemap: checkSitemapHealth,
  sampleLimit: HEALTH_SITEMAP_SAMPLE_LIMIT,
});

export async function GET(): Promise<Response> {
  return await handleHealthGet();
}
