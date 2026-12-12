import { serializeJsonLd } from "@/lib/structured-data";

interface SeoJsonLdProps {
  readonly data: unknown;
}

/**
 * Sole audited `dangerouslySetInnerHTML` boundary for SEO structured data,
 * always delegating through `serializeJsonLd` (`\u003c`, `\u2028`, `\u2029` escaping).
 */
export function SeoJsonLd({ data }: SeoJsonLdProps) {
  const jsonLd = serializeJsonLd(data);
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />;
}
