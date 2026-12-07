"use client";

import { SignUpButton } from "@clerk/nextjs";
import { PiArrowRightLight } from "react-icons/pi";
import { Button } from "@/components/ui/button";
import { useActiveReferralRedirect } from "@/hooks/use-active-referral-redirect";

interface InviteSignUpButtonProps {
  initialRef?: string | null;
  label: string;
}

/**
 * Ref-aware Clerk SignUpButton wrapper for homepage CTAs.
 * Preserves `?ref=` across OAuth and email-verification redirects without
 * nesting interactive elements.
 */
export function InviteSignUpButton({ initialRef, label }: InviteSignUpButtonProps) {
  const { fallbackRedirectUrl } = useActiveReferralRedirect(initialRef);

  return (
    <SignUpButton mode="modal" fallbackRedirectUrl={fallbackRedirectUrl}>
      <Button size="lg" className="text-base px-8 h-12">
        {label}
        <PiArrowRightLight className="ml-2 h-4 w-4" aria-hidden="true" focusable="false" />
      </Button>
    </SignUpButton>
  );
}
