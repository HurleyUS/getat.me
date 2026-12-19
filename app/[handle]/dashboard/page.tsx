"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardProUnlockSummary } from "@/components/activation/dashboard-pro-unlock-summary";
import { FirstViewMilestoneCallout } from "@/components/activation/first-view-milestone-callout";
import { PostActivationShareNudge } from "@/components/activation/post-activation-share-nudge";
import {
  AnalyticsProPreview,
  BookingProPreview,
} from "@/components/activation/pro-upsell-previews";
import { LiveTrafficContext } from "@/components/features/live-traffic-context";
import { ShareProfile } from "@/components/features/share-profile";
import { CustomDomainCard } from "@/components/features/custom-domain-card";
import { InviteFriendsCard } from "@/components/features/invite-friends-card";
import { UpgradeActionGroup } from "@/components/billing/upgrade-action-group";
import { useDashboardProUnlockSummary } from "@/hooks/use-dashboard-pro-unlock-summary";
import { useEffectivePlan } from "@/hooks/use-effective-plan";
import { useFirstViewMilestone } from "@/hooks/use-first-view-milestone";
import { usePostActivationShareNudge } from "@/hooks/use-post-activation-share-nudge";
import { scrollAndFocusById } from "@/hooks/use-share-ui-helpers";
import { useUpsellImpression } from "@/hooks/use-upsell-impression";
import {
  ACTIVATION_TARGET_LINK_COUNT,
  resolveDashboardActivationNudgeState,
} from "@/lib/activation";
import { trackReferralLinkCopied } from "@/lib/analytics";
import { copyTextPreservingFocus } from "@/lib/clipboard";
import {
  MAX_REFERRAL_BONUS_LINKS,
  buildInviteUrl,
  normalizeReferralHandle,
} from "@/lib/invite-referrals";
import {
  LIMIT_UPSELL_SOURCES,
  formatLegacyPlanLabel,
  resolveLegacyUpgradeActionState,
  resolveLinkLimitUpsellState,
  resolveUpsellGateState,
  shouldTrackUpsellImpression,
} from "@/lib/limit-upsell";
import {
  FREE_LINK_LIMIT,
  PLAN_CATALOG,
  formatPlanDisplayName,
  formatPlanPriceSummary,
  isPlanGateBypassed,
} from "@/lib/plans";
import {
  PiEyeLight,
  PiCursorClickLight,
  PiCalendarCheckLight,
  PiChatCircleLight,
  PiLinkLight,
  PiUserLight,
  PiChartLineUpLight,
  PiArrowUpRightLight,
  PiGearLight,
  PiPlusCircleLight,
  PiSparkleLight,
  PiTrendUpLight,
  PiTrendDownLight,
  PiWarningLight,
  PiShareNetworkLight,
  PiLock,
  PiGiftLight,
  PiGlobeLight,
  PiCopyLight,
  PiCheckLight,
} from "react-icons/pi";

// Mini bar chart component
function MiniChart({ data, color = "bg-primary" }: { data: number[]; color?: string }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-0.5 h-12" aria-hidden="true">
      {data.map((value, i) => (
        <div
          key={i}
          className={`w-2 rounded-t ${color} opacity-80 transition-all`}
          style={{ height: `${Math.max((value / max) * 100, 4)}%` }}
        />
      ))}
    </div>
  );
}

// Metric card with trend
function MetricCard({
  title,
  value,
  icon: Icon,
  trend,
  trendLabel,
  chartData,
  href,
}: {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: number;
  trendLabel?: string;
  chartData?: number[];
  href?: string;
}) {
  const content = (
    <Card className="group hover:shadow-md transition-all">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Icon className="h-4 w-4" aria-hidden="true" />
              {title}
            </div>
            <div className="text-3xl font-bold tracking-tight">{value.toLocaleString()}</div>
            {trend !== undefined && (
              <div
                className={`flex items-center gap-1 text-xs ${trend >= 0 ? "text-emerald-400" : "text-rose-400"}`}
              >
                {trend >= 0 ? (
                  <PiTrendUpLight className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <PiTrendDownLight className="h-3 w-3" aria-hidden="true" />
                )}
                <span>
                  {trend >= 0 ? "+" : ""}
                  {trend}%
                </span>
                {trendLabel && <span className="text-muted-foreground ml-1">{trendLabel}</span>}
              </div>
            )}
          </div>
          {chartData && <MiniChart data={chartData} />}
        </div>
        {href && (
          <div className="mt-4 flex items-center text-xs text-muted-foreground group-hover:text-primary transition-colors">
            View details <PiArrowUpRightLight className="h-3 w-3 ml-1" aria-hidden="true" />
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block rounded-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        {content}
      </Link>
    );
  }
  return content;
}

// Compact locked Pro metric preview card (keeps 4-col Performance Overview balanced)
function LockedMetricPreviewCard({
  title,
  tierLabel,
  actionLabel,
  targetId,
  icon: Icon,
  isLegacyPlan,
}: {
  title: string;
  tierLabel: string;
  actionLabel: string;
  targetId: string;
  icon: React.ComponentType<{ className?: string }>;
  isLegacyPlan: boolean;
}) {
  const handleJump = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(targetId);
    if (!target) return;
    e.preventDefault();
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    target.focus({ preventScroll: true });
  };

  return (
    <a
      href={`#${targetId}`}
      onClick={handleJump}
      aria-label={`${title} — ${tierLabel}. ${actionLabel}`}
      className="block rounded-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <Card className="group h-full cursor-pointer border-dashed bg-card/40 transition-all hover:border-primary/60 hover:shadow-md">
        <CardContent className="pt-6">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{title}</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <PiLock className="h-4 w-4" aria-hidden="true" />
                <span>{tierLabel}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {isLegacyPlan
                  ? "Included with Pro — manage via billing support"
                  : `Included with Pro (${PLAN_CATALOG.pro.price.annual} annual)`}
              </p>
            </div>
            <Badge variant="outline">Pro</Badge>
          </div>
          <div className="mt-4 flex items-center text-xs text-muted-foreground group-hover:text-primary transition-colors">
            {actionLabel} <PiArrowUpRightLight className="h-3 w-3 ml-1" aria-hidden="true" />
          </div>
        </CardContent>
      </Card>
    </a>
  );
}

// Quick action card
function QuickAction({
  title,
  description,
  icon: Icon,
  href,
  variant = "default",
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  variant?: "default" | "primary";
}) {
  return (
    <Link
      href={href}
      className="block rounded-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card
        className={`group cursor-pointer transition-all hover:shadow-md ${variant === "primary" ? "border-primary/50 bg-primary/5" : ""}`}
      >
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div
              className={`p-3 rounded-xl ${variant === "primary" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              aria-hidden="true"
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium group-hover:text-primary transition-colors">{title}</div>
              <div className="text-sm text-muted-foreground truncate">{description}</div>
            </div>
            <PiArrowUpRightLight
              className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0"
              aria-hidden="true"
            />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function DashboardPage() {
  const params = useParams();
  const router = useRouter();
  const handle = params.handle as string;
  const { user: currentUser, isLoaded: userLoaded } = useUser();
  const {
    userId,
    isSignedIn,
    isAuthenticated,
    convexAuthLoading,
    userProfile: currentUserProfile,
    activeLegacyPlan,
    effectivePlan,
    bonusLinkSlots,
    remainingBonusLinkSlots,
    effectiveFreeLinkLimit,
    isPlanLoaded,
    isLegacyPlanChecked,
    hasUnlimitedLinks,
    isPro,
  } = useEffectivePlan();
  const [showShare, setShowShare] = useState(false);
  const [copiedLimitInvite, setCopiedLimitInvite] = useState(false);
  const [limitInviteStatus, setLimitInviteStatus] = useState("");
  const linkLimitContainerRef = useRef<HTMLDivElement | null>(null);
  const performanceOverviewHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const quickStatsSectionRef = useRef<HTMLElement | null>(null);

  const userByHandle = useQuery(api.users.getUserByHandle, { handle });

  // Check if current user owns this profile
  const isOwner = useMemo(() => {
    return Boolean(
      currentUserProfile && userByHandle && currentUserProfile.userId === userByHandle.userId,
    );
  }, [currentUserProfile, userByHandle]);

  const bypassGates = isPlanGateBypassed();
  const effectiveIsPro = isPro || bypassGates;
  const effectiveUnlimitedLinks = hasUnlimitedLinks || bypassGates;

  const ownerReady = Boolean(isAuthenticated && isOwner && currentUser?.id);

  // Use existing `api.analytics.getAnalytics` (compatible with both pre- and post-Convex-deploy
  // backends; server strips Pro fields for snapshot-tracked non-Pro users while returning totals).
  const analytics = useQuery(
    api.analytics.getAnalytics,
    ownerReady && isPlanLoaded ? { userId: currentUser!.id, days: 30 } : "skip",
  );
  const links = useQuery(api.links.getDashboardLinksByHandle, ownerReady ? { handle } : "skip");

  // Redirect signed-out visitors and non-owners cleanly once auth & profile resolve
  useEffect(() => {
    if (!userLoaded || convexAuthLoading || userByHandle === undefined) return;
    const targetPath = userByHandle?.handle ? `/${userByHandle.handle}` : "/";
    if (!currentUser || !isAuthenticated) {
      router.replace(targetPath);
      return;
    }
    if (currentUserProfile !== undefined && !isOwner) {
      router.replace(targetPath);
    }
  }, [
    userLoaded,
    convexAuthLoading,
    currentUser,
    isAuthenticated,
    userByHandle,
    currentUserProfile,
    isOwner,
    router,
  ]);

  const linkCount = links?.length ?? 0;
  const canonicalHandle = userByHandle?.handle ?? handle;
  const proGateState = resolveUpsellGateState({
    requiredPlan: "pro",
    effectivePlan,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    bypassGates,
  });
  const linkLimitState = resolveLinkLimitUpsellState({
    linkCount,
    threshold: effectiveFreeLinkLimit - 1,
    hasUnlimitedLinks: effectiveUnlimitedLinks,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    bypassGates,
  });
  const atLinkLimitState = resolveLinkLimitUpsellState({
    linkCount,
    threshold: effectiveFreeLinkLimit,
    hasUnlimitedLinks: effectiveUnlimitedLinks,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    bypassGates,
  });
  const legacyActionState = resolveLegacyUpgradeActionState({
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
  });
  const activationNudgeState = resolveDashboardActivationNudgeState({
    isOwner,
    isSignedIn,
    userId,
    effectivePlan,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    hasUnlimitedLinks,
    linkCount,
    bonusLinkSlots,
    linkLimitState,
    atLinkLimitState,
    proGateState,
    bypassGates,
  });
  const shareNudge = usePostActivationShareNudge({
    surface: "dashboard",
    isOwner,
    isSignedIn,
    userId,
    effectivePlan,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    hasUnlimitedLinks,
    bypassGates,
    handle: canonicalHandle,
    linkCount,
    pageViews: analytics?.pageViews ?? null,
    linkClicks: analytics?.linkClicks ?? null,
    proGateState,
  });
  const { normalizedUserId, state: shareNudgeState } = shareNudge;
  const firstViewMilestone = useFirstViewMilestone({
    isOwner,
    isSignedIn,
    userId,
    effectivePlan,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    hasUnlimitedLinks,
    bypassGates,
    proGateState,
    shareNudgeActive: shareNudgeState.kind === "active",
    pageViews: analytics?.pageViews ?? null,
    linkClicks: analytics?.linkClicks ?? null,
    linkCount,
  });
  const proUnlockSummary = useDashboardProUnlockSummary({
    isOwner,
    isSignedIn,
    userId,
    effectivePlan,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    bypassGates,
    proGateState,
    hasActivePrimaryNudge:
      activationNudgeState.kind === "active" ||
      shareNudgeState.kind === "active" ||
      firstViewMilestone.state.kind === "active",
    dependenciesHydrated: shareNudge.isStorageHydrated && firstViewMilestone.isStorageHydrated,
  });

  // Loading guard (waits on legacy plan check, analytics, links, and dismissal storage hydration
  // so limit banners & dismissible summaries never shift or flash checkout on warm Convex cache)
  const isWaitingForOwnerData =
    Boolean(isOwner) &&
    (!isPlanLoaded ||
      !isLegacyPlanChecked ||
      analytics === undefined ||
      links === undefined ||
      (Boolean(isSignedIn && normalizedUserId) &&
        (!shareNudge.isStorageHydrated ||
          !firstViewMilestone.isStorageHydrated ||
          !proUnlockSummary.isStorageHydrated)));

  const isLegacyPlan = legacyActionState.kind === "legacy_plan";
  const atLinkLimit = atLinkLimitState.kind === "upsell" || atLinkLimitState.kind === "legacy_plan";

  const handleDismissShareNudge = useCallback(() => {
    shareNudge.dismiss(
      () => linkLimitContainerRef.current ?? performanceOverviewHeadingRef.current,
    );
  }, [shareNudge]);

  const handleDismissFirstViewMilestone = useCallback(() => {
    firstViewMilestone.dismiss(
      () => quickStatsSectionRef.current ?? performanceOverviewHeadingRef.current,
    );
  }, [firstViewMilestone]);

  const handleDismissProUnlockSummary = useCallback(() => {
    proUnlockSummary.dismiss(
      () => quickStatsSectionRef.current ?? performanceOverviewHeadingRef.current,
    );
  }, [proUnlockSummary]);

  const handleJumpToSection = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
      scrollAndFocusById(e, targetId);
    },
    [],
  );

  const normalizedOwnerHandle = normalizeReferralHandle(userByHandle?.handle ?? handle);
  const canUnlockLimitViaInvite =
    !isLegacyPlan &&
    Boolean(normalizedOwnerHandle) &&
    remainingBonusLinkSlots > 0 &&
    linkCount < FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS;

  const handleCopyLimitInvite = useCallback(async () => {
    if (!normalizedOwnerHandle) return;
    const url = buildInviteUrl(normalizedOwnerHandle);
    const ok = await copyTextPreservingFocus(url);
    if (ok) {
      setCopiedLimitInvite(true);
      setLimitInviteStatus("");
      requestAnimationFrame(() =>
        setLimitInviteStatus(
          "Invite link copied. You unlock 1 bonus link slot once a friend joins and claims a handle.",
        ),
      );
      trackReferralLinkCopied({
        surface: LIMIT_UPSELL_SOURCES.dashboardLinkLimit,
        method: "copy",
        currentPlan: effectivePlan,
        bonusLinksEarned: bonusLinkSlots,
      });
      window.setTimeout(() => setCopiedLimitInvite(false), 2500);
    } else {
      setLimitInviteStatus("");
      requestAnimationFrame(() =>
        setLimitInviteStatus(
          "Unable to copy automatically. Copy your invite link from the Invite Friends card below.",
        ),
      );
    }
  }, [bonusLinkSlots, effectivePlan, normalizedOwnerHandle]);

  const linkLimitRef = useUpsellImpression(
    Boolean(isOwner && !isWaitingForOwnerData && shouldTrackUpsellImpression(linkLimitState)),
    LIMIT_UPSELL_SOURCES.dashboardLinkLimit,
    "pro",
    effectivePlan,
    isSignedIn,
  );
  const setLinkLimitRefs = useCallback(
    (el: HTMLDivElement | null) => {
      linkLimitRef(el);
      linkLimitContainerRef.current = el;
    },
    [linkLimitRef],
  );
  const analyticsUpsellRef = useUpsellImpression(
    Boolean(isOwner && !isWaitingForOwnerData && shouldTrackUpsellImpression(proGateState)),
    LIMIT_UPSELL_SOURCES.dashboardAnalytics,
    "pro",
    effectivePlan,
    isSignedIn,
  );
  const bookingUpsellRef = useUpsellImpression(
    Boolean(isOwner && !isWaitingForOwnerData && shouldTrackUpsellImpression(proGateState)),
    LIMIT_UPSELL_SOURCES.dashboardBooking,
    "pro",
    effectivePlan,
    isSignedIn,
  );
  const footerUpsellRef = useUpsellImpression(
    Boolean(isOwner && !isWaitingForOwnerData && shouldTrackUpsellImpression(proGateState)),
    "dashboard_footer_cta",
    "pro",
    effectivePlan,
    isSignedIn,
  );

  if (
    !userLoaded ||
    convexAuthLoading ||
    userByHandle === undefined ||
    (isAuthenticated && currentUserProfile === undefined) ||
    isWaitingForOwnerData
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div role="status" aria-live="polite" className="text-center space-y-4">
          <div className="animate-pulse text-muted-foreground">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  // Non-owner or signed-out — render nothing while redirecting
  if (!isOwner || !userByHandle) {
    return null;
  }

  const pageViews = analytics?.pageViews ?? 0;
  const linkClicks = analytics?.linkClicks ?? 0;
  const totalEvents = analytics?.totalEvents ?? 0;

  // Compute trends & sparklines only when Pro analytics are active
  const eventsByDay = effectiveIsPro && analytics ? analytics.eventsByDay : [];
  const last7Days = eventsByDay.slice(-7);
  const prev7Days = eventsByDay.slice(-14, -7);

  const sumEvents = (
    days: typeof last7Days,
    type: "pageViews" | "linkClicks" | "bookingRequests" | "messages",
  ) => days.reduce((sum, d) => sum + d[type], 0);

  const calcTrend = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  const viewsTrend = effectiveIsPro
    ? calcTrend(sumEvents(last7Days, "pageViews"), sumEvents(prev7Days, "pageViews"))
    : undefined;
  const clicksTrend = effectiveIsPro
    ? calcTrend(sumEvents(last7Days, "linkClicks"), sumEvents(prev7Days, "linkClicks"))
    : undefined;
  const bookingsTrend = effectiveIsPro
    ? calcTrend(sumEvents(last7Days, "bookingRequests"), sumEvents(prev7Days, "bookingRequests"))
    : undefined;
  const messagesTrend = effectiveIsPro
    ? calcTrend(sumEvents(last7Days, "messages"), sumEvents(prev7Days, "messages"))
    : undefined;

  const chartDays = eventsByDay.slice(-14);
  const viewsChartData = effectiveIsPro ? chartDays.map((d) => d.pageViews) : undefined;
  const clicksChartData = effectiveIsPro ? chartDays.map((d) => d.linkClicks) : undefined;
  const bookingsChartData = effectiveIsPro ? chartDays.map((d) => d.bookingRequests) : undefined;
  const messagesChartData = effectiveIsPro ? chartDays.map((d) => d.messages) : undefined;

  const linkLimit = effectiveUnlimitedLinks ? Infinity : effectiveFreeLinkLimit;

  return (
    <div className="min-h-screen bg-muted/30 w-full">
      {/* Header */}
      <div className="border-b bg-background">
        <Container size="boxed" className="py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
              <p className="text-muted-foreground">
                Welcome back, @{handle}. Here&apos;s how your page is performing.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" onClick={() => setShowShare(true)}>
                <PiShareNetworkLight className="h-4 w-4 mr-2" aria-hidden="true" />
                Share
              </Button>
              <Button variant="outline" asChild>
                <Link href={`/${handle}`}>
                  <PiEyeLight className="h-4 w-4 mr-2" aria-hidden="true" />
                  View Profile
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href={`/${handle}/account`}>
                  <PiGearLight className="h-4 w-4 mr-2" aria-hidden="true" />
                  Settings
                </Link>
              </Button>
            </div>
          </div>
        </Container>
      </div>

      <Container size="boxed" className="py-8 space-y-8">
        {/* Free User Activation Next-Step Prompt (0-2 links, strictly non-overlapping with limit alert) */}
        {activationNudgeState.kind === "active" && (
          <section aria-labelledby="dashboard-activation-heading">
            <Card className="border-primary/40 bg-card">
              <CardContent className="pt-6 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-medium text-primary">
                      <PiSparkleLight className="h-4 w-4" aria-hidden="true" focusable="false" />
                      <span>
                        {activationNudgeState.freeLinkLimit > activationNudgeState.targetLinks
                          ? `Starter goal: ${activationNudgeState.linkCount} of ${activationNudgeState.targetLinks} links (${activationNudgeState.freeLinkLimit} free slots available)`
                          : `${activationNudgeState.linkCount} of ${activationNudgeState.targetLinks} free links added`}
                      </span>
                    </div>
                    <h2 id="dashboard-activation-heading" className="text-lg font-semibold">
                      {activationNudgeState.linkCount === 0
                        ? "Add your first link to launch your page"
                        : `Finish your page — add ${activationNudgeState.remainingLinks} more ${activationNudgeState.remainingLinks === 1 ? "link" : "links"}`}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {activationNudgeState.linkCount === 0
                        ? "Pages with 3 links (website, top social, and primary offer) convert visitors fastest."
                        : "Fill out your starter links so visitors always have a clear next step when they land on your page."}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                    <div className="flex items-center gap-1" aria-hidden="true">
                      {Array.from({ length: activationNudgeState.targetLinks }, (_, index) => (
                        <span
                          key={index}
                          className={`h-2 w-7 rounded-full ${
                            index < activationNudgeState.linkCount ? "bg-primary" : "bg-muted"
                          }`}
                        />
                      ))}
                    </div>
                    <Button asChild className="min-h-10">
                      <Link href={`/${handle}#add-link`}>
                        <PiPlusCircleLight
                          className="h-4 w-4 mr-2"
                          aria-hidden="true"
                          focusable="false"
                        />
                        {activationNudgeState.linkCount === 0
                          ? "Add Your First Link"
                          : `Add ${activationNudgeState.remainingLinks} More ${activationNudgeState.remainingLinks === 1 ? "Link" : "Links"}`}
                      </Link>
                    </Button>
                  </div>
                </div>
                {activationNudgeState.showProFeatureLinks && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                    <span>Up next on Pro:</span>
                    <a
                      href="#dashboard-booking-upsell"
                      onClick={(e) => handleJumpToSection(e, "dashboard-booking-upsell")}
                      className="inline-flex min-h-11 sm:min-h-8 items-center gap-1 font-medium text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                    >
                      <PiCalendarCheckLight
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                        focusable="false"
                      />
                      <span>Preview Bookings</span>
                      <PiArrowUpRightLight
                        className="h-3 w-3"
                        aria-hidden="true"
                        focusable="false"
                      />
                    </a>
                    <a
                      href="#dashboard-custom-domain"
                      onClick={(e) => handleJumpToSection(e, "dashboard-custom-domain")}
                      className="inline-flex min-h-11 sm:min-h-8 items-center gap-1 font-medium text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                    >
                      <PiGlobeLight className="h-3.5 w-3.5" aria-hidden="true" focusable="false" />
                      <span>Preview Custom Domain</span>
                      <PiArrowUpRightLight
                        className="h-3 w-3"
                        aria-hidden="true"
                        focusable="false"
                      />
                    </a>
                    <a
                      href="#dashboard-analytics-upsell"
                      onClick={(e) => handleJumpToSection(e, "dashboard-analytics-upsell")}
                      className="inline-flex min-h-11 sm:min-h-8 items-center gap-1 font-medium text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                    >
                      <PiChartLineUpLight
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                        focusable="false"
                      />
                      <span>Preview 30-Day Analytics</span>
                      <PiArrowUpRightLight
                        className="h-3 w-3"
                        aria-hidden="true"
                        focusable="false"
                      />
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        )}

        {/* Post-Activation Share Nudge (3+ links & zero profile views, mutually exclusive with 0-2 nudge) */}
        {shareNudgeState.kind === "active" && (
          <PostActivationShareNudge
            state={shareNudgeState}
            userId={normalizedUserId}
            currentPlan={effectivePlan}
            isSignedIn={isSignedIn}
            isPlanLoaded={isPlanLoaded}
            isLegacyPlanChecked={isLegacyPlanChecked}
            activeLegacyPlan={activeLegacyPlan}
            analyticsTargetId="dashboard-analytics-upsell"
            bookingsTargetId="dashboard-booking-upsell"
            sharedInSession={shareNudge.sharedInSession}
            onDismiss={handleDismissShareNudge}
            onShared={shareNudge.markSharedInSession}
          />
        )}

        {/* Link Limit Alert */}
        {(linkLimitState.kind === "upsell" || linkLimitState.kind === "legacy_plan") && (
          <div
            ref={setLinkLimitRefs}
            role="region"
            aria-labelledby="dashboard-link-limit-heading"
            tabIndex={-1}
            className="scroll-mt-24 rounded-lg focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Card className="border-amber-500/50 overflow-hidden">
              <CardContent className="pt-6 bg-amber-500/10">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div
                    className="p-2 rounded-lg bg-amber-500/20 text-amber-300 w-fit"
                    aria-hidden="true"
                  >
                    <PiWarningLight className="h-5 w-5" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <h2 id="dashboard-link-limit-heading" className="font-semibold text-foreground">
                      {atLinkLimit
                        ? linkLimitState.kind === "legacy_plan"
                          ? `You've reached your ${effectiveFreeLinkLimit}-link limit (${linkCount}/${effectiveFreeLinkLimit})`
                          : `You've reached your ${effectiveFreeLinkLimit}-link free limit (${linkCount}/${effectiveFreeLinkLimit})`
                        : linkLimitState.kind === "legacy_plan"
                          ? `You're approaching your ${effectiveFreeLinkLimit}-link limit (${linkCount}/${effectiveFreeLinkLimit})`
                          : `You're approaching your ${effectiveFreeLinkLimit}-link free limit (${linkCount}/${effectiveFreeLinkLimit})`}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {linkLimitState.kind === "legacy_plan"
                        ? "Your account has an active legacy subscription. Contact billing support to move to an unlimited-links plan cleanly."
                        : `Upgrade to Pro (${formatPlanPriceSummary("pro")}) for unlimited links immediately, bookings, analytics, and custom domain setup. Unlimited links alone start on Premium (${PLAN_CATALOG.premium.price.annual} annual).`}
                    </p>
                  </div>
                  <UpgradeActionGroup
                    state={linkLimitState}
                    planKey="pro"
                    source={LIMIT_UPSELL_SOURCES.dashboardLinkLimit}
                    currentPlan={effectivePlan}
                    size="sm"
                    wrapperClassName="md:max-w-xs"
                    upgradeLabel={`Upgrade to Pro (${PLAN_CATALOG.pro.price.annual})`}
                    upgradeAriaLabel={`Upgrade to Pro (${PLAN_CATALOG.pro.price.annual}) for unlimited links`}
                    compareAriaLabel="Compare Plans for unlimited links"
                  />
                </div>
                {canUnlockLimitViaInvite && (
                  <div className="mt-4 border-t border-border/60 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-foreground">
                    <span className="flex items-center gap-1.5">
                      <PiGiftLight
                        className="h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                        focusable="false"
                      />
                      <span>
                        Not ready to upgrade yet? Earn +1 free link slot once a friend joins &amp;
                        claims a handle ({remainingBonusLinkSlots} left).
                      </span>
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleCopyLimitInvite}
                      className="h-auto min-h-8 px-2.5 py-1 text-xs focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      {copiedLimitInvite ? (
                        <>
                          <PiCheckLight
                            className="h-3.5 w-3.5 mr-1.5"
                            aria-hidden="true"
                            focusable="false"
                          />
                          Invite link copied
                        </>
                      ) : (
                        <>
                          <PiCopyLight
                            className="h-3.5 w-3.5 mr-1.5"
                            aria-hidden="true"
                            focusable="false"
                          />
                          Copy invite link
                        </>
                      )}
                    </Button>
                  </div>
                )}
                <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
                  {limitInviteStatus}
                </span>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Key Metrics */}
        <section aria-labelledby="performance-overview-heading">
          <h2
            id="performance-overview-heading"
            ref={performanceOverviewHeadingRef}
            tabIndex={-1}
            className="scroll-mt-24 text-lg font-semibold mb-4 flex items-center gap-2 rounded-xs focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <PiChartLineUpLight className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            Performance Overview
            <span className="text-sm font-normal text-muted-foreground ml-2">Last 30 days</span>
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Page Views"
              value={pageViews}
              icon={PiEyeLight}
              trend={viewsTrend}
              trendLabel={effectiveIsPro ? "vs last week" : undefined}
              chartData={viewsChartData}
            />
            <MetricCard
              title="Link Clicks"
              value={linkClicks}
              icon={PiCursorClickLight}
              trend={clicksTrend}
              trendLabel={effectiveIsPro ? "vs last week" : undefined}
              chartData={clicksChartData}
            />
            {effectiveIsPro && analytics ? (
              <>
                <MetricCard
                  title="Bookings"
                  value={analytics.bookingRequests}
                  icon={PiCalendarCheckLight}
                  trend={bookingsTrend}
                  trendLabel="vs last week"
                  chartData={bookingsChartData}
                />
                <MetricCard
                  title="Messages"
                  value={analytics.messages}
                  icon={PiChatCircleLight}
                  trend={messagesTrend}
                  trendLabel="vs last week"
                  chartData={messagesChartData}
                />
              </>
            ) : (
              <>
                <LockedMetricPreviewCard
                  title="Bookings"
                  tierLabel="Pro Bookings"
                  actionLabel={isLegacyPlan ? "Manage via billing support" : "Unlock with Pro"}
                  targetId="dashboard-booking-upsell"
                  icon={PiCalendarCheckLight}
                  isLegacyPlan={isLegacyPlan}
                />
                <LockedMetricPreviewCard
                  title="Messages"
                  tierLabel="Pro Analytics"
                  actionLabel={isLegacyPlan ? "Manage via billing support" : "Unlock with Pro"}
                  targetId="dashboard-analytics-upsell"
                  icon={PiChatCircleLight}
                  isLegacyPlan={isLegacyPlan}
                />
              </>
            )}
          </div>
        </section>

        {/* First-View Milestone Callout (Free owners once 30-day pageViews >= 1, directly below Performance Overview and above Pro upsells) */}
        {firstViewMilestone.state.kind === "active" && (
          <FirstViewMilestoneCallout
            state={firstViewMilestone.state}
            userId={normalizedUserId}
            isSignedIn={isSignedIn}
            effectivePlan={effectivePlan}
            isPlanLoaded={isPlanLoaded}
            isLegacyPlanChecked={isLegacyPlanChecked}
            activeLegacyPlan={activeLegacyPlan}
            hasUnlimitedLinks={hasUnlimitedLinks}
            bookingsTargetId="dashboard-booking-upsell"
            analyticsTargetId="dashboard-analytics-upsell"
            onDismiss={handleDismissFirstViewMilestone}
          />
        )}

        {/* Compact Free/Premium -> Pro Unlock Summary (strictly upsell-only and mutually exclusive with active primary nudges) */}
        {proUnlockSummary.state.kind === "active" && (
          <DashboardProUnlockSummary
            state={proUnlockSummary.state}
            bookingsTargetId="dashboard-booking-upsell"
            customDomainTargetId="dashboard-custom-domain"
            analyticsTargetId="dashboard-analytics-upsell"
            trackingEnabled={shouldTrackUpsellImpression(proGateState)}
            onDismiss={handleDismissProUnlockSummary}
          />
        )}

        {/* Quick Stats Row */}
        <section
          ref={quickStatsSectionRef}
          aria-labelledby="quick-stats-heading"
          tabIndex={-1}
          className="scroll-mt-24 rounded-lg focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <h2 id="quick-stats-heading" className="sr-only">
            Quick stats
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">{linkCount}</div>
                    <div className="text-sm text-muted-foreground">Active Links</div>
                  </div>
                  <div className="text-muted-foreground">
                    {!effectiveUnlimitedLinks && <span className="text-xs">/ {linkLimit} max</span>}
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-2xl font-bold">
                      {legacyActionState.kind === "legacy_plan"
                        ? formatLegacyPlanLabel(legacyActionState.legacyPlan, true)
                        : formatPlanDisplayName(effectivePlan)}
                    </div>
                    <div className="text-sm text-muted-foreground">Current Plan</div>
                  </div>
                  {!effectiveIsPro && legacyActionState.kind === "upsell" && (
                    <Button size="sm" variant="outline" asChild>
                      <Link href="/pricing?source=dashboard_plan_card">Upgrade</Link>
                    </Button>
                  )}
                  {!effectiveIsPro && legacyActionState.kind === "legacy_plan" && (
                    <Button size="sm" variant="outline" asChild>
                      <Link
                        href="/contact"
                        aria-label="Contact billing support to manage your legacy plan"
                      >
                        Billing Support
                      </Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold capitalize">
                      {userByHandle.theme || "Default"}
                    </div>
                    <div className="text-sm text-muted-foreground">Theme</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">{totalEvents}</div>
                    <div className="text-sm text-muted-foreground">Total Events</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Quick Actions */}
        <section aria-labelledby="quick-actions-heading">
          <h2
            id="quick-actions-heading"
            className="text-lg font-semibold mb-4 flex items-center gap-2"
          >
            <PiSparkleLight className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            Quick Actions
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {atLinkLimitState.kind === "legacy_plan" ? (
              <QuickAction
                title={`Link Limit Reached (${linkCount}/${effectiveFreeLinkLimit})`}
                description="Contact billing support"
                icon={PiLock}
                href="/contact"
              />
            ) : atLinkLimitState.kind === "upsell" ? (
              <QuickAction
                title={`Link Limit Reached (${linkCount}/${effectiveFreeLinkLimit})`}
                description="Upgrade to unlock unlimited links"
                icon={PiLock}
                href={`/pricing?source=${encodeURIComponent(LIMIT_UPSELL_SOURCES.dashboardLinkLimit)}`}
              />
            ) : (
              <QuickAction
                title="Add New Link"
                description="Add a link to your profile"
                icon={PiPlusCircleLight}
                href={`/${handle}#add-link`}
                variant="primary"
              />
            )}
            <QuickAction
              title="Edit Profile"
              description="Update your bio and avatar"
              icon={PiUserLight}
              href={`/${handle}`}
            />
            <QuickAction
              title="Manage Links"
              description={`${linkCount} active links`}
              icon={PiLinkLight}
              href={`/${handle}`}
            />
            {proGateState.kind === "unlocked" ? (
              <>
                <QuickAction
                  title="View Bookings"
                  description="Manage your appointments"
                  icon={PiCalendarCheckLight}
                  href={`/${handle}#bookings`}
                />
                <QuickAction
                  title="Messages"
                  description="View conversations"
                  icon={PiChatCircleLight}
                  href={`/${handle}#messages`}
                />
              </>
            ) : proGateState.kind === "upsell" || proGateState.kind === "legacy_plan" ? (
              <div
                id="dashboard-booking-upsell"
                ref={bookingUpsellRef}
                role="region"
                aria-labelledby="dashboard-booking-upsell-heading"
                tabIndex={-1}
                className="md:col-span-2 lg:col-span-2 min-w-0 scroll-mt-24 rounded-lg focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Card className="h-full border-dashed">
                  <CardContent className="pt-6 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2.5 rounded-xl bg-muted shrink-0" aria-hidden="true">
                          <PiCalendarCheckLight className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <h3
                            id="dashboard-booking-upsell-heading"
                            className="font-semibold flex items-center gap-2"
                          >
                            <span>Enable Bookings</span>
                            <PiLock
                              className="h-3.5 w-3.5 text-muted-foreground"
                              aria-hidden="true"
                            />
                            <span className="sr-only"> (Locked — requires Pro plan)</span>
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {proGateState.kind === "legacy_plan"
                              ? "Let visitors book time directly on your page with Pro."
                              : `Let visitors book time directly on your page with Pro (${formatPlanPriceSummary("pro")}).`}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="shrink-0">
                        Pro
                      </Badge>
                    </div>
                    {proGateState.kind === "upsell" &&
                      linkCount >= ACTIVATION_TARGET_LINK_COUNT && (
                        <LiveTrafficContext pageViews={pageViews} linkClicks={linkClicks} compact />
                      )}
                    <BookingProPreview
                      surface="dashboard"
                      handle={canonicalHandle}
                      currentPlan={effectivePlan}
                      isLegacyPlan={proGateState.kind === "legacy_plan"}
                      legacyPlan={
                        proGateState.kind === "legacy_plan" ? proGateState.legacyPlan : null
                      }
                      trackingEnabled={shouldTrackUpsellImpression(proGateState)}
                    />
                    <UpgradeActionGroup
                      state={proGateState}
                      planKey="pro"
                      source={LIMIT_UPSELL_SOURCES.dashboardBooking}
                      currentPlan={effectivePlan}
                      size="sm"
                      upgradeLabel={`Upgrade to Pro (${PLAN_CATALOG.pro.price.annual})`}
                      upgradeAriaLabel={`Upgrade to Pro (${PLAN_CATALOG.pro.price.annual}) to enable bookings`}
                      compareAriaLabel="Compare Plans for bookings"
                    />
                  </CardContent>
                </Card>
              </div>
            ) : null}
            <QuickAction
              title="Account Settings"
              description="Manage your account & billing"
              icon={PiGearLight}
              href={`/${handle}/account`}
            />
          </div>
        </section>

        {/* Invite Friends for Bonus Links (GETATME-FUNNEL-PHASE2) */}
        <InviteFriendsCard
          handle={userByHandle.handle ?? handle}
          effectivePlan={effectivePlan}
          isPlanLoaded={isPlanLoaded}
          activeLegacyPlan={activeLegacyPlan}
          isLegacyPlanChecked={isLegacyPlanChecked}
          hasUnlimitedLinks={effectiveUnlimitedLinks}
          effectiveIsPro={effectiveIsPro}
          headingLevel="h2"
        />

        {/* Custom Domain Section */}
        <div
          id="dashboard-custom-domain"
          tabIndex={-1}
          className="scroll-mt-24 rounded-lg focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <CustomDomainCard
            handle={canonicalHandle}
            source={LIMIT_UPSELL_SOURCES.dashboardCustomDomain}
            surface="dashboard"
            headingLevel="h2"
            effectivePlan={effectivePlan}
            isPlanLoaded={isPlanLoaded}
            activeLegacyPlan={activeLegacyPlan}
            isLegacyPlanChecked={isLegacyPlanChecked}
          />
        </div>

        {/* Daily Breakdown / Pro Analytics Gate */}
        <section aria-labelledby="daily-activity-heading">
          <h2 id="daily-activity-heading" className="text-lg font-semibold mb-4">
            Daily Activity
          </h2>
          {proGateState.kind === "upsell" || proGateState.kind === "legacy_plan" ? (
            <div
              id="dashboard-analytics-upsell"
              ref={analyticsUpsellRef}
              role="region"
              aria-labelledby="dashboard-analytics-upsell-heading"
              tabIndex={-1}
              className="scroll-mt-24 rounded-lg focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Card className="border-dashed">
                <CardContent className="pt-6 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <h3
                        id="dashboard-analytics-upsell-heading"
                        className="text-lg font-semibold flex items-center gap-2"
                      >
                        <PiChartLineUpLight
                          className="h-5 w-5 text-primary shrink-0"
                          aria-hidden="true"
                        />
                        <span>Unlock 30-Day Trends &amp; Daily Breakdown</span>
                        <PiLock
                          className="h-4 w-4 text-muted-foreground shrink-0"
                          aria-hidden="true"
                        />
                        <span className="sr-only"> (Locked — requires Pro plan)</span>
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {proGateState.kind === "legacy_plan"
                          ? "Free and Premium accounts include basic page-view and link-click totals. Pro unlocks week-over-week trends, 14-day sparklines, booking & message metrics, and daily activity tables."
                          : `Free and Premium accounts include basic page-view and link-click totals. Upgrade to Pro (${formatPlanPriceSummary("pro")}) for week-over-week trends, 14-day sparklines, booking & message metrics, and daily activity tables.`}
                      </p>
                    </div>
                    <Badge variant="outline" className="shrink-0">
                      Pro
                    </Badge>
                  </div>
                  {proGateState.kind === "upsell" && linkCount >= ACTIVATION_TARGET_LINK_COUNT && (
                    <LiveTrafficContext pageViews={pageViews} linkClicks={linkClicks} compact />
                  )}
                  <AnalyticsProPreview
                    surface="dashboard"
                    currentPlan={effectivePlan}
                    isLegacyPlan={proGateState.kind === "legacy_plan"}
                    legacyPlan={
                      proGateState.kind === "legacy_plan" ? proGateState.legacyPlan : null
                    }
                    trackingEnabled={shouldTrackUpsellImpression(proGateState)}
                  />
                  <UpgradeActionGroup
                    state={proGateState}
                    planKey="pro"
                    source={LIMIT_UPSELL_SOURCES.dashboardAnalytics}
                    currentPlan={effectivePlan}
                    containerClassName="flex flex-wrap gap-3"
                    upgradeLabel={`Upgrade to Pro — ${PLAN_CATALOG.pro.price.annual}`}
                    upgradeAriaLabel={`Upgrade to Pro — ${PLAN_CATALOG.pro.price.annual} billed annually to unlock Pro Analytics`}
                    compareAriaLabel="Compare Plans for Pro analytics"
                  />
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                {eventsByDay.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <PiChartLineUpLight
                      className="h-12 w-12 mx-auto mb-4 opacity-50"
                      aria-hidden="true"
                    />
                    <p>No activity recorded yet.</p>
                    <p className="text-sm mt-1">Share your profile to start tracking visits!</p>
                  </div>
                ) : (
                  <div
                    className="overflow-x-auto focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                    tabIndex={0}
                    role="region"
                    aria-label="Daily activity breakdown"
                  >
                    <table className="w-full min-w-[480px] text-sm">
                      <caption className="sr-only">
                        Daily profile views, link clicks, bookings, and messages over the last 14
                        active days
                      </caption>
                      <thead>
                        <tr className="text-xs text-muted-foreground font-medium border-b">
                          <th scope="col" className="text-left pb-2 font-medium">
                            Date
                          </th>
                          <th scope="col" className="text-right pb-2 font-medium">
                            Views
                          </th>
                          <th scope="col" className="text-right pb-2 font-medium">
                            Clicks
                          </th>
                          <th scope="col" className="text-right pb-2 font-medium">
                            Bookings
                          </th>
                          <th scope="col" className="text-right pb-2 font-medium">
                            Messages
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/50">
                        {eventsByDay
                          .slice(-14)
                          .reverse()
                          .map((day) => (
                            <tr key={day.date}>
                              <th scope="row" className="py-2 text-left font-medium">
                                {new Date(day.date).toLocaleDateString("en-US", {
                                  weekday: "short",
                                  month: "short",
                                  day: "numeric",
                                })}
                              </th>
                              <td className="py-2 text-right tabular-nums">{day.pageViews}</td>
                              <td className="py-2 text-right tabular-nums">{day.linkClicks}</td>
                              <td className="py-2 text-right tabular-nums">
                                {day.bookingRequests}
                              </td>
                              <td className="py-2 text-right tabular-nums">{day.messages}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </section>

        {/* Share Modal */}
        {showShare && (
          <ShareProfile
            handle={canonicalHandle}
            brandColor={userByHandle.brandColor}
            onClose={() => setShowShare(false)}
            surface="dashboard_share_modal"
            currentPlan={effectivePlan}
            isSignedIn={isSignedIn}
            isOwner={isOwner}
            userId={normalizedUserId}
            isPlanLoaded={isPlanLoaded}
            isLegacyPlanChecked={isLegacyPlanChecked}
            activeLegacyPlan={activeLegacyPlan}
            linkCount={linkCount}
            pageViews={pageViews}
            linkClicks={linkClicks}
            onOwnerShared={shareNudge.markOwnerModalShared}
          />
        )}

        {/* Pro CTA if not subscribed */}
        {(proGateState.kind === "upsell" || proGateState.kind === "legacy_plan") && (
          <div ref={footerUpsellRef}>
            <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-primary/20">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div className="flex-1 space-y-2">
                    <h2 className="text-xl font-bold">Unlock Pro Features</h2>
                    <p className="text-muted-foreground">
                      {proGateState.kind === "legacy_plan"
                        ? "Get unlimited links, booking forms, live chat, detailed analytics, and custom domain setup with Pro."
                        : `Get unlimited links, booking forms, live chat, detailed analytics, and custom domain setup with Pro (${formatPlanPriceSummary("pro")}).`}
                    </p>
                  </div>
                  <UpgradeActionGroup
                    state={proGateState}
                    planKey="pro"
                    source="dashboard_footer_cta"
                    currentPlan={effectivePlan}
                    size="lg"
                    wrapperClassName="md:max-w-sm"
                    containerClassName="flex flex-wrap gap-3"
                    upgradeLabel={
                      <>
                        <PiSparkleLight className="h-4 w-4 mr-2" aria-hidden="true" />
                        Upgrade to Pro ({PLAN_CATALOG.pro.price.annual})
                      </>
                    }
                    upgradeAriaLabel={`Upgrade to Pro (${PLAN_CATALOG.pro.price.annual}) to unlock all Pro features`}
                    compareAriaLabel="Compare Plans for Pro features"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </Container>
    </div>
  );
}
