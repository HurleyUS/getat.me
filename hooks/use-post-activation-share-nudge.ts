"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  markShareNudgeDismissed,
  readShareNudgePersistence,
  resolvePostActivationShareNudgeState,
  type PostActivationShareNudgeInput,
} from "@/lib/share-nudge";

type UsePostActivationShareNudgeParams = Omit<
  PostActivationShareNudgeInput,
  "isStorageHydrated" | "isDismissed" | "hasSharedPrior" | "sharedInSession"
>;

/**
 * Shared client hook managing user-scoped storage hydration, in-session share confirmation,
 * dismiss persistence, and rAF-deferred focus transfer across Profile and Dashboard surfaces.
 */
export function usePostActivationShareNudge(params: UsePostActivationShareNudgeParams) {
  const normalizedUserId = params.userId?.trim() ?? null;
  const [sharedInSession, setSharedInSession] = useState(false);
  const [hydrated, setHydrated] = useState<{
    userId: string;
    isDismissed: boolean;
    hasSharedPrior: boolean;
  } | null>(null);
  const dismissFocusRafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!normalizedUserId || !params.isSignedIn) {
      setHydrated(null);
      setSharedInSession(false);
      return;
    }
    const persisted = readShareNudgePersistence(normalizedUserId);
    setHydrated({
      userId: normalizedUserId,
      isDismissed: persisted.isDismissed,
      hasSharedPrior: persisted.hasSharedPrior,
    });
    setSharedInSession(false);
  }, [normalizedUserId, params.isSignedIn]);

  useEffect(() => {
    return () => {
      if (dismissFocusRafRef.current !== null) {
        window.cancelAnimationFrame(dismissFocusRafRef.current);
        dismissFocusRafRef.current = null;
      }
    };
  }, []);

  const isStorageHydrated = Boolean(normalizedUserId && hydrated?.userId === normalizedUserId);
  const isDismissed = hydrated?.isDismissed ?? false;
  const hasSharedPrior = hydrated?.hasSharedPrior ?? false;

  const state = resolvePostActivationShareNudgeState({
    ...params,
    userId: normalizedUserId,
    isStorageHydrated,
    isDismissed,
    hasSharedPrior,
    sharedInSession,
  });

  const dismiss = useCallback(
    (getNextFocusTarget: () => HTMLElement | null) => {
      if (normalizedUserId) {
        markShareNudgeDismissed(normalizedUserId);
        setHydrated((prev) => ({
          userId: normalizedUserId,
          isDismissed: true,
          hasSharedPrior: prev?.userId === normalizedUserId ? prev.hasSharedPrior : false,
        }));
      }
      setSharedInSession(false);
      if (dismissFocusRafRef.current !== null) {
        window.cancelAnimationFrame(dismissFocusRafRef.current);
      }
      dismissFocusRafRef.current = window.requestAnimationFrame(() => {
        dismissFocusRafRef.current = null;
        getNextFocusTarget()?.focus();
      });
    },
    [normalizedUserId],
  );

  const markSharedInSession = useCallback(() => {
    setSharedInSession(true);
    if (normalizedUserId) {
      setHydrated((prev) => ({
        userId: normalizedUserId,
        isDismissed: prev?.userId === normalizedUserId ? prev.isDismissed : false,
        hasSharedPrior: true,
      }));
    }
  }, [normalizedUserId]);

  const markOwnerModalShared = useCallback(() => {
    if (normalizedUserId) {
      setHydrated((prev) => ({
        userId: normalizedUserId,
        isDismissed: prev?.userId === normalizedUserId ? prev.isDismissed : false,
        hasSharedPrior: true,
      }));
    }
  }, [normalizedUserId]);

  const resetSessionShare = useCallback(() => {
    setSharedInSession(false);
  }, []);

  return {
    normalizedUserId,
    isStorageHydrated,
    isDismissed,
    hasSharedPrior,
    sharedInSession,
    state,
    dismiss,
    markSharedInSession,
    markOwnerModalShared,
    resetSessionShare,
  };
}
