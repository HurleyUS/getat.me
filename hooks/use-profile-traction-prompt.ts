"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  markProfileTractionPromptDismissed,
  readProfileTractionPromptDismissed,
  resolveProfileTractionPromptState,
  type ProfileTractionPromptInput,
} from "@/lib/profile-traction-prompt";

type UseProfileTractionPromptParams = Omit<
  ProfileTractionPromptInput,
  "isStorageHydrated" | "isDismissed"
>;

/**
 * Hydration-safe client hook for the owner-only `/[handle]` traction prompt.
 * Stores dismissal state as a `{ userId, isDismissed }` tuple so shared-browser account switches
 * never leak prior dismissal flags or fire pre-hydration impressions, and cleans up rAF focus
 * transfer on unmount.
 */
export function useProfileTractionPrompt(params: UseProfileTractionPromptParams) {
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
            isDismissed: readProfileTractionPromptDismissed(normalizedUserId),
          }
        : null,
    );
  }, [normalizedUserId, params.isSignedIn]);

  useEffect(() => cancelPendingFocus, [cancelPendingFocus]);

  const isStorageHydrated = Boolean(normalizedUserId && hydrated?.userId === normalizedUserId);
  const isDismissed = isStorageHydrated ? Boolean(hydrated?.isDismissed) : false;

  const state = resolveProfileTractionPromptState({
    ...params,
    userId: normalizedUserId,
    isStorageHydrated,
    isDismissed,
  });

  const dismiss = useCallback(
    (resolveFocusTarget: () => HTMLElement | null) => {
      if (normalizedUserId) {
        markProfileTractionPromptDismissed(normalizedUserId);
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

  return { state, dismiss, isStorageHydrated, isDismissed };
}
