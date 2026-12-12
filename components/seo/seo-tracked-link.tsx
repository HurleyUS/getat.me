"use client";

import * as React from "react";
import Link from "next/link";
import { sanitizeAnalyticsSource, trackLinkClick } from "@/lib/analytics";
import { sanitizeInternalHref } from "@/lib/seo/cta";

interface SeoTrackedLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  readonly href: string;
  readonly linkName: string;
  readonly source: string;
  readonly pageType: "compare" | "use_case" | "template";
  readonly slug: string;
  readonly plan?: string;
}

/**
 * Client-side tracked internal CTA link. Renders a validated static href on SSR
 * (zero hydration mismatch, zero CLS), forwards `ref` and composes `onClick` for
 * Radix `<Button asChild>` compatibility, and logs `link_clicked` with canonical safe href.
 */
export const SeoTrackedLink = React.forwardRef<HTMLAnchorElement, SeoTrackedLinkProps>(
  function SeoTrackedLink(
    { href, linkName, source, pageType, slug, plan, onClick, children, ...rest },
    ref,
  ) {
    const safeHref = sanitizeInternalHref(href);
    const safeSource = sanitizeAnalyticsSource(source, "seo_page");

    const handleClick: React.MouseEventHandler<HTMLAnchorElement> = (event) => {
      trackLinkClick(linkName, safeHref, {
        source: safeSource,
        page_type: pageType,
        slug,
        ...(plan ? { plan } : {}),
      });
      onClick?.(event);
    };

    return (
      <Link ref={ref} href={safeHref} onClick={handleClick} {...rest}>
        {children}
      </Link>
    );
  },
);
