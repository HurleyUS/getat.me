"use client";

import { SignUp } from "@clerk/nextjs";
import { InviteWelcomeBanner } from "@/components/invites/invite-welcome-banner";
import { useActiveReferralRedirect } from "@/hooks/use-active-referral-redirect";

interface RegisterSignUpClientProps {
  initialRef?: string | null;
}

export function RegisterSignUpClient({ initialRef }: RegisterSignUpClientProps) {
  const { activeRef, fallbackRedirectUrl } = useActiveReferralRedirect(initialRef);

  return (
    <>
      <SignUp
        fallbackRedirectUrl={fallbackRedirectUrl}
        appearance={{
          elements: {
            rootBox: "mx-auto",
            card: "shadow-none",
          },
        }}
      />
      <InviteWelcomeBanner initialRef={activeRef} variant="card" />
    </>
  );
}
