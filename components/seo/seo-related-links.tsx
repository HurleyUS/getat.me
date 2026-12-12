import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SeoRelatedLinkCard } from "@/lib/seo/types";

interface SeoRelatedLinksProps {
  readonly headingId?: string;
  readonly navLabel: string;
  readonly heading: string;
  readonly cards: readonly SeoRelatedLinkCard[];
}

export function SeoRelatedLinks({
  headingId = "related-resources-heading",
  navLabel,
  heading,
  cards,
}: SeoRelatedLinksProps) {
  if (cards.length === 0) return null;

  return (
    <section
      aria-labelledby={headingId}
      className="w-full border-t border-border/50 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-5xl px-4 space-y-6">
        <h2 id={headingId} className="text-2xl font-bold tracking-tight sm:text-3xl">
          {heading}
        </h2>
        <nav aria-label={navLabel}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="group block h-full rounded-xl font-normal no-underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Card className="flex h-full flex-col border-border/60 bg-card transition-colors group-hover:border-primary/50">
                  <CardHeader className="pb-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                      {card.category}
                    </span>
                    <CardTitle className="mt-1 text-lg font-bold text-foreground group-hover:text-primary">
                      <h3>{card.title}</h3>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-1">
                    <p className="mb-0 text-sm leading-relaxed text-muted-foreground">
                      {card.description}
                    </p>
                    <span className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary sm:min-h-0">
                      <span>Explore {card.title}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </section>
  );
}
