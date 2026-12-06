"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth, useSession, useUser } from "@clerk/nextjs";
import { useSubscription } from "@clerk/nextjs/experimental";
import { useConvexAuth, useQuery } from "convex/react";
import { PiCheckCircleLight, PiSparkleLight, PiSpinnerLight } from "react-icons/pi";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  evaluateUpgradedConversion,
  readPendingCheckout,
  trackSubscribed,
  type ActiveSubscriptionItemSummary,
} from "@/lib/analytics";
import {
  PLAN_CATALOG,
  PLAN_RANK,
  hasPlanAccess,
  normalizePlanTier,
  parsePaidPlanKey,
  planFromId,
  resolveClerkPlan,
  type PaidPlanKey,
  type PlanPeriod,
} from "@/lib/plans";

function UpgradedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoaded: userLoaded } = useUser();
  const { has, getToken, isLoaded: authLoaded } = useAuth();
  const { session, isLoaded: sessionLoaded } = useSession();
  const { isAuthenticated, isLoading: convexAuthLoading } = useConvexAuth();
  const userProfile = useQuery(api.users.getCurrentUserProfile, isAuthenticated ? {} : "skip");

  const subscriptionQuery = useSubscription({
    for: "user",
    enabled: Boolean(userLoaded && user?.id),
  });

  const [isConfirming, setIsConfirming] = useState(true);
  const [hasAttemptedRefresh, setHasAttemptedRefresh] = useState(false);
  const [hasSettled, setHasSettled] = useState(false);
  const [autoRedirectCancelled, setAutoRedirectCancelled] = useState(false);
  const trackedRef = useRef(false);
  const [pendingCheckout] = useState(() => readPendingCheckout());

  const expectedPlanParam = searchParams.get("plan");
  const queryPeriod = searchParams.get("period");
  const querySource = searchParams.get("source");
  const queryAttempt = searchParams.get("attempt");

  // Select highest-ranked active paid item from Clerk's useSubscription()
  const activeSubscriptionItem: ActiveSubscriptionItemSummary | null = useMemo(() => {
    const items = subscriptionQuery.data?.subscriptionItems;
    if (!items || items.length === 0) return null;

    let best: ActiveSubscriptionItemSummary | null = null;
    for (const item of items) {
      if (item.status !== "active") continue;
      const planId = item.plan?.id;
      if (!planId) continue;
      const planKey = planFromId(planId);
      if (!planKey) continue;
      const period: PlanPeriod = item.planPeriod === "month" ? "month" : "annual";
      const createdAtMs =
        item.createdAt instanceof Date
          ? item.createdAt.getTime()
          : subscriptionQuery.data?.updatedAt instanceof Date
            ? subscriptionQuery.data.updatedAt.getTime()
            : null;
      if (!best || PLAN_RANK[planKey] > PLAN_RANK[best.planKey]) {
        best = {
          id: item.id,
          planKey,
          planId,
          planPeriod: period,
          createdAtMs,
        };
      }
    }
    return best;
  }, [subscriptionQuery.data]);

  const latestHasRef = useRef(has);
  latestHasRef.current = has;
  const latestSessionRef = useRef(session);
  latestSessionRef.current = session;
  const latestGetTokenRef = useRef(getToken);
  latestGetTokenRef.current = getToken;
  const latestRevalidateRef = useRef(subscriptionQuery.revalidate);
  latestRevalidateRef.current = subscriptionQuery.revalidate;

  const hasActiveSession = Boolean(session);

  // Unconditionally refresh Clerk session + JWT + SWR subscription on mount when signed in
  useEffect(() => {
    if (!userLoaded || !sessionLoaded || !authLoaded) return;
    if (!user?.id || !hasActiveSession) {
      setIsConfirming(false);
      setHasAttemptedRefresh(true);
      return;
    }

    let cancelled = false;
    setIsConfirming(true);

    const expectedPlan: PaidPlanKey | null =
      parsePaidPlanKey(expectedPlanParam) ??
      (pendingCheckout?.userId === user.id ? pendingCheckout.targetPlan : null);

    const runRefresh = async () => {
      try {
        for (let attempt = 0; attempt < 3; attempt++) {
          if (attempt > 0) {
            await new Promise((resolve) => setTimeout(resolve, 1000));
          }
          if (cancelled) return;

          await Promise.allSettled([
            latestSessionRef.current?.reload(),
            latestGetTokenRef.current({ skipCache: true }),
            latestRevalidateRef.current(),
          ]);

          // Yield briefly so React flushes reloaded Clerk session hooks into refs
          await new Promise((resolve) => setTimeout(resolve, 50));
          if (cancelled) return;

          // Keep retrying until Clerk's live JWT `has()` reflects expectedPlan so downstream
          // pages (`/[handle]`, `/[handle]/dashboard`) immediately unlock after redirect.
          if (!expectedPlan) break;
          const refreshedClerkPlan = resolveClerkPlan(latestHasRef.current);
          if (hasPlanAccess(refreshedClerkPlan, expectedPlan)) break;
        }
      } catch {
        // Proceed to settlement even if Clerk reload throws unexpectedly.
      } finally {
        if (!cancelled) {
          setIsConfirming(false);
          setHasAttemptedRefresh(true);
        }
      }
    };

    void runRefresh();

    return () => {
      cancelled = true;
    };
  }, [
    userLoaded,
    sessionLoaded,
    authLoaded,
    user?.id,
    hasActiveSession,
    expectedPlanParam,
    pendingCheckout,
  ]);

  // Latch settlement once initial refresh + initial subscription query finish so background
  // SWR focus revalidations never blank the confirmed state back to a spinner.
  useEffect(() => {
    if (
      !hasSettled &&
      !isConfirming &&
      hasAttemptedRefresh &&
      !subscriptionQuery.isLoading &&
      !subscriptionQuery.isFetching
    ) {
      setHasSettled(true);
    }
  }, [
    hasSettled,
    isConfirming,
    hasAttemptedRefresh,
    subscriptionQuery.isLoading,
    subscriptionQuery.isFetching,
  ]);

  const clerkPlan = resolveClerkPlan(has);
  const conversion = useMemo(
    () =>
      evaluateUpgradedConversion({
        userId: user?.id,
        confirmedPlan: clerkPlan,
        expectedPlanParam,
        queryPeriod,
        querySource,
        queryAttempt,
        pendingCheckout,
        activeSubscriptionItem,
      }),
    [
      user?.id,
      clerkPlan,
      expectedPlanParam,
      queryPeriod,
      querySource,
      queryAttempt,
      pendingCheckout,
      activeSubscriptionItem,
    ],
  );

  const confirmedPlanEntry = conversion.confirmedPaidPlan
    ? PLAN_CATALOG[conversion.confirmedPaidPlan]
    : null;

  const isSettlingSubscription =
    isConfirming ||
    !hasAttemptedRefresh ||
    (!hasSettled && (subscriptionQuery.isLoading || subscriptionQuery.isFetching));

  // Fire deduplicated `subscribed` once confirmation settles
  useEffect(() => {
    if (isSettlingSubscription || trackedRef.current) return;
    if (!user?.id || !conversion.shouldTrack || !conversion.confirmedPaidPlan) return;

    trackedRef.current = true;
    trackSubscribed({
      plan: conversion.confirmedPaidPlan,
      planId: conversion.planId,
      planPeriod: conversion.planPeriod,
      source: conversion.source,
      previousPlan: conversion.previousPlan,
      userId: user.id,
      attemptId: conversion.attemptId,
      subscriptionItemId: conversion.subscriptionItemId,
    });
  }, [isSettlingSubscription, user?.id, conversion]);

  // Contextual auto-redirect with bounded wait (up to 5s total) while Convex webhook reconciles,
  // cancellable by the user for keyboard/screen-reader accessibility.
  const redirectStartRef = useRef<number | null>(null);
  useEffect(() => {
    if (
      autoRedirectCancelled ||
      isSettlingSubscription ||
      !conversion.confirmedPaidPlan ||
      conversion.waitingForExpectedPlan ||
      !userLoaded ||
      !user?.id ||
      !userProfile?.handle
    ) {
      return;
    }

    if (redirectStartRef.current === null) {
      redirectStartRef.current = Date.now();
    }

    const destination = conversion.source.startsWith("dashboard_")
      ? `/${userProfile.handle}/dashboard`
      : `/${userProfile.handle}`;

    const convexLagging =
      Boolean(userProfile.subscriptionPlan) &&
      !hasPlanAccess(normalizePlanTier(userProfile.subscriptionPlan), conversion.confirmedPaidPlan);

    const elapsed = Date.now() - redirectStartRef.current;
    const remaining = convexLagging
      ? Math.max(5000 - elapsed, 1000)
      : Math.max(4000 - elapsed, 1000);

    const timer = setTimeout(() => {
      router.push(destination);
    }, remaining);
    return () => clearTimeout(timer);
  }, [
    autoRedirectCancelled,
    isSettlingSubscription,
    conversion.confirmedPaidPlan,
    conversion.waitingForExpectedPlan,
    conversion.source,
    userLoaded,
    user?.id,
    userProfile?.handle,
    userProfile?.subscriptionPlan,
    router,
  ]);

  const isLoadingProfile = convexAuthLoading || (userProfile === undefined && isAuthenticated);
  const profileHandle = userProfile?.handle;
  const fallbackBillingHref = profileHandle ? `/${profileHandle}/account` : "/pricing";

  const liveAnnouncement = !userLoaded
    ? "Loading account status."
    : !user?.id
      ? "Sign in to confirm your plan."
      : isSettlingSubscription
        ? "Confirming your subscription."
        : confirmedPlanEntry && !conversion.waitingForExpectedPlan
          ? `Your ${confirmedPlanEntry.name} plan is active.${
              profileHandle && !autoRedirectCancelled
                ? conversion.source.startsWith("dashboard_")
                  ? " Redirecting to your dashboard."
                  : " Redirecting to your profile."
                : ""
            }`
          : "Your subscription is still syncing. Check your billing status in account settings.";

  return (
    <div className="w-full">
      <div role="status" aria-live="polite" className="sr-only">
        {liveAnnouncement}
      </div>

      {!userLoaded ? (
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center space-y-4">
            <PiSpinnerLight
              className="h-8 w-8 animate-spin mx-auto text-muted-foreground"
              aria-hidden="true"
            />
            <div className="text-muted-foreground">Loading...</div>
          </div>
        </div>
      ) : !user?.id ? (
        <div className="flex min-h-screen items-center justify-center px-4">
          <div className="max-w-md text-center space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Sign in to confirm your plan</h1>
            <p className="text-muted-foreground">
              Sign in to your GetAt.Me account to view your active subscription and unlock your
              features.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild size="lg">
                <Link href="/login">Sign In</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/pricing">View Pricing</Link>
              </Button>
            </div>
          </div>
        </div>
      ) : isSettlingSubscription ? (
        <div className="flex min-h-screen items-center justify-center px-4">
          <div className="text-center space-y-4">
            <PiSpinnerLight
              className="h-10 w-10 animate-spin mx-auto text-primary"
              aria-hidden="true"
            />
            <h1 className="text-2xl font-bold">Confirming your subscription...</h1>
            <p className="text-muted-foreground">
              Refreshing your account entitlements now. This only takes a moment.
            </p>
          </div>
        </div>
      ) : (
        <>
          <section className="border-b border-border/60 bg-muted/10 py-24 pt-32">
            <div className="mx-auto w-full max-w-3xl px-4 text-center space-y-6">
              <div className="flex justify-center" aria-hidden="true">
                <div className="rounded-full bg-primary/10 p-4">
                  <PiCheckCircleLight className="h-12 w-12 text-primary" />
                </div>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                {confirmedPlanEntry && !conversion.waitingForExpectedPlan
                  ? "Your plan is active"
                  : "Check your subscription"}
              </h1>
              {confirmedPlanEntry && !conversion.waitingForExpectedPlan && (
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
                  <PiSparkleLight className="h-4 w-4" aria-hidden="true" />
                  <span>You&rsquo;re now on the {confirmedPlanEntry.name} plan</span>
                </div>
              )}
              <p className="text-muted-foreground text-lg">
                {confirmedPlanEntry && !conversion.waitingForExpectedPlan
                  ? "Your plan’s features are ready to use, including during any applicable trial."
                  : "Your upgraded plan is still syncing or has not been confirmed yet. You can review your billing status from your account settings."}
              </p>
            </div>
          </section>

          <section className="py-12">
            <div className="mx-auto w-full max-w-xl px-4 text-center space-y-6">
              {isLoadingProfile ? (
                <p className="text-muted-foreground">Loading your profile...</p>
              ) : profileHandle ? (
                <>
                  <p className="text-muted-foreground">
                    {confirmedPlanEntry && !conversion.waitingForExpectedPlan
                      ? autoRedirectCancelled
                        ? "Auto-redirect paused. Choose where you want to go next."
                        : conversion.source.startsWith("dashboard_")
                          ? "Redirecting you to your dashboard..."
                          : "Redirecting you to your profile page..."
                      : "Your profile is available while you review your subscription."}
                  </p>
                  <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center">
                    <Button asChild size="lg" onFocus={() => setAutoRedirectCancelled(true)}>
                      <Link href={`/${profileHandle}/dashboard`}>Go to Dashboard</Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      size="lg"
                      onFocus={() => setAutoRedirectCancelled(true)}
                    >
                      <Link href={`/${profileHandle}`}>Go to My Profile</Link>
                    </Button>
                    {confirmedPlanEntry &&
                      !conversion.waitingForExpectedPlan &&
                      !autoRedirectCancelled && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="lg"
                          onClick={() => setAutoRedirectCancelled(true)}
                        >
                          Stay on this page
                        </Button>
                      )}
                  </div>
                </>
              ) : (
                <>
                  <p className="text-muted-foreground">
                    Set up your profile to start using all the new features!
                  </p>
                  <Button asChild size="lg">
                    <Link href="/onboarding">Set Up Profile</Link>
                  </Button>
                </>
              )}
              {!isLoadingProfile && (!confirmedPlanEntry || conversion.waitingForExpectedPlan) && (
                <div>
                  <Button asChild variant="outline">
                    <Link href={fallbackBillingHref}>
                      {profileHandle ? "Manage Billing in Account" : "View Pricing"}
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default function UpgradedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-muted-foreground">Confirming your subscription...</div>
        </div>
      }
    >
      <UpgradedContent />
    </Suspense>
  );
}
