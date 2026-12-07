"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useConvex } from "convex/react";
import { PiGiftLight, PiRocketLight } from "react-icons/pi";
import { InviteErrorBoundary } from "@/components/invites/invite-error-boundary";
import { readStoredReferralHandle } from "@/lib/invite-referral-storage";
import { resolveValidatedReferrer } from "@/lib/invite-validation-cache";

interface InviteWelcomeBannerProps {
  initialRef?: string | null;
  variant: "hero-pill" | "card";
}

function DefaultHeroPill() {
  return (
    <div className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary animate-fade-in">
      <PiRocketLight className="h-4 w-4 shrink-0" aria-hidden="true" focusable="false" />
      <span>Launch your link page in minutes</span>
    </div>
  );
}

function InviteWelcomeBannerInner({ initialRef, variant }: InviteWelcomeBannerProps) {
  const { isLoaded, isSignedIn } = useAuth();
  const convex = useConvex();
  const [verifiedHandle, setVerifiedHandle] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded || isSignedIn) return;

    const stored = readStoredReferralHandle();
    if (!initialRef && !stored) {
      setVerifiedHandle(null);
      return;
    }

    let cancelled = false;
    void resolveValidatedReferrer(convex, initialRef, stored).then((resolved) => {
      if (cancelled) return;
      setVerifiedHandle(resolved.handle);
    });

    return () => {
      cancelled = true;
    };
  }, [convex, initialRef, isLoaded, isSignedIn]);

  if (variant === "hero-pill") {
    return (
      <div role="status" aria-live="polite" aria-atomic="true" className="min-h-[38px]">
        {verifiedHandle ? (
          <div className="inline-flex min-h-[38px] max-w-full flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 rounded-full border border-primary/40 bg-card px-4 py-1.5 text-sm font-semibold text-foreground">
            <PiGiftLight
              className="h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
              focusable="false"
            />
            <span>
              Invited by{" "}
              <span
                className="inline-block max-w-[11ch] sm:max-w-[18ch] truncate align-bottom font-bold text-foreground"
                title={`@${verifiedHandle}`}
              >
                @{verifiedHandle}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span>+1 bonus link</span>
          </div>
        ) : (
          <DefaultHeroPill />
        )}
      </div>
    );
  }

  return (
    <div role="status" aria-live="polite" aria-atomic="true" className="w-full max-w-md">
      {verifiedHandle ? (
        <div className="flex items-start gap-3 rounded-lg border border-primary/40 bg-card px-4 py-3 text-sm text-foreground">
          <PiGiftLight
            className="mt-0.5 h-5 w-5 shrink-0 text-primary"
            aria-hidden="true"
            focusable="false"
          />
          <p className="leading-relaxed">
            Invited by <strong>@{verifiedHandle}</strong> — create your free account and claim your
            handle so you both unlock <strong>+1 bonus link slot</strong>.
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function InviteWelcomeBanner(props: InviteWelcomeBannerProps) {
  return (
    <InviteErrorBoundary fallback={props.variant === "hero-pill" ? <DefaultHeroPill /> : null}>
      <InviteWelcomeBannerInner {...props} />
    </InviteErrorBoundary>
  );
}
