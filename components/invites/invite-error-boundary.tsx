"use client";

import React from "react";

interface InviteErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface InviteErrorBoundaryState {
  hasError: boolean;
}

/**
 * Lightweight boundary so invite UI degrades cleanly if Convex backend
 * deployment lags or an unexpected client error occurs.
 */
export class InviteErrorBoundary extends React.Component<
  InviteErrorBoundaryProps,
  InviteErrorBoundaryState
> {
  override state: InviteErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): InviteErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    void import("@sentry/nextjs")
      .then((Sentry) => {
        Sentry.captureException(error, {
          extra: { componentStack: errorInfo.componentStack },
          tags: { boundary: "invite" },
        });
      })
      .catch(() => {
        // Never let telemetry failures disrupt silent UI fallback.
      });
    if (process.env.NODE_ENV !== "production") {
      console.error("[InviteErrorBoundary]", error);
    }
  }

  override render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}
