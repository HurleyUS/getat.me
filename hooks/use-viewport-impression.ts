"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Callback-ref viewport impression hook that attaches an IntersectionObserver
 * even for late-mounted nodes (e.g. rendered after async loading spinners) and
 * fires `onImpression` at most once while reading fresh closure state via ref.
 */
export function useViewportImpression<T extends HTMLElement = HTMLDivElement>(
  enabled: boolean,
  onImpression: () => void,
) {
  const [node, setNode] = useState<T | null>(null);
  const trackedRef = useRef(false);
  const callbackRef = useRef(onImpression);
  callbackRef.current = onImpression;

  useEffect(() => {
    if (!enabled || !node || trackedRef.current) return;

    const fireOnce = () => {
      if (trackedRef.current) return;
      trackedRef.current = true;
      callbackRef.current();
    };

    if (typeof IntersectionObserver === "undefined") {
      fireOnce();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          fireOnce();
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, node]);

  return setNode;
}
