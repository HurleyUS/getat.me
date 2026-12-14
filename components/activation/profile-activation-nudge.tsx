"use client";

import { useId } from "react";
import {
  PiArrowRightLight,
  PiCalendarLight,
  PiChartBarLight,
  PiLinkLight,
  PiSparkleLight,
} from "react-icons/pi";
import { Button } from "@/components/ui/button";
import { selectStarterTemplates, type ProfileActivationNudgeState } from "@/lib/activation";
import type { LinkTemplate } from "@/lib/link-templates";

interface ProfileActivationNudgeProps {
  state: Exclude<ProfileActivationNudgeState, { readonly kind: "hidden" }>;
  existingLinks: ReadonlyArray<{ anchor: string; href: string; icon?: string }>;
  onSelectStarterTemplate: (template: LinkTemplate) => void;
}

function smoothJumpToSection(e: React.MouseEvent<HTMLAnchorElement>, targetId: string) {
  const target = document.getElementById(targetId);
  if (!target) return;
  e.preventDefault();
  const reducedMotion =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  target.focus({ preventScroll: true });
}

export function ProfileActivationNudge({
  state,
  existingLinks,
  onSelectStarterTemplate,
}: ProfileActivationNudgeProps) {
  const headingId = useId();
  const starterTemplates = selectStarterTemplates(existingLinks);
  const hasBonusSlots = state.freeLinkLimit > state.targetLinks;
  const progressText = hasBonusSlots
    ? `Starter goal: ${state.linkCount} of ${state.targetLinks} links (${state.freeLinkLimit} free slots available)`
    : `${state.linkCount} of ${state.targetLinks} free links added`;

  if (state.kind === "empty") {
    return (
      <section
        aria-labelledby={headingId}
        className="rounded-xl border border-primary/40 bg-card text-card-foreground p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
              <PiSparkleLight className="h-4 w-4" aria-hidden="true" focusable="false" />
              <span>Step 2 of 3 · {progressText}</span>
            </div>
            <h2 id={headingId} className="text-lg font-semibold text-card-foreground">
              Add your first {state.targetLinks} links to launch your page
            </h2>
            <p className="text-sm text-muted-foreground">
              Pick a quick starter below or type any link above — most creators start with their
              website and top social profiles.
            </p>
          </div>
          <div className="flex items-center gap-1.5 pt-1" aria-hidden="true">
            {Array.from({ length: state.targetLinks }, (_, index) => (
              <span
                key={index}
                className={`h-2 w-7 rounded-full ${
                  index < state.linkCount ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
        </div>

        {starterTemplates.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Quick-start link ideas">
            {starterTemplates.map((template) => (
              <Button
                key={template.id}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onSelectStarterTemplate(template)}
                className="min-h-10 gap-2 border-border bg-background/60 text-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span aria-hidden="true">{template.icon}</span>
                <span>Add {template.name}</span>
              </Button>
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-lg border border-border bg-card text-card-foreground p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h2
            id={headingId}
            className="text-sm font-semibold text-card-foreground flex items-center gap-2"
          >
            <PiLinkLight
              className="h-4 w-4 text-primary shrink-0"
              aria-hidden="true"
              focusable="false"
            />
            <span>
              {state.linkCount === 1
                ? `Nice start! Add ${state.remainingLinks} more links to finish setup`
                : `Almost there! Add ${state.remainingLinks} more link to reach ${state.targetLinks}`}
            </span>
          </h2>
          <p className="text-xs text-muted-foreground">{progressText}</p>
        </div>
        <div className="flex items-center gap-1" aria-hidden="true">
          {Array.from({ length: state.targetLinks }, (_, index) => (
            <span
              key={index}
              className={`h-1.5 w-6 rounded-full ${
                index < state.linkCount ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>
      </div>

      {starterTemplates.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Suggested next links">
          {starterTemplates.map((template) => (
            <Button
              key={template.id}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onSelectStarterTemplate(template)}
              className="min-h-10 gap-1.5 border-border bg-background/60 text-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span aria-hidden="true">{template.icon}</span>
              <span>{template.name}</span>
            </Button>
          ))}
        </div>
      )}

      {state.showProFeatureLinks && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
          <span>Ready to grow?</span>
          <a
            href="#bookings"
            onClick={(e) => smoothJumpToSection(e, "bookings")}
            className="inline-flex min-h-8 items-center gap-1 font-medium text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
          >
            <PiCalendarLight className="h-3.5 w-3.5" aria-hidden="true" focusable="false" />
            <span>Preview Bookings</span>
            <PiArrowRightLight className="h-3 w-3" aria-hidden="true" focusable="false" />
          </a>
          <a
            href="#analytics"
            onClick={(e) => smoothJumpToSection(e, "analytics")}
            className="inline-flex min-h-8 items-center gap-1 font-medium text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
          >
            <PiChartBarLight className="h-3.5 w-3.5" aria-hidden="true" focusable="false" />
            <span>Preview 30-Day Analytics</span>
            <PiArrowRightLight className="h-3 w-3" aria-hidden="true" focusable="false" />
          </a>
        </div>
      )}
    </section>
  );
}
