"use client";

import { useEffect, useRef } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { InviteErrorBoundary } from "@/components/invites/invite-error-boundary";

export interface BasicTrafficMetrics {
  readonly userId: string;
  readonly pageViews: number;
  readonly linkClicks: number;
}

interface OwnerBasicAnalyticsLoaderProps {
  userId: string;
  onChange: (metrics: BasicTrafficMetrics | undefined) => void;
}

function OwnerBasicAnalyticsLoaderInner({ userId, onChange }: OwnerBasicAnalyticsLoaderProps) {
  const analytics = useQuery(api.analytics.getBasicAnalytics, { userId, days: 30 });
  const lastReportedRef = useRef<BasicTrafficMetrics | null>(null);

  useEffect(() => {
    if (analytics === undefined) return;
    const prev = lastReportedRef.current;
    if (
      prev &&
      prev.userId === userId &&
      prev.pageViews === analytics.pageViews &&
      prev.linkClicks === analytics.linkClicks
    ) {
      return;
    }
    const next: BasicTrafficMetrics = {
      userId,
      pageViews: analytics.pageViews,
      linkClicks: analytics.linkClicks,
    };
    lastReportedRef.current = next;
    onChange(next);
  }, [analytics, onChange, userId]);

  useEffect(() => {
    return () => {
      lastReportedRef.current = null;
      onChange(undefined);
    };
  }, [userId, onChange]);

  return null;
}

/**
 * ErrorBoundary-isolated subscriber for bounded `api.analytics.getBasicAnalytics` on `/[handle]`.
 * Keeps the profile page crash-free if Convex experiences transient deploy skew or auth lag,
 * and automatically clears lifted metrics on unmount or `userId` change.
 */
export function OwnerBasicAnalyticsLoader({ userId, onChange }: OwnerBasicAnalyticsLoaderProps) {
  return (
    <InviteErrorBoundary key={userId} fallback={null}>
      <OwnerBasicAnalyticsLoaderInner userId={userId} onChange={onChange} />
    </InviteErrorBoundary>
  );
}
