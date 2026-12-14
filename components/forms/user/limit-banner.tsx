"use client";

import { useCallback, useId, useState } from "react";
import { PiCheckLight, PiCopyLight, PiGiftLight } from "react-icons/pi";
import { UpgradeActionGroup } from "@/components/billing/upgrade-action-group";
import { Button } from "@/components/ui/button";
import { useResolvedEffectivePlan } from "@/hooks/use-effective-plan";
import { useUpsellImpression } from "@/hooks/use-upsell-impression";
import { trackReferralLinkCopied } from "@/lib/analytics";
import { copyTextPreservingFocus } from "@/lib/clipboard";
import {
  MAX_REFERRAL_BONUS_LINKS,
  buildInviteUrl,
  normalizeReferralHandle,
} from "@/lib/invite-referrals";
import {
  LIMIT_UPSELL_SOURCES,
  resolveLegacyUpgradeActionState,
  shouldTrackUpsellImpression,
} from "@/lib/limit-upsell";
import { FREE_LINK_LIMIT, PLAN_CATALOG, formatPlanPriceSummary, type PlanTier } from "@/lib/plans";

interface LimitBannerProps {
  headingLevel?: "h2" | "h3";
  linkCount?: number;
  freeLinkLimit?: number;
  bonusLinkSlots?: number;
  remainingBonusLinkSlots?: number;
  handle?: string;
  currentPlan?: PlanTier;
  isPlanLoaded?: boolean;
  activeLegacyPlan?: string | null;
  isLegacyPlanChecked?: boolean;
  bannerRef?: React.Ref<HTMLDivElement>;
}

function assignForwardRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref && "current" in ref) {
    (ref as React.MutableRefObject<T | null>).current = value;
  }
}

function LimitBannerCopy({
  headingId,
  headingLevel,
  isLegacyPlan,
  linkCount,
  freeLinkLimit,
}: {
  headingId: string;
  headingLevel: "h2" | "h3";
  isLegacyPlan: boolean;
  linkCount: number;
  freeLinkLimit: number;
}) {
  const HeadingTag = headingLevel;
  const premiumPlan = PLAN_CATALOG.premium;

  return (
    <div className="space-y-2.5">
      <HeadingTag id={headingId} className="text-lg font-bold text-card-foreground">
        {isLegacyPlan ? "Link limit reached" : "Free link limit reached"} ({linkCount} of{" "}
        {freeLinkLimit} links used)
      </HeadingTag>
      {isLegacyPlan ? (
        <p className="text-sm text-muted-foreground">
          Your account has an active legacy subscription. Contact billing support to move to an
          unlimited-links plan cleanly.
        </p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Upgrade to <strong>Pro</strong> ({formatPlanPriceSummary("pro")}) to unlock unlimited
            links immediately plus bookings, detailed 30-day analytics, custom domain setup, client
            referrals, social proof, and live messaging.
          </p>
          <p className="text-xs text-muted-foreground">
            Just need unlimited links? <strong>Premium</strong> starts at {premiumPlan.price.annual}{" "}
            billed annually ({premiumPlan.price.month} monthly) on our comparison page.
          </p>
        </>
      )}
    </div>
  );
}

function LimitBannerInviteStrip({
  remainingBonusLinkSlots,
  copiedInvite,
  onCopyInvite,
}: {
  remainingBonusLinkSlots: number;
  copiedInvite: boolean;
  onCopyInvite: () => void;
}) {
  return (
    <div className="border-t border-border/60 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-card-foreground">
      <span className="flex items-center gap-1.5">
        <PiGiftLight
          className="h-4 w-4 shrink-0 text-card-foreground"
          aria-hidden="true"
          focusable="false"
        />
        <span>
          Not ready to upgrade yet? Earn +1 free link slot once a friend joins &amp; claims a handle
          ({remainingBonusLinkSlots} left).
        </span>
      </span>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onCopyInvite}
        className="h-auto min-h-8 px-2.5 py-1 text-xs text-card-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
      >
        {copiedInvite ? (
          <>
            <PiCheckLight className="h-3.5 w-3.5 mr-1.5" aria-hidden="true" focusable="false" />
            Invite link copied
          </>
        ) : (
          <>
            <PiCopyLight className="h-3.5 w-3.5 mr-1.5" aria-hidden="true" focusable="false" />
            Copy invite link
          </>
        )}
      </Button>
    </div>
  );
}

function useCopyLimitBannerInvite(
  normalizedHandle: string | null,
  currentPlan: PlanTier,
  bonusLinkSlots: number,
) {
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  const handleCopyInvite = useCallback(async () => {
    if (!normalizedHandle) return;
    const ok = await copyTextPreservingFocus(buildInviteUrl(normalizedHandle));
    setCopyStatus("");
    if (ok) {
      setCopiedInvite(true);
      requestAnimationFrame(() =>
        setCopyStatus(
          "Invite link copied. You unlock 1 bonus link slot once a friend joins and claims a handle.",
        ),
      );
      trackReferralLinkCopied({
        surface: LIMIT_UPSELL_SOURCES.limitBannerLinks,
        method: "copy",
        currentPlan,
        bonusLinksEarned: bonusLinkSlots,
      });
      window.setTimeout(() => setCopiedInvite(false), 2500);
      return;
    }
    requestAnimationFrame(() =>
      setCopyStatus("Unable to copy automatically. Copy your invite link from your dashboard."),
    );
  }, [bonusLinkSlots, currentPlan, normalizedHandle]);

  return { copiedInvite, copyStatus, handleCopyInvite };
}

export function LimitBanner({
  headingLevel = "h2",
  linkCount = FREE_LINK_LIMIT,
  freeLinkLimit = FREE_LINK_LIMIT,
  bonusLinkSlots = 0,
  remainingBonusLinkSlots = 0,
  handle,
  currentPlan: providedPlan,
  isPlanLoaded: providedLoaded,
  activeLegacyPlan: providedActiveLegacyPlan,
  isLegacyPlanChecked: providedLegacyChecked,
  bannerRef,
}: LimitBannerProps) {
  const {
    effectivePlan: currentPlan,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    isSignedIn,
  } = useResolvedEffectivePlan({
    effectivePlan: providedPlan,
    isPlanLoaded: providedLoaded,
    activeLegacyPlan: providedActiveLegacyPlan,
    isLegacyPlanChecked: providedLegacyChecked,
  });

  const headingId = useId();
  const normalizedHandle = normalizeReferralHandle(handle);
  const { copiedInvite, copyStatus, handleCopyInvite } = useCopyLimitBannerInvite(
    normalizedHandle,
    currentPlan,
    bonusLinkSlots,
  );

  const actionState = resolveLegacyUpgradeActionState({
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
  });

  const localRef = useUpsellImpression<HTMLDivElement>(
    shouldTrackUpsellImpression(actionState),
    LIMIT_UPSELL_SOURCES.limitBannerLinks,
    "pro",
    currentPlan,
    isSignedIn,
  );

  const setRefs = useCallback(
    (el: HTMLDivElement | null) => {
      localRef(el);
      assignForwardRef(bannerRef, el);
    },
    [localRef, bannerRef],
  );

  const isLegacyPlan = actionState.kind === "legacy_plan";
  const maxFreeWithInvites = FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS;
  // Hide invite strip for legacy Stripe accounts and downgraded paid accounts over the max Free cap
  const canUnlockViaInvite =
    !isLegacyPlan &&
    Boolean(normalizedHandle) &&
    remainingBonusLinkSlots > 0 &&
    linkCount < maxFreeWithInvites;

  if (actionState.kind === "loading") {
    return null;
  }

  const proPlan = PLAN_CATALOG.pro;

  return (
    <div
      ref={setRefs}
      role="region"
      aria-labelledby={headingId}
      tabIndex={-1}
      className="relative rounded-lg border border-primary/40 bg-card p-6 space-y-4 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <LimitBannerCopy
        headingId={headingId}
        headingLevel={headingLevel}
        isLegacyPlan={isLegacyPlan}
        linkCount={linkCount}
        freeLinkLimit={freeLinkLimit}
      />

      <UpgradeActionGroup
        state={actionState}
        planKey="pro"
        source={LIMIT_UPSELL_SOURCES.limitBannerLinks}
        currentPlan={currentPlan}
        containerClassName="flex flex-wrap gap-3 pt-1"
        primaryClassName="flex-1 min-w-[200px] h-auto min-h-9 py-2 whitespace-normal text-center"
        secondaryClassName="flex-1 min-w-[160px] h-auto min-h-9 py-2 whitespace-normal text-center"
        upgradeLabel={`Upgrade to Pro — ${proPlan.price.annual}`}
        upgradeAriaLabel={`Upgrade to Pro — ${proPlan.price.annual} billed annually for unlimited links`}
        compareAriaLabel="Compare Plans for unlimited links"
      />

      {canUnlockViaInvite && (
        <LimitBannerInviteStrip
          remainingBonusLinkSlots={remainingBonusLinkSlots}
          copiedInvite={copiedInvite}
          onCopyInvite={handleCopyInvite}
        />
      )}

      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {copyStatus}
      </span>
    </div>
  );
}
