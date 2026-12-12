import type { SeoComparisonRow } from "@/lib/seo/types";

interface SeoComparisonTableProps {
  readonly headingId: string;
  readonly heading: string;
  readonly subtitle?: string;
  readonly caption: string;
  readonly competitorName: string;
  readonly rows: readonly SeoComparisonRow[];
  readonly disclaimer?: string;
}

export function SeoComparisonTable({
  headingId,
  heading,
  subtitle,
  caption,
  competitorName,
  rows,
  disclaimer,
}: SeoComparisonTableProps) {
  return (
    <section aria-labelledby={headingId} className="w-full py-14 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 space-y-6">
        <div className="space-y-2">
          <h2 id={headingId} className="text-2xl font-bold tracking-tight sm:text-3xl">
            {heading}
          </h2>
          {subtitle && <p className="text-base text-muted-foreground">{subtitle}</p>}
        </div>

        {/* Stacked mobile cards (< md) for easy scanning without horizontal scrolling */}
        <div className="space-y-4 md:hidden">
          {rows.map((row) => (
            <div
              key={row.feature}
              className="rounded-xl border border-border/60 bg-card p-4 space-y-3"
            >
              <h3 className="text-base font-semibold text-foreground">{row.feature}</h3>
              <dl className="space-y-2 text-sm">
                <div className="rounded-lg border border-primary/30 bg-primary/10 p-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-primary">
                    GetAt.Me
                  </dt>
                  <dd className="mt-1 font-medium text-foreground">{row.getAtMe}</dd>
                </div>
                <div className="rounded-lg border border-border/50 bg-popover p-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {competitorName}
                  </dt>
                  <dd className="mt-1 text-foreground/90">{row.competitor}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>

        {/* Accessible semantic table on md+ with keyboard-scrollable overflow region */}
        <div
          className="hidden md:block overflow-x-auto rounded-xl border border-border bg-card focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          tabIndex={0}
          role="region"
          aria-label={caption}
        >
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead className="border-b border-border bg-popover">
              <tr>
                <th scope="col" className="w-[26%] p-4 font-semibold text-foreground">
                  Feature
                </th>
                <th scope="col" className="w-[37%] bg-primary/10 p-4 font-semibold text-foreground">
                  GetAt.Me
                </th>
                <th scope="col" className="w-[37%] p-4 font-semibold text-foreground">
                  {competitorName}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {rows.map((row) => (
                <tr key={row.feature}>
                  <th scope="row" className="p-4 align-top font-semibold text-foreground">
                    {row.feature}
                  </th>
                  <td className="bg-primary/5 p-4 align-top font-medium text-foreground">
                    {row.getAtMe}
                  </td>
                  <td className="p-4 align-top text-muted-foreground">{row.competitor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {disclaimer && <p className="text-xs text-muted-foreground">{disclaimer}</p>}
      </div>
    </section>
  );
}
