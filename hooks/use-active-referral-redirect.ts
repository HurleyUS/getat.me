"use client";

import { useEffect, useState } from "react";
import { useConvex } from "convex/react";
import { normalizeReferralHandle } from "@/lib/invite-referrals";
import { readStoredReferralHandle } from "@/lib/invite-referral-storage";
import { resolveValidatedReferrer } from "@/lib/invite-validation-cache";

/**
 * Shared client hook resolving the active validated referral handle and
 * `/onboarding?ref=...` Clerk fallback redirect URL from SSR `initialRef`
 * plus client-side persisted storage, falling back cleanly to a valid stored
 * referrer when the URL param is nonexistent or a `demo_*` showcase handle.
 */
export function useActiveReferralRedirect(initialRef?: string | null) {
  const convex = useConvex();
  const normalizedInitial = normalizeReferralHandle(initialRef);
  const [activeRef, setActiveRef] = useState<string | null>(normalizedInitial);

  useEffect(() => {
    const stored = readStoredReferralHandle();
    const optimistic = normalizedInitial ?? stored;
    setActiveRef(optimistic);

    if (!optimistic) {
      return;
    }

    let cancelled = false;
    void resolveValidatedReferrer(convex, normalizedInitial, stored).then((resolved) => {
      if (cancelled) return;
      if (resolved.handle) {
        setActiveRef(resolved.handle);
      } else if (resolved.confirmedInvalid) {
        setActiveRef(null);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [convex, normalizedInitial]);

  const fallbackRedirectUrl = activeRef
    ? `/onboarding?ref=${encodeURIComponent(activeRef)}`
    : "/onboarding";

  return { activeRef, fallbackRedirectUrl };
}
