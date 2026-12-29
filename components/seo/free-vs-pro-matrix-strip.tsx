"use client";

import { useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { SignedOutReferralSync } from "@/components/invites/signed-out-referral-sync";
import { trackFreeVsProMatrixCtaClicked, trackFreeVsProMatrixInteracted } from "@/lib/analytics";
import {
  buildRegisterHref,
  clearPendingHandle,
  persistPendingHandle,
  sanitizeHandleDraftInput,
} from "@/lib/pending-handle";
import type { PlanPeriod } from "@/lib/plans";
import { sanitizeInternalHref } from "@/lib/seo/cta";
import {
  FREE_VS_PRO_MATRIX_FOCUS_OPTIONS,
  buildFreeVsProMatrixPricingHref,
  evaluateFreeVsProMatrix,
  evaluatePreviewHandleDraft,
  formatPreviewRegisterCtaLabel,
  formatShortPreviewStatusHandle,
  getFreeVsProMatrixPreset,
  type FreeVsProMatrixAction,
  type FreeVsProMatrixCtaAction,
  type FreeVsProMatrixFocus,
  type FreeVsProMatrixSurface,
} from "@/lib/seo/free-vs-pro-matrix";
import type { ComparisonSlug, TemplateSlug, UseCaseSlug } from "@/lib/seo/types";
import { cn } from "@/lib/utils";

type FreeVsProMatrixStripProps =
  | {
      readonly surface: Exclude<
        FreeVsProMatrixSurface,
        "compare_detail" | "template_detail" | "use_case_detail"
      >;
      readonly comparisonSlug?: never;
      readonly templateSlug?: never;
      readonly useCaseSlug?: never;
    }
  | {
      readonly surface: "compare_detail";
      readonly comparisonSlug: ComparisonSlug;
      readonly templateSlug?: never;
      readonly useCaseSlug?: never;
    }
  | {
      readonly surface: "template_detail";
      readonly templateSlug: TemplateSlug;
      readonly comparisonSlug?: never;
      readonly useCaseSlug?: never;
    }
  | {
      readonly surface: "use_case_detail";
      readonly useCaseSlug: UseCaseSlug;
      readonly comparisonSlug?: never;
      readonly templateSlug?: never;
    };

const BUTTON_FOCUS_CLASS =
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card";

const SELECTED_CONTROL_CLASS =
  "border-primary bg-primary/15 text-foreground hover:[filter:none] hover:bg-primary/20";

const UNSELECTED_CONTROL_CLASS =
  "border-border bg-background/60 text-muted-foreground hover:[filter:none] hover:border-primary/60 hover:text-foreground";

/**
 * Pure-client, zero-network, strictly zero-PII compact Free vs. Pro feature matrix and
 * handle-claim conversion strip for `/faq` (`#faq-pro-matrix`), `/blog` index
 * (`#blog-index-pro-matrix`), `/templates` hub (`#templates-hub-pro-matrix`),
 * `/contact` (`#contact-pro-matrix`), `/terms` (`#terms-pro-matrix`), all
 * `/compare/[slug]` switcher detail pages (`#compare-detail-pro-matrix`), all
 * `/templates/[slug]` blueprint detail pages (`#template-detail-pro-matrix`), and all
 * `/use-cases/[slug]` workflow detail pages (`#use-case-detail-pro-matrix`).
 *
 * - Grounded strictly in `PLAN_CATALOG` with zero hardcoded dollar literals or unshipped features.
 * - Full-opacity WCAG AA contrast on all focus states (never opacity-dimmed cells).
 * - Guaranteed `0.0px` vertical toggle CLS via invariant row count, invariant border/font sizing,
 *   3-line fixed Pro column header, and sized responsive `min-h` summary/cadence/status slots.
 * - Keeps host pages statically prerendered (zero Convex or dynamic search-param hooks), while
 *   `SignedOutReferralSync` preserves `?ref=` strictly for signed-out visitors.
 */
export function FreeVsProMatrixStrip({
  surface,
  comparisonSlug,
  templateSlug,
  useCaseSlug,
}: FreeVsProMatrixStripProps) {
  const initialPreset = getFreeVsProMatrixPreset(surface);
  const isBlogIndexLayout = initialPreset.layout === "blog_index";
  const isCompareDetailLayout = initialPreset.layout === "compare_detail";
  const headingId = `${initialPreset.anchorId}-heading`;

  const billingLegendId = useId();
  const focusLegendId = useId();
  const handleInputId = useId();
  const handleStatusId = useId();

  const router = useRouter();
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const [activeRef, setActiveRef] = useState<string | null>(null);

  const [billingInterval, setBillingInterval] = useState<PlanPeriod>("annual");
  const [focus, setFocus] = useState<FreeVsProMatrixFocus>("all");
  const [handleDraft, setHandleDraft] = useState("");
  const [showHandleError, setShowHandleError] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  const handleInputRef = useRef<HTMLInputElement | null>(null);

  const isConfirmedSignedIn = Boolean(authLoaded && isSignedIn);
  const effectiveRef = authLoaded && !isSignedIn ? activeRef : null;

  const evaluation = useMemo(
    () =>
      evaluateFreeVsProMatrix({
        surface,
        focus,
        billingInterval,
      }),
    [surface, focus, billingInterval],
  );

  const handleEvaluation = useMemo(() => evaluatePreviewHandleDraft(handleDraft), [handleDraft]);
  const hasCustomHandle = Boolean(handleEvaluation.normalizedValidHandle);
  const hasInvalidDraft = Boolean(handleDraft && handleEvaluation.validationError);
  const showValidationError = hasInvalidDraft && (showHandleError || handleDraft.length >= 3);

  const registerHref = useMemo(
    () =>
      sanitizeInternalHref(
        buildRegisterHref({
          handle: handleEvaluation.normalizedValidHandle,
          ref: effectiveRef,
        }),
        "/register",
      ),
    [effectiveRef, handleEvaluation.normalizedValidHandle],
  );

  const pricingHref = useMemo(
    () => sanitizeInternalHref(buildFreeVsProMatrixPricingHref(surface, "pricing"), "/pricing"),
    [surface],
  );

  const planFitHref = useMemo(
    () =>
      sanitizeInternalHref(
        buildFreeVsProMatrixPricingHref(surface, "plan-fit-estimator"),
        "/pricing#plan-fit-estimator",
      ),
    [surface],
  );

  const emitInteraction = (
    action: FreeVsProMatrixAction,
    nextFocus: FreeVsProMatrixFocus,
    nextInterval: PlanPeriod,
    announcement: string,
  ) => {
    setLiveAnnouncement(announcement);
    trackFreeVsProMatrixInteracted({
      surface,
      ...(surface === "compare_detail" ? { comparisonSlug } : {}),
      ...(surface === "template_detail" ? { templateSlug } : {}),
      ...(surface === "use_case_detail" ? { useCaseSlug } : {}),
      focus: nextFocus,
      billingInterval: nextInterval,
      action,
      hasCustomHandle,
      hasRef: Boolean(effectiveRef),
    });
  };

  const emitCtaClick = (action: FreeVsProMatrixCtaAction) => {
    trackFreeVsProMatrixCtaClicked({
      surface,
      ...(surface === "compare_detail" ? { comparisonSlug } : {}),
      ...(surface === "template_detail" ? { templateSlug } : {}),
      ...(surface === "use_case_detail" ? { useCaseSlug } : {}),
      focus: evaluation.focus,
      billingInterval: evaluation.billingInterval,
      action,
      hasCustomHandle,
      hasRef: Boolean(effectiveRef),
    });
  };

  const handleBillingChange = (nextInterval: PlanPeriod) => {
    if (billingInterval === nextInterval) return;
    setBillingInterval(nextInterval);
    const nextEval = evaluateFreeVsProMatrix({
      surface,
      focus,
      billingInterval: nextInterval,
    });
    emitInteraction(
      "billing_toggled",
      focus,
      nextInterval,
      `${nextInterval === "annual" ? "Annual" : "Monthly"} billing selected: ${nextEval.proPlanName} is ${nextEval.activePriceDisplay}.`,
    );
  };

  const handleFocusChange = (nextFocus: FreeVsProMatrixFocus) => {
    if (focus === nextFocus) return;
    setFocus(nextFocus);
    const nextEval = evaluateFreeVsProMatrix({
      surface,
      focus: nextFocus,
      billingInterval,
    });
    const label =
      FREE_VS_PRO_MATRIX_FOCUS_OPTIONS.find((opt) => opt.id === nextFocus)?.label ?? nextFocus;
    emitInteraction(
      "focus_selected",
      nextFocus,
      billingInterval,
      `Highlighted ${label} plan details. ${nextEval.focusSummaryText}`,
    );
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = sanitizeHandleDraftInput(event.target.value);
    setHandleDraft(cleaned);
    if (!cleaned) {
      setShowHandleError(false);
    }
  };

  const handleInputBlur = () => {
    if (!handleDraft) return;
    setShowHandleError(true);
    if (handleEvaluation.validationError) {
      setLiveAnnouncement(handleEvaluation.validationError);
    }
  };

  const prepareSignedOutRegisterHandoff = (): boolean => {
    if (hasInvalidDraft) {
      setShowHandleError(true);
      if (handleEvaluation.validationError) {
        setLiveAnnouncement(handleEvaluation.validationError);
      }
      handleInputRef.current?.focus();
      return false;
    }

    if (handleEvaluation.normalizedValidHandle) {
      persistPendingHandle(handleEvaluation.normalizedValidHandle);
    } else {
      clearPendingHandle();
    }

    emitCtaClick("cta_register");
    return true;
  };

  const handleRegisterClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!prepareSignedOutRegisterHandoff()) {
      event.preventDefault();
    }
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (isConfirmedSignedIn) {
      emitCtaClick("cta_dashboard");
      router.push("/onboarding");
      return;
    }
    if (prepareSignedOutRegisterHandoff()) {
      router.push(registerHref);
    }
  };

  let handleStatusText = "Optional — preview your getat.me URL & carry it into free sign-up.";
  let handleStatusClass = "text-muted-foreground";
  if (showValidationError && handleEvaluation.validationError) {
    handleStatusText = handleEvaluation.validationError;
    handleStatusClass = "font-medium text-destructive";
  } else if (handleEvaluation.normalizedValidHandle) {
    handleStatusText = `Ready for getat.me/${formatShortPreviewStatusHandle(handleEvaluation.normalizedValidHandle)} in free sign-up.`;
    handleStatusClass = "font-medium text-primary";
  } else if (handleDraft.length > 0 && handleDraft.length < 3) {
    handleStatusText = "Keep typing — handles need 3–32 characters.";
  }

  const registerCtaLabel = formatPreviewRegisterCtaLabel(handleEvaluation.normalizedValidHandle);
  const isFreeFocused = evaluation.focus === "free";
  const isProFocused = evaluation.focus === "pro";

  const freeColumnHighlightClass = isFreeFocused
    ? "bg-primary/10 text-foreground ring-1 ring-inset ring-primary/50"
    : "bg-background/60 text-muted-foreground";

  const proColumnHighlightClass = isProFocused
    ? "bg-primary/10 text-foreground ring-1 ring-inset ring-primary/50"
    : evaluation.focus === "all"
      ? "bg-primary/5 text-foreground"
      : "bg-background/60 text-muted-foreground";

  const freeMobileCardClass = isFreeFocused
    ? "border-primary bg-primary/10 ring-1 ring-inset ring-primary/50 text-foreground"
    : "border-border/60 bg-background/60 text-muted-foreground";

  const proMobileCardClass = isProFocused
    ? "border-primary bg-primary/10 ring-1 ring-inset ring-primary/50 text-foreground"
    : evaluation.focus === "all"
      ? "border-primary/40 bg-primary/5 text-foreground"
      : "border-border/60 bg-background/60 text-muted-foreground";

  const matrixBody = (
    <div className="space-y-5 min-w-0">
      {/* Controls Row: Billing Cadence + Plan Focus */}
      <div
        className={cn(
          "grid grid-cols-1 gap-4 min-w-0",
          isBlogIndexLayout ? "sm:grid-cols-2" : "md:grid-cols-12 md:items-start",
        )}
      >
        <fieldset
          aria-labelledby={billingLegendId}
          className={cn("space-y-2 min-w-0", !isBlogIndexLayout && "md:col-span-6")}
        >
          <legend id={billingLegendId} className="text-xs font-semibold text-foreground">
            Billing cadence (live Clerk Billing rates)
          </legend>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={evaluation.billingInterval === "annual"}
              onClick={() => handleBillingChange("annual")}
              className={cn(
                "min-h-11 min-w-0 rounded-lg border px-2.5 py-2 text-center text-xs font-semibold transition-colors",
                BUTTON_FOCUS_CLASS,
                evaluation.billingInterval === "annual"
                  ? SELECTED_CONTROL_CLASS
                  : UNSELECTED_CONTROL_CLASS,
              )}
            >
              <span className="block min-w-0 truncate">{evaluation.annualToggleLabel}</span>
            </button>
            <button
              type="button"
              aria-pressed={evaluation.billingInterval === "month"}
              onClick={() => handleBillingChange("month")}
              className={cn(
                "min-h-11 min-w-0 rounded-lg border px-2.5 py-2 text-center text-xs font-semibold transition-colors",
                BUTTON_FOCUS_CLASS,
                evaluation.billingInterval === "month"
                  ? SELECTED_CONTROL_CLASS
                  : UNSELECTED_CONTROL_CLASS,
              )}
            >
              <span>Monthly</span>
            </button>
          </div>
          <p className="mb-0 min-h-[68px] sm:min-h-[44px] md:min-h-[64px] lg:min-h-[44px] text-xs leading-relaxed text-muted-foreground tabular-nums">
            {evaluation.cadenceDetailText}
          </p>
        </fieldset>

        <fieldset
          aria-labelledby={focusLegendId}
          className={cn("space-y-2 min-w-0", !isBlogIndexLayout && "md:col-span-6")}
        >
          <legend id={focusLegendId} className="text-xs font-semibold text-foreground">
            Highlight plan column
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {FREE_VS_PRO_MATRIX_FOCUS_OPTIONS.map((option) => {
              const isSelected = evaluation.focus === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleFocusChange(option.id)}
                  className={cn(
                    "min-h-11 min-w-0 rounded-lg border px-2 py-2 text-center text-xs font-semibold transition-colors",
                    BUTTON_FOCUS_CLASS,
                    isSelected ? SELECTED_CONTROL_CLASS : UNSELECTED_CONTROL_CLASS,
                  )}
                >
                  <span className="block min-w-0 truncate">{option.label}</span>
                </button>
              );
            })}
          </div>
          <div
            className={cn(
              "flex items-start rounded-lg border border-primary/30 bg-primary/10 px-3 py-2",
              isBlogIndexLayout
                ? "min-h-[104px] sm:min-h-[76px]"
                : "min-h-[96px] sm:min-h-[76px] md:min-h-[88px] lg:min-h-[76px]",
            )}
          >
            <p className="mb-0 text-xs leading-snug text-foreground tabular-nums">
              {evaluation.focusSummaryText}
            </p>
          </div>
        </fieldset>
      </div>

      {/* Mobile (< sm): Stacked 1-Col Per-Feature Cards (0px horizontal overflow at 375px) */}
      <div className="space-y-2.5 sm:hidden min-w-0">
        {evaluation.rows.map((row) => (
          <div
            key={row.id}
            className="rounded-xl border border-border bg-background/50 p-3.5 space-y-2.5 min-w-0"
          >
            <h3 className="text-sm font-bold text-foreground">{row.feature}</h3>
            <dl className="space-y-2 min-w-0">
              <div
                className={cn(
                  "rounded-lg border px-3 py-2 space-y-1 transition-colors min-w-0",
                  freeMobileCardClass,
                )}
              >
                <dt className="flex items-center justify-between gap-2 text-xs font-semibold text-foreground">
                  <span>{evaluation.freePlanName}</span>
                  <span className="tabular-nums whitespace-nowrap text-muted-foreground">
                    {evaluation.freePriceDisplay}
                  </span>
                </dt>
                <dd className="text-xs leading-snug [overflow-wrap:anywhere]">{row.freeValue}</dd>
              </div>
              <div
                className={cn(
                  "rounded-lg border px-3 py-2 space-y-1 transition-colors min-w-0",
                  proMobileCardClass,
                )}
              >
                <dt className="flex items-center justify-between gap-2 text-xs font-semibold text-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Check className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                    <span>{evaluation.proPlanName}</span>
                  </span>
                  <span className="tabular-nums whitespace-nowrap text-primary">
                    {evaluation.activePriceDisplay}
                  </span>
                </dt>
                <dd className="text-xs leading-snug [overflow-wrap:anywhere]">{row.proValue}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>

      {/* Tablet / Desktop (>= sm): Semantic table-fixed Free vs Pro Comparison Table */}
      <div className="hidden sm:block overflow-hidden rounded-xl border border-border bg-card min-w-0">
        <table className="w-full table-fixed border-collapse text-left text-xs sm:text-sm">
          <caption className="sr-only">
            Side-by-side comparison of GetAt.Me Free and Pro plans across links, themes, native
            bookings, client reviews, analytics, and custom domain setup.
          </caption>
          <thead className="border-b border-border bg-popover">
            <tr>
              <th scope="col" className="w-[26%] p-3.5 align-top font-semibold text-foreground">
                Capability
              </th>
              <th
                scope="col"
                className={cn(
                  "w-[37%] border-l border-border/60 p-3.5 align-top transition-colors",
                  isFreeFocused ? "bg-primary/15 text-foreground" : "text-foreground",
                )}
              >
                <span className="block font-bold leading-snug">{evaluation.freePlanName}</span>
                <span className="block text-sm font-bold text-foreground tabular-nums whitespace-nowrap">
                  {evaluation.freePriceDisplay}
                </span>
                <span className="block text-xs font-medium text-foreground/90 whitespace-nowrap">
                  free forever
                </span>
              </th>
              <th
                scope="col"
                className={cn(
                  "w-[37%] border-l border-border/60 p-3.5 align-top transition-colors",
                  isProFocused
                    ? "bg-primary/15 text-foreground"
                    : evaluation.focus === "all"
                      ? "bg-primary/10 text-foreground"
                      : "text-foreground",
                )}
              >
                <span className="block font-bold leading-snug">{evaluation.proPlanName}</span>
                <span className="block text-sm font-bold text-primary tabular-nums whitespace-nowrap">
                  {evaluation.activePriceDisplay}
                </span>
                <span className="block text-xs font-medium text-foreground/90 whitespace-nowrap">
                  {evaluation.proCadenceSubline}
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {evaluation.rows.map((row) => (
              <tr key={row.id}>
                <th
                  scope="row"
                  className="p-3.5 align-top font-semibold text-foreground [overflow-wrap:anywhere]"
                >
                  {row.feature}
                </th>
                <td
                  className={cn(
                    "border-l border-border/60 p-3.5 align-top leading-snug transition-colors [overflow-wrap:anywhere]",
                    freeColumnHighlightClass,
                  )}
                >
                  {row.freeValue}
                </td>
                <td
                  className={cn(
                    "border-l border-border/60 p-3.5 align-top leading-snug transition-colors [overflow-wrap:anywhere]",
                    proColumnHighlightClass,
                  )}
                >
                  {row.proValue}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Zero-Network Handle-Claim Input & Auth-Stable CTA Bar */}
      <div className="rounded-xl border border-primary/35 bg-background/60 p-4 space-y-3.5 min-w-0">
        <div
          className={cn(
            "grid grid-cols-1 gap-3.5 min-w-0",
            !isBlogIndexLayout && "lg:grid-cols-12 lg:items-start",
          )}
        >
          <div className={cn("space-y-1.5 min-w-0", !isBlogIndexLayout && "lg:col-span-5")}>
            <label htmlFor={handleInputId} className="block text-xs font-semibold text-foreground">
              Claim your handle (start {evaluation.freePlanName} forever, upgrade anytime)
            </label>
            <div
              onClick={() => handleInputRef.current?.focus()}
              className={cn(
                "flex min-h-11 min-w-0 cursor-text items-center rounded-lg border bg-popover/70 px-3 transition-colors focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 focus-within:ring-offset-card",
                showValidationError
                  ? "border-destructive"
                  : hasCustomHandle
                    ? "border-primary/70"
                    : "border-border hover:border-primary/60",
              )}
            >
              <span
                aria-hidden="true"
                className="shrink-0 select-none font-mono text-base text-muted-foreground"
              >
                getat.me/
              </span>
              <input
                ref={handleInputRef}
                id={handleInputId}
                name="matrix_preview_handle"
                type="text"
                inputMode="text"
                enterKeyHint="go"
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={64}
                value={handleDraft}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
                onKeyDown={handleInputKeyDown}
                placeholder="yourname"
                aria-describedby={handleStatusId}
                aria-invalid={showValidationError || undefined}
                className="min-h-11 min-w-0 w-full flex-1 bg-transparent py-2 font-mono text-base text-foreground placeholder:text-muted-foreground focus:outline-hidden"
              />
            </div>
            <p
              id={handleStatusId}
              className={cn(
                "mb-0 min-h-11 text-xs leading-snug [overflow-wrap:anywhere]",
                handleStatusClass,
              )}
            >
              {handleStatusText}
            </p>
          </div>

          <div
            className={cn(
              "flex flex-col gap-2.5 min-w-0",
              isBlogIndexLayout
                ? "sm:flex-row sm:items-stretch"
                : "sm:flex-row sm:items-stretch lg:col-span-7 lg:pt-5",
            )}
          >
            {isConfirmedSignedIn ? (
              <Link
                href="/onboarding"
                onClick={() => emitCtaClick("cta_dashboard")}
                className={cn(
                  "inline-flex min-h-11 min-w-0 w-full sm:flex-1 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90",
                  BUTTON_FOCUS_CLASS,
                )}
              >
                <span className="min-w-0 truncate">Open Your GetAt.Me Page</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href={registerHref}
                rel="nofollow"
                prefetch={false}
                onClick={handleRegisterClick}
                className={cn(
                  "inline-flex min-h-11 min-w-0 w-full sm:flex-1 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90",
                  BUTTON_FOCUS_CLASS,
                )}
              >
                <span className="min-w-0 truncate">{registerCtaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            )}

            <Link
              href={pricingHref}
              onClick={() => emitCtaClick("cta_pricing")}
              className={cn(
                "inline-flex min-h-11 w-full sm:w-auto sm:shrink-0 items-center justify-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary/60 hover:bg-accent hover:text-accent-foreground",
                BUTTON_FOCUS_CLASS,
              )}
            >
              <span>{isBlogIndexLayout ? "Compare Plans" : "View Pricing"}</span>
            </Link>

            {!isBlogIndexLayout ? (
              <Link
                href={planFitHref}
                onClick={() => emitCtaClick("cta_plan_fit")}
                className={cn(
                  "inline-flex min-h-11 w-full sm:w-auto sm:shrink-0 items-center justify-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary/60 hover:bg-accent hover:text-accent-foreground",
                  BUTTON_FOCUS_CLASS,
                )}
              >
                <span>Plan Fit</span>
              </Link>
            ) : null}
          </div>
        </div>

        <p className="mb-0 text-xs leading-snug text-muted-foreground">
          {evaluation.proMaxFootnote}
        </p>
      </div>
    </div>
  );

  if (isBlogIndexLayout) {
    return (
      <section
        id={evaluation.preset.anchorId}
        tabIndex={-1}
        aria-labelledby={headingId}
        className="mt-10 w-full min-w-0 overflow-x-clip scroll-mt-[84px] rounded-2xl border border-primary/35 bg-card p-4 sm:p-6 space-y-5 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
      >
        {authLoaded && !isSignedIn ? <SignedOutReferralSync onRefChange={setActiveRef} /> : null}

        <div className="space-y-2 min-w-0">
          <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 truncate">{evaluation.preset.eyebrow}</span>
          </div>
          <h2
            id={headingId}
            className="text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            {evaluation.preset.heading}
          </h2>
          <p className="mb-0 text-sm leading-relaxed text-muted-foreground">
            {evaluation.preset.subheading}
          </p>
        </div>

        {matrixBody}

        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {liveAnnouncement}
        </div>
      </section>
    );
  }

  return (
    <section
      id={evaluation.preset.anchorId}
      tabIndex={-1}
      aria-labelledby={headingId}
      className={cn(
        "w-full overflow-x-clip scroll-mt-[84px] py-14 sm:py-16 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset",
        isCompareDetailLayout
          ? "border-t border-border/50 bg-background"
          : "border-t border-border/40 bg-card/20",
      )}
    >
      {authLoaded && !isSignedIn ? <SignedOutReferralSync onRefChange={setActiveRef} /> : null}

      <div className="mx-auto max-w-5xl px-4 space-y-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 truncate">{evaluation.preset.eyebrow}</span>
          </div>
          <h2 id={headingId} className="text-2xl font-bold tracking-tight sm:text-3xl">
            {evaluation.preset.heading}
          </h2>
          <p className="mb-0 text-sm sm:text-base text-muted-foreground">
            {evaluation.preset.subheading}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 min-w-0">
          {matrixBody}
        </div>

        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {liveAnnouncement}
        </div>
      </div>
    </section>
  );
}
