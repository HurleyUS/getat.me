"use client";

import { SignUp } from "@clerk/nextjs";
import { PiLinkLight } from "react-icons/pi";
import { InviteWelcomeBanner } from "@/components/invites/invite-welcome-banner";
import { useActiveReferralRedirect } from "@/hooks/use-active-referral-redirect";

interface RegisterSignUpClientProps {
  initialRef?: string | null;
  initialHandle?: string | null;
}

function PendingHandleBadge({ handle }: { handle: string }) {
  return (
    <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 rounded-2xl sm:rounded-full border border-primary/40 bg-card px-4 py-2 text-center text-sm text-foreground">
      <PiLinkLight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" focusable="false" />
      <span className="min-w-0">
        Claiming{" "}
        <span
          className="inline-flex max-w-full items-baseline align-bottom font-mono font-semibold text-primary"
          title={`getat.me/${handle}`}
        >
          <span className="shrink-0">getat.me/</span>
          <span className="max-w-[18ch] sm:max-w-[32ch] truncate">{handle}</span>
        </span>{" "}
        after sign-up
      </span>
    </div>
  );
}

export function RegisterSignUpClient({ initialRef, initialHandle }: RegisterSignUpClientProps) {
  const { activeRef, activeHandle, fallbackRedirectUrl } = useActiveReferralRedirect(initialRef, {
    initialHandle,
    includePendingHandle: true,
  });

  // Render above <SignUp /> ONLY when resolved synchronously from SSR `?handle=` (zero CLS);
  // if recovered client-side from `sessionStorage` without `?handle=`, render below <SignUp />.
  const serverResolvedHandle = initialHandle ?? null;
  const clientRecoveredHandle = !serverResolvedHandle ? activeHandle : null;

  return (
    <>
      {serverResolvedHandle ? (
        <div role="status" aria-live="polite" aria-atomic="true" className="max-w-full">
          <PendingHandleBadge handle={serverResolvedHandle} />
        </div>
      ) : null}
      <SignUp
        fallbackRedirectUrl={fallbackRedirectUrl}
        appearance={{
          elements: {
            rootBox: "mx-auto",
            card: "shadow-none",
          },
        }}
      />
      {clientRecoveredHandle ? (
        <div role="status" aria-live="polite" aria-atomic="true" className="max-w-full">
          <PendingHandleBadge handle={clientRecoveredHandle} />
        </div>
      ) : null}
      <InviteWelcomeBanner initialRef={activeRef} variant="card" />
    </>
  );
}
