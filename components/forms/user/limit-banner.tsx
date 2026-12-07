"use client";

import { useCallback, useId, useState } from "react";
import Link from "next/link";
import { PiCheckLight, PiCopyLight, PiGiftLight } from "react-icons/pi";
import { TrackedCheckoutButton } from "@/components/billing/tracked-checkout-button";
import { Button } from "@/components/ui/button";
import { useUpsellImpression } from "@/hooks/use-upsell-impression";
import { trackReferralLinkCopied } from "@/lib/analytics";
import { copyTextPreservingFocus } from "@/lib/clipboard";
import {
  MAX_REFERRAL_BONUS_LINKS,
  buildInviteUrl,
  normalizeReferralHandle,
} from "@/lib/invite-referrals";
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
  bannerRef?: React.Ref<HTMLDivElement>;
}

export function LimitBanner({
  headingLevel = "h2",
  linkCount = FREE_LINK_LIMIT,
  freeLinkLimit = FREE_LINK_LIMIT,
  bonusLinkSlots = 0,
  remainingBonusLinkSlots = 0,
  handle,
  currentPlan = "free",
  isPlanLoaded = true,
  bannerRef,
}: LimitBannerProps) {
  const headingId = useId();
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  const localRef = useUpsellImpression<HTMLDivElement>(
    isPlanLoaded,
    "limit_banner_links",
    "pro",
    currentPlan,
  );

  const setRefs = useCallback(
    (el: HTMLDivElement | null) => {
      localRef(el);
      if (typeof bannerRef === "function") {
        bannerRef(el);
      } else if (bannerRef && "current" in bannerRef) {
        (bannerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
      }
    },
    [localRef, bannerRef],
  );

  const normalizedHandle = normalizeReferralHandle(handle);
  const maxFreeWithInvites = FREE_LINK_LIMIT + MAX_REFERRAL_BONUS_LINKS;
  // Hide invite strip for downgraded paid accounts whose linkCount already exceeds the max Free cap
  const canUnlockViaInvite =
    Boolean(normalizedHandle) && remainingBonusLinkSlots > 0 && linkCount < maxFreeWithInvites;

  const handleCopyInvite = useCallback(async () => {
    if (!normalizedHandle) return;
    const url = buildInviteUrl(normalizedHandle);
    const ok = await copyTextPreservingFocus(url);
    if (ok) {
      setCopiedInvite(true);
      setCopyStatus("");
      requestAnimationFrame(() =>
        setCopyStatus(
          "Invite link copied. You unlock 1 bonus link slot once a friend joins and claims a handle.",
        ),
      );
      trackReferralLinkCopied({
        surface: "limit_banner_links",
        method: "copy",
        currentPlan,
        bonusLinksEarned: bonusLinkSlots,
      });
      window.setTimeout(() => setCopiedInvite(false), 2500);
    } else {
      setCopyStatus("");
      requestAnimationFrame(() =>
        setCopyStatus("Unable to copy automatically. Copy your invite link from your dashboard."),
      );
    }
  }, [bonusLinkSlots, currentPlan, normalizedHandle]);

  const HeadingTag = headingLevel;
  const proPlan = PLAN_CATALOG.pro;
  const premiumPlan = PLAN_CATALOG.premium;

  return (
    <div
      ref={setRefs}
      role="region"
      aria-labelledby={headingId}
      tabIndex={-1}
      className="relative rounded-lg border border-primary/40 bg-card p-6 space-y-4 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="space-y-2.5">
        <HeadingTag id={headingId} className="text-lg font-bold text-card-foreground">
          Free link limit reached ({linkCount} of {freeLinkLimit} links used)
        </HeadingTag>
        <p className="text-sm text-muted-foreground">
          Upgrade to <strong>Pro</strong> ({formatPlanPriceSummary("pro")}) to unlock unlimited
          links immediately plus bookings, detailed 30-day analytics, custom domain setup, client
          referrals, social proof, and live messaging.
        </p>
        <p className="text-xs text-muted-foreground">
          Just need unlimited links? <strong>Premium</strong> starts at {premiumPlan.price.annual}{" "}
          billed annually ({premiumPlan.price.month} monthly) on our comparison page.
        </p>
      </div>
      <div className="flex flex-wrap gap-3 pt-1">
        <TrackedCheckoutButton
          planKey="pro"
          planPeriod="annual"
          source="limit_banner_links"
          currentPlan={currentPlan}
          className="flex-1 min-w-[200px] h-auto min-h-9 py-2 whitespace-normal text-center"
          aria-label={`Upgrade to Pro — ${proPlan.price.annual} billed annually for unlimited links`}
        >
          Upgrade to Pro — {proPlan.price.annual}
        </TrackedCheckoutButton>
        <Button
          variant="outline"
          className="flex-1 min-w-[160px] h-auto min-h-9 py-2 whitespace-normal text-center"
          asChild
        >
          <Link
            href="/pricing?source=limit_banner_links"
            aria-label="Compare Plans for unlimited links"
          >
            Compare Plans
          </Link>
        </Button>
      </div>

      {/* Subordinate tertiary invite strip — contrasts earned slot vs instant Pro unlock */}
      {canUnlockViaInvite && (
        <div className="border-t border-border/60 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-card-foreground">
          <span className="flex items-center gap-1.5">
            <PiGiftLight
              className="h-4 w-4 shrink-0 text-card-foreground"
              aria-hidden="true"
              focusable="false"
            />
            <span>
              Not ready to upgrade yet? Earn +1 free link slot once a friend joins &amp; claims a
              handle ({remainingBonusLinkSlots} left).
            </span>
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCopyInvite}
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
      )}

      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {copyStatus}
      </span>
    </div>
  );
}
