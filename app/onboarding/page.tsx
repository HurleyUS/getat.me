"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, useUser } from "@clerk/nextjs";
import { useConvex, useMutation, useQuery } from "convex/react";
import {
  PiCheckCircleLight,
  PiGiftLight,
  PiLinkLight,
  PiRocketLaunchLight,
  PiSparkleLight,
  PiSpinnerLight,
  PiXCircleLight,
} from "react-icons/pi";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffectivePlan } from "@/hooks/use-effective-plan";
import { useToast } from "@/hooks/use-toast";
import {
  trackFormSubmit,
  trackOnboardingCompleted,
  trackOnboardingHandlePrefilled,
  trackProfileCreated,
  trackReferralAttributed,
} from "@/lib/analytics";
import { getHandleError } from "@/lib/handles";
import { clampBonusLinkSlots, normalizeReferralHandle } from "@/lib/invite-referrals";
import { clearStoredReferralHandle, readStoredReferralHandle } from "@/lib/invite-referral-storage";
import { resolveValidatedReferrer } from "@/lib/invite-validation-cache";
import {
  clearPendingHandle,
  normalizePendingHandle,
  readPendingHandle,
} from "@/lib/pending-handle";
import { FREE_LINK_LIMIT, hasUnlimitedLinksEntitlement, resolveEffectivePlan } from "@/lib/plans";

// Debounce hook for handle availability checking
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

function isMissingClaimWithReferralError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes("claimhandlewithreferral") &&
    (msg.includes("could not find public function") || msg.includes("not found"))
  );
}

function OnboardingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div role="status" aria-live="polite" className="text-center space-y-4">
        <PiSpinnerLight
          className="h-8 w-8 animate-spin mx-auto text-muted-foreground"
          aria-hidden="true"
          focusable="false"
        />
        <div className="text-muted-foreground">Loading...</div>
      </div>
    </div>
  );
}

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const convex = useConvex();
  const { toast } = useToast();
  const { user, isLoaded: userLoaded } = useUser();
  const { has } = useAuth();
  const {
    isSignedIn,
    isAuthenticated,
    userProfile,
    activeLegacyPlan,
    effectivePlan,
    bonusLinkSlots,
    isPlanLoaded,
    isLegacyPlanChecked,
    hasUnlimitedLinks,
  } = useEffectivePlan();
  const rawUrlHandle = searchParams.get("handle");
  const trimmedUrlHandle = rawUrlHandle?.trim() ?? "";
  const validUrlHandle = normalizePendingHandle(trimmedUrlHandle);

  const [handle, setHandle] = useState(() => validUrlHandle ?? "");
  const [prefilledHandle, setPrefilledHandle] = useState<string | null>(() => validUrlHandle);
  const [hasInvalidUrlHandle, setHasInvalidUrlHandle] = useState(() =>
    Boolean(trimmedUrlHandle && !validUrlHandle),
  );
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [candidateRef, setCandidateRef] = useState<string | null>(null);
  const [verifiedReferrer, setVerifiedReferrer] = useState<string | null>(null);
  const claimedInSessionRef = useRef(false);
  const hasUserEditedRef = useRef(false);
  const hasHydratedPendingRef = useRef(Boolean(validUrlHandle));
  const hasTrackedPrefillRef = useRef(false);

  // Debounce handle for availability check
  const debouncedHandle = useDebounce(handle, 300);

  // Boolean-only availability check via `isHandleUnique` (O(1) by_handle index, zero PII)
  const handleAvailability = useQuery(
    api.users.isHandleUnique,
    !getHandleError(debouncedHandle) ? { handle: debouncedHandle } : "skip",
  );

  const claimHandleWithReferral = useMutation(api.inviteReferrals.claimHandleWithReferral);
  const setHandleFallback = useMutation(api.users.setHandle);

  const urlRefParam = searchParams.get("ref");

  // Resolve and validate `?ref=` via one-shot query, falling back to stored valid referrer
  useEffect(() => {
    const stored = readStoredReferralHandle();
    const optimistic = normalizeReferralHandle(urlRefParam) ?? stored;
    setCandidateRef(optimistic);
    if (!optimistic) {
      setVerifiedReferrer(null);
      return;
    }

    let cancelled = false;
    void resolveValidatedReferrer(convex, urlRefParam, stored).then((resolved) => {
      if (cancelled) return;
      if (resolved.handle) {
        setCandidateRef(resolved.handle);
        setVerifiedReferrer(resolved.handle);
      } else if (resolved.confirmedInvalid) {
        setCandidateRef(null);
        setVerifiedReferrer(null);
      } else {
        setVerifiedReferrer(null);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [convex, urlRefParam]);

  // Derive availability state (`isHandleUnique` returns `true` when available, `false` when taken)
  const handleError = getHandleError(handle);
  const isHandleValid = !handleError;
  const isCheckingAvailability =
    isHandleValid && (debouncedHandle !== handle || handleAvailability === undefined);
  const isAvailable = handleAvailability === true && !isCheckingAvailability && isHandleValid;
  const isTaken = handleAvailability === false && !isCheckingAvailability && isHandleValid;

  // One-time client `sessionStorage` pending-handle recovery (survives OAuth redirects that drop `?handle=`)
  useEffect(() => {
    if (hasUserEditedRef.current || hasHydratedPendingRef.current) return;
    const storedHandle = readPendingHandle();
    hasHydratedPendingRef.current = true;
    if (storedHandle) {
      setHandle(storedHandle);
      setPrefilledHandle(storedHandle);
      setHasInvalidUrlHandle(false);
    }
  }, []);

  // Privacy-safe prefill telemetry gated strictly on loaded, authenticated, unclaimed users
  useEffect(() => {
    if (
      hasTrackedPrefillRef.current ||
      !userLoaded ||
      !user?.id ||
      !isAuthenticated ||
      !isPlanLoaded ||
      !isLegacyPlanChecked ||
      userProfile === undefined ||
      Boolean(userProfile?.handle)
    ) {
      return;
    }

    const hasRef = Boolean(verifiedReferrer ?? candidateRef);

    if (hasInvalidUrlHandle && !prefilledHandle && !hasUserEditedRef.current) {
      hasTrackedPrefillRef.current = true;
      trackOnboardingHandlePrefilled({
        surface: "onboarding",
        status: "invalid",
        hasRef,
      });
      return;
    }

    if (
      prefilledHandle &&
      !hasUserEditedRef.current &&
      handle === prefilledHandle &&
      debouncedHandle === prefilledHandle
    ) {
      if (isAvailable) {
        hasTrackedPrefillRef.current = true;
        trackOnboardingHandlePrefilled({
          surface: "onboarding",
          status: "available",
          hasRef,
        });
      } else if (isTaken) {
        hasTrackedPrefillRef.current = true;
        trackOnboardingHandlePrefilled({
          surface: "onboarding",
          status: "taken",
          hasRef,
        });
      }
    }
  }, [
    userLoaded,
    user?.id,
    isAuthenticated,
    isPlanLoaded,
    isLegacyPlanChecked,
    userProfile,
    hasInvalidUrlHandle,
    prefilledHandle,
    handle,
    debouncedHandle,
    isAvailable,
    isTaken,
    verifiedReferrer,
    candidateRef,
  ]);

  // Redirect if user already has a handle (guarded so reactive Convex updates never race submit)
  useEffect(() => {
    if (
      userLoaded &&
      user?.id &&
      userProfile?.handle &&
      !isSubmitting &&
      !claimedInSessionRef.current
    ) {
      clearPendingHandle();
      router.replace(`/${userProfile.handle}`);
    }
  }, [userLoaded, user?.id, userProfile?.handle, isSubmitting, router]);

  // Show loading state while checking user, plan, and legacy status
  if (
    !userLoaded ||
    !user?.id ||
    !isAuthenticated ||
    !isPlanLoaded ||
    !isLegacyPlanChecked ||
    userProfile === undefined
  ) {
    return <OnboardingFallback />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const normalizedHandle = handle.trim().toLowerCase();
    const validationError = getHandleError(normalizedHandle);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (isTaken) {
      setError("This handle is already taken");
      return;
    }

    setIsSubmitting(true);
    claimedInSessionRef.current = true;

    try {
      const refToSubmit = verifiedReferrer ?? candidateRef ?? undefined;
      let referralAttributed = false;
      let attributedReferrer: string | null = null;
      let inviteeBonusLinks = 0;
      let referrerAwarded = false;

      try {
        const result = await claimHandleWithReferral({
          handle: normalizedHandle,
          referredByHandle: refToSubmit,
        });
        referralAttributed = result.referralAttributed;
        attributedReferrer = result.referrerHandle;
        inviteeBonusLinks = result.inviteeBonusLinks;
        referrerAwarded = result.referrerAwarded;
      } catch (err) {
        if (!isMissingClaimWithReferralError(err)) {
          throw err;
        }
        // Deploy-skew fallback ONLY when `claimHandleWithReferral` is absent
        await setHandleFallback({ handle: normalizedHandle });
      }

      clearStoredReferralHandle();
      clearPendingHandle();

      // Always track form + profile creation using authoritative server attribution result
      trackFormSubmit("onboarding");
      trackProfileCreated(normalizedHandle, {
        wasReferred: referralAttributed,
        refHandle: referralAttributed ? attributedReferrer : undefined,
      });

      // Verify post-claim legacy status if the user had no Convex users row before claiming
      // (getCurrentUserProfile returns null before entitlement lookup when no row exists).
      let postClaimActiveLegacyPlan = activeLegacyPlan;
      let postClaimEffectivePlan = effectivePlan;
      let postClaimHasUnlimitedLinks = hasUnlimitedLinks;
      let postClaimBonusSlots = bonusLinkSlots;
      let postClaimVerified = userProfile !== null;

      if (userProfile === null) {
        try {
          const verifiedProfile = await convex.query(api.users.getCurrentUserProfile, {});
          if (verifiedProfile) {
            postClaimVerified = true;
            postClaimActiveLegacyPlan = verifiedProfile.activeLegacyPlan ?? null;
            postClaimEffectivePlan = resolveEffectivePlan({
              has,
              activeLegacyPlan: postClaimActiveLegacyPlan,
            });
            postClaimHasUnlimitedLinks = hasUnlimitedLinksEntitlement({
              has,
              activeLegacyPlan: postClaimActiveLegacyPlan,
            });
            postClaimBonusSlots = clampBonusLinkSlots(verifiedProfile.bonusLinkSlots);
          }
        } catch {
          // Fail closed on transient read errors without blocking post-claim navigation.
          postClaimVerified = false;
        }
      }

      if (postClaimVerified) {
        const finalBonusLinks = clampBonusLinkSlots(
          Math.max(bonusLinkSlots, inviteeBonusLinks, postClaimBonusSlots),
        );
        trackOnboardingCompleted({
          userId: user.id,
          isSignedIn,
          effectivePlan: postClaimEffectivePlan,
          isPlanLoaded,
          isLegacyPlanChecked: true,
          activeLegacyPlan: postClaimActiveLegacyPlan,
          hasUnlimitedLinks: postClaimHasUnlimitedLinks,
          wasReferred: referralAttributed,
          bonusLinksEarned: finalBonusLinks,
          surface: "onboarding",
        });
      }

      if (referralAttributed && attributedReferrer) {
        trackReferralAttributed({
          refHandle: attributedReferrer,
          inviteeBonusLinks,
          referrerAwarded,
        });
        toast({
          title: "Bonus link slot unlocked!",
          description: `Invited by @${attributedReferrer} — you now start with ${FREE_LINK_LIMIT + inviteeBonusLinks} free links.`,
        });
      }

      router.push(`/${normalizedHandle}#add-link`);
    } catch (err) {
      claimedInSessionRef.current = false;
      setError(err instanceof Error ? err.message : "Failed to set handle");
      setIsSubmitting(false);
    }
  };

  const freeLinksPreviewCount = verifiedReferrer ? FREE_LINK_LIMIT + 1 : FREE_LINK_LIMIT;

  return (
    <div className="flex min-h-screen flex-col items-center justify-start px-4 pt-12 pb-12 sm:pt-20">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-radial-[at_50%_0%] from-primary/20 via-transparent to-transparent blur-3xl" />
        <div className="absolute bottom-0 right-0 h-64 w-64 bg-linear-to-tl from-secondary/15 to-transparent blur-3xl" />
      </div>

      {/* Progress indicator */}
      <ol
        aria-label="Setup steps"
        className="mb-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
      >
        <li aria-current="step" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold shrink-0">
            1
          </div>
          <span className="text-sm font-medium text-foreground">Claim Handle</span>
        </li>
        <li aria-hidden="true" className="h-px w-4 sm:w-8 bg-border" />
        <li className="flex items-center gap-2 text-muted-foreground">
          <div className="h-8 w-8 rounded-full border border-border bg-muted flex items-center justify-center text-muted-foreground text-sm shrink-0">
            2
          </div>
          <span className="text-sm">Add 3 Links</span>
        </li>
        <li aria-hidden="true" className="h-px w-4 sm:w-8 bg-border" />
        <li className="flex items-center gap-2 text-muted-foreground">
          <div className="h-8 w-8 rounded-full border border-border bg-muted flex items-center justify-center text-muted-foreground text-sm shrink-0">
            3
          </div>
          <span className="text-sm">Share &amp; Grow</span>
        </li>
      </ol>

      <Card className="w-full max-w-md border-2">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <PiSparkleLight className="h-8 w-8 text-primary" aria-hidden="true" focusable="false" />
          </div>
          <h1 className="text-2xl font-semibold leading-none tracking-tight">Claim Your Handle</h1>
          <CardDescription className="text-base">
            Your handle is your unique identity on GetAt.Me
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6 pt-4">
            {/* Live URL Preview */}
            <div className="rounded-xl bg-muted/50 border border-border/50 p-4 text-center">
              <div className="text-xs text-muted-foreground mb-1 flex items-center justify-center gap-1">
                <PiLinkLight className="h-3 w-3" aria-hidden="true" focusable="false" />
                Your profile URL
              </div>
              <div className="font-mono text-lg break-all">
                getat.me/
                <span className={handle ? "text-primary font-bold" : "text-muted-foreground"}>
                  {handle || "yourhandle"}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="handle" className="text-base">
                Handle
              </Label>
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                >
                  @
                </div>
                <Input
                  id="handle"
                  value={handle}
                  onChange={(e) => {
                    hasUserEditedRef.current = true;
                    setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""));
                    setError("");
                  }}
                  placeholder="yourhandle"
                  disabled={isSubmitting}
                  className="pl-8 pr-10 font-mono text-lg h-12 border-border focus-visible:ring-primary"
                  aria-describedby="onboarding-handle-status"
                  aria-invalid={
                    Boolean(error || isTaken || (handle.length > 0 && handleError)) || undefined
                  }
                  aria-busy={isCheckingAvailability || isSubmitting || undefined}
                  autoFocus
                  autoComplete="off"
                  maxLength={32}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {handle.length >= 3 && (
                    <>
                      {isCheckingAvailability && (
                        <PiSpinnerLight
                          className="h-5 w-5 animate-spin text-muted-foreground"
                          aria-hidden="true"
                          focusable="false"
                        />
                      )}
                      {isAvailable && (
                        <PiCheckCircleLight
                          className="h-5 w-5 text-emerald-400"
                          aria-hidden="true"
                          focusable="false"
                        />
                      )}
                      {isTaken && (
                        <PiXCircleLight
                          className="h-5 w-5 text-destructive"
                          aria-hidden="true"
                          focusable="false"
                        />
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Always-mounted fixed-height live status region for 0 CLS & accessible announcements */}
              <div
                id="onboarding-handle-status"
                role="status"
                aria-live="polite"
                aria-atomic="true"
                className="min-h-10 sm:min-h-6 flex flex-col justify-center gap-1"
              >
                {error ? (
                  <p className="mb-0 text-sm text-destructive">{error}</p>
                ) : handle.length > 0 && handleError ? (
                  <p className="mb-0 text-sm text-muted-foreground">{handleError}</p>
                ) : isAvailable ? (
                  <p className="mb-0 text-sm text-emerald-400 flex items-center gap-1">
                    <PiCheckCircleLight
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                      focusable="false"
                    />
                    <span>This handle is available!</span>
                  </p>
                ) : isTaken ? (
                  <p className="mb-0 text-sm text-destructive flex items-center gap-1">
                    <PiXCircleLight
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                      focusable="false"
                    />
                    <span>This handle is already taken — try another name</span>
                  </p>
                ) : (
                  <p className="mb-0 text-xs text-muted-foreground">
                    Lowercase letters, numbers, underscores, and hyphens only
                  </p>
                )}
              </div>
            </div>

            {/* Always-mounted polite live region below input so #handle autoFocus never shifts */}
            <div role="status" aria-live="polite" aria-atomic="true">
              {verifiedReferrer ? (
                <div className="flex items-start gap-2.5 rounded-lg border border-primary/40 bg-card px-3.5 py-2.5 text-sm text-foreground">
                  <PiGiftLight
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                    focusable="false"
                  />
                  <p>
                    Invited by <strong>@{verifiedReferrer}</strong> — claiming your handle unlocks{" "}
                    <strong>+1 bonus link slot</strong> for both of you!
                  </p>
                </div>
              ) : null}
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button
              type="submit"
              className="w-full h-12 text-base"
              disabled={isSubmitting || !isAvailable}
            >
              {isSubmitting ? (
                <>
                  <PiSpinnerLight
                    className="h-5 w-5 animate-spin mr-2"
                    aria-hidden="true"
                    focusable="false"
                  />
                  Creating your page...
                </>
              ) : (
                <>
                  <PiRocketLaunchLight
                    className="h-5 w-5 shrink-0"
                    aria-hidden="true"
                    focusable="false"
                  />
                  <span className="min-w-0 truncate">Claim @{handle || "yourhandle"}</span>
                </>
              )}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              You can always change your handle later
            </p>
          </CardFooter>
        </form>
      </Card>

      {/* Features preview */}
      <div className="mt-12 max-w-md w-full">
        <h2 className="text-sm font-medium text-muted-foreground text-center mb-4">
          What you&apos;ll get
        </h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="space-y-1">
            <div className="text-2xl font-bold text-primary">∞</div>
            <div className="text-xs text-muted-foreground">Profile views</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold text-primary">{freeLinksPreviewCount}</div>
            <div className="text-xs text-muted-foreground">
              {verifiedReferrer ? `Free links (${FREE_LINK_LIMIT} + 1 bonus)` : "Free links"}
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold text-primary">9</div>
            <div className="text-xs text-muted-foreground">Theme options</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<OnboardingFallback />}>
      <OnboardingContent />
    </Suspense>
  );
}
