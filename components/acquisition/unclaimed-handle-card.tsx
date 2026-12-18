"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useConvex } from "convex/react";
import { PiArrowRightLight, PiLinkLight, PiSpinnerLight } from "react-icons/pi";
import { useActiveReferralRedirect } from "@/hooks/use-active-referral-redirect";
import { useEffectivePlan } from "@/hooks/use-effective-plan";
import { trackUnclaimedHandleCtaClicked } from "@/lib/analytics";
import { checkHandleAvailabilityOnce } from "@/lib/handle-availability-cache";
import { getHandleError } from "@/lib/handles";
import { buildRegisterHref, persistPendingHandle } from "@/lib/pending-handle";
import {
  resolveHomeFallbackHref,
  resolveSafeCanonicalProfilePath,
  type RouteHandleState,
  type UnclaimedHandleSurface,
} from "@/lib/profile-claim-cta";

interface UnclaimedHandleCardProps {
  readonly routeState: RouteHandleState;
}

type NonCanonicalLookupState =
  | { readonly candidate: string; readonly status: "checking" }
  | { readonly candidate: string; readonly status: "available" }
  | {
      readonly candidate: string;
      readonly status: "taken";
      readonly canonicalPath: string;
      readonly canonicalHandle: string;
    }
  | { readonly candidate: string; readonly status: "unavailable" };

function SignedOutReferralSync({ onRefChange }: { onRefChange: (ref: string | null) => void }) {
  const { activeRef } = useActiveReferralRedirect();

  useEffect(() => {
    onRefChange(activeRef);
  }, [activeRef, onRefChange]);

  return null;
}

function resolveSignedInFallback(userHandle?: string | null): {
  readonly href: string;
  readonly label: "Go to Your Dashboard" | "Finish Profile Setup";
} {
  const normalized = userHandle?.trim().toLowerCase() ?? "";
  if (normalized && getHandleError(normalized) === null) {
    return { href: `/${normalized}/dashboard`, label: "Go to Your Dashboard" };
  }
  return { href: "/onboarding", label: "Finish Profile Setup" };
}

function ClaimableHandleView({
  handle,
  surface,
}: {
  readonly handle: string;
  readonly surface: UnclaimedHandleSurface;
}) {
  const { authLoaded, isSignedIn, userProfile } = useEffectivePlan();
  const [activeRef, setActiveRef] = useState<string | null>(null);

  const isConfirmedSignedIn = authLoaded && isSignedIn;
  const registerHref = buildRegisterHref({ handle, ref: activeRef });
  const homeFallbackHref = resolveHomeFallbackHref(activeRef);
  const signedInDest = resolveSignedInFallback(userProfile?.handle);

  const handleClaimClick = () => {
    persistPendingHandle(handle);
    trackUnclaimedHandleCtaClicked({
      surface,
      hasRef: Boolean(activeRef),
    });
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center px-4 py-12">
      {authLoaded && !isSignedIn ? <SignedOutReferralSync onRefChange={setActiveRef} /> : null}

      <div className="w-full max-w-md rounded-xl border border-foreground/25 bg-card p-6 sm:p-8 text-center text-card-foreground shadow-sm space-y-5">
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-foreground/25 bg-background text-foreground"
          aria-hidden="true"
        >
          <PiLinkLight className="h-6 w-6" focusable="false" />
        </div>

        <div className="space-y-2 min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-card-foreground min-w-0 [overflow-wrap:anywhere]">
            @{handle} is available
          </h1>
          <p className="text-sm text-card-foreground/85 min-w-0 [overflow-wrap:anywhere] leading-relaxed">
            No one has claimed{" "}
            <span className="font-mono font-semibold text-card-foreground">getat.me/{handle}</span>{" "}
            yet. Claim it free in seconds and prefill it automatically after sign-up.
          </p>
        </div>

        {/* Fixed-height primary + recovery CTA slot prevents hydration CLS */}
        <div className="flex flex-col gap-2.5 pt-1 min-h-[104px] justify-center">
          {isConfirmedSignedIn ? (
            <Link
              href={signedInDest.href}
              className="inline-flex min-h-11 h-auto w-full items-center justify-center gap-2 whitespace-normal rounded-md bg-foreground px-4 py-2.5 text-sm font-semibold text-background no-underline transition-colors hover:bg-foreground/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card [overflow-wrap:anywhere]"
            >
              <span>{signedInDest.label}</span>
              <PiArrowRightLight
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
                focusable="false"
              />
            </Link>
          ) : (
            <Link
              href={registerHref}
              rel="nofollow"
              prefetch={false}
              onClick={handleClaimClick}
              className="inline-flex min-h-11 h-auto w-full items-center justify-center gap-2 whitespace-normal rounded-md bg-foreground px-4 py-2.5 text-sm font-semibold text-background no-underline transition-colors hover:bg-foreground/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card [overflow-wrap:anywhere]"
            >
              <span>Claim this handle free</span>
              <PiArrowRightLight
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
                focusable="false"
              />
            </Link>
          )}

          <Link
            href={homeFallbackHref}
            rel={activeRef ? "nofollow" : undefined}
            prefetch={activeRef ? false : undefined}
            className="inline-flex min-h-11 h-auto w-full items-center justify-center rounded-md border border-foreground/60 bg-background px-4 py-2.5 text-sm font-semibold text-foreground no-underline transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            Pick a different handle
          </Link>
        </div>
      </div>
    </div>
  );
}

function InvalidHandleFallbackView() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-foreground/25 bg-card p-6 sm:p-8 text-center text-card-foreground shadow-sm space-y-5">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-card-foreground">
            Profile not found
          </h1>
          <p className="text-sm text-card-foreground/85 leading-relaxed">
            That web address isn&apos;t an available GetAt.Me handle. Handles use 3–32 lowercase
            letters, numbers, underscores, or hyphens.
          </p>
        </div>
        <div className="pt-1">
          <Link
            href="/"
            className="inline-flex min-h-11 h-auto w-full items-center justify-center gap-2 whitespace-normal rounded-md bg-foreground px-4 py-2.5 text-sm font-semibold text-background no-underline transition-colors hover:bg-foreground/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <span>Pick an available handle</span>
            <PiArrowRightLight className="h-4 w-4 shrink-0" aria-hidden="true" focusable="false" />
          </Link>
        </div>
      </div>
    </div>
  );
}

const NON_CANONICAL_LOOKUP_TIMEOUT_MS = 4000;

function NonCanonicalCandidateView({ candidate }: { readonly candidate: string }) {
  const convex = useConvex();
  const [lookupState, setLookupState] = useState<NonCanonicalLookupState>({
    candidate,
    status: "checking",
  });

  useEffect(() => {
    let cancelled = false;
    setLookupState({ candidate, status: "checking" });

    const timeoutId = setTimeout(() => {
      if (!cancelled) {
        cancelled = true;
        setLookupState({ candidate, status: "unavailable" });
      }
    }, NON_CANONICAL_LOOKUP_TIMEOUT_MS);

    void checkHandleAvailabilityOnce(convex, candidate)
      .then((result) => {
        if (cancelled) return;
        clearTimeout(timeoutId);
        if (!result) {
          setLookupState({ candidate, status: "unavailable" });
          return;
        }
        if (result.status === "available" && result.handle) {
          setLookupState({ candidate, status: "available" });
          return;
        }
        if (result.status === "taken" && result.handle) {
          const canonicalPath = resolveSafeCanonicalProfilePath(result.handle);
          if (canonicalPath) {
            setLookupState({
              candidate,
              status: "taken",
              canonicalPath,
              canonicalHandle: result.handle,
            });
            return;
          }
        }
        setLookupState({ candidate, status: "unavailable" });
      })
      .catch(() => {
        if (cancelled) return;
        clearTimeout(timeoutId);
        setLookupState({ candidate, status: "unavailable" });
      });

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [convex, candidate]);

  const effectiveState =
    lookupState.candidate === candidate
      ? lookupState
      : ({ candidate, status: "checking" } as const);

  if (effectiveState.status === "checking") {
    return (
      <div className="flex min-h-screen w-full items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-xl border border-foreground/25 bg-card p-6 sm:p-8 text-center text-card-foreground shadow-sm space-y-4">
          <PiSpinnerLight
            className="mx-auto h-6 w-6 motion-safe:animate-spin text-card-foreground"
            aria-hidden="true"
            focusable="false"
          />
          <p role="status" aria-live="polite" className="text-sm font-medium text-card-foreground">
            Checking handle…
          </p>
          <Link
            href="/"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-foreground/60 bg-background px-4 py-2.5 text-sm font-semibold text-foreground no-underline transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            Explore GetAt.Me
          </Link>
        </div>
      </div>
    );
  }

  if (effectiveState.status === "taken") {
    return (
      <div className="flex min-h-screen w-full items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-xl border border-foreground/25 bg-card p-6 sm:p-8 text-center text-card-foreground shadow-sm space-y-5">
          <div className="space-y-2 min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-card-foreground min-w-0 [overflow-wrap:anywhere]">
              Looking for @{effectiveState.canonicalHandle}?
            </h1>
            <p className="text-sm text-card-foreground/85 leading-relaxed">
              GetAt.Me handles are lowercase. Visit the live profile below or pick your own handle.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 pt-1">
            <Link
              href={effectiveState.canonicalPath}
              className="inline-flex min-h-11 h-auto w-full items-center justify-center gap-2 whitespace-normal rounded-md bg-foreground px-4 py-2.5 text-sm font-semibold text-background no-underline transition-colors hover:bg-foreground/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card [overflow-wrap:anywhere]"
            >
              <span>View @{effectiveState.canonicalHandle}</span>
              <PiArrowRightLight
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
                focusable="false"
              />
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-11 h-auto w-full items-center justify-center rounded-md border border-foreground/60 bg-background px-4 py-2.5 text-sm font-semibold text-foreground no-underline transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              Pick an available handle
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (effectiveState.status === "available") {
    return <ClaimableHandleView handle={candidate} surface="unclaimed_handle_non_canonical" />;
  }

  return <InvalidHandleFallbackView />;
}

/**
 * Unclaimed / invalid / non-canonical `/[handle]` fallback card.
 *
 * - Canonical unclaimed handles (`userByHandle === null`) wire directly into
 *   `lib/pending-handle.ts` + `/register?handle=...` (preserving `?ref=`) with zero extra Convex queries.
 * - Non-canonical valid candidates (e.g. mixed-case `/YourName`) run one-shot `isHandleUnique`
 *   so taken profiles link to `/yourname` instead of falsely offering to claim them.
 * - Invalid/reserved routes make zero Convex calls and never reflect untrusted params.
 */
export function UnclaimedHandleCard({ routeState }: UnclaimedHandleCardProps) {
  if (routeState.kind === "canonical") {
    return <ClaimableHandleView handle={routeState.handle} surface="unclaimed_handle" />;
  }
  if (routeState.kind === "non_canonical_candidate") {
    return <NonCanonicalCandidateView candidate={routeState.handle} />;
  }
  return <InvalidHandleFallbackView />;
}
