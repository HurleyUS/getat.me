import type { Metadata } from "next";
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_TWITTER_IMAGE,
  TWITTER_CREATOR,
  toCanonicalUrl,
} from "@/lib/structured-data";

export function buildSeoPageMetadata(params: {
  path: string;
  title: string;
  description: string;
  keywords?: readonly string[];
}): Metadata {
  const canonicalUrl = toCanonicalUrl(params.path);
  const hasBrand = params.title.includes("GetAt.Me");
  const fullTitle = hasBrand ? params.title : `${params.title} | GetAt.Me`;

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
      images: [
        {
          ...DEFAULT_OG_IMAGE,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: params.description,
      creator: TWITTER_CREATOR,
      images: [
        {
          ...DEFAULT_TWITTER_IMAGE,
          alt: fullTitle,
        },
      ],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}
