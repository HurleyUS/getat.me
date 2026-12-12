import type { ReactNode } from "react";
import { SeoBreadcrumbs, type SeoBreadcrumbItem } from "./seo-breadcrumbs";

interface SeoPageHeroProps {
  readonly breadcrumbs: readonly SeoBreadcrumbItem[];
  readonly eyebrow: string;
  readonly h1: string;
  readonly lead: string;
  readonly updatedLabel?: string;
  readonly actions?: ReactNode;
}

/**
 * Shared static SEO hero section. Renders immediately at `opacity: 1` (zero entrance
 * opacity animations or blur orbs) for frame-1 LCP and zero CLS.
 */
export function SeoPageHero({
  breadcrumbs,
  eyebrow,
  h1,
  lead,
  updatedLabel,
  actions,
}: SeoPageHeroProps) {
  return (
    <section className="w-full border-b border-border/50 bg-card/40 pt-24 pb-16 sm:pt-28 sm:pb-20">
      <div className="mx-auto max-w-5xl px-4">
        <SeoBreadcrumbs items={breadcrumbs} />
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
            {eyebrow}
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl leading-[1.12]">
            {h1}
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground sm:text-xl">{lead}</p>
          {updatedLabel && <p className="text-xs text-muted-foreground">{updatedLabel}</p>}
          {actions && <div className="pt-2">{actions}</div>}
        </div>
      </div>
    </section>
  );
}
