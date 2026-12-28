"use client";

import { useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { ArrowRight, Calendar, Check, Globe, Sparkles, Star } from "lucide-react";
import { SignedOutReferralSync } from "@/components/invites/signed-out-referral-sync";
import {
  sanitizeAnalyticsSource,
  trackThemePreviewerCtaClicked,
  trackThemePreviewerInteracted,
} from "@/lib/analytics";
import {
  buildRegisterHref,
  clearPendingHandle,
  persistPendingHandle,
  sanitizeHandleDraftInput,
} from "@/lib/pending-handle";
import { PLAN_CATALOG } from "@/lib/plans";
import { sanitizeInternalHref } from "@/lib/seo/cta";
import { TEMPLATE_PAGES } from "@/lib/seo/templates";
import {
  DEFAULT_PREVIEWER_MODULES,
  PREVIEWER_PRO_MODULES,
  PREVIEW_BOOKING_SLOTS,
  PREVIEW_TESTIMONIAL_SAMPLE,
  buildPreviewerPricingHref,
  evaluatePreviewHandleDraft,
  evaluatePreviewerPlanSummary,
  formatPreviewCustomDomain,
  formatPreviewRegisterCtaLabel,
  getBlueprintShortTabLabel,
  resolvePreviewDisplayHandle,
  type PreviewerModulesState,
  type ThemePreviewerModule,
} from "@/lib/seo/theme-previewer";
import type { TemplatePageData, TemplateSlug } from "@/lib/seo/types";
import { BUILT_IN_THEMES, BUILT_IN_THEME_BY_SLUG, type ThemeSlug } from "@/lib/themes";
import { cn } from "@/lib/utils";

interface LiveThemePreviewerProps {
  readonly mode: "hub" | "detail";
  readonly source: string;
  readonly initialTemplateSlug?: TemplateSlug;
}

function resolveInitialTemplate(slug?: TemplateSlug): TemplatePageData {
  if (slug) {
    const match = TEMPLATE_PAGES.find((tpl) => tpl.slug === slug);
    if (match) return match;
  }
  return TEMPLATE_PAGES[0]!;
}

function getGridColumnCount(container: HTMLElement | null): number {
  if (!container || typeof window === "undefined") return 1;
  try {
    const columns = window
      .getComputedStyle(container)
      .gridTemplateColumns.split(" ")
      .filter((token) => token.trim().length > 0).length;
    return Math.max(1, columns);
  } catch {
    return 1;
  }
}

export function LiveThemePreviewer({ mode, source, initialTemplateSlug }: LiveThemePreviewerProps) {
  const initialTemplate = resolveInitialTemplate(initialTemplateSlug);

  const headingId = "live-theme-previewer-heading";
  const tabIdPrefix = useId();
  const panelId = useId();
  const themeLegendId = useId();
  const modulesLegendId = useId();
  const handleInputId = useId();
  const handleStatusId = useId();

  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const [activeRef, setActiveRef] = useState<string | null>(null);

  const [selectedTemplateSlug, setSelectedTemplateSlug] = useState<TemplateSlug>(
    initialTemplate.slug,
  );
  const [selectedThemeSlug, setSelectedThemeSlug] = useState<ThemeSlug>(
    initialTemplate.primaryTheme,
  );
  const [modules, setModules] = useState<PreviewerModulesState>(DEFAULT_PREVIEWER_MODULES);
  const [handleDraft, setHandleDraft] = useState("");
  const [showHandleError, setShowHandleError] = useState(false);
  const [liveStatusAnnouncement, setLiveStatusAnnouncement] = useState("");

  const tablistRef = useRef<HTMLDivElement | null>(null);
  const tabButtonRefs = useRef<Partial<Record<TemplateSlug, HTMLButtonElement | null>>>({});
  const handleInputRef = useRef<HTMLInputElement | null>(null);

  const surface = mode === "hub" ? "templates_hub" : "template_detail";
  const safeSource = sanitizeAnalyticsSource(source, "templates_hub");
  const isConfirmedSignedIn = Boolean(authLoaded && isSignedIn);
  const effectiveRef = authLoaded && !isSignedIn ? activeRef : null;

  const activeTemplate = useMemo(
    () =>
      mode === "detail"
        ? initialTemplate
        : (TEMPLATE_PAGES.find((tpl) => tpl.slug === selectedTemplateSlug) ?? initialTemplate),
    [initialTemplate, mode, selectedTemplateSlug],
  );

  const activeTheme =
    BUILT_IN_THEME_BY_SLUG.get(selectedThemeSlug) ??
    BUILT_IN_THEME_BY_SLUG.get(activeTemplate.primaryTheme) ??
    BUILT_IN_THEMES[0]!;

  const handleEvaluation = useMemo(() => evaluatePreviewHandleDraft(handleDraft), [handleDraft]);
  const displayHandle = useMemo(
    () => resolvePreviewDisplayHandle(handleDraft, activeTemplate.mockHandle),
    [activeTemplate.mockHandle, handleDraft],
  );
  const previewCustomDomain = useMemo(
    () => formatPreviewCustomDomain(displayHandle),
    [displayHandle],
  );
  const planSummary = useMemo(() => evaluatePreviewerPlanSummary(modules), [modules]);

  const pricingHref = useMemo(
    () =>
      sanitizeInternalHref(buildPreviewerPricingHref(safeSource), "/pricing#plan-fit-estimator"),
    [safeSource],
  );

  const registerHref = useMemo(
    () =>
      buildRegisterHref({
        handle: handleEvaluation.normalizedValidHandle,
        ref: effectiveRef,
      }),
    [effectiveRef, handleEvaluation.normalizedValidHandle],
  );

  const hasCustomHandle = Boolean(handleEvaluation.normalizedValidHandle);
  const hasInvalidDraft = Boolean(handleDraft && handleEvaluation.validationError);
  const showValidationError = hasInvalidDraft && (showHandleError || handleDraft.length >= 3);

  const selectTemplate = (nextTemplate: TemplatePageData, moveFocus = false) => {
    setSelectedTemplateSlug(nextTemplate.slug);
    setSelectedThemeSlug(nextTemplate.primaryTheme);
    const nextTheme = BUILT_IN_THEME_BY_SLUG.get(nextTemplate.primaryTheme) ?? activeTheme;
    setLiveStatusAnnouncement(
      `Previewing ${nextTemplate.shortName} with ${nextTheme.name} theme. Recommended tier: ${planSummary.planName}.`,
    );
    trackThemePreviewerInteracted({
      surface,
      templateSlug: nextTemplate.slug,
      themeSlug: nextTemplate.primaryTheme,
      action: "template_selected",
      recommendedTier: planSummary.recommendedTier,
      hasCustomHandle,
      hasRef: Boolean(effectiveRef),
    });
    if (moveFocus) {
      tabButtonRefs.current[nextTemplate.slug]?.focus();
    }
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    const count = TEMPLATE_PAGES.length;
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % count;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + count) % count;
    } else if (event.key === "ArrowDown") {
      const cols = getGridColumnCount(tablistRef.current);
      nextIndex = (currentIndex + cols) % count;
    } else if (event.key === "ArrowUp") {
      const cols = getGridColumnCount(tablistRef.current);
      nextIndex = (currentIndex - cols + count) % count;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = count - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    const target = TEMPLATE_PAGES[nextIndex];
    if (target) {
      selectTemplate(target, true);
    }
  };

  const handleThemeSelect = (themeSlug: ThemeSlug) => {
    if (selectedThemeSlug === themeSlug) return;
    setSelectedThemeSlug(themeSlug);
    const nextTheme = BUILT_IN_THEME_BY_SLUG.get(themeSlug);
    if (nextTheme) {
      setLiveStatusAnnouncement(
        `Switched preview theme to ${nextTheme.name} on ${activeTemplate.shortName}.`,
      );
    }
    trackThemePreviewerInteracted({
      surface,
      templateSlug: activeTemplate.slug,
      themeSlug,
      action: "theme_selected",
      recommendedTier: planSummary.recommendedTier,
      hasCustomHandle,
      hasRef: Boolean(effectiveRef),
    });
  };

  const handleModuleToggle = (moduleId: ThemePreviewerModule) => {
    const nextEnabled = !modules[moduleId];
    const nextModules: PreviewerModulesState = {
      ...modules,
      [moduleId]: nextEnabled,
    };
    const nextSummary = evaluatePreviewerPlanSummary(nextModules);
    const modDef = PREVIEWER_PRO_MODULES.find((item) => item.id === moduleId);
    setModules(nextModules);
    setLiveStatusAnnouncement(
      `${modDef?.label ?? "Pro module"} preview ${nextEnabled ? "enabled" : "disabled"}. Recommended tier: ${nextSummary.planName}.`,
    );
    trackThemePreviewerInteracted({
      surface,
      templateSlug: activeTemplate.slug,
      themeSlug: activeTheme.slug,
      action: "module_toggled",
      module: moduleId,
      recommendedTier: nextSummary.recommendedTier,
      hasCustomHandle,
      hasRef: Boolean(effectiveRef),
    });
  };

  const handleHandleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = sanitizeHandleDraftInput(event.target.value);
    setHandleDraft(cleaned);
    if (!cleaned) {
      setShowHandleError(false);
    }
  };

  const handleRegisterClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (hasInvalidDraft) {
      event.preventDefault();
      setShowHandleError(true);
      handleInputRef.current?.focus();
      return;
    }

    if (handleEvaluation.normalizedValidHandle) {
      persistPendingHandle(handleEvaluation.normalizedValidHandle);
    } else {
      clearPendingHandle();
    }

    trackThemePreviewerCtaClicked({
      surface,
      templateSlug: activeTemplate.slug,
      themeSlug: activeTheme.slug,
      action: "cta_register",
      recommendedTier: planSummary.recommendedTier,
      hasCustomHandle: Boolean(handleEvaluation.normalizedValidHandle),
      hasRef: Boolean(effectiveRef),
    });
  };

  const handlePricingClick = () => {
    trackThemePreviewerCtaClicked({
      surface,
      templateSlug: activeTemplate.slug,
      themeSlug: activeTheme.slug,
      action: "cta_pricing",
      recommendedTier: planSummary.recommendedTier,
      hasCustomHandle,
      hasRef: Boolean(effectiveRef),
    });
  };

  const primaryThemeDef = BUILT_IN_THEME_BY_SLUG.get(activeTemplate.primaryTheme);
  const alternateThemeDef = BUILT_IN_THEME_BY_SLUG.get(activeTemplate.alternateTheme);

  let handleStatusText =
    "Optional — type your handle to preview it live and carry it into sign-up.";
  let handleStatusClass = "text-muted-foreground";
  if (showValidationError && handleEvaluation.validationError) {
    handleStatusText = handleEvaluation.validationError;
    handleStatusClass = "font-medium text-destructive";
  } else if (handleEvaluation.normalizedValidHandle) {
    handleStatusText = `Ready to carry getat.me/${handleEvaluation.normalizedValidHandle} into free sign-up.`;
    handleStatusClass = "font-medium text-primary";
  } else if (handleDraft.length > 0 && handleDraft.length < 3) {
    handleStatusText = "Keep typing — handles need 3–32 characters.";
  }

  const registerCtaLabel = formatPreviewRegisterCtaLabel(handleEvaluation.normalizedValidHandle);

  const previewPhoneMarkup = (
    <div className="space-y-4">
      <div
        className="mx-auto w-full max-w-sm min-w-0 overflow-hidden rounded-2xl border border-border/70 p-4 sm:p-5 shadow-md"
        style={{ backgroundColor: activeTheme.previewBg, color: activeTheme.previewText }}
      >
        <div className="mx-auto w-full min-w-0 space-y-3.5">
          {/* Fixed single-line URL / Custom Domain bar */}
          <div className="flex h-7 min-w-0 flex-nowrap items-center justify-between gap-2 text-xs">
            <span className="min-w-0 flex-1 truncate font-mono">
              {modules.custom_domain ? previewCustomDomain : `getat.me/${displayHandle}`}
            </span>
            <span
              className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: activeTheme.previewAccent,
                color: activeTheme.previewAccentText,
              }}
            >
              {modules.custom_domain ? "Concierge DNS" : activeTheme.name}
            </span>
          </div>

          {/* Profile header block */}
          <div
            className="rounded-xl p-4 text-center space-y-2"
            style={{ backgroundColor: activeTheme.previewCard }}
          >
            <div
              className="mx-auto flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold"
              style={{
                backgroundColor: activeTheme.previewAccent,
                color: activeTheme.previewAccentText,
              }}
            >
              {activeTemplate.mockHeadline.slice(0, 2).toUpperCase()}
            </div>
            <p
              className="mb-0 truncate text-sm font-bold"
              style={{ color: activeTheme.previewText }}
            >
              {activeTemplate.mockHeadline}
            </p>
            <p
              className="mb-0 min-h-[56px] text-xs leading-relaxed opacity-90 sm:min-h-10"
              style={{ color: activeTheme.previewText }}
            >
              {activeTemplate.mockBio}
            </p>
            <div className="pt-0.5">
              <span
                className="inline-block max-w-full truncate rounded-full px-3 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: activeTheme.previewAccent,
                  color: activeTheme.previewAccentText,
                }}
              >
                {activeTemplate.mockHighlightPill}
              </span>
            </div>
          </div>

          {/* Core blueprint link stack (strictly non-interactive divs) */}
          <div className="space-y-2">
            {activeTemplate.mockLinks.map((label) => (
              <div
                key={label}
                className="truncate rounded-lg border px-3.5 py-2.5 text-center text-xs font-semibold"
                style={{
                  backgroundColor: activeTheme.previewCard,
                  borderColor: activeTheme.previewAccent,
                  color: activeTheme.previewText,
                }}
              >
                {label}
              </div>
            ))}
          </div>

          {/* Fixed-height Pro Booking Form preview slot (0.0px vertical CLS) */}
          <div
            className="flex min-h-[128px] flex-col justify-between rounded-xl border p-3"
            style={{
              backgroundColor: activeTheme.previewCard,
              borderColor: activeTheme.previewAccent,
              borderStyle: modules.booking ? "solid" : "dashed",
              color: activeTheme.previewText,
            }}
          >
            {modules.booking ? (
              <>
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <span className="inline-flex items-center gap-1.5 min-w-0 truncate text-xs font-bold">
                    <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">30-Min Booking Form</span>
                  </span>
                  <span
                    className="shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: activeTheme.previewAccent,
                      color: activeTheme.previewAccentText,
                    }}
                  >
                    Sample · {PLAN_CATALOG.pro.name}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 pt-2">
                  {PREVIEW_BOOKING_SLOTS.map((slot) => (
                    <span
                      key={slot}
                      className="truncate rounded-md px-1.5 py-1 text-center text-[10px] font-semibold"
                      style={{
                        backgroundColor: activeTheme.previewAccent,
                        color: activeTheme.previewAccentText,
                      }}
                    >
                      {slot}
                    </span>
                  ))}
                </div>
                <p className="mb-0 pt-1.5 text-[11px] opacity-90">
                  Default Mon–Fri 9–5 · Owner .ics calendar export
                </p>
              </>
            ) : (
              <div className="flex h-full flex-col justify-center gap-1 py-1 text-center">
                <p className="mb-0 text-xs font-semibold">
                  Native 30-Min Booking Form ({PLAN_CATALOG.pro.name})
                </p>
                <p className="mb-0 text-[11px] opacity-90">
                  Toggle on to preview Mon–Fri booking slots &amp; .ics export
                </p>
              </div>
            )}
          </div>

          {/* Fixed-height Pro Client Ratings & Testimonials slot (0.0px vertical CLS) */}
          <div
            className="flex min-h-[104px] flex-col justify-between rounded-xl border p-3"
            style={{
              backgroundColor: activeTheme.previewCard,
              borderColor: activeTheme.previewAccent,
              borderStyle: modules.ratings ? "solid" : "dashed",
              color: activeTheme.previewText,
            }}
          >
            {modules.ratings ? (
              <>
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <span
                    className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: activeTheme.previewAccent,
                      color: activeTheme.previewAccentText,
                    }}
                  >
                    <Star className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{PREVIEW_TESTIMONIAL_SAMPLE.ratingLabel}</span>
                  </span>
                  <span className="min-w-0 truncate text-[11px] opacity-90">
                    {PREVIEW_TESTIMONIAL_SAMPLE.attribution} · {PLAN_CATALOG.pro.name}
                  </span>
                </div>
                <p className="mb-0 pt-1.5 text-xs leading-snug">
                  &ldquo;{PREVIEW_TESTIMONIAL_SAMPLE.quote}&rdquo;
                </p>
              </>
            ) : (
              <div className="flex h-full flex-col justify-center gap-1 py-1 text-center">
                <p className="mb-0 text-xs font-semibold">
                  Client Ratings &amp; Testimonials ({PLAN_CATALOG.pro.name})
                </p>
                <p className="mb-0 text-[11px] opacity-90">
                  Toggle on to preview a client review strip on this theme
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Plan Summary & Direct Conversion CTAs (fixed height across auth states & toggles) */}
      <div className="mx-auto w-full max-w-sm rounded-xl border border-primary/35 bg-card p-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2 min-w-0">
          <span className="text-xs font-semibold uppercase tracking-wide text-primary">
            Previewed Setup · {planSummary.planName}
          </span>
          <span className="shrink-0 text-sm font-bold text-foreground tabular-nums">
            {planSummary.priceHeadline}
          </span>
        </div>

        <p className="mb-0 min-h-[104px] text-xs leading-relaxed text-muted-foreground sm:min-h-[84px]">
          {planSummary.priceDetail}
        </p>

        <div className="flex flex-col gap-2.5 pt-1">
          {isConfirmedSignedIn ? (
            <>
              <Link
                href={pricingHref}
                onClick={handlePricingClick}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <span>Compare {PLAN_CATALOG.pro.name} Plans &amp; Fit</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                href="/onboarding"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-border bg-background/60 px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary/60 hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <span>Open Your GetAt.Me Page</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href={registerHref}
                rel="nofollow"
                prefetch={false}
                onClick={handleRegisterClick}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <span className="truncate">{registerCtaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                href={pricingHref}
                onClick={handlePricingClick}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-border bg-background/60 px-4 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-primary/60 hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <span>Compare {PLAN_CATALOG.pro.name} Plans &amp; Fit</span>
              </Link>
            </>
          )}
        </div>

        <p className="mb-0 min-h-[56px] text-[11px] leading-snug text-muted-foreground sm:min-h-[44px]">
          {planSummary.savingsNote}
        </p>
      </div>
    </div>
  );

  return (
    <section
      id="live-theme-previewer"
      tabIndex={-1}
      aria-labelledby={headingId}
      className="w-full scroll-mt-[84px] border-b border-border/50 bg-card/20 py-12 sm:py-14 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
    >
      {authLoaded && !isSignedIn ? <SignedOutReferralSync onRefChange={setActiveRef} /> : null}

      <div className="mx-auto max-w-5xl px-4 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {mode === "hub"
                ? `Interactive Studio · ${TEMPLATE_PAGES.length} Blueprints & ${BUILT_IN_THEMES.length} Dark Themes`
                : `Interactive 9-Theme Switcher · ${activeTemplate.shortName}`}
            </span>
          </div>
          <h2 id={headingId} className="text-2xl font-bold tracking-tight sm:text-3xl">
            {mode === "hub"
              ? "Live Theme & Bio Page Previewer"
              : `Try All ${BUILT_IN_THEMES.length} Built-In Dark Themes on This Blueprint`}
          </h2>
          <p className="mb-0 text-base text-muted-foreground">
            {mode === "hub"
              ? `Switch starter blueprints, test all ${BUILT_IN_THEMES.length} WCAG AA dark themes included free, and preview optional ${PLAN_CATALOG.pro.name} booking, review, and custom-domain blocks.`
              : `Starts on ${primaryThemeDef?.name ?? activeTemplate.primaryTheme} (Primary) with ${alternateThemeDef?.name ?? activeTemplate.alternateTheme} (Alternate) highlighted — click any of the ${BUILT_IN_THEMES.length} free themes or preview ${PLAN_CATALOG.pro.name} conversion modules live.`}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Interactive Controls Column */}
          <div className="min-w-0 space-y-6 rounded-xl border border-border/60 bg-card p-4 sm:p-6 lg:col-span-7">
            {/* Blueprint tablist (hub mode only) */}
            {mode === "hub" ? (
              <div className="space-y-2.5">
                <p className="mb-0 text-sm font-semibold text-foreground">
                  1. Choose a starter blueprint
                </p>
                <div
                  ref={tablistRef}
                  role="tablist"
                  aria-label="Bio page starter blueprints"
                  className="grid grid-cols-2 gap-2 sm:grid-cols-3"
                >
                  {TEMPLATE_PAGES.map((tpl, index) => {
                    const isSelected = activeTemplate.slug === tpl.slug;
                    return (
                      <button
                        key={tpl.slug}
                        ref={(el) => {
                          tabButtonRefs.current[tpl.slug] = el;
                        }}
                        id={`${tabIdPrefix}-${tpl.slug}`}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        aria-controls={panelId}
                        tabIndex={isSelected ? 0 : -1}
                        onClick={() => selectTemplate(tpl, false)}
                        onKeyDown={(event) => handleTabKeyDown(event, index)}
                        className={cn(
                          "flex min-h-11 min-w-0 items-center justify-between gap-1.5 rounded-lg border px-3 py-2 text-left text-xs font-semibold leading-snug whitespace-normal transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                          TEMPLATE_PAGES.length % 2 === 1 && index === TEMPLATE_PAGES.length - 1
                            ? "col-span-2 sm:col-span-1"
                            : "",
                          isSelected
                            ? "border-primary bg-primary/15 text-foreground"
                            : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                        )}
                      >
                        <span className="min-w-0 [overflow-wrap:anywhere]">
                          {getBlueprintShortTabLabel(tpl.shortName)}
                        </span>
                        <Check
                          className={cn(
                            "h-3.5 w-3.5 shrink-0 text-primary transition-opacity",
                            isSelected ? "opacity-100" : "opacity-0",
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* All 9 Built-in Dark Themes Selector */}
            <fieldset aria-labelledby={themeLegendId} className="space-y-2.5">
              <legend id={themeLegendId} className="text-sm font-semibold text-foreground">
                {mode === "hub"
                  ? `2. Switch built-in dark theme (${BUILT_IN_THEMES.length} included free)`
                  : `1. Switch built-in dark theme (${BUILT_IN_THEMES.length} included free)`}
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {BUILT_IN_THEMES.map((theme) => {
                  const isSelected = activeTheme.slug === theme.slug;
                  const isPrimary = theme.slug === activeTemplate.primaryTheme;
                  const isAlternate = theme.slug === activeTemplate.alternateTheme;
                  const pairingTag =
                    mode === "detail" ? (isPrimary ? "Primary" : isAlternate ? "Alt" : null) : null;

                  return (
                    <button
                      key={theme.slug}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleThemeSelect(theme.slug)}
                      className={cn(
                        "flex min-h-11 min-w-0 flex-col justify-between gap-1.5 overflow-hidden rounded-lg border px-2.5 py-2 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                        isSelected
                          ? "border-primary bg-primary/15 text-foreground"
                          : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                      )}
                    >
                      <span className="flex h-4 w-full min-w-0 items-center justify-between gap-1">
                        <span className="flex shrink-0 items-center gap-1" aria-hidden="true">
                          <span
                            className="h-2.5 w-2.5 rounded-xs border border-border/60"
                            style={{ backgroundColor: theme.previewBg }}
                          />
                          <span
                            className="h-2.5 w-2.5 rounded-xs border border-border/60"
                            style={{ backgroundColor: theme.previewAccent }}
                          />
                          <span
                            className="h-2.5 w-2.5 rounded-xs border border-border/60"
                            style={{ backgroundColor: theme.previewSecondary }}
                          />
                        </span>
                        {isSelected ? (
                          <Check className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                        ) : pairingTag ? (
                          <span className="min-w-0 truncate text-[10px] font-semibold leading-none text-primary">
                            {pairingTag}
                          </span>
                        ) : null}
                      </span>
                      <span className="block w-full min-w-0 truncate text-xs font-semibold text-foreground">
                        {theme.name}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mb-0 min-h-[56px] text-xs leading-snug text-muted-foreground sm:min-h-10">
                <span className="font-semibold text-foreground">{activeTheme.name}:</span>{" "}
                {activeTheme.description}
              </p>
            </fieldset>

            {/* Optional Custom Handle Preview Input */}
            <div className="space-y-1.5">
              <label
                htmlFor={handleInputId}
                className="block text-sm font-semibold text-foreground"
              >
                {mode === "hub" ? "3." : "2."} Preview with your own handle (optional)
              </label>
              <div
                className={cn(
                  "flex min-h-11 min-w-0 flex-1 items-center rounded-lg border bg-popover/70 px-3 transition-colors focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 focus-within:ring-offset-card",
                  showValidationError
                    ? "border-destructive"
                    : handleEvaluation.normalizedValidHandle
                      ? "border-primary/70"
                      : "border-border hover:border-primary/50",
                )}
              >
                <span
                  aria-hidden="true"
                  className="shrink-0 select-none font-mono text-sm text-muted-foreground sm:text-base"
                >
                  getat.me/
                </span>
                <input
                  ref={handleInputRef}
                  id={handleInputId}
                  name="preview_handle"
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={64}
                  value={handleDraft}
                  onChange={handleHandleInputChange}
                  onBlur={() => {
                    if (handleDraft) setShowHandleError(true);
                  }}
                  placeholder={activeTemplate.mockHandle.replace(/^@/, "")}
                  aria-describedby={handleStatusId}
                  aria-invalid={showValidationError || undefined}
                  className="min-h-11 min-w-0 w-full flex-1 bg-transparent py-2 font-mono text-base text-foreground placeholder:text-muted-foreground focus:outline-hidden"
                />
              </div>
              <p
                id={handleStatusId}
                className={cn(
                  "mb-0 min-h-10 text-xs leading-snug sm:min-h-6 [overflow-wrap:anywhere]",
                  handleStatusClass,
                )}
              >
                {handleStatusText}
              </p>
            </div>

            {/* Optional Pro Conversion Modules */}
            <fieldset aria-labelledby={modulesLegendId} className="space-y-2.5">
              <legend id={modulesLegendId} className="text-sm font-semibold text-foreground">
                {mode === "hub" ? "4." : "3."} Toggle optional {PLAN_CATALOG.pro.name} conversion
                modules
              </legend>
              <div className="space-y-2">
                {PREVIEWER_PRO_MODULES.map((mod) => {
                  const isEnabled = modules[mod.id];
                  const Icon =
                    mod.id === "booking" ? Calendar : mod.id === "ratings" ? Star : Globe;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      aria-pressed={isEnabled}
                      onClick={() => handleModuleToggle(mod.id)}
                      className={cn(
                        "flex min-h-11 w-full min-w-0 items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                        isEnabled
                          ? "border-primary bg-primary/15 text-foreground"
                          : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                      )}
                    >
                      <span className="flex min-w-0 items-start gap-2.5">
                        <Icon
                          className={cn(
                            "mt-0.5 h-4 w-4 shrink-0",
                            isEnabled ? "text-primary" : "text-muted-foreground",
                          )}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 space-y-0.5">
                          <span className="block text-sm font-semibold leading-snug text-foreground">
                            {mod.label}
                          </span>
                          <span className="block text-xs leading-snug text-muted-foreground">
                            {mod.description}
                          </span>
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5 pt-0.5">
                        <span className="rounded-full border border-primary/35 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                          {mod.tierLabel}
                        </span>
                        <span
                          className={cn(
                            "inline-flex min-w-[38px] items-center justify-center rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                            isEnabled
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-popover text-muted-foreground",
                          )}
                        >
                          {isEnabled ? "On" : "Off"}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Live Phone Preview Column */}
          {mode === "hub" ? (
            <div
              id={panelId}
              role="tabpanel"
              aria-labelledby={`${tabIdPrefix}-${activeTemplate.slug}`}
              className="min-w-0 lg:col-span-5"
            >
              {previewPhoneMarkup}
            </div>
          ) : (
            <div className="min-w-0 lg:col-span-5">{previewPhoneMarkup}</div>
          )}
        </div>

        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {liveStatusAnnouncement}
        </div>
      </div>
    </section>
  );
}
