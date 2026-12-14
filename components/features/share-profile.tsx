"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLiveAnnouncement, useNativeShare } from "@/hooks/use-share-ui-helpers";
import { useToast } from "@/hooks/use-toast";
import { trackProfileShared } from "@/lib/analytics";
import { copyTextPreservingFocus } from "@/lib/clipboard";
import type { PlanTier } from "@/lib/plans";
import {
  buildProfileShareUrl,
  formatDisplayProfileUrl,
  markShareNudgeShared,
  type ProfileShareChannel,
} from "@/lib/share-nudge";
import {
  PiCopyLight,
  PiDownloadSimpleLight,
  PiFacebookLogoLight,
  PiLinkedinLogoLight,
  PiShareNetworkLight,
  PiTelegramLogoLight,
  PiWhatsappLogoLight,
  PiXLight,
  PiXLogoLight,
} from "react-icons/pi";

// Use canvas-based QR generation via the browser's built-in capabilities
function QRCodeSVG({
  value,
  handle,
  size = 200,
  fgColor = "#000000",
  bgColor = "#ffffff",
  onCanvasReady,
}: {
  value: string;
  handle: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let cancelled = false;

    import("@/lib/qr").then(({ generateQR }) => {
      if (cancelled) return;
      const modules = generateQR(value);
      const moduleCount = modules.length;
      const cellSize = size / moduleCount;

      canvas.width = size;
      canvas.height = size;

      // Background
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, size, size);

      // Modules
      ctx.fillStyle = fgColor;
      for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
          if (modules[row][col]) {
            ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
          }
        }
      }

      onCanvasReady?.(canvas);
    });

    return () => {
      cancelled = true;
    };
  }, [value, size, fgColor, bgColor, onCanvasReady]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      role="img"
      aria-label={`QR code for @${handle} on GetAt.Me`}
      className="rounded-lg"
      style={{ width: size, height: size }}
    />
  );
}

// ── Social Share URLs ───────────────────────────────────────────────────

type SocialPlatformChannel = Extract<
  ProfileShareChannel,
  "x" | "facebook" | "linkedin" | "whatsapp" | "telegram"
>;

function getSocialShareUrl(channel: SocialPlatformChannel, url: string, text: string): string {
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text);

  switch (channel) {
    case "x":
      return `https://x.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
    case "whatsapp":
      return `https://wa.me/?text=${encodedText}%20${encodedUrl}`;
    case "telegram":
      return `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
  }
}

const socialPlatforms: ReadonlyArray<{
  channel: SocialPlatformChannel;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { channel: "x", label: "X / Twitter", icon: PiXLogoLight },
  { channel: "facebook", label: "Facebook", icon: PiFacebookLogoLight },
  { channel: "linkedin", label: "LinkedIn", icon: PiLinkedinLogoLight },
  { channel: "whatsapp", label: "WhatsApp", icon: PiWhatsappLogoLight },
  { channel: "telegram", label: "Telegram", icon: PiTelegramLogoLight },
];

function ShareSocialGrid({
  profileUrl,
  shareText,
  onSelectChannel,
}: {
  profileUrl: string;
  shareText: string;
  onSelectChannel: (channel: SocialPlatformChannel) => void;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-muted-foreground">Share on social</p>
      <div className="grid grid-cols-5 gap-2">
        {socialPlatforms.map(({ channel, label, icon: Icon }) => (
          <a
            key={channel}
            href={getSocialShareUrl(channel, profileUrl, shareText)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onSelectChannel(channel)}
            className="flex flex-col items-center gap-1 rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary dark:hover:bg-muted/50"
            aria-label={`Share on ${label} (opens in a new tab)`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px]">{label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

// ── Share Profile Component ─────────────────────────────────────────────

interface ShareTelemetryProps {
  surface?: string;
  currentPlan?: PlanTier;
  isSignedIn?: boolean;
  isOwner?: boolean;
  userId?: string | null;
  isPlanLoaded?: boolean;
  isLegacyPlanChecked?: boolean;
  activeLegacyPlan?: string | null;
  linkCount?: number;
  pageViews?: number | null;
  linkClicks?: number | null;
  onOwnerShared?: () => void;
}

interface ShareProfileProps extends ShareTelemetryProps {
  handle: string;
  brandColor?: string;
  onClose?: () => void;
  /** If true, renders inline (no overlay). Otherwise renders as modal. */
  inline?: boolean;
}

export function ShareProfile({
  handle,
  brandColor,
  onClose,
  inline = false,
  surface = "profile_share_modal",
  currentPlan = "free",
  isSignedIn = false,
  isOwner = false,
  userId = null,
  isPlanLoaded,
  isLegacyPlanChecked,
  activeLegacyPlan = null,
  linkCount,
  pageViews,
  linkClicks,
  onOwnerShared,
}: ShareProfileProps) {
  const { toast } = useToast();
  const titleId = useId();
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const { statusMessage, announce, isMountedRef } = useLiveAnnouncement();
  const { canNativeShare, triggerNativeShare } = useNativeShare();

  const profileUrl = buildProfileShareUrl(handle);
  const displayUrl = formatDisplayProfileUrl(handle);
  const shareText = `Check out my profile on getat.me!`;
  const qrColor = brandColor || "#000000";

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (inline || !profileUrl) return;
    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && onCloseRef.current) {
        event.preventDefault();
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previouslyFocusedRef.current?.focus();
    };
  }, [inline, profileUrl]);

  const recordProfileShare = useCallback(
    (channel: ProfileShareChannel) => {
      const ownerSignedIn = isOwner && isSignedIn;
      const actorUserId = isSignedIn ? userId : null;
      if (ownerSignedIn && actorUserId?.trim()) {
        markShareNudgeShared(actorUserId);
        onOwnerShared?.();
      }
      trackProfileShared({
        channel,
        surface,
        currentPlan,
        isSignedIn,
        isOwner,
        userId: actorUserId,
        isPlanLoaded,
        isLegacyPlanChecked,
        activeLegacyPlan,
        linkCount,
        pageViews: ownerSignedIn ? pageViews : undefined,
        linkClicks: ownerSignedIn ? linkClicks : undefined,
      });
    },
    [
      activeLegacyPlan,
      currentPlan,
      isLegacyPlanChecked,
      isOwner,
      isPlanLoaded,
      isSignedIn,
      linkClicks,
      linkCount,
      onOwnerShared,
      pageViews,
      surface,
      userId,
    ],
  );

  const handleCopy = useCallback(async () => {
    if (!profileUrl) return;
    const ok = await copyTextPreservingFocus(profileUrl);
    if (!isMountedRef.current) return;
    if (ok) {
      toast({ title: "Link copied!", description: profileUrl });
      announce("Profile link copied to clipboard.");
      recordProfileShare("copy_link");
    } else {
      announce("Unable to copy automatically. Copy the profile link shown above.");
    }
  }, [announce, isMountedRef, profileUrl, recordProfileShare, toast]);

  const handleNativeShare = useCallback(async () => {
    if (!profileUrl) return;
    await triggerNativeShare(
      {
        title: `@${handle} on getat.me`,
        text: shareText,
        url: profileUrl,
      },
      {
        isMountedRef,
        onSuccess: () => {
          announce("Profile link shared.");
          recordProfileShare("native_share");
        },
        onFallback: handleCopy,
      },
    );
  }, [
    announce,
    handle,
    handleCopy,
    isMountedRef,
    profileUrl,
    recordProfileShare,
    shareText,
    triggerNativeShare,
  ]);

  const handleDownloadQR = useCallback(() => {
    if (!canvasEl) return;
    try {
      const dataUrl = canvasEl.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `${handle}-qr.png`;
      link.href = dataUrl;
      link.click();
      announce("QR code downloaded.");
      recordProfileShare("qr_download");
    } catch {
      announce("Unable to download QR code in this browser.");
    }
  }, [announce, canvasEl, handle, recordProfileShare]);

  if (!profileUrl) {
    return null;
  }

  const content = (
    <div className="space-y-6">
      {!inline && onClose && (
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="text-lg font-semibold">
            Share Profile
          </h2>
          <Button
            ref={closeButtonRef}
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="Close share dialog"
          >
            <PiXLight className="h-4 w-4" aria-hidden="true" focusable="false" />
          </Button>
        </div>
      )}

      <div className="flex items-center gap-2">
        <div
          className="min-w-0 flex-1 rounded-md border bg-muted px-3 py-2 text-sm font-mono truncate dark:bg-muted/50"
          title={displayUrl ?? profileUrl}
        >
          {profileUrl}
        </div>
        <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
          <PiCopyLight className="h-4 w-4 mr-1" aria-hidden="true" focusable="false" />
          Copy
        </Button>
      </div>

      {canNativeShare && (
        <Button type="button" className="w-full" variant="outline" onClick={handleNativeShare}>
          <PiShareNetworkLight className="h-4 w-4 mr-2" aria-hidden="true" focusable="false" />
          Share
        </Button>
      )}

      <div className="flex flex-col items-center gap-3">
        <QRCodeSVG
          value={profileUrl}
          handle={handle}
          size={200}
          fgColor={qrColor}
          onCanvasReady={setCanvasEl}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleDownloadQR}
          disabled={!canvasEl}
        >
          <PiDownloadSimpleLight className="h-4 w-4 mr-1" aria-hidden="true" focusable="false" />
          Download QR
        </Button>
      </div>

      <ShareSocialGrid
        profileUrl={profileUrl}
        shareText={shareText}
        onSelectChannel={recordProfileShare}
      />

      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {statusMessage}
      </span>
    </div>
  );

  if (inline) {
    return content;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby={onClose ? titleId : undefined}
      aria-label={onClose ? undefined : "Share Profile"}
    >
      <div
        className="absolute inset-0 bg-black/50 dark:bg-black/70"
        onClick={onClose}
        aria-hidden="true"
      />
      <Card className="relative z-10 w-full max-w-md mx-4">
        <CardContent className="pt-6">{content}</CardContent>
      </Card>
    </div>
  );
}

// ── Small share button for public profiles ──────────────────────────────

interface ShareButtonProps extends ShareTelemetryProps {
  handle: string;
  brandColor?: string;
  position?: "bottom-right" | "bottom-left";
}

export function ShareButton({
  handle,
  brandColor,
  position = "bottom-right",
  ...telemetryProps
}: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const positionClass = position === "bottom-left" ? "bottom-4 left-4" : "bottom-4 right-4";

  if (!buildProfileShareUrl(handle)) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`fixed ${positionClass} z-40 flex items-center gap-1.5 rounded-full bg-background/80 backdrop-blur border px-3 py-2 text-sm font-medium text-muted-foreground shadow-lg hover:text-foreground hover:bg-background transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary dark:bg-background/60`}
        aria-label="Share this profile"
      >
        <PiShareNetworkLight className="h-4 w-4" aria-hidden="true" focusable="false" />
        Share
      </button>
      {open && (
        <ShareProfile
          handle={handle}
          brandColor={brandColor}
          onClose={() => setOpen(false)}
          {...telemetryProps}
        />
      )}
    </>
  );
}
