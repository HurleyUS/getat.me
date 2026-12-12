import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface SeoBreadcrumbItem {
  readonly name: string;
  readonly path: string;
}

interface SeoBreadcrumbsProps {
  readonly items: readonly SeoBreadcrumbItem[];
}

export function SeoBreadcrumbs({ items }: SeoBreadcrumbsProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="mb-0 flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-muted-foreground">
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;
          return (
            <li key={item.path} className="inline-flex items-center gap-1">
              {index > 0 && (
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-muted-foreground/70"
                  aria-hidden="true"
                />
              )}
              {isCurrent ? (
                <span
                  aria-current="page"
                  className="inline-flex min-h-11 items-center px-1 py-2 font-medium text-foreground sm:min-h-0 sm:py-1"
                >
                  {item.name}
                </span>
              ) : (
                <Link
                  href={item.path}
                  className="inline-flex min-h-11 items-center rounded-sm px-1.5 py-2 font-medium text-muted-foreground hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary sm:min-h-0 sm:py-1"
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
