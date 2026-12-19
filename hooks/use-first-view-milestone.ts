"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  markFirstViewMilestoneDismissed,
  readFirstViewMilestoneDismissed,
  resolveFirstViewMilestoneState,
  type FirstViewMilestoneInput,
} from "@/lib/first-view-milestone";

type UseFirstViewMilestoneParams = Omit<
  FirstViewMilestoneInput,
  "isStorageHydrated" | "isDismissed"
>;

/**
 * Hydration-safe client hook for the dashboard first-view milestone callout.
 * Tracks dismissal state as a `{ userId, isDismissed }` tuple so shared-browser account switches
 * never leak prior dismissal flags or fire pre-hydration impressions, and cleans up rAF focus
 * transfer on unmount.
 */
export function useFirstViewMilestone(params: UseFirstViewMilestoneParams) {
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
            isDismissed: readFirstViewMilestoneDismissed(normalizedUserId),
          }
        : null,
    );
  }, [normalizedUserId, params.isSignedIn]);

  useEffect(() => cancelPendingFocus, [cancelPendingFocus]);

  const isStorageHydrated = Boolean(normalizedUserId && hydrated?.userId === normalizedUserId);
  const state = resolveFirstViewMilestoneState({
    ...params,
    userId: normalizedUserId,
    isStorageHydrated,
    isDismissed: isStorageHydrated ? Boolean(hydrated?.isDismissed) : false,
  });

  const dismiss = useCallback(
    (resolveFocusTarget: () => HTMLElement | null) => {
      if (normalizedUserId) {
        markFirstViewMilestoneDismissed(normalizedUserId);
        setHydrated({ userId: normalizedUserId, isDismissed: true });
      }
      cancelPendingFocus();
      focusFrameRef.current = window.requestAnimationFrame(() => {
        focusFrameRef.current = null;
        resolveFocusTarget()?.focus();
      });
    },
    [cancelPendingFocus, normalizedUserId],
  );

  return { state, isStorageHydrated, dismiss };
}
