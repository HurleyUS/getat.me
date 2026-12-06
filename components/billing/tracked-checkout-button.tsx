"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { SignedIn, useAuth, useSession } from "@clerk/nextjs";
import { CheckoutButton } from "@clerk/nextjs/experimental";
import { Button, type ButtonProps } from "@/components/ui/button";
import {
  clearPendingCheckout,
  createCheckoutAttempt,
  generateAttemptId,
  sanitizeAnalyticsSource,
  trackCheckoutStarted,
  trackSubscribed,
} from "@/lib/analytics";
import { PLAN_CATALOG, type PaidPlanKey, type PlanPeriod, type PlanTier } from "@/lib/plans";

interface TrackedCheckoutButtonProps {
  planKey: PaidPlanKey;
  planPeriod?: PlanPeriod;
  source: string;
  currentPlan?: PlanTier;
  fallbackHref?: string;
  buttonRef?: React.Ref<HTMLButtonElement>;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  children: React.ReactNode;
}

export function TrackedCheckoutButton({
  planKey,
  planPeriod = "annual",
  source,
  currentPlan = "free",
  fallbackHref,
  buttonRef,
  variant = "default",
  size = "default",
  className,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  children,
}: TrackedCheckoutButtonProps) {
  const { isLoaded, isSignedIn, userId, getToken } = useAuth();
  const { session } = useSession();
  const [attemptId, setAttemptId] = useState(() => generateAttemptId());
  const activeAttemptIdRef = useRef(attemptId);
  const completedRef = useRef(false);

  const plan = PLAN_CATALOG[planKey];
  const safeSource = sanitizeAnalyticsSource(source, "app");
  const pricingHref = fallbackHref ?? `/pricing?source=${encodeURIComponent(safeSource)}`;

  const redirectParams = new URLSearchParams({
    plan: planKey,
    period: planPeriod,
    source: safeSource,
  });
  if (attemptId) {
    redirectParams.set("attempt", attemptId);
  }
  const newSubscriptionRedirectUrl = `/upgraded?${redirectParams.toString()}`;

  const handleCheckoutClick = () => {
    completedRef.current = false;
    try {
      const currentAttempt = attemptId || generateAttemptId();
      activeAttemptIdRef.current = currentAttempt;
      if (userId) {
        createCheckoutAttempt({
          attemptId: currentAttempt,
          userId,
          targetPlan: planKey,
          planPeriod,
          previousPlan: currentPlan,
          source: safeSource,
        });
      }
      trackCheckoutStarted({
        plan: planKey,
        planId: plan.id,
        planPeriod,
        source: safeSource,
        currentPlan,
        isSignedIn: Boolean(isSignedIn),
        attemptId: currentAttempt,
      });
    } catch {
      // Never block Clerk's CheckoutButton (`safeExecute` has no try/catch).
    }
  };

  const handleSubscriptionComplete = () => {
    completedRef.current = true;
    try {
      const completedAttempt = activeAttemptIdRef.current || attemptId || undefined;
      trackSubscribed({
        plan: planKey,
        planId: plan.id,
        planPeriod,
        source: safeSource,
        previousPlan: currentPlan,
        userId,
        attemptId: completedAttempt,
      });
    } catch {
      // Never throw inside Clerk callback.
    }

    const nextAttempt = generateAttemptId();
    activeAttemptIdRef.current = nextAttempt;
    setAttemptId(nextAttempt);

    void session?.reload().catch(() => {});
    void getToken({ skipCache: true }).catch(() => {});
  };

  const handleCheckoutClose = () => {
    if (!completedRef.current) {
      clearPendingCheckout();
    }
    const nextAttempt = generateAttemptId();
    activeAttemptIdRef.current = nextAttempt;
    setAttemptId(nextAttempt);
  };

  if (isLoaded && isSignedIn && userId) {
    return (
      <SignedIn>
        <CheckoutButton
          for="user"
          planId={plan.id}
          planPeriod={planPeriod}
          newSubscriptionRedirectUrl={newSubscriptionRedirectUrl}
          onSubscriptionComplete={handleSubscriptionComplete}
          checkoutProps={{ onClose: handleCheckoutClose }}
        >
          <Button
            ref={buttonRef}
            type="button"
            variant={variant}
            size={size}
            className={className}
            aria-label={ariaLabel}
            aria-describedby={ariaDescribedBy}
            onClick={handleCheckoutClick}
          >
            {children}
          </Button>
        </CheckoutButton>
      </SignedIn>
    );
  }

  return (
    <Button
      asChild
      variant={variant}
      size={size}
      className={className}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
    >
      <Link href={pricingHref}>{children}</Link>
    </Button>
  );
}
