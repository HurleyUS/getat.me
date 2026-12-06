"use client";

import { useEffect, useRef } from "react";
import { useUser } from "@clerk/nextjs";
import posthog from "posthog-js";
import { PostHogProvider } from "posthog-js/react";
import { ensurePostHogInitialized, resolvePostHogIdentityAction } from "@/lib/analytics";

function getPersistedIdentifiedUserId(): string | null {
  try {
    if (typeof posthog._isIdentified === "function" && posthog._isIdentified()) {
      const id = posthog.get_distinct_id();
      return id || null;
    }
  } catch {
    // Ignore PostHog inspection errors
  }
  return null;
}

function PostHogUserIdentifier() {
  const { user, isLoaded } = useUser();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (!isLoaded) return;
    if (!ensurePostHogInitialized()) return;

    if (prevUserIdRef.current === undefined) {
      prevUserIdRef.current = getPersistedIdentifiedUserId();
    }

    const prevUserId = prevUserIdRef.current;
    const nextUserId = user?.id ?? null;
    const action = resolvePostHogIdentityAction(prevUserId, nextUserId, isLoaded);

    try {
      if (action === "identify" && nextUserId) {
        posthog.identify(nextUserId);
      } else if (action === "reset") {
        posthog.reset();
      } else if (action === "reset_and_identify" && nextUserId) {
        posthog.reset();
        posthog.identify(nextUserId);
      }
      prevUserIdRef.current = nextUserId;
    } catch {
      // Never throw on analytics identity changes.
    }
  }, [isLoaded, user?.id]);

  return null;
}

export default function PostHogProviderWrapper({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    ensurePostHogInitialized();
  }, []);

  return (
    <PostHogProvider client={posthog}>
      <PostHogUserIdentifier />
      {children}
    </PostHogProvider>
  );
}
