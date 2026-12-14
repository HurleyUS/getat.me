"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  PiArrowRightLight,
  PiCalendarLight,
  PiChartLineUpLight,
  PiCheckLight,
  PiCopyLight,
  PiCursorClickLight,
  PiEyeLight,
  PiShareNetworkLight,
  PiSparkleLight,
  PiXLight,
} from "react-icons/pi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  scrollAndFocusById,
  useLiveAnnouncement,
  useNativeShare,
} from "@/hooks/use-share-ui-helpers";
import { trackProfileShared } from "@/lib/analytics";
import { copyTextPreservingFocus } from "@/lib/clipboard";
import type { PlanTier } from "@/lib/plans";
import {
  POST_ACTIVATION_SHARE_NUDGE_SURFACES,
  buildProfileShareUrl,
  formatDisplayProfileUrl,
  markShareNudgeShared,
  type PostActivationShareNudgeState,
} from "@/lib/share-nudge";

interface PostActivationShareNudgeProps {
  state: Exclude<PostActivationShareNudgeState, { readonly kind: "hidden" }>;
  userId?: string | null;
  currentPlan: PlanTier;
  isSignedIn: boolean;
  isPlanLoaded: boolean;
  isLegacyPlanChecked: boolean;
  activeLegacyPlan?: string | null;
  analyticsTargetId: string;
  bookingsTargetId: string;
  dashboardHref?: string;
  sharedInSession: boolean;
  onDismiss: () => void;
  onShared: () => void;
  containerRef?: React.Ref<HTMLElement>;
}

function ShareNudgeTrafficStrip({
  pageViews,
  linkClicks,
}: {
  pageViews: number | null;
  linkClicks: number | null;
}) {
  if (pageViews === null || linkClicks === null) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-border/70 bg-muted/50 px-3 py-2 text-xs">
        <div className="flex items-center gap-3 w-full" aria-busy="true">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-28" />
          <span className="sr-only">Loading live page views and link clicks</span>
        </div>
      </div>
    );
  }

  const hasTraffic = pageViews > 0 || linkClicks > 0;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/50 px-3 py-2 text-xs">
      <dl
        className="flex flex-wrap items-center gap-x-4 gap-y-1 text-card-foreground"
        aria-label="Live page views and link clicks over the last 30 days"
      >
        <div className="inline-flex items-center gap-1.5 tabular-nums">
          <PiEyeLight
            className="h-3.5 w-3.5 text-muted-foreground"
            aria-hidden="true"
            focusable="false"
          />
          <dt className="order-2 text-muted-foreground">
            {pageViews === 1 ? "Page View" : "Page Views"}
          </dt>
          <dd className="order-1 font-semibold">{pageViews.toLocaleString()}</dd>
        </div>
        <div className="inline-flex items-center gap-1.5 tabular-nums">
          <PiCursorClickLight
            className="h-3.5 w-3.5 text-muted-foreground"
            aria-hidden="true"
            focusable="false"
          />
          <dt className="order-2 text-muted-foreground">
            {linkClicks === 1 ? "Link Click" : "Link Clicks"}
          </dt>
          <dd className="order-1 font-semibold">{linkClicks.toLocaleString()}</dd>
        </div>
      </dl>
      <span className="text-muted-foreground">
        {hasTraffic
          ? "Last 30 days · updating live"
          : "Last 30 days · share your link to watch visits roll in live"}
      </span>
    </div>
  );
}

function ShareNudgeProLinks({
  showProUpsellLinks,
  analyticsTargetId,
  bookingsTargetId,
  dashboardHref,
}: {
  showProUpsellLinks: boolean;
  analyticsTargetId: string;
  bookingsTargetId: string;
  dashboardHref?: string;
}) {
  if (!showProUpsellLinks && !dashboardHref) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
      {showProUpsellLinks && (
        <>
          <span>Turn visitors into results on Pro:</span>
          <a
            href={`#${analyticsTargetId}`}
            onClick={(e) => scrollAndFocusById(e, analyticsTargetId)}
            className="inline-flex min-h-10 sm:min-h-8 items-center gap-1 font-medium text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
          >
            <PiChartLineUpLight className="h-3.5 w-3.5" aria-hidden="true" focusable="false" />
            <span>Preview 30-Day Analytics</span>
            <PiArrowRightLight className="h-3 w-3" aria-hidden="true" focusable="false" />
          </a>
          <a
            href={`#${bookingsTargetId}`}
            onClick={(e) => scrollAndFocusById(e, bookingsTargetId)}
            className="inline-flex min-h-10 sm:min-h-8 items-center gap-1 font-medium text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
          >
            <PiCalendarLight className="h-3.5 w-3.5" aria-hidden="true" focusable="false" />
            <span>Enable Bookings</span>
            <PiArrowRightLight className="h-3 w-3" aria-hidden="true" focusable="false" />
          </a>
        </>
      )}
      {dashboardHref && (
        <Link
          href={dashboardHref}
          className="inline-flex min-h-10 sm:min-h-8 items-center gap-1 font-medium text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
        >
          <span>Open Dashboard</span>
          <PiArrowRightLight className="h-3 w-3" aria-hidden="true" focusable="false" />
        </Link>
      )}
    </div>
  );
}

function ShareNudgeActionRow({
  profileUrl,
  urlInputRef,
  copiedRecently,
  canNativeShare,
  sharedInSession,
  onCopy,
  onNativeShare,
  onDismiss,
}: {
  profileUrl: string;
  urlInputRef: React.Ref<HTMLInputElement>;
  copiedRecently: boolean;
  canNativeShare: boolean;
  sharedInSession: boolean;
  onCopy: () => void;
  onNativeShare: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row gap-2">
      <Input
        ref={urlInputRef}
        readOnly
        value={profileUrl}
        aria-label="Your live profile URL"
        onFocus={(e) => e.currentTarget.select()}
        className="font-mono text-sm min-w-0 flex-1 bg-background/60"
      />
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <Button
          type="button"
          variant="default"
          onClick={onCopy}
          className="min-h-11 sm:min-h-10 flex-1 sm:flex-none"
        >
          {copiedRecently ? (
            <>
              <PiCheckLight className="h-4 w-4 mr-1.5" aria-hidden="true" focusable="false" />
              Copied
            </>
          ) : (
            <>
              <PiCopyLight className="h-4 w-4 mr-1.5" aria-hidden="true" focusable="false" />
              Copy page link
            </>
          )}
        </Button>
        {canNativeShare && (
          <Button
            type="button"
            variant="outline"
            onClick={onNativeShare}
            className="min-h-11 sm:min-h-10 flex-1 sm:flex-none"
          >
            <PiShareNetworkLight className="h-4 w-4 mr-1.5" aria-hidden="true" focusable="false" />
            Share
          </Button>
        )}
        {sharedInSession && (
          <Button
            type="button"
            variant="ghost"
            onClick={onDismiss}
            className="min-h-11 sm:min-h-10 shrink-0 text-xs text-muted-foreground hover:text-foreground"
          >
            Done
          </Button>
        )}
      </div>
    </div>
  );
}

export function PostActivationShareNudge({
  state,
  userId,
  currentPlan,
  isSignedIn,
  isPlanLoaded,
  isLegacyPlanChecked,
  activeLegacyPlan = null,
  analyticsTargetId,
  bookingsTargetId,
  dashboardHref,
  sharedInSession,
  onDismiss,
  onShared,
  containerRef,
}: PostActivationShareNudgeProps) {
  const headingId = useId();
  const [copiedRecently, setCopiedRecently] = useState(false);
  const urlInputRef = useRef<HTMLInputElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const { statusMessage, announce, isMountedRef } = useLiveAnnouncement();
  const { canNativeShare, triggerNativeShare } = useNativeShare();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, []);

  const profileUrl = buildProfileShareUrl(state.handle);
  const displayUrl = formatDisplayProfileUrl(state.handle);
  const surface = POST_ACTIVATION_SHARE_NUDGE_SURFACES[state.surface];

  const recordShare = useCallback(
    (channel: "copy_link" | "native_share") => {
      markShareNudgeShared(userId);
      trackProfileShared({
        channel,
        surface,
        currentPlan,
        isSignedIn,
        isOwner: true,
        userId,
        isPlanLoaded,
        isLegacyPlanChecked,
        activeLegacyPlan,
        linkCount: state.linkCount,
        pageViews: state.pageViews,
        linkClicks: state.linkClicks,
      });
      onShared();
    },
    [
      activeLegacyPlan,
      currentPlan,
      isLegacyPlanChecked,
      isPlanLoaded,
      isSignedIn,
      onShared,
      state.linkClicks,
      state.linkCount,
      state.pageViews,
      surface,
      userId,
    ],
  );

  const handleCopy = useCallback(async () => {
    if (!profileUrl) return;
    const ok = await copyTextPreservingFocus(profileUrl);
    if (!isMountedRef.current) return;

    if (!ok) {
      announce("Unable to copy automatically. Select your profile URL to copy it.");
      urlInputRef.current?.select();
      return;
    }

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    setCopiedRecently(true);
    announce("Profile link copied to clipboard.");
    recordShare("copy_link");
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      if (isMountedRef.current) setCopiedRecently(false);
    }, 2500);
  }, [announce, isMountedRef, profileUrl, recordShare]);

  const handleNativeShare = useCallback(async () => {
    if (!profileUrl) return;
    await triggerNativeShare(
      {
        title: `@${state.handle} on GetAt.Me`,
        text: `Check out my links at ${displayUrl ?? profileUrl}`,
        url: profileUrl,
      },
      {
        isMountedRef,
        onSuccess: () => {
          announce("Profile link shared.");
          recordShare("native_share");
        },
        onFallback: handleCopy,
      },
    );
  }, [
    announce,
    displayUrl,
    handleCopy,
    isMountedRef,
    profileUrl,
    recordShare,
    state.handle,
    triggerNativeShare,
  ]);

  if (!profileUrl) return null;

  const badgeText =
    state.surface === "profile"
      ? `Step 3 of 3 · ${state.linkCount} links live`
      : `${state.linkCount} links live · Ready to share`;
  const headingText = sharedInSession
    ? `Ready to paste — drop ${displayUrl} in your bios`
    : `Your @${state.handle} page is live — share it now`;
  const descriptionText = sharedInSession
    ? "Paste your link anywhere you want visitors to find you. Your Page Views and Link Clicks update live below."
    : "Copy your live page URL or use your device share sheet to add it to your social bios and messages.";

  return (
    <section
      ref={containerRef}
      tabIndex={-1}
      aria-labelledby={headingId}
      className="scroll-mt-24 rounded-xl border border-primary/40 bg-card text-card-foreground p-4 sm:p-5 space-y-3.5 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
            <PiSparkleLight className="h-4 w-4 shrink-0" aria-hidden="true" focusable="false" />
            <span>{badgeText}</span>
          </div>
          <h2 id={headingId} className="text-base sm:text-lg font-semibold text-card-foreground">
            {headingText}
          </h2>
          <p className="text-sm text-muted-foreground">{descriptionText}</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onDismiss}
          aria-label="Dismiss share prompt"
          className="min-h-11 min-w-11 sm:min-h-10 sm:min-w-10 shrink-0 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
        >
          <PiXLight className="h-4 w-4" aria-hidden="true" focusable="false" />
        </Button>
      </div>

      <ShareNudgeActionRow
        profileUrl={profileUrl}
        urlInputRef={urlInputRef}
        copiedRecently={copiedRecently}
        canNativeShare={canNativeShare}
        sharedInSession={sharedInSession}
        onCopy={handleCopy}
        onNativeShare={handleNativeShare}
        onDismiss={onDismiss}
      />

      <ShareNudgeTrafficStrip pageViews={state.pageViews} linkClicks={state.linkClicks} />

      <ShareNudgeProLinks
        showProUpsellLinks={state.showProUpsellLinks}
        analyticsTargetId={analyticsTargetId}
        bookingsTargetId={bookingsTargetId}
        dashboardHref={dashboardHref}
      />

      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {statusMessage}
      </span>
    </section>
  );
}
