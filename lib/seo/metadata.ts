import type { Metadata } from "next";
import { TWITTER_CREATOR, buildRouteOgImage, toCanonicalUrl } from "@/lib/structured-data";

export function buildSeoPageMetadata(params: {
  path: string;
  title: string;
  description: string;
  keywords?: readonly string[];
}): Metadata {
  const canonicalUrl = toCanonicalUrl(params.path);
  const hasBrand = params.title.includes("GetAt.Me");
  const fullTitle = hasBrand ? params.title : `${params.title} | GetAt.Me`;
  const routeOgImage = buildRouteOgImage(params.path, fullTitle);

  return {
    title: hasBrand ? { absolute: fullTitle } : params.title,
    description: params.description,
    ...(params.keywords && params.keywords.length > 0 ? { keywords: [...params.keywords] } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "GetAt.Me",
      url: canonicalUrl,
      title: fullTitle,
      description: params.description,
      images: [routeOgImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: params.description,
      creator: TWITTER_CREATOR,
      images: [routeOgImage],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}
