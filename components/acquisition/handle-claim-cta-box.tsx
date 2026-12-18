"use client";

import Link from "next/link";
import { PiArrowRightLight } from "react-icons/pi";
import { HandleClaimWidget } from "@/components/acquisition/handle-claim-widget";
import { useEffectivePlan } from "@/hooks/use-effective-plan";
import { getHandleError } from "@/lib/handles";
import { cn } from "@/lib/utils";

interface HandleClaimCtaBoxProps {
  readonly surface: string;
  readonly variant?: "hero" | "compact";
  readonly className?: string;
}

function resolveSignedInTarget(userHandle?: string | null): {
  readonly href: string;
  readonly label: "Open Your Dashboard" | "Finish Profile Setup";
} {
  const normalized = userHandle?.trim().toLowerCase() ?? "";
  if (normalized && getHandleError(normalized) === null) {
    return { href: `/${normalized}/dashboard`, label: "Open Your Dashboard" };
  }
  return { href: "/onboarding", label: "Finish Profile Setup" };
}

/**
 * Client-side wrapper around `HandleClaimWidget` for static Server Component pages
 * (`/features`, `/blog`, `/blog/*`).
 *
 * - Keeps parent routes statically prerendered (`○`) without importing `@clerk/nextjs` in RSC.
 * - Isolates `HandleClaimWidget`'s referral validation strictly to `authLoaded && !isSignedIn`
 *   so signed-in visitors with an old referral cookie never trigger wasted Convex queries.
 * - Reserves matching vertical height (`min-h-[154px] sm:min-h-[80px]`) across signed-out and
 *   signed-in states so mobile hydration causes zero vertical collapse.
 */
export function HandleClaimCtaBox({
  surface,
  variant = "hero",
  className,
}: HandleClaimCtaBoxProps) {
  const { authLoaded, isSignedIn, userProfile } = useEffectivePlan();

  if (authLoaded && isSignedIn) {
    const dest = resolveSignedInTarget(userProfile?.handle);

    return (
      <div
        className={cn(
          "w-full max-w-xl flex flex-col items-center justify-center min-h-[154px] sm:min-h-[80px] gap-2",
          variant === "hero" ? "mx-auto" : "",
          className,
        )}
      >
        <Link
          href={dest.href}
          className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-base font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span>{dest.label}</span>
          <PiArrowRightLight className="h-4 w-4 shrink-0" aria-hidden="true" focusable="false" />
        </Link>
        <p className="text-xs text-muted-foreground">
          You&apos;re signed in — manage your links, themes, and plan from your dashboard.
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "w-full max-w-xl min-h-[154px] sm:min-h-[80px]",
        variant === "hero" ? "mx-auto" : "",
        className,
      )}
    >
      <HandleClaimWidget
        surface={surface}
        variant={variant}
        referralSyncEnabled={authLoaded && !isSignedIn}
      />
    </div>
  );
}
