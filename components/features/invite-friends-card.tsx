"use client";

import { useCallback, useEffect, useId, useState } from "react";
import Link from "next/link";
import { useConvexAuth, useQuery } from "convex/react";
import {
  PiCheckLight,
  PiCopyLight,
  PiGiftLight,
  PiLinkedinLogoLight,
  PiShareNetworkLight,
  PiWhatsappLogoLight,
  PiXLogoLight,
} from "react-icons/pi";
import { api } from "@/convex/_generated/api";
import { InviteErrorBoundary } from "@/components/invites/invite-error-boundary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useViewportImpression } from "@/hooks/use-viewport-impression";
import { trackReferralLinkCopied, trackReferralWidgetViewed } from "@/lib/analytics";
import { copyTextPreservingFocus } from "@/lib/clipboard";
import {
  MAX_REFERRAL_BONUS_LINKS,
  buildInviteShareUrl,
  buildInviteUrl,
  getEffectiveFreeLinkLimit,
  normalizeReferralHandle,
  type InviteShareMethod,
} from "@/lib/invite-referrals";
import { resolveLegacyUpgradeActionState } from "@/lib/limit-upsell";
import { FREE_LINK_LIMIT, type PlanTier } from "@/lib/plans";
import { resolveInviteFriendsProNote } from "@/lib/pro-upsell-previews";

interface InviteFriendsCardProps {
  handle: string;
  effectivePlan: PlanTier;
  isPlanLoaded: boolean;
  activeLegacyPlan?: string | null;
  isLegacyPlanChecked?: boolean;
  hasUnlimitedLinks: boolean;
  effectiveIsPro: boolean;
  headingLevel?: "h2" | "h3";
}

function InviteFriendsCardSkeleton() {
  return (
    <Card className="min-h-[268px]" aria-busy="true">
      <CardHeader className="space-y-2">
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </CardHeader>
      <CardContent className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-3 w-full" />
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-28" />
          <Skeleton className="h-10 w-28" />
        </div>
      </CardContent>
    </Card>
  );
}

function InviteFriendsCardInner({
  handle,
  effectivePlan,
  isPlanLoaded,
  activeLegacyPlan = null,
  isLegacyPlanChecked = false,
  hasUnlimitedLinks,
  effectiveIsPro,
  headingLevel = "h2",
}: InviteFriendsCardProps) {
  const { isAuthenticated } = useConvexAuth();
  const inviteStats = useQuery(api.inviteReferrals.getMyInviteStats, isAuthenticated ? {} : "skip");
  const upgradeActionState = resolveLegacyUpgradeActionState({
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
  });
  const isLegacyPlan = upgradeActionState.kind === "legacy_plan";

  const headingId = useId();
  const progressLabelId = useId();
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [copiedRecently, setCopiedRecently] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const normalizedHandle = normalizeReferralHandle(inviteStats?.handle ?? handle);
  const bonusLinkSlots = inviteStats?.bonusLinkSlots ?? 0;
  const maxBonusLinkSlots = inviteStats?.maxBonusLinkSlots ?? MAX_REFERRAL_BONUS_LINKS;
  const remainingBonusSlots = inviteStats?.remainingBonusSlots ?? maxBonusLinkSlots;
  const senderCanEarnBonus = !hasUnlimitedLinks && remainingBonusSlots > 0;
  const effectiveFreeLinkLimit =
    inviteStats?.effectiveFreeLinkLimit ?? getEffectiveFreeLinkLimit(bonusLinkSlots);

  const sectionRef = useViewportImpression<HTMLElement>(
    Boolean(isPlanLoaded && inviteStats !== undefined && normalizedHandle),
    () => {
      trackReferralWidgetViewed({
        surface: "dashboard_invite_card",
        currentPlan: effectivePlan,
        bonusLinksEarned: bonusLinkSlots,
        bonusLinksCap: maxBonusLinkSlots,
      });
    },
  );

  const inviteUrl = normalizedHandle ? buildInviteUrl(normalizedHandle) : null;

  const announceStatus = useCallback((message: string) => {
    // Clear then set so repeated clicks re-announce cleanly to screen readers
    setStatusMessage("");
    requestAnimationFrame(() => setStatusMessage(message));
  }, []);

  const handleCopy = useCallback(async () => {
    if (!inviteUrl) return;
    const ok = await copyTextPreservingFocus(inviteUrl);
    if (ok) {
      setCopiedRecently(true);
      announceStatus("Invite link copied to clipboard.");
      trackReferralLinkCopied({
        surface: "dashboard_invite_card",
        method: "copy",
        currentPlan: effectivePlan,
        bonusLinksEarned: bonusLinkSlots,
      });
      window.setTimeout(() => setCopiedRecently(false), 2500);
    } else {
      announceStatus("Unable to copy automatically. Select the invite link field to copy it.");
    }
  }, [announceStatus, bonusLinkSlots, effectivePlan, inviteUrl]);

  const handleNativeShare = useCallback(async () => {
    if (!inviteUrl || !normalizedHandle || typeof navigator === "undefined" || !navigator.share) {
      return;
    }
    try {
      await navigator.share({
        title: "Create your free GetAt.Me page",
        text: senderCanEarnBonus
          ? "Claim your free GetAt.Me link-in-bio page with my invite link and we both unlock +1 bonus link slot."
          : "Claim your free GetAt.Me link-in-bio page with my invite link and start with +1 bonus link slot.",
        url: inviteUrl,
      });
      announceStatus("Invite link shared.");
      trackReferralLinkCopied({
        surface: "dashboard_invite_card",
        method: "web_share",
        currentPlan: effectivePlan,
        bonusLinksEarned: bonusLinkSlots,
      });
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        // User dismissed share sheet — do not copy, toast, or track.
        return;
      }
      await handleCopy();
    }
  }, [
    announceStatus,
    bonusLinkSlots,
    effectivePlan,
    handleCopy,
    inviteUrl,
    normalizedHandle,
    senderCanEarnBonus,
  ]);

  const handleSocialClick = useCallback(
    (method: Exclude<InviteShareMethod, "copy" | "web_share">) => {
      trackReferralLinkCopied({
        surface: "dashboard_invite_card",
        method,
        currentPlan: effectivePlan,
        bonusLinksEarned: bonusLinkSlots,
      });
    },
    [bonusLinkSlots, effectivePlan],
  );

  if (!normalizedHandle) {
    return null;
  }

  if (inviteStats === undefined) {
    return <InviteFriendsCardSkeleton />;
  }

  const HeadingTag = headingLevel;
  const maxTotalFreeLinks = FREE_LINK_LIMIT + maxBonusLinkSlots;
  const progressPercent = Math.round((bonusLinkSlots / maxBonusLinkSlots) * 100);
  const proNote = resolveInviteFriendsProNote({ hasUnlimitedLinks });
  const socialLinks: Array<{
    method: "x" | "linkedin" | "whatsapp";
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    href: string;
  }> = inviteUrl
    ? [
        {
          method: "x",
          label: "Share on X",
          icon: PiXLogoLight,
          href: buildInviteShareUrl("x", inviteUrl, senderCanEarnBonus),
        },
        {
          method: "linkedin",
          label: "Share on LinkedIn",
          icon: PiLinkedinLogoLight,
          href: buildInviteShareUrl("linkedin", inviteUrl, senderCanEarnBonus),
        },
        {
          method: "whatsapp",
          label: "Share on WhatsApp",
          icon: PiWhatsappLogoLight,
          href: buildInviteShareUrl("whatsapp", inviteUrl, senderCanEarnBonus),
        },
      ]
    : [];

  return (
    <section ref={sectionRef} aria-labelledby={headingId}>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle>
                <HeadingTag
                  id={headingId}
                  className="flex items-center gap-2 text-lg font-semibold"
                >
                  <PiGiftLight
                    className="h-5 w-5 shrink-0 text-primary"
                    aria-hidden="true"
                    focusable="false"
                  />
                  <span>
                    {hasUnlimitedLinks
                      ? "Invite Friends to GetAt.Me"
                      : "Invite Friends for Bonus Links"}
                  </span>
                </HeadingTag>
              </CardTitle>
              <CardDescription>
                {hasUnlimitedLinks
                  ? "Share your invite link — every friend who creates a free page and claims a handle starts with +1 bonus link slot."
                  : remainingBonusSlots === 0
                    ? isLegacyPlan
                      ? `You unlocked all ${maxBonusLinkSlots} Free bonus slots (${maxTotalFreeLinks} Free links total). Friends who join still start with +1 bonus link slot — contact billing support to change plans.`
                      : `You unlocked all ${maxBonusLinkSlots} Free bonus slots (${maxTotalFreeLinks} Free links total). Friends who join still start with +1 bonus link slot — upgrade anytime for unlimited links.`
                    : `Share your invite link. When a friend joins and claims a handle, you both unlock +1 bonus link slot (up to +${maxBonusLinkSlots} bonus slots, ${maxTotalFreeLinks} total on Free).`}
              </CardDescription>
            </div>
            {!hasUnlimitedLinks && (
              <Badge variant="secondary" className="shrink-0 tabular-nums">
                {bonusLinkSlots} / {maxBonusLinkSlots} bonus slots
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-5 min-w-0">
          {/* Invite URL + Copy / Web Share */}
          {inviteUrl && (
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                readOnly
                value={inviteUrl}
                aria-label="Your invite link"
                onFocus={(e) => e.currentTarget.select()}
                className="font-mono text-sm flex-1"
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="default"
                  onClick={handleCopy}
                  className="min-h-10 flex-1 sm:flex-none"
                >
                  {copiedRecently ? (
                    <>
                      <PiCheckLight
                        className="h-4 w-4 mr-1.5"
                        aria-hidden="true"
                        focusable="false"
                      />
                      Copied
                    </>
                  ) : (
                    <>
                      <PiCopyLight
                        className="h-4 w-4 mr-1.5"
                        aria-hidden="true"
                        focusable="false"
                      />
                      Copy Invite Link
                    </>
                  )}
                </Button>
                {canNativeShare && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleNativeShare}
                    className="min-h-10"
                  >
                    <PiShareNetworkLight
                      className="h-4 w-4 mr-1.5"
                      aria-hidden="true"
                      focusable="false"
                    />
                    Share
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Persistent polite status region for copy/share feedback */}
          <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
            {statusMessage}
          </span>

          {/* Bonus Link Progress Bar (Free users only) */}
          {!hasUnlimitedLinks && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span id={progressLabelId} className="font-medium text-foreground">
                  Bonus Link Slots ({bonusLinkSlots} of {maxBonusLinkSlots} earned ·{" "}
                  {effectiveFreeLinkLimit} of {maxTotalFreeLinks} Free link capacity)
                </span>
                <span className="text-muted-foreground">
                  {remainingBonusSlots > 0
                    ? `${remainingBonusSlots} more available`
                    : "Max Free bonus reached"}
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={bonusLinkSlots}
                aria-valuemin={0}
                aria-valuemax={maxBonusLinkSlots}
                aria-labelledby={progressLabelId}
                aria-valuetext={`${bonusLinkSlots} of ${maxBonusLinkSlots} bonus link slots earned; ${effectiveFreeLinkLimit} of ${maxTotalFreeLinks} Free links available`}
                className="h-2.5 w-full overflow-hidden rounded-full border border-border/70 bg-background"
              >
                <div
                  aria-hidden="true"
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              {inviteStats.wasReferred && inviteStats.referredByHandle && (
                <p className="text-xs text-muted-foreground">
                  Includes +1 starter slot from{" "}
                  <span className="font-mono text-foreground">@{inviteStats.referredByHandle}</span>
                </p>
              )}
            </div>
          )}

          {/* User-initiated social share intents */}
          {socialLinks.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {socialLinks.map(({ method, label, icon: Icon, href }) => (
                <a
                  key={method}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleSocialClick(method)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-border bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
            </div>
          )}

          {/* Recent qualified invitees (historical snapshots, never linked, zero PII) */}
          {inviteStats.recentInvitees.length > 0 && (
            <div className="space-y-2 border-t border-border/60 pt-4">
              <p className="text-xs font-medium text-muted-foreground">
                Friends who joined via your link ({inviteStats.qualifiedReferralsCount}
                {inviteStats.hasMoreReferrals ? "+" : ""})
              </p>
              <ul className="space-y-1.5 text-sm">
                {inviteStats.recentInvitees.map((item) => (
                  <li
                    key={`${item.inviteeHandle}-${item.createdAt}`}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-mono text-foreground">@{item.inviteeHandle}</span>
                    <span className="flex items-center gap-2 text-muted-foreground">
                      {item.referrerAwarded && (
                        <Badge variant="outline" className="text-xs font-normal">
                          +1 link
                        </Badge>
                      )}
                      <time dateTime={new Date(item.createdAt).toISOString()}>
                        {new Date(item.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </time>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Companion Pro upgrade note (shown only for non-Pro users after legacy check resolves) */}
          {!effectiveIsPro && upgradeActionState.kind === "upsell" && (
            <p className="mb-0 border-t border-foreground/20 pt-3 text-xs leading-relaxed text-card-foreground/85 min-w-0 tabular-nums">
              {proNote.leadText}
              <Link
                href={proNote.href}
                className="font-semibold text-card-foreground underline underline-offset-4 hover:text-card-foreground/85 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card rounded-xs"
              >
                {proNote.linkLabel}
              </Link>
              {proNote.savingsSuffix}
            </p>
          )}
          {!effectiveIsPro && upgradeActionState.kind === "legacy_plan" && (
            <p className="mb-0 border-t border-foreground/20 pt-3 text-xs leading-relaxed text-card-foreground/85 min-w-0">
              Want bookings, 30-day analytics &amp; custom domain on your legacy account?{" "}
              <Link
                href="/contact"
                className="font-semibold text-card-foreground underline underline-offset-4 hover:text-card-foreground/85 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card rounded-xs"
              >
                Contact billing support
              </Link>
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

export function InviteFriendsCard(props: InviteFriendsCardProps) {
  return (
    <InviteErrorBoundary fallback={null}>
      <InviteFriendsCardInner {...props} />
    </InviteErrorBoundary>
  );
}
