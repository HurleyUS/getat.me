"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useConvex } from "convex/react";
import { trackReferralLandingViewed } from "@/lib/analytics";
import { normalizeReferralHandle, resolveReferralLandingSurface } from "@/lib/invite-referrals";
import { persistReferralHandle } from "@/lib/invite-referral-storage";
import { validateReferrerHandleOnce } from "@/lib/invite-validation-cache";

/**
 * Leaf capture component mounted inside `Providers` (never wrapping `{children}`).
 * Reads `?ref=` from `window.location.search` in `useEffect` (zero root
 * `useSearchParams()` / `<Suspense>` bailout on static SEO pages) and makes
 * zero Convex calls when `?ref=` is absent or syntactically invalid.
 */
export function InviteCapture() {
  const pathname = usePathname();
  const convex = useConvex();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const rawRef = new URLSearchParams(window.location.search).get("ref");
    if (!rawRef) return;

    const surface = resolveReferralLandingSurface(pathname);
    const normalized = normalizeReferralHandle(rawRef);

    if (!normalized) {
      trackReferralLandingViewed({
        surface,
        hasValidRef: false,
      });
      return;
    }

    let cancelled = false;
    void validateReferrerHandleOnce(convex, normalized).then((result) => {
      if (cancelled || !result) return;
      if (result.valid && result.handle) {
        persistReferralHandle(result.handle);
        trackReferralLandingViewed({
          surface,
          refHandle: result.handle,
          hasValidRef: true,
        });
      } else {
        trackReferralLandingViewed({
          surface,
          hasValidRef: false,
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [pathname, convex]);

  return null;
}
