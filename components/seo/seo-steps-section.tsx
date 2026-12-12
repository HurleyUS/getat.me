interface SeoStepItem {
  readonly title: string;
  readonly description: string;
}

interface SeoStepsSectionProps {
  readonly headingId: string;
  readonly heading: string;
  readonly subtitle?: string;
  readonly steps: readonly SeoStepItem[];
}

export function SeoStepsSection({ headingId, heading, subtitle, steps }: SeoStepsSectionProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="w-full border-t border-border/50 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-5xl px-4 space-y-6">
        <div className="space-y-2">
          <h2 id={headingId} className="text-2xl font-bold tracking-tight sm:text-3xl">
            {heading}
          </h2>
          {subtitle && <p className="text-base text-muted-foreground">{subtitle}</p>}
        </div>

        <ol className="mb-0 grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-xl border border-border/60 bg-card p-5 space-y-2.5"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-sm font-bold text-primary">
                0{index + 1}
              </span>
              <h3 className="text-base font-bold text-foreground">{step.title}</h3>
              <p className="mb-0 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
