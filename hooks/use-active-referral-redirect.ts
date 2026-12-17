"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useConvex } from "convex/react";
import { normalizeReferralHandle } from "@/lib/invite-referrals";
import { readStoredReferralHandle } from "@/lib/invite-referral-storage";
import { resolveValidatedReferrer } from "@/lib/invite-validation-cache";
import {
  buildOnboardingHref,
  normalizePendingHandle,
  persistPendingHandle,
  readPendingHandle,
} from "@/lib/pending-handle";

interface UseActiveReferralRedirectOptions {
  initialHandle?: string | null;
  includePendingHandle?: boolean;
}

/**
 * Shared client hook resolving the active validated referral handle, optional pending
 * handle (opt-in via `includePendingHandle` or `initialHandle`), and `/onboarding`
 * Clerk `fallbackRedirectUrl` from SSR props plus client-side persisted storage.
 */
export function useActiveReferralRedirect(
  initialRef?: string | null,
  options?: UseActiveReferralRedirectOptions,
) {
  const convex = useConvex();
  const pathname = usePathname();
  const normalizedInitialRef = normalizeReferralHandle(initialRef);
  const includePendingHandle =
    options?.includePendingHandle ?? options?.initialHandle !== undefined;
  const normalizedInitialHandle = includePendingHandle
    ? normalizePendingHandle(options?.initialHandle)
    : null;

  const [activeRef, setActiveRef] = useState<string | null>(normalizedInitialRef);
  const [activeHandle, setActiveHandle] = useState<string | null>(normalizedInitialHandle);

  useEffect(() => {
    const windowUrlRef =
      typeof window !== "undefined"
        ? normalizeReferralHandle(new URLSearchParams(window.location.search).get("ref"))
        : null;
    const urlRef = normalizedInitialRef ?? windowUrlRef;
    const stored = readStoredReferralHandle();
    const optimistic = urlRef ?? stored;
    setActiveRef(optimistic);

    if (!optimistic) {
      return;
    }

    let cancelled = false;
    void resolveValidatedReferrer(convex, urlRef, stored).then((resolved) => {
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
  }, [convex, normalizedInitialRef, pathname]);

  useEffect(() => {
    if (!includePendingHandle) {
      setActiveHandle(null);
      return;
    }

    if (normalizedInitialHandle) {
      persistPendingHandle(normalizedInitialHandle);
      setActiveHandle(normalizedInitialHandle);
      return;
    }

    setActiveHandle(readPendingHandle());
  }, [includePendingHandle, normalizedInitialHandle, pathname]);

  const fallbackRedirectUrl = buildOnboardingHref({
    handle: includePendingHandle ? activeHandle : null,
    ref: activeRef,
  });

  return { activeRef, activeHandle, fallbackRedirectUrl };
}
