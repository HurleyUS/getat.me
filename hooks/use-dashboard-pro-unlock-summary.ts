"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  markDashboardProSummaryDismissed,
  readDashboardProSummaryDismissed,
  resolveDashboardProUnlockSummaryState,
  type DashboardProUnlockSummaryInput,
} from "@/lib/pro-upsell-previews";

type UseDashboardProUnlockSummaryParams = Omit<
  DashboardProUnlockSummaryInput,
  "isStorageHydrated" | "isDismissed"
> & {
  dependenciesHydrated: boolean;
};

/**
 * Hydration-safe client hook for the compact, dismissible dashboard Free/Premium -> Pro
 * unlock summary card. Tracks dismissal as a `{ userId, isDismissed }` tuple so shared-browser
 * account switches never leak prior dismissal flags, requires upstream nudge hydration before
 * activating, and cleans up rAF focus transfer on unmount.
 */
export function useDashboardProUnlockSummary({
  dependenciesHydrated,
  ...params
}: UseDashboardProUnlockSummaryParams) {
  const normalizedUserId = params.userId?.trim() ?? null;
  const [hydrated, setHydrated] = useState<{
    userId: string;
    isDismissed: boolean;
  } | null>(null);
  const focusFrameRef = useRef<number | null>(null);

  const cancelPendingFocus = useCallback(() => {
    if (focusFrameRef.current !== null) {
      window.cancelAnimationFrame(focusFrameRef.current);
      focusFrameRef.current = null;
    }
  }, []);

  useEffect(() => {
    setHydrated(
      normalizedUserId && params.isSignedIn
        ? {
            userId: normalizedUserId,
            isDismissed: readDashboardProSummaryDismissed(normalizedUserId),
          }
        : null,
    );
  }, [normalizedUserId, params.isSignedIn]);

  useEffect(() => cancelPendingFocus, [cancelPendingFocus]);

  const ownStorageHydrated = Boolean(normalizedUserId && hydrated?.userId === normalizedUserId);
  const isStorageHydrated = Boolean(ownStorageHydrated && dependenciesHydrated);
  const state = resolveDashboardProUnlockSummaryState({
    ...params,
    userId: normalizedUserId,
    isStorageHydrated,
    isDismissed: ownStorageHydrated ? Boolean(hydrated?.isDismissed) : false,
  });

  const dismiss = useCallback(
    (resolveFocusTarget: () => HTMLElement | null) => {
      if (normalizedUserId) {
        markDashboardProSummaryDismissed(normalizedUserId);
        setHydrated({ userId: normalizedUserId, isDismissed: true });
      }
      cancelPendingFocus();
      focusFrameRef.current = window.requestAnimationFrame(() => {
        focusFrameRef.current = null;
        resolveFocusTarget()?.focus({ preventScroll: true });
      });
    },
    [cancelPendingFocus, normalizedUserId],
  );

  return { state, isStorageHydrated: ownStorageHydrated, dismiss };
}
