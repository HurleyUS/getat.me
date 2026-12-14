"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isShareAbortError } from "@/lib/share-nudge";

/**
 * Smooth-scrolls and focuses a page section landmark by DOM id while respecting
 * `prefers-reduced-motion`.
 */
export function scrollAndFocusById(e: React.MouseEvent<HTMLAnchorElement>, targetId: string): void {
  const target = document.getElementById(targetId);
  if (!target) return;
  e.preventDefault();
  const reducedMotion =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  target.focus({ preventScroll: true });
}

/**
 * Clear-then-rAF screen-reader polite announcement helper with automatic unmount cleanup.
 */
export function useLiveAnnouncement() {
  const [statusMessage, setStatusMessage] = useState("");
  const rafRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const announce = useCallback((message: string) => {
    if (!isMountedRef.current) return;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }
    setStatusMessage("");
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      if (isMountedRef.current) {
        setStatusMessage(message);
      }
    });
  }, []);

  return { statusMessage, announce, isMountedRef };
}

/**
 * Hydration-safe Web Share API hook with double-tap `shareInFlightRef` guard,
 * cross-realm `AbortError` detection, and non-abort fallback invocation.
 */
export function useNativeShare() {
  const [canNativeShare, setCanNativeShare] = useState(false);
  const shareInFlightRef = useRef(false);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const triggerNativeShare = useCallback(
    async (
      shareData: ShareData,
      callbacks: {
        onSuccess: () => void;
        onFallback: () => Promise<void>;
        isMountedRef: React.RefObject<boolean>;
      },
    ) => {
      if (
        shareInFlightRef.current ||
        typeof navigator === "undefined" ||
        typeof navigator.share !== "function"
      ) {
        return;
      }

      shareInFlightRef.current = true;
      try {
        await navigator.share(shareData);
        if (callbacks.isMountedRef.current) {
          callbacks.onSuccess();
        }
      } catch (err) {
        if (!isShareAbortError(err) && callbacks.isMountedRef.current) {
          await callbacks.onFallback();
        }
      } finally {
        shareInFlightRef.current = false;
      }
    },
    [],
  );

  return { canNativeShare, triggerNativeShare };
}
