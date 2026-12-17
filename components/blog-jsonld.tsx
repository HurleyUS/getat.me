import { SITE_URL, serializeJsonLd, toCanonicalUrl } from "@/lib/structured-data";

interface BlogJsonLdProps {
  title: string;
  description: string;
  slug: string;
  publishedTime: string;
  modifiedTime?: string;
}

export function BlogJsonLd({
  title,
  description,
  slug,
  publishedTime,
  modifiedTime,
}: BlogJsonLdProps) {
  const jsonLd = serializeJsonLd({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    image: toCanonicalUrl(`/blog/${slug}/opengraph-image`),
    url: `${SITE_URL}/blog/${slug}`,
    datePublished: publishedTime,
    dateModified: modifiedTime ?? publishedTime,
    author: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "GetAt.Me",
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "GetAt.Me",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/opengraph-image`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${slug}`,
    },
  });

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />;
}
