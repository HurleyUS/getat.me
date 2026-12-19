"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PiGlobeLight, PiLock } from "react-icons/pi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CustomDomainProPreview } from "@/components/activation/pro-upsell-previews";
import { UpgradeActionGroup } from "@/components/billing/upgrade-action-group";
import { useResolvedEffectivePlan } from "@/hooks/use-effective-plan";
import { useUpsellImpression } from "@/hooks/use-upsell-impression";
import { sanitizeAnalyticsSource } from "@/lib/analytics";
import { resolveUpsellGateState, shouldTrackUpsellImpression } from "@/lib/limit-upsell";
import type { ProPreviewSurface } from "@/lib/pro-upsell-previews";
import {
  PLAN_CATALOG,
  buildCustomDomainContactHref,
  formatPlanPriceSummary,
  isPlanGateBypassed,
  validateCustomDomain,
  type PlanTier,
} from "@/lib/plans";

interface CustomDomainCardProps {
  handle: string;
  source: string;
  surface?: ProPreviewSurface;
  compact?: boolean;
  headingLevel?: "h2" | "h3";
  effectivePlan?: PlanTier;
  isPlanLoaded?: boolean;
  activeLegacyPlan?: string | null;
  isLegacyPlanChecked?: boolean;
}

export function CustomDomainCard({
  handle,
  source,
  surface,
  compact = false,
  headingLevel = "h3",
  effectivePlan: providedPlan,
  isPlanLoaded: providedLoaded,
  activeLegacyPlan: providedActiveLegacyPlan,
  isLegacyPlanChecked: providedLegacyChecked,
}: CustomDomainCardProps) {
  const router = useRouter();
  const { effectivePlan, isPlanLoaded, isLegacyPlanChecked, activeLegacyPlan, isSignedIn } =
    useResolvedEffectivePlan({
      effectivePlan: providedPlan,
      isPlanLoaded: providedLoaded,
      activeLegacyPlan: providedActiveLegacyPlan,
      isLegacyPlanChecked: providedLegacyChecked,
    });

  const [domain, setDomain] = useState("");
  const [error, setError] = useState("");
  const inputId = useId();
  const helperId = useId();
  const errorId = useId();
  const headingId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const checkoutBtnRef = useRef<HTMLButtonElement | null>(null);

  const gateState = resolveUpsellGateState({
    requiredPlan: "pro",
    effectivePlan,
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
    bypassGates: isPlanGateBypassed(),
  });
  const hasProAccess = gateState.kind === "unlocked";
  const isLegacyPlan = gateState.kind === "legacy_plan";
  const safeSource = sanitizeAnalyticsSource(source, "custom_domain");
  const resolvedSurface: ProPreviewSurface =
    surface ?? (safeSource.includes("dashboard") ? "dashboard" : "profile");
  const proPlan = PLAN_CATALOG.pro;

  const sectionRef = useUpsellImpression<HTMLElement>(
    shouldTrackUpsellImpression(gateState),
    safeSource,
    "pro",
    effectivePlan,
    isSignedIn,
  );

  if (gateState.kind === "loading") {
    return null;
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (gateState.kind === "legacy_plan") {
      router.push("/contact");
      return;
    }

    if (gateState.kind === "upsell") {
      checkoutBtnRef.current?.click();
      return;
    }

    const result = validateCustomDomain(domain);
    if (!result.valid) {
      setError(result.error);
      inputRef.current?.focus();
      return;
    }

    setError("");
    router.push(buildCustomDomainContactHref(result.normalized, handle));
  };

  const HeadingTag = headingLevel;
  const describedBy = error ? `${helperId} ${errorId}` : helperId;
  const actionButtonClass = compact
    ? "w-full h-auto min-h-9 py-2 whitespace-normal text-center"
    : "flex-1 h-auto min-h-9 py-2 whitespace-normal text-center";
  const secondaryButtonClass = compact
    ? "w-full h-auto min-h-9 py-2 whitespace-normal text-center"
    : "h-auto min-h-9 py-2 whitespace-normal text-center";

  return (
    <section ref={sectionRef} aria-labelledby={headingId}>
      <Card className={hasProAccess ? undefined : "border-dashed"}>
        <CardHeader className={compact ? "p-4 pb-2" : undefined}>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <CardTitle className={compact ? "text-base" : undefined}>
                <HeadingTag id={headingId} className="flex items-center gap-2 font-semibold">
                  <PiGlobeLight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>Custom Domain</span>
                  {!hasProAccess && (
                    <>
                      <PiLock
                        className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span className="sr-only"> (Locked — requires Pro plan)</span>
                    </>
                  )}
                </HeadingTag>
              </CardTitle>
              <CardDescription className="mt-1">
                Current URL:{" "}
                <span className="font-mono text-foreground break-all">getat.me/{handle}</span>
              </CardDescription>
            </div>
            <Badge variant="outline" className="shrink-0">
              Pro
            </Badge>
          </div>
        </CardHeader>
        <CardContent className={compact ? "p-4 pt-2 space-y-3" : "space-y-3"}>
          {!hasProAccess && (
            <CustomDomainProPreview
              surface={resolvedSurface}
              handle={handle}
              compact={compact}
              currentPlan={effectivePlan}
              isLegacyPlan={isLegacyPlan}
              legacyPlan={gateState.kind === "legacy_plan" ? gateState.legacyPlan : null}
              trackingEnabled={shouldTrackUpsellImpression(gateState)}
            />
          )}
          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor={inputId}>Your domain</Label>
              <Input
                ref={inputRef}
                id={inputId}
                type="text"
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="yourname.com"
                value={domain}
                disabled={isLegacyPlan}
                onChange={(e) => {
                  setDomain(e.target.value);
                  if (error) setError("");
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={describedBy}
              />
              <p id={helperId} className="text-xs text-muted-foreground">
                {hasProAccess
                  ? "Concierge DNS setup is included with your plan. Enter your domain to request connection with our team."
                  : isLegacyPlan
                    ? "Custom domain setup on an active legacy subscription is handled via billing support to prevent overlapping billing."
                    : `Connect a custom domain with Pro (${formatPlanPriceSummary("pro")}) via concierge DNS setup.`}
              </p>
              {error && (
                <p id={errorId} role="alert" className="text-xs text-destructive">
                  {error}
                </p>
              )}
            </div>

            {gateState.kind === "unlocked" ? (
              <Button
                type="submit"
                size={compact ? "sm" : "default"}
                className="w-full h-auto min-h-9 py-2 whitespace-normal text-center"
              >
                Request Concierge DNS Setup
              </Button>
            ) : (
              <UpgradeActionGroup
                state={gateState}
                planKey="pro"
                source={safeSource}
                currentPlan={effectivePlan}
                buttonRef={checkoutBtnRef}
                size={compact ? "sm" : "default"}
                primaryClassName={actionButtonClass}
                secondaryClassName={secondaryButtonClass}
                upgradeLabel="Upgrade to Pro to Connect"
                upgradeAriaLabel={`Upgrade to Pro to Connect — connect a custom domain (${proPlan.price.annual} billed annually)`}
                compareAriaLabel="Compare Plans for custom domain"
              />
            )}
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
