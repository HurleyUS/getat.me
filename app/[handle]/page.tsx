"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser, SignedOut } from "@clerk/nextjs";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Id } from "@/convex/_generated/dataModel";
import {
  ACTIVATION_EVENTS,
  ACTIVATION_TARGET_LINK_COUNT,
  resolveLinkActivationMilestones,
  resolveProfileActivationNudgeState,
  type ProfileActivationNudgeState,
} from "@/lib/activation";
import {
  trackActivationLinkMilestone,
  trackPageView,
  trackProfileViralClaimSubmitted,
} from "@/lib/analytics";
import { persistReferralHandle } from "@/lib/invite-referral-storage";
import { clearPendingHandle } from "@/lib/pending-handle";
import { resolveProfileViralBannerConfig, resolveRouteHandleState } from "@/lib/profile-claim-cta";
import { ProfileViralClaimBannerForm } from "@/components/acquisition/profile-viral-claim-banner";
import { UnclaimedHandleCard } from "@/components/acquisition/unclaimed-handle-card";
import { resolvePostActivationShareNudgeState } from "@/lib/share-nudge";
import {
  PLAN_CATALOG,
  hasPlanAccess,
  isPlanGateBypassed,
  isSafeHttpUrl,
  normalizePlanTier,
} from "@/lib/plans";
import { useEffectivePlan } from "@/hooks/use-effective-plan";
import { usePostActivationShareNudge } from "@/hooks/use-post-activation-share-nudge";
import { useProfileTractionPrompt } from "@/hooks/use-profile-traction-prompt";
import {
  OwnerBasicAnalyticsLoader,
  type BasicTrafficMetrics,
} from "@/components/activation/owner-basic-analytics-loader";
import { PostActivationShareNudge } from "@/components/activation/post-activation-share-nudge";
import { ProfileActivationNudge } from "@/components/activation/profile-activation-nudge";
import { ProfileTractionPrompt } from "@/components/activation/profile-traction-prompt";
import {
  BookingProPreview,
  MessagingProPreview,
  SocialProofProPreview,
} from "@/components/activation/pro-upsell-previews";
import {
  AddLinkForm,
  type AddLinkPrefillRequest,
  type PendingActivationLinkSubmission,
} from "@/components/forms/user/add-link";
import type { LinkTemplate } from "@/lib/link-templates";
import { AvatarUpload } from "@/components/forms/user/avatar";
import { CoverUpload } from "@/components/forms/user/cover";
import { BioForm } from "@/components/forms/user/bio";
import { ThemeSelector } from "@/components/forms/user/theme-selector";
import { BrandSettings } from "@/components/forms/user/brand-settings";
import { PlanInfo } from "@/components/forms/user/plan-info";
import dynamic from "next/dynamic";
import { LinkItem } from "@/components/forms/user/link-item";
import { LimitBanner } from "@/components/forms/user/limit-banner";
import { EditLinkForm } from "@/components/forms/user/edit-link";
import { SectionManager } from "@/components/forms/user/section-manager";
import { CollapsibleSection } from "@/components/ui/collapsible-section";
import { UpgradeActionGroup } from "@/components/billing/upgrade-action-group";
import { LiveTrafficContext } from "@/components/features/live-traffic-context";
import { ProFeatures } from "@/components/features/pro-features";
import { ProMaxFeatures } from "@/components/features/promax-features";
import { CustomDomainCard } from "@/components/features/custom-domain-card";
import { PublicBookingWidget } from "@/components/features/public-booking-widget";
import { RecommendationsWidget } from "@/components/features/recommendations-widget";
import { ReferralsWidget } from "@/components/features/referrals-widget";
import { LiveChatWidget } from "@/components/features/live-chat-widget";
import { ReferralsTables } from "@/components/features/referrals-tables";
import { MessageThreads } from "@/components/features/message-threads";
import { BookingSection } from "@/components/features/booking-section";
import { FeatureGate } from "@/components/features/feature-gate";
import { useUpsellImpression } from "@/hooks/use-upsell-impression";
import {
  LIMIT_UPSELL_SOURCES,
  resolveLinkLimitUpsellState,
  resolveUpsellGateState,
  shouldTrackUpsellImpression,
} from "@/lib/limit-upsell";
import {
  PiArrowDownLight,
  PiCalendarLight,
  PiChatCircleLight,
  PiGiftLight,
  PiPaperPlaneTiltLight,
  PiShootingStarLight,
  PiSparkleLight,
  PiStarLight,
} from "react-icons/pi";
import { Container } from "@/components/layout/container";
import { SocialProofWidget } from "@/components/features/social-proof-widget";
import { PostsList } from "@/components/views/posts/list-all";
import { ShareButton } from "@/components/features/share-profile";

const SortableLinks = dynamic(
  () => import("@/components/forms/user/sortable-links").then((m) => m.SortableLinks),
  { ssr: false },
);
const AddPostForm = dynamic(() => import("@/components/forms/user/add-post"), {
  ssr: false,
});

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const VALID_THEME_CLASSES = new Set([
  "mocha",
  "frappe",
  "macchiato",
  "monokai",
  "tokyo",
  "tomorrow",
  "one",
  "rosepine",
  "dracula",
]);

function BrandedLink({
  link,
  handle,
  brandColor,
  buttonStyle,
  buttonClasses,
  buttonStyleObj,
}: {
  link: {
    _id: Id<"links">;
    userId: string;
    anchor: string;
    href: string;
    icon?: string;
  };
  handle: string;
  brandColor: string;
  buttonStyle?: string;
  buttonClasses: string;
  buttonStyleObj: React.CSSProperties;
}) {
  const trackEvent = useMutation(api.analytics.trackEvent);

  const handleClick = async () => {
    try {
      await trackEvent({
        userId: link.userId,
        eventType: "link_click",
        eventData: {
          linkId: link._id,
          referrer: typeof window !== "undefined" ? document.referrer : undefined,
          userAgent: typeof window !== "undefined" ? navigator.userAgent : undefined,
        },
      });
      trackPageView(`/${handle}`);
    } catch (err) {
      console.error("Failed to track:", err);
    }
  };

  return (
    <div
      className={`w-full px-6 py-4 flex items-center justify-between transition-colors cursor-pointer ${buttonClasses}`}
      style={buttonStyleObj}
    >
      <a
        href={isSafeHttpUrl(link.href) ? link.href : "#"}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-4 flex-1 min-w-0"
        style={{ color: buttonStyle === "outline" ? brandColor : "#fff" }}
        onClick={handleClick}
      >
        {link.icon && <div className="text-2xl shrink-0">{link.icon}</div>}
        <span className="text-lg font-medium truncate">{link.anchor}</span>
      </a>
    </div>
  );
}

export default function ProfilePage() {
  const params = useParams();
  const routeHandleState = useMemo(() => resolveRouteHandleState(params.handle), [params.handle]);
  const canonicalRouteHandle =
    routeHandleState.kind === "canonical" ? routeHandleState.handle : null;
  const { user: currentUser } = useUser();
  const {
    userId,
    isSignedIn,
    authLoaded,
    isAuthenticated,
    convexAuthLoading,
    userProfile: currentUserProfile,
    activeLegacyPlan,
    effectivePlan,
    convexSubscriptionPlan,
    hasAuthoritativeSnapshot,
    bonusLinkSlots,
    remainingBonusLinkSlots,
    effectiveFreeLinkLimit,
    isPlanLoaded,
    isLegacyPlanChecked,
    hasUnlimitedLinks,
  } = useEffectivePlan();
  const [editingLink, setEditingLink] = useState<Id<"links"> | null>(null);
  const [limitUnlockAnnouncement, setLimitUnlockAnnouncement] = useState("");
  const [prefillRequest, setPrefillRequest] = useState<AddLinkPrefillRequest | null>(null);
  const [triggeredByThirdLink, setTriggeredByThirdLink] = useState(false);
  const [ownerBasicAnalytics, setOwnerBasicAnalytics] = useState<BasicTrafficMetrics | undefined>(
    undefined,
  );
  const prefillNonceRef = useRef(0);
  const pendingLinkSubmissionRef = useRef<PendingActivationLinkSubmission | null>(null);
  const hasHandledAddLinkHashRef = useRef(false);
  const hasTrackedPageView = useRef(false);
  const limitBannerRef = useRef<HTMLDivElement | null>(null);
  const addLinkContainerRef = useRef<HTMLDivElement | null>(null);
  const shareNudgeRef = useRef<HTMLElement | null>(null);
  const ownerLinkCountRef = useRef<{ scopeKey: string; count: number } | null>(null);
  const prevShareNudgeActiveRef = useRef(false);
  const prevAtFreeLinkLimitRef = useRef<boolean | null>(null);
  const prevEffectiveFreeLinkLimitRef = useRef<number | null>(null);

  const userByHandle = useQuery(
    api.users.getUserByHandle,
    canonicalRouteHandle ? { handle: canonicalRouteHandle } : "skip",
  );
  const branding = useQuery(
    api.branding.getBranding,
    canonicalRouteHandle && userByHandle ? { handle: canonicalRouteHandle } : "skip",
  );
  const trackEvent = useMutation(api.analytics.trackEvent);

  const isOwner = useMemo(() => {
    return Boolean(
      currentUserProfile && userByHandle && currentUserProfile.userId === userByHandle.userId,
    );
  }, [currentUserProfile, userByHandle]);

  const isPotentialOwner = Boolean(userId && userByHandle && userId === userByHandle.userId);
  const ownerQueryActive = Boolean(userByHandle && isOwner && isAuthenticated);
  const isWaitingForOwnerAuth = Boolean(
    userByHandle &&
      (!authLoaded ||
        (isPotentialOwner && (convexAuthLoading || currentUserProfile === undefined))),
  );

  // Query public links in parallel for visitors, while skipping visitor-only queries for owners
  // and skipping immediately for invalid/non-canonical/unclaimed handles to avoid wasted egress.
  const publicLinks = useQuery(
    api.links.getUserLinksByHandle,
    !canonicalRouteHandle || !userByHandle || isPotentialOwner || ownerQueryActive
      ? "skip"
      : { handle: canonicalRouteHandle },
  );
  const dashboardLinks = useQuery(
    api.links.getDashboardLinksByHandle,
    canonicalRouteHandle && ownerQueryActive ? { handle: canonicalRouteHandle } : "skip",
  );
  const links = ownerQueryActive ? (dashboardLinks ?? publicLinks) : publicLinks;
  const sections = useQuery(
    api.sections.getSectionsByHandle,
    canonicalRouteHandle && userByHandle && authLoaded && !isPotentialOwner && !ownerQueryActive
      ? { handle: canonicalRouteHandle }
      : "skip",
  );

  const bypassGates = isPlanGateBypassed();
  const effectiveUnlimitedLinks = hasUnlimitedLinks || bypassGates;
  const resolvedLinkCount = links?.length ?? 0;
  const canonicalHandle = userByHandle?.handle ?? canonicalRouteHandle ?? "";

  const atLinkLimitState = resolveLinkLimitUpsellState({
    linkCount: resolvedLinkCount,
    threshold: effectiveFreeLinkLimit,
    hasUnlimitedLinks: effectiveUnlimitedLinks,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    bypassGates,
  });
  const approachingLinkState = resolveLinkLimitUpsellState({
    linkCount: resolvedLinkCount,
    threshold: effectiveFreeLinkLimit - 1,
    maxExclusive: effectiveFreeLinkLimit,
    hasUnlimitedLinks: effectiveUnlimitedLinks,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    bypassGates,
  });
  const proGateState = resolveUpsellGateState({
    requiredPlan: "pro",
    effectivePlan,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    bypassGates,
  });
  const activationNudgeState: ProfileActivationNudgeState = resolveProfileActivationNudgeState({
    isOwner,
    isSignedIn,
    userId,
    effectivePlan,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    hasUnlimitedLinks,
    linkCount: resolvedLinkCount,
    bonusLinkSlots,
    approachingLinkState,
    atLinkLimitState,
    proGateState,
    bypassGates,
  });
  const normalizedOwnerUserId = userId?.trim() ?? null;
  const scopedOwnerAnalytics =
    ownerQueryActive &&
    normalizedOwnerUserId &&
    ownerBasicAnalytics?.userId === normalizedOwnerUserId
      ? ownerBasicAnalytics
      : undefined;

  const shareNudge = usePostActivationShareNudge({
    surface: "profile",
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
    linkCount: resolvedLinkCount,
    pageViews: scopedOwnerAnalytics?.pageViews ?? null,
    linkClicks: scopedOwnerAnalytics?.linkClicks ?? null,
    triggeredByThirdLink,
    proGateState,
  });
  const { normalizedUserId, state: shareNudgeState, resetSessionShare } = shareNudge;
  const profileTractionPrompt = useProfileTractionPrompt({
    isOwner,
    isWaitingForOwnerAuth,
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
    isShareNudgeStorageHydrated: shareNudge.isStorageHydrated,
    pageViews: scopedOwnerAnalytics?.pageViews ?? null,
    linkClicks: scopedOwnerAnalytics?.linkClicks ?? null,
    linkCount: resolvedLinkCount,
  });
  const shouldLoadOwnerBasicAnalytics = Boolean(
    ownerQueryActive &&
      normalizedUserId &&
      proGateState.kind === "upsell" &&
      (resolvedLinkCount >= ACTIVATION_TARGET_LINK_COUNT ||
        (resolvedLinkCount >= 1 &&
          profileTractionPrompt.isStorageHydrated &&
          !profileTractionPrompt.isDismissed)),
  );
  const atFreeLinkLimit =
    atLinkLimitState.kind === "upsell" || atLinkLimitState.kind === "legacy_plan";

  // Track owner `< 3 -> >= 3` link crossings strictly from `dashboardLinks` (never `publicLinks`)
  // and reset cleanly across route, user, or ownership switches.
  useEffect(() => {
    if (!ownerQueryActive || !normalizedUserId || dashboardLinks === undefined) {
      if (!ownerQueryActive) {
        ownerLinkCountRef.current = null;
        setTriggeredByThirdLink(false);
        resetSessionShare();
      }
      return;
    }

    const scopeKey = `${normalizedUserId}:${canonicalRouteHandle ?? ""}`;
    const nextCount = dashboardLinks.length;
    const prev = ownerLinkCountRef.current;

    if (!prev || prev.scopeKey !== scopeKey) {
      ownerLinkCountRef.current = { scopeKey, count: nextCount };
      setTriggeredByThirdLink(false);
      resetSessionShare();
      return;
    }

    ownerLinkCountRef.current = { scopeKey, count: nextCount };
    if (prev.count < ACTIVATION_TARGET_LINK_COUNT && nextCount >= ACTIVATION_TARGET_LINK_COUNT) {
      setTriggeredByThirdLink(true);
    } else if (nextCount < ACTIVATION_TARGET_LINK_COUNT) {
      setTriggeredByThirdLink(false);
      resetSessionShare();
    }
  }, [ownerQueryActive, normalizedUserId, canonicalRouteHandle, dashboardLinks, resetSessionShare]);

  const handleSelectStarterTemplate = useCallback((template: LinkTemplate) => {
    setPrefillRequest({
      template,
      entryMethod: "starter_nudge",
      nonce: ++prefillNonceRef.current,
    });
  }, []);

  const handleLinkSubmitting = useCallback((submission: PendingActivationLinkSubmission) => {
    pendingLinkSubmissionRef.current = submission;
  }, []);

  const handleLinkSubmitSettled = useCallback((nonce: number, succeeded: boolean) => {
    const pending = pendingLinkSubmissionRef.current;
    if (pending?.nonce !== nonce) return;
    const crossedThirdLink =
      succeeded &&
      pending.previousLinkCount < ACTIVATION_TARGET_LINK_COUNT &&
      pending.previousLinkCount + 1 >= ACTIVATION_TARGET_LINK_COUNT;
    if (crossedThirdLink) {
      setTriggeredByThirdLink(true);
    }
    pendingLinkSubmissionRef.current = null;
  }, []);

  const handleDismissShareNudge = useCallback(() => {
    setTriggeredByThirdLink(false);
    shareNudge.dismiss(() =>
      atFreeLinkLimit && limitBannerRef.current
        ? limitBannerRef.current
        : addLinkContainerRef.current,
    );
  }, [atFreeLinkLimit, shareNudge]);

  const handleDismissProfileTractionPrompt = useCallback(() => {
    profileTractionPrompt.dismiss(() =>
      atFreeLinkLimit && limitBannerRef.current
        ? limitBannerRef.current
        : addLinkContainerRef.current,
    );
  }, [atFreeLinkLimit, profileTractionPrompt]);

  const handleJumpToAddLink = useCallback((e?: React.MouseEvent<HTMLAnchorElement>) => {
    const target = addLinkContainerRef.current;
    if (!target) return;
    e?.preventDefault();
    const reducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    target.focus({ preventScroll: true });
  }, []);

  // Synchronize activation link milestones ahead of LimitBanner's IntersectionObserver so
  // `three_links_added` strictly precedes `upsell_viewed` (`limit_banner_links`) in PostHog.
  useIsomorphicLayoutEffect(() => {
    const pending = pendingLinkSubmissionRef.current;
    if (!pending || !isOwner || links === undefined) return;
    if (links.length <= pending.previousLinkCount) return;

    const crossedMilestones = resolveLinkActivationMilestones({
      previousLinkCount: pending.previousLinkCount,
      nextLinkCount: links.length,
    });
    if (crossedMilestones.includes(ACTIVATION_EVENTS.threeLinksAdded)) {
      setTriggeredByThirdLink(true);
    }

    pendingLinkSubmissionRef.current = null;
    trackActivationLinkMilestone({
      userId,
      isSignedIn,
      effectivePlan,
      isPlanLoaded,
      isLegacyPlanChecked,
      activeLegacyPlan,
      hasUnlimitedLinks,
      previousLinkCount: pending.previousLinkCount,
      nextLinkCount: links.length,
      bonusLinksEarned: bonusLinkSlots,
      entryMethod: pending.entryMethod,
      templateId: pending.templateId,
      surface: "profile_add_link",
    });
  }, [
    isOwner,
    links,
    userId,
    isSignedIn,
    effectivePlan,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    hasUnlimitedLinks,
    bonusLinkSlots,
  ]);

  // One-shot scroll/focus when arriving at `/[handle]#add-link` (e.g. from /onboarding or dashboard)
  useEffect(() => {
    if (
      hasHandledAddLinkHashRef.current ||
      !isOwner ||
      isWaitingForOwnerAuth ||
      links === undefined ||
      typeof window === "undefined"
    ) {
      return;
    }
    if (window.location.hash !== "#add-link") return;
    hasHandledAddLinkHashRef.current = true;
    const target = addLinkContainerRef.current;
    if (!target) return;
    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    const active = document.activeElement;
    if (!active || active === document.body) {
      target.focus({ preventScroll: true });
    }
  }, [isOwner, isWaitingForOwnerAuth, links]);

  const approachingLinksRef = useUpsellImpression<HTMLDivElement>(
    Boolean(
      isOwner &&
        !isWaitingForOwnerAuth &&
        links !== undefined &&
        shouldTrackUpsellImpression(approachingLinkState),
    ),
    LIMIT_UPSELL_SOURCES.profileLinksApproaching,
    "pro",
    effectivePlan,
    isSignedIn,
  );

  const shareNudgeWillActivate =
    effectiveFreeLinkLimit === ACTIVATION_TARGET_LINK_COUNT &&
    (shareNudgeState.kind === "active" ||
      (resolvedLinkCount >= ACTIVATION_TARGET_LINK_COUNT &&
        resolvePostActivationShareNudgeState({
          surface: "profile",
          isOwner,
          isSignedIn,
          userId: normalizedUserId,
          effectivePlan,
          isPlanLoaded,
          isLegacyPlanChecked,
          activeLegacyPlan,
          hasUnlimitedLinks,
          bypassGates,
          handle: canonicalHandle,
          linkCount: resolvedLinkCount,
          pageViews: scopedOwnerAnalytics?.pageViews ?? null,
          linkClicks: scopedOwnerAnalytics?.linkClicks ?? null,
          triggeredByThirdLink: true,
          isStorageHydrated: shareNudge.isStorageHydrated,
          isDismissed: shareNudge.isDismissed,
          hasSharedPrior: shareNudge.hasSharedPrior,
          sharedInSession: shareNudge.sharedInSession,
          proGateState,
        }).kind === "active"));

  // Move keyboard focus smoothly to the post-activation share nudge when a live 3rd-link crossing opens it
  useEffect(() => {
    const isNowActive = shareNudgeState.kind === "active";
    const wasActive = prevShareNudgeActiveRef.current;
    prevShareNudgeActiveRef.current = isNowActive;
    if (!wasActive && isNowActive && triggeredByThirdLink && shareNudgeRef.current) {
      const reducedMotion =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      shareNudgeRef.current.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
      shareNudgeRef.current.focus({ preventScroll: true });
    }
  }, [shareNudgeState.kind, triggeredByThirdLink]);

  // Manage keyboard focus cleanly when crossing `effectiveFreeLinkLimit` in either direction
  useEffect(() => {
    if (!isOwner || !isPlanLoaded || !isLegacyPlanChecked || effectiveUnlimitedLinks || !links)
      return;
    const isNowAtLimit = links.length >= effectiveFreeLinkLimit;
    const wasAtLimit = prevAtFreeLinkLimitRef.current;
    const prevLimit = prevEffectiveFreeLinkLimitRef.current;
    prevAtFreeLinkLimitRef.current = isNowAtLimit;
    prevEffectiveFreeLinkLimitRef.current = effectiveFreeLinkLimit;

    if (wasAtLimit === false && isNowAtLimit) {
      if (!shareNudgeWillActivate) {
        limitBannerRef.current?.focus();
      }
      return;
    }

    if (wasAtLimit === true && !isNowAtLimit) {
      const unlockedViaBonus = prevLimit !== null && effectiveFreeLinkLimit > prevLimit;
      const announcement = unlockedViaBonus
        ? `Bonus link slot unlocked. You can now add up to ${effectiveFreeLinkLimit} links.`
        : "Link slot available. You can now add another link.";
      setLimitUnlockAnnouncement("");
      requestAnimationFrame(() => setLimitUnlockAnnouncement(announcement));
      const active = document.activeElement;
      const focusWasInBannerOrLost =
        !active ||
        active === document.body ||
        (limitBannerRef.current !== null && limitBannerRef.current.contains(active));
      if (focusWasInBannerOrLost) {
        addLinkContainerRef.current?.focus();
      }
    }
  }, [
    isOwner,
    isPlanLoaded,
    isLegacyPlanChecked,
    effectiveUnlimitedLinks,
    links,
    effectiveFreeLinkLimit,
    shareNudgeWillActivate,
  ]);

  // Track page view (only once, only for confirmed non-owners)
  useEffect(() => {
    if (
      canonicalRouteHandle &&
      userByHandle &&
      authLoaded &&
      !isPotentialOwner &&
      !isOwner &&
      (!isAuthenticated || currentUserProfile !== undefined) &&
      !hasTrackedPageView.current
    ) {
      hasTrackedPageView.current = true;
      trackEvent({
        userId: userByHandle.userId,
        eventType: "page_view",
        eventData: {
          referrer: typeof window !== "undefined" ? document.referrer : undefined,
          userAgent: typeof window !== "undefined" ? navigator.userAgent : undefined,
        },
      }).catch((err) => console.error("Failed to track page view:", err));
      trackPageView(`/${canonicalRouteHandle}`);
    }
  }, [
    canonicalRouteHandle,
    userByHandle,
    authLoaded,
    isPotentialOwner,
    isOwner,
    isAuthenticated,
    currentUserProfile,
    trackEvent,
  ]);

  // Preserve `dark` class alongside validated theme-* class and clean up on unmount
  const rawTheme = userByHandle?.theme?.toLowerCase() || "mocha";
  const themeClass = VALID_THEME_CLASSES.has(rawTheme) ? rawTheme : "mocha";

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("dark");
    for (const cls of Array.from(root.classList)) {
      if (cls.startsWith("theme-")) {
        root.classList.remove(cls);
      }
    }
    const nextClass = `theme-${themeClass}`;
    root.classList.add(nextClass);
    return () => {
      root.classList.remove(nextClass);
    };
  }, [themeClass]);

  // Load Google Font for branding
  useEffect(() => {
    if (branding?.fontFamily && branding.fontFamily !== "Inter") {
      const fontName = branding.fontFamily.replace(/ /g, "+");
      const linkId = "brand-google-font";
      if (!document.getElementById(linkId)) {
        const link = document.createElement("link");
        link.id = linkId;
        link.rel = "stylesheet";
        link.href = `https://fonts.googleapis.com/css2?family=${fontName}:wght@400;500;600;700&display=swap`;
        document.head.appendChild(link);
      }
    }
  }, [branding?.fontFamily]);

  if (!canonicalRouteHandle) {
    return <UnclaimedHandleCard routeState={routeHandleState} />;
  }

  if (userByHandle === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="text-center space-y-4 min-w-0 max-w-full">
          <h1 className="text-2xl font-black handle-heading min-w-0 [overflow-wrap:anywhere]">
            @{canonicalRouteHandle}
          </h1>
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  if (!userByHandle) {
    return <UnclaimedHandleCard routeState={routeHandleState} />;
  }

  if (isWaitingForOwnerAuth || links === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div role="status" aria-live="polite" className="text-center space-y-4 min-w-0 max-w-full">
          <h1 className="text-2xl font-black handle-heading min-w-0 [overflow-wrap:anywhere]">
            @{canonicalRouteHandle}
          </h1>
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  const linkToEdit = editingLink ? links.find((l) => l._id === editingLink) : null;
  const profileOwnerHasBooking = hasPlanAccess(
    normalizePlanTier(userByHandle.subscriptionPlan),
    "pro",
  );

  const viralBannerConfig = resolveProfileViralBannerConfig({
    isOwner,
    authLoaded,
    isSignedIn,
    userId: userByHandle.userId,
    handle: userByHandle.handle,
    subscriptionPlan: userByHandle.subscriptionPlan,
  });

  // Build branding styles
  const brandingStyle: React.CSSProperties = {};
  if (branding?.fontFamily) {
    brandingStyle.fontFamily = `"${branding.fontFamily}", sans-serif`;
  }
  if (branding?.backgroundType && branding?.backgroundColor && !isOwner) {
    if (branding.backgroundType === "gradient") {
      brandingStyle.background = branding.backgroundColor;
    } else {
      brandingStyle.backgroundColor = branding.backgroundColor;
    }
  }
  if (branding?.backgroundImageUrl && branding?.backgroundType === "image" && !isOwner) {
    brandingStyle.backgroundImage = `url(${branding.backgroundImageUrl})`;
    brandingStyle.backgroundSize = "cover";
    brandingStyle.backgroundPosition = "center";
  }

  const getButtonClasses = () => {
    switch (branding?.buttonStyle) {
      case "pill":
        return "rounded-full";
      case "square":
        return "rounded-none";
      case "outline":
        return "rounded-lg border-2 bg-transparent";
      default:
        return "rounded-lg";
    }
  };

  const getButtonStyle = (): React.CSSProperties => {
    if (!branding?.brandColor) return {};
    if (branding.buttonStyle === "outline") {
      return {
        borderColor: branding.brandColor,
        color: branding.brandColor,
        backgroundColor: "transparent",
      };
    }
    return { backgroundColor: branding.brandColor, color: "#fff" };
  };

  const upsellBasicAnalytics =
    proGateState.kind === "upsell" &&
    scopedOwnerAnalytics &&
    (resolvedLinkCount >= ACTIVATION_TARGET_LINK_COUNT ||
      scopedOwnerAnalytics.pageViews > 0 ||
      scopedOwnerAnalytics.linkClicks > 0)
      ? scopedOwnerAnalytics
      : undefined;

  return (
    <div className="flex min-h-screen flex-col w-full" style={brandingStyle}>
      {shouldLoadOwnerBasicAnalytics && normalizedUserId && (
        <OwnerBasicAnalyticsLoader userId={normalizedUserId} onChange={setOwnerBasicAnalytics} />
      )}
      <div className="w-full h-64 bg-muted relative overflow-hidden">
        {userByHandle.coverUrl ? (
          <Image
            src={userByHandle.coverUrl}
            alt="Cover"
            className="w-full h-full object-cover"
            width={1920}
            height={256}
          />
        ) : (
          <div
            className="w-full h-full bg-linear-to-r from-primary/20 via-card to-secondary/20"
            aria-hidden="true"
          />
        )}
        {isOwner && <CoverUpload />}
      </div>

      {/* Main Content */}
      <Container size="boxed">
        {/* Profile Picture + Handle/Bio Section - Overlapping the banner */}
        <div className="relative -mt-32 mb-12">
          <div className="flex flex-col md:flex-row items-center md:items-center gap-6">
            {/* Profile Picture */}
            <div className="shrink-0">
              {isOwner ? (
                <AvatarUpload />
              ) : (
                userByHandle.avatarUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={userByHandle.avatarUrl}
                    alt="Profile"
                    className="w-64 h-64 rounded-full object-cover border-4 border-background shadow-lg bg-background"
                  />
                )
              )}
            </div>
            {/* Handle and Bio - Positioned to the right, vertically centered */}
            <div className="flex-1 min-w-0 space-y-1">
              <h1 className="text-2xl font-black handle-heading min-w-0 [overflow-wrap:anywhere]">
                @{canonicalHandle}
              </h1>
              {isOwner ? (
                <BioForm />
              ) : (
                userByHandle.bio && (
                  <p className="text-base text-muted-foreground">{userByHandle.bio}</p>
                )
              )}
            </div>
          </div>
        </div>

        {/* Mobile-only activation jump strip above the stacked sidebar for new Free owners */}
        {isOwner && activationNudgeState.kind !== "hidden" && (
          <div className="mb-6 lg:hidden">
            <div className="flex items-center justify-between gap-3 rounded-lg border border-primary/40 bg-card text-card-foreground px-4 py-3 text-sm">
              <div className="flex items-center gap-2 min-w-0">
                <PiSparkleLight
                  className="h-4 w-4 text-primary shrink-0"
                  aria-hidden="true"
                  focusable="false"
                />
                <span className="truncate font-medium">
                  {activationNudgeState.linkCount} of {activationNudgeState.targetLinks} links added
                </span>
              </div>
              <a
                href="#add-link"
                onClick={handleJumpToAddLink}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <span>Add a link</span>
                <PiArrowDownLight className="h-3.5 w-3.5" aria-hidden="true" focusable="false" />
              </a>
            </div>
          </div>
        )}

        {/* Two Column Layout */}
        <div className="grid lg:grid-cols-12 gap-8 pb-12">
          {/* Left Column - Settings (Owner) or Sidebar (Public) */}
          {isOwner ? (
            <div className="lg:col-span-3 min-w-0 space-y-6">
              <FeatureGate
                title="Social Proof"
                description="Manage your ratings and reviews."
                requiredPlan="pro"
                source="profile_social_proof"
                icon={PiStarLight}
                compact
                headingLevel="h2"
                effectivePlan={effectivePlan}
                isPlanLoaded={isPlanLoaded}
                activeLegacyPlan={activeLegacyPlan}
                isLegacyPlanChecked={isLegacyPlanChecked}
                contextSlot={(gateState, resolvedPlan) => (
                  <SocialProofProPreview
                    surface="profile"
                    compact
                    currentPlan={resolvedPlan}
                    isLegacyPlan={gateState.kind === "legacy_plan"}
                    legacyPlan={gateState.kind === "legacy_plan" ? gateState.legacyPlan : null}
                    trackingEnabled={shouldTrackUpsellImpression(gateState)}
                  />
                )}
              >
                <SocialProofWidget />
              </FeatureGate>

              <SectionManager />
              <ThemeSelector />
              <BrandSettings />
              <CustomDomainCard
                handle={canonicalHandle}
                source={LIMIT_UPSELL_SOURCES.profileCustomDomain}
                surface="profile"
                compact
                headingLevel="h2"
                effectivePlan={effectivePlan}
                isPlanLoaded={isPlanLoaded}
                activeLegacyPlan={activeLegacyPlan}
                isLegacyPlanChecked={isLegacyPlanChecked}
              />
              <PlanInfo
                handle={canonicalHandle}
                effectivePlan={effectivePlan}
                isPlanLoaded={isPlanLoaded}
                activeLegacyPlan={activeLegacyPlan}
                isLegacyPlanChecked={isLegacyPlanChecked}
              />
            </div>
          ) : (
            <div className="lg:col-span-3 min-w-0 space-y-6">
              <RecommendationsWidget userId={userByHandle.userId} handle={canonicalHandle} />
              <ReferralsWidget userId={userByHandle.userId} handle={canonicalHandle} />
            </div>
          )}

          {/* Right Column - Profile Content */}
          <div className="lg:col-span-9 min-w-0">
            <div className="space-y-6">
              {isOwner && (
                <div
                  id="add-link"
                  ref={addLinkContainerRef}
                  role="region"
                  aria-label="Manage links"
                  tabIndex={-1}
                  className="scroll-mt-24 space-y-4 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-lg"
                >
                  <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
                    {limitUnlockAnnouncement}
                  </span>
                  {/* Post-Activation Share Nudge (shown once after 3rd link is added) */}
                  {shareNudgeState.kind === "active" && (
                    <PostActivationShareNudge
                      state={shareNudgeState}
                      userId={normalizedUserId}
                      currentPlan={effectivePlan}
                      isSignedIn={isSignedIn}
                      isPlanLoaded={isPlanLoaded}
                      isLegacyPlanChecked={isLegacyPlanChecked}
                      activeLegacyPlan={activeLegacyPlan}
                      analyticsTargetId="analytics"
                      bookingsTargetId="bookings"
                      dashboardHref={`/${shareNudgeState.handle}/dashboard`}
                      sharedInSession={shareNudge.sharedInSession}
                      onDismiss={handleDismissShareNudge}
                      onShared={shareNudge.markSharedInSession}
                      containerRef={shareNudgeRef}
                    />
                  )}
                  {/* Add Link Form */}
                  {!atFreeLinkLimit && (
                    <AddLinkForm
                      currentLinkCount={links.length}
                      effectivePlan={effectivePlan}
                      bonusLinkSlots={bonusLinkSlots}
                      hasUnlimitedLinks={hasUnlimitedLinks}
                      isSignedIn={isSignedIn}
                      isPlanLoaded={isPlanLoaded}
                      activeLegacyPlan={activeLegacyPlan}
                      isLegacyPlanChecked={isLegacyPlanChecked}
                      prefillRequest={prefillRequest}
                      onLinkSubmitting={handleLinkSubmitting}
                      onLinkSubmitSettled={handleLinkSubmitSettled}
                    />
                  )}

                  {/* Next-step activation prompt (1-2 links, strictly non-overlapping with limit banners) */}
                  {activationNudgeState.kind === "next_step" && (
                    <ProfileActivationNudge
                      state={activationNudgeState}
                      existingLinks={links}
                      onSelectStarterTemplate={handleSelectStarterTemplate}
                      hideProFeatureLinks={profileTractionPrompt.state.kind === "active"}
                    />
                  )}

                  {/* Owner-only contextual traction prompt (Free owners with >=5 views or >=1 click) */}
                  {profileTractionPrompt.state.kind === "active" && (
                    <ProfileTractionPrompt
                      state={profileTractionPrompt.state}
                      userId={normalizedUserId}
                      isSignedIn={isSignedIn}
                      effectivePlan={effectivePlan}
                      isPlanLoaded={isPlanLoaded}
                      isLegacyPlanChecked={isLegacyPlanChecked}
                      activeLegacyPlan={activeLegacyPlan}
                      hasUnlimitedLinks={hasUnlimitedLinks}
                      bookingsTargetId="bookings"
                      analyticsTargetId="analytics"
                      onDismiss={handleDismissProfileTractionPrompt}
                    />
                  )}

                  {/* Approaching Limit Nudge (N-1 of N free links used) */}
                  {(approachingLinkState.kind === "upsell" ||
                    approachingLinkState.kind === "legacy_plan") && (
                    <div
                      ref={approachingLinksRef}
                      role="region"
                      aria-label={
                        approachingLinkState.kind === "legacy_plan"
                          ? "Link limit notice"
                          : "Free link limit notice"
                      }
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/40 bg-card px-4 py-3 text-sm"
                    >
                      <p className="text-foreground">
                        <strong>
                          {links.length} of {effectiveFreeLinkLimit}{" "}
                          {approachingLinkState.kind === "legacy_plan" ? "links" : "free links"}{" "}
                          used.
                        </strong>{" "}
                        <span className="text-muted-foreground">
                          {approachingLinkState.kind === "legacy_plan"
                            ? "Your account has an active legacy subscription — contact billing support before changing plans."
                            : `Unlimited links start on Premium (${PLAN_CATALOG.premium.price.annual}), or go Pro (${PLAN_CATALOG.pro.price.annual} annual) for bookings & analytics.`}
                        </span>
                      </p>
                      <UpgradeActionGroup
                        state={approachingLinkState}
                        planKey="pro"
                        source={LIMIT_UPSELL_SOURCES.profileLinksApproaching}
                        currentPlan={effectivePlan}
                        size="sm"
                        containerClassName="flex flex-wrap items-center gap-2"
                        upgradeLabel={`Upgrade to Pro (${PLAN_CATALOG.pro.price.annual})`}
                        upgradeAriaLabel={`Upgrade to Pro (${PLAN_CATALOG.pro.price.annual}) for unlimited links`}
                        compareAriaLabel="Compare Plans for unlimited links"
                      />
                    </div>
                  )}

                  {/* Hard Link Limit Banner */}
                  {atFreeLinkLimit && (
                    <LimitBanner
                      headingLevel="h2"
                      linkCount={links.length}
                      freeLinkLimit={effectiveFreeLinkLimit}
                      bonusLinkSlots={bonusLinkSlots}
                      remainingBonusLinkSlots={remainingBonusLinkSlots}
                      handle={canonicalHandle}
                      currentPlan={effectivePlan}
                      isPlanLoaded={isPlanLoaded}
                      activeLegacyPlan={activeLegacyPlan}
                      isLegacyPlanChecked={isLegacyPlanChecked}
                      bannerRef={limitBannerRef}
                    />
                  )}
                </div>
              )}

              {/* Links List */}
              {links.length === 0 ? (
                isOwner && activationNudgeState.kind === "empty" ? (
                  <ProfileActivationNudge
                    state={activationNudgeState}
                    existingLinks={links}
                    onSelectStarterTemplate={handleSelectStarterTemplate}
                  />
                ) : (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">
                      {isOwner
                        ? "Add your first link to get started!"
                        : "This user hasn't added any links yet."}
                    </p>
                  </div>
                )
              ) : isOwner ? (
                <SortableLinks
                  links={links}
                  handle={canonicalHandle}
                  onEdit={(id) => setEditingLink(id)}
                />
              ) : (
                <div className="space-y-4">
                  {/* Render links grouped by section */}
                  {sections?.map((section) => {
                    const sectionLinks = links.filter((l) => l.sectionId === section._id);
                    if (sectionLinks.length === 0) return null;
                    return (
                      <CollapsibleSection
                        key={section._id}
                        title={section.name}
                        icon={section.icon}
                        description={section.description}
                      >
                        <div className="space-y-3">
                          {sectionLinks.map((link) =>
                            branding?.brandColor ? (
                              <BrandedLink
                                key={link._id}
                                link={link}
                                handle={canonicalHandle}
                                brandColor={branding.brandColor}
                                buttonStyle={branding.buttonStyle}
                                buttonClasses={getButtonClasses()}
                                buttonStyleObj={getButtonStyle()}
                              />
                            ) : (
                              <LinkItem
                                key={link._id}
                                link={link}
                                handle={canonicalHandle}
                                isOwner={false}
                                onEdit={() => {}}
                              />
                            ),
                          )}
                        </div>
                      </CollapsibleSection>
                    );
                  })}
                  {/* Uncategorized links */}
                  {links
                    .filter((l) => !l.sectionId)
                    .map((link) =>
                      branding?.brandColor ? (
                        <BrandedLink
                          key={link._id}
                          link={link}
                          handle={canonicalHandle}
                          brandColor={branding.brandColor}
                          buttonStyle={branding.buttonStyle}
                          buttonClasses={getButtonClasses()}
                          buttonStyleObj={getButtonStyle()}
                        />
                      ) : (
                        <LinkItem
                          key={link._id}
                          link={link}
                          handle={canonicalHandle}
                          isOwner={false}
                          onEdit={() => {}}
                        />
                      ),
                    )}
                </div>
              )}

              {/* Posts Section - Visible to everyone, but only ProMax owners can create */}
              {isOwner && (
                <FeatureGate
                  title="Rich Media Posts"
                  description="Create engaging posts on your page"
                  requiredPlan="promax"
                  source="profile_rich_posts"
                  icon={PiShootingStarLight}
                  headingLevel="h2"
                  effectivePlan={effectivePlan}
                  isPlanLoaded={isPlanLoaded}
                  activeLegacyPlan={activeLegacyPlan}
                  isLegacyPlanChecked={isLegacyPlanChecked}
                >
                  <AddPostForm />
                </FeatureGate>
              )}

              {/* Posts list - strictly passes userId so profile pages never subscribe to getAllPosts */}
              <PostsList
                userId={userByHandle.userId}
                currentUserId={currentUser?.id}
                effectivePlan={effectivePlan}
                isPlanLoaded={isPlanLoaded}
              />

              {/* Booking Widget - Only show to visitors when profile owner has Pro/ProMax */}
              {!isOwner && profileOwnerHasBooking && (
                <PublicBookingWidget userId={userByHandle.userId} />
              )}
            </div>
          </div>
        </div>
      </Container>

      {/* Owner-only sections */}
      {isOwner && (
        <Container size="boxed">
          {/* Booking Section */}
          <div
            id="bookings"
            tabIndex={-1}
            className="py-4 scroll-mt-24 rounded-lg focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <FeatureGate
              requiredPlan="pro"
              source={LIMIT_UPSELL_SOURCES.profileBooking}
              title="Booking Form"
              description="Let visitors book time with you seamlessly"
              icon={PiCalendarLight}
              headingLevel="h2"
              effectivePlan={effectivePlan}
              isPlanLoaded={isPlanLoaded}
              activeLegacyPlan={activeLegacyPlan}
              isLegacyPlanChecked={isLegacyPlanChecked}
              contextSlot={(gateState, resolvedPlan) => (
                <div className="space-y-3 min-w-0">
                  {upsellBasicAnalytics ? (
                    <LiveTrafficContext
                      pageViews={upsellBasicAnalytics.pageViews}
                      linkClicks={upsellBasicAnalytics.linkClicks}
                      compact
                    />
                  ) : null}
                  <BookingProPreview
                    surface="profile"
                    handle={canonicalHandle}
                    currentPlan={resolvedPlan}
                    isLegacyPlan={gateState.kind === "legacy_plan"}
                    legacyPlan={gateState.kind === "legacy_plan" ? gateState.legacyPlan : null}
                    trackingEnabled={shouldTrackUpsellImpression(gateState)}
                  />
                </div>
              )}
            >
              <BookingSection
                effectivePlan={effectivePlan}
                isPlanLoaded={isPlanLoaded}
                activeLegacyPlan={activeLegacyPlan}
                isLegacyPlanChecked={isLegacyPlanChecked}
                convexSubscriptionPlan={convexSubscriptionPlan}
                hasAuthoritativeSnapshot={hasAuthoritativeSnapshot}
              />
            </FeatureGate>
          </div>

          {/* Referrals Tables */}
          <div className="py-4">
            <FeatureGate
              requiredPlan="pro"
              source="profile_referrals"
              title="Referrals"
              description="Track and manage your professional referrals"
              icon={PiPaperPlaneTiltLight}
              headingLevel="h2"
              effectivePlan={effectivePlan}
              isPlanLoaded={isPlanLoaded}
              activeLegacyPlan={activeLegacyPlan}
              isLegacyPlanChecked={isLegacyPlanChecked}
            >
              <ReferralsTables />
            </FeatureGate>
          </div>

          {/* Message Threads */}
          <div id="messages" tabIndex={-1} className="py-4 scroll-mt-24">
            <FeatureGate
              requiredPlan="pro"
              source="profile_messages"
              title="Messages"
              description="Engage with your visitors in real-time"
              icon={PiChatCircleLight}
              headingLevel="h2"
              effectivePlan={effectivePlan}
              isPlanLoaded={isPlanLoaded}
              activeLegacyPlan={activeLegacyPlan}
              isLegacyPlanChecked={isLegacyPlanChecked}
              contextSlot={(gateState, resolvedPlan) => (
                <MessagingProPreview
                  surface="profile"
                  handle={canonicalHandle}
                  currentPlan={resolvedPlan}
                  isLegacyPlan={gateState.kind === "legacy_plan"}
                  legacyPlan={gateState.kind === "legacy_plan" ? gateState.legacyPlan : null}
                  trackingEnabled={shouldTrackUpsellImpression(gateState)}
                />
              )}
            >
              <MessageThreads />
            </FeatureGate>
          </div>

          {/* Pro Features Section (inner Analytics & Notifications gates are directly reachable) */}
          <div className="py-4">
            <ProFeatures
              effectivePlan={effectivePlan}
              isPlanLoaded={isPlanLoaded}
              activeLegacyPlan={activeLegacyPlan}
              isLegacyPlanChecked={isLegacyPlanChecked}
              basicAnalytics={upsellBasicAnalytics}
            />
          </div>

          {/* ProMax Features Section (inner Payments, Commissions & Badges gates are directly reachable) */}
          <div className="py-4">
            <ProMaxFeatures
              effectivePlan={effectivePlan}
              isPlanLoaded={isPlanLoaded}
              activeLegacyPlan={activeLegacyPlan}
              isLegacyPlanChecked={isLegacyPlanChecked}
            />
          </div>
        </Container>
      )}

      {/* Public profile viral invite CTA (signed-out visitors on real profiles only) */}
      {viralBannerConfig && (
        <SignedOut>
          <Container size="boxed" className="pb-24 sm:pb-20">
            <aside
              aria-label="Create your own GetAt.Me page"
              className="rounded-xl border border-foreground/30 bg-card text-card-foreground px-4 py-4 sm:px-5 sm:py-5 shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="flex items-start sm:items-center gap-2.5 text-sm text-card-foreground min-w-0">
                  <PiGiftLight
                    className="mt-0.5 sm:mt-0 h-5 w-5 shrink-0 text-card-foreground"
                    aria-hidden="true"
                    focusable="false"
                  />
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    Build your own free <strong>GetAt.Me</strong> page via{" "}
                    <strong>@{viralBannerConfig.ownerHandle}</strong>{" "}
                    {viralBannerConfig.rewardLeadText}
                    <strong>+1 bonus link slot</strong>.
                  </span>
                </p>
                <Link
                  href={viralBannerConfig.exploreHref}
                  rel="nofollow"
                  prefetch={false}
                  onClick={() => {
                    clearPendingHandle();
                    persistReferralHandle(viralBannerConfig.ownerHandle);
                    trackProfileViralClaimSubmitted({
                      surface: "profile_viral_banner_direct",
                      hasRef: true,
                    });
                  }}
                  className="inline-flex min-h-11 w-full sm:w-auto shrink-0 items-center justify-center rounded-md border border-foreground/60 bg-background px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  Explore GetAt.Me
                </Link>
              </div>
              <ProfileViralClaimBannerForm ownerHandle={viralBannerConfig.ownerHandle} />
            </aside>
          </Container>
        </SignedOut>
      )}

      {/* Edit Link Modal */}
      {linkToEdit && <EditLinkForm link={linkToEdit} onClose={() => setEditingLink(null)} />}

      {/* Live Chat Widget - Floating */}
      {!isOwner && (
        <LiveChatWidget profileUserId={userByHandle.userId} profileHandle={canonicalHandle} />
      )}

      {/* Share Button - Floating (offset to bottom-left for visitors so it never overlaps LiveChatWidget) */}
      <ShareButton
        handle={canonicalHandle}
        brandColor={userByHandle.brandColor}
        position={isOwner ? "bottom-right" : "bottom-left"}
        surface="profile_share_modal"
        currentPlan={effectivePlan}
        isSignedIn={isSignedIn}
        isOwner={isOwner}
        userId={isSignedIn ? normalizedUserId : null}
        isPlanLoaded={isPlanLoaded}
        isLegacyPlanChecked={isLegacyPlanChecked}
        activeLegacyPlan={activeLegacyPlan}
        linkCount={resolvedLinkCount}
        pageViews={isOwner ? scopedOwnerAnalytics?.pageViews : undefined}
        linkClicks={isOwner ? scopedOwnerAnalytics?.linkClicks : undefined}
        onOwnerShared={shareNudge.markOwnerModalShared}
      />
    </div>
  );
}
