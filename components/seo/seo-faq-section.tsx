import { ChevronDown } from "lucide-react";
import type { SeoFaqItem } from "@/lib/seo/types";

interface SeoFaqSectionProps {
  readonly headingId?: string;
  readonly heading?: string;
  readonly subtitle?: string;
  readonly faqs: readonly SeoFaqItem[];
}

/**
 * Pure Server Component FAQ using native `<details>` and `<summary>`:
 * - 0 bytes client JS / 0 hydration cost
 * - 100% of FAQ answers remain present in static SSR HTML matching `FAQPage` JSON-LD verbatim
 * - Native keyboard support and Find-in-Page expansion
 */
export function SeoFaqSection({
  headingId = "faq-heading",
  heading = "Frequently Asked Questions",
  subtitle,
  faqs,
}: SeoFaqSectionProps) {
  if (faqs.length === 0) return null;

  return (
    <section
      aria-labelledby={headingId}
      className="w-full border-t border-border/50 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-3xl px-4 space-y-8">
        <div className="space-y-2 text-center">
          <h2 id={headingId} className="text-2xl font-bold tracking-tight sm:text-3xl">
            {heading}
          </h2>
          {subtitle && <p className="text-base text-muted-foreground">{subtitle}</p>}
        </div>

        <div className="space-y-3">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-xl border border-border/60 bg-card transition-colors open:border-primary/40"
            >
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-5 py-4 text-left text-base font-semibold text-foreground marker:content-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background [&::-webkit-details-marker]:hidden">
                <span>{faq.question}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </summary>
              <div className="border-t border-border/40 px-5 pt-3 pb-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                <p className="mb-0">{faq.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
