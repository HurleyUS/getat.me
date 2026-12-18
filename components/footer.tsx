import Link from "next/link";
import { Container } from "./layout/container";

const FOOTER_COLUMNS = [
  {
    id: "footer-col-product",
    heading: "Product",
    links: [
      { href: "/features", label: "Features" },
      { href: "/pricing", label: "Pricing" },
      { href: "/templates", label: "Templates" },
    ],
  },
  {
    id: "footer-col-guides",
    heading: "Compare & Guides",
    links: [
      { href: "/compare", label: "Compare" },
      { href: "/use-cases", label: "Use Cases" },
      { href: "/blog", label: "Blog" },
      { href: "/faq", label: "FAQ" },
    ],
  },
  {
    id: "footer-col-company",
    heading: "Company",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/advertising", label: "Advertising" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
] as const;

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="w-full border-t border-border/60">
      <Container size="boxed" className="py-10 text-xs text-muted-foreground space-y-8">
        <nav
          aria-label="Footer navigation"
          className="grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-8"
        >
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.id} className="space-y-2">
              <p
                id={col.id}
                className="mb-0 text-xs font-semibold uppercase tracking-wider text-foreground"
              >
                {col.heading}
              </p>
              <ul aria-labelledby={col.id} className="mb-0 space-y-0.5">
                {col.links.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-11 items-center py-2 font-medium text-muted-foreground hover:text-foreground sm:min-h-0 sm:py-1"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-border/40 pt-6 sm:flex-row">
          <p className="m-0">© {year} Get At Me. All rights reserved.</p>
          <p className="m-0 text-center">
            Made with ♥︎ in <abbr title="North Carolina">NC</abbr> by{" "}
            <Link href="https://michaelchurley.com/" className="font-medium hover:text-foreground">
              Michael C. Hurley
            </Link>
          </p>
        </div>
      </Container>
    </footer>
  );
}
