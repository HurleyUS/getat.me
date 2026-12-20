"use client";

import { useEffect } from "react";
import { useActiveReferralRedirect } from "@/hooks/use-active-referral-redirect";

interface SignedOutReferralSyncProps {
  readonly initialRef?: string | null;
  readonly onRefChange: (ref: string | null) => void;
}

/**
 * Isolates `useActiveReferralRedirect` to signed-out visitors only so signed-in users
 * incur zero Convex referral validation queries and SSR never emits `?ref=` links.
 */
export function SignedOutReferralSync({ initialRef, onRefChange }: SignedOutReferralSyncProps) {
  const { activeRef } = useActiveReferralRedirect(initialRef);

  useEffect(() => {
    onRefChange(activeRef);
  }, [activeRef, onRefChange]);

  return null;
}
