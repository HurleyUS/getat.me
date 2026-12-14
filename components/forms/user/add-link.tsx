"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PiGridFour, PiPlus, PiX } from "react-icons/pi";
import { TemplatePickerModal } from "./template-picker-modal";
import {
  buildTemplatePrefill,
  normalizeLinkHrefInput,
  type ActivationEntryMethod,
} from "@/lib/activation";
import { trackActivationLinkMilestone } from "@/lib/analytics";
import { LIMIT_UPSELL_SOURCES, resolveLegacyUpgradeActionState } from "@/lib/limit-upsell";
import type { LinkTemplate } from "@/lib/link-templates";
import type { PlanTier } from "@/lib/plans";

export interface AddLinkPrefillRequest {
  readonly template: LinkTemplate;
  readonly entryMethod: "starter_nudge";
  readonly nonce: number;
}

export interface PendingActivationLinkSubmission {
  readonly nonce: number;
  readonly previousLinkCount: number;
  readonly entryMethod: ActivationEntryMethod;
  readonly templateId?: string;
}

interface AddLinkFormProps {
  currentLinkCount?: number;
  effectivePlan?: PlanTier;
  bonusLinkSlots?: number;
  hasUnlimitedLinks?: boolean;
  isSignedIn?: boolean;
  isPlanLoaded?: boolean;
  activeLegacyPlan?: string | null;
  isLegacyPlanChecked?: boolean;
  prefillRequest?: AddLinkPrefillRequest | null;
  onLinkSubmitting?: (submission: PendingActivationLinkSubmission) => void;
  onLinkSubmitSettled?: (nonce: number, succeeded: boolean) => void;
}

const FREE_LINK_LIMIT_ERROR_REGEX = /free accounts are limited to/i;

const LIMIT_ERROR_LINKS: Partial<
  Record<"loading" | "upsell" | "legacy_plan", { href: string; label: string }>
> = {
  upsell: {
    href: `/pricing?source=${encodeURIComponent(LIMIT_UPSELL_SOURCES.limitBannerLinks)}`,
    label: "Upgrade or compare plans",
  },
  legacy_plan: {
    href: "/contact",
    label: "Contact billing support",
  },
};

function AddLinkErrorAlert({
  errorId,
  error,
  isLimitError,
  actionKind,
}: {
  errorId: string;
  error: string;
  isLimitError: boolean;
  actionKind: "loading" | "upsell" | "legacy_plan";
}) {
  if (!error) return null;
  const actionLink = isLimitError ? LIMIT_ERROR_LINKS[actionKind] : undefined;

  return (
    <p id={errorId} role="alert" className="text-sm text-destructive">
      {error}
      {actionLink && (
        <>
          {" "}
          <Link
            href={actionLink.href}
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
          >
            {actionLink.label}
          </Link>
        </>
      )}
    </p>
  );
}

export function AddLinkForm({
  currentLinkCount,
  effectivePlan = "free",
  bonusLinkSlots = 0,
  hasUnlimitedLinks = false,
  isSignedIn = false,
  isPlanLoaded = false,
  activeLegacyPlan = null,
  isLegacyPlanChecked = false,
  prefillRequest = null,
  onLinkSubmitting,
  onLinkSubmitSettled,
}: AddLinkFormProps = {}) {
  const { user } = useUser();
  const errorId = useId();
  const [anchor, setAnchor] = useState("");
  const [href, setHref] = useState("");
  const [hrefPlaceholder, setHrefPlaceholder] = useState("example.com");
  const [icon, setIcon] = useState<string | undefined>();
  const [entryMethod, setEntryMethod] = useState<ActivationEntryMethod>("manual");
  const [templateId, setTemplateId] = useState<string | undefined>();
  const [prefillAnnouncement, setPrefillAnnouncement] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isLimitError, setIsLimitError] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);

  const hrefInputRef = useRef<HTMLInputElement | null>(null);
  const templateButtonRef = useRef<HTMLButtonElement | null>(null);
  const inFlightRef = useRef(false);
  const submitNonceRef = useRef(0);
  const lastAppliedPrefillNonceRef = useRef<number | null>(null);

  const createLink = useMutation(api.links.createLink);
  const upgradeActionState = resolveLegacyUpgradeActionState({
    isPlanLoaded,
    isLegacyPlanChecked,
    activeLegacyPlan,
  });

  const applyTemplatePrefill = useCallback(
    (template: LinkTemplate, method: "template_modal" | "starter_nudge") => {
      const prefill = buildTemplatePrefill(template);
      setAnchor(prefill.anchor);
      setHref(prefill.hrefValue);
      setHrefPlaceholder(prefill.hrefPlaceholder);
      setIcon(prefill.icon);
      setEntryMethod(method);
      setTemplateId(template.id);
      setError("");
      setIsLimitError(false);
      setPrefillAnnouncement("");
      requestAnimationFrame(() => {
        setPrefillAnnouncement(
          prefill.hrefValue
            ? `${prefill.anchor} selected. Enter your username after ${prefill.hrefValue} and add link.`
            : `${prefill.anchor} selected. Enter your URL (for example, ${prefill.hrefPlaceholder}) and add link.`,
        );
        const input = hrefInputRef.current;
        if (input) {
          input.focus();
          const len = prefill.hrefValue.length;
          input.setSelectionRange(len, len);
        }
      });
    },
    [],
  );

  useEffect(() => {
    if (!prefillRequest || prefillRequest.nonce === lastAppliedPrefillNonceRef.current) return;
    lastAppliedPrefillNonceRef.current = prefillRequest.nonce;
    applyTemplatePrefill(prefillRequest.template, prefillRequest.entryMethod);
  }, [prefillRequest, applyTemplatePrefill]);

  const handleTemplateSelect = (template: LinkTemplate) => {
    setShowTemplates(false);
    applyTemplatePrefill(template, "template_modal");
  };

  const handleCloseTemplates = useCallback(() => {
    setShowTemplates(false);
    requestAnimationFrame(() => {
      templateButtonRef.current?.focus();
    });
  }, []);

  const handleHrefChange = (rawValue: string) => {
    // Strip pasted leading https:// so the inline prefix never doubles visually (preserve explicit http://).
    const nextHref = rawValue.replace(/^(?:https:\/\/)+/i, "");
    setHref(nextHref);
    if (error) {
      setError("");
      setIsLimitError(false);
    }
    if (!nextHref.trim() && !anchor.trim()) {
      setEntryMethod("manual");
      setTemplateId(undefined);
      setHrefPlaceholder("example.com");
    }
  };

  const handleAnchorChange = (nextAnchor: string) => {
    setAnchor(nextAnchor);
    if (error) {
      setError("");
      setIsLimitError(false);
    }
    if (!nextAnchor.trim() && !href.trim()) {
      setEntryMethod("manual");
      setTemplateId(undefined);
      setHrefPlaceholder("example.com");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current) return;
    setError("");
    setIsLimitError(false);

    const trimmedAnchor = anchor.trim();
    if (!trimmedAnchor || !href.trim()) {
      setError("Anchor text and URL are required");
      return;
    }

    const normalizedUrl = normalizeLinkHrefInput(href);
    if (!normalizedUrl.valid) {
      setError(normalizedUrl.error);
      hrefInputRef.current?.focus();
      return;
    }

    if (!user?.id) {
      setError("You must be signed in to create links");
      return;
    }

    inFlightRef.current = true;
    setIsSubmitting(true);

    const hasValidLinkCount =
      typeof currentLinkCount === "number" &&
      Number.isInteger(currentLinkCount) &&
      currentLinkCount >= 0;
    const submissionEntryMethod = entryMethod;
    const submissionTemplateId = templateId;
    const submitNonce = ++submitNonceRef.current;

    if (hasValidLinkCount) {
      onLinkSubmitting?.({
        nonce: submitNonce,
        previousLinkCount: currentLinkCount,
        entryMethod: submissionEntryMethod,
        templateId: submissionTemplateId,
      });
    }

    let succeeded = false;
    try {
      await createLink({
        anchor: trimmedAnchor,
        href: normalizedUrl.normalizedHref,
        icon,
        userId: user.id,
      });
      succeeded = true;

      if (hasValidLinkCount) {
        trackActivationLinkMilestone({
          userId: user.id,
          isSignedIn,
          effectivePlan,
          isPlanLoaded,
          isLegacyPlanChecked,
          activeLegacyPlan,
          hasUnlimitedLinks,
          previousLinkCount: currentLinkCount,
          nextLinkCount: currentLinkCount + 1,
          bonusLinksEarned: bonusLinkSlots,
          entryMethod: submissionEntryMethod,
          templateId: submissionTemplateId,
          surface: "profile_add_link",
        });
      }

      setAnchor("");
      setHref("");
      setHrefPlaceholder("example.com");
      setIcon(undefined);
      setEntryMethod("manual");
      setTemplateId(undefined);
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : "Failed to create link";
      if (FREE_LINK_LIMIT_ERROR_REGEX.test(rawMessage)) {
        setIsLimitError(true);
        setError(
          upgradeActionState.kind === "legacy_plan"
            ? "You have reached your current link limit on your legacy subscription."
            : "You have reached your Free plan link limit.",
        );
      } else {
        setError(rawMessage);
      }
    } finally {
      if (hasValidLinkCount) {
        onLinkSubmitSettled?.(submitNonce, succeeded);
      }
      inFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-2" noValidate>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex items-center gap-2 sm:flex-1 min-w-0">
            <Button
              ref={templateButtonRef}
              type="button"
              variant="outline"
              size="icon"
              className="shrink-0 min-h-10 min-w-10 sm:min-h-9 sm:min-w-9"
              aria-label="Add from template"
              title="Add from template"
              onClick={() => setShowTemplates(true)}
            >
              <PiGridFour className="h-4 w-4" aria-hidden="true" focusable="false" />
            </Button>
            {icon && (
              <button
                type="button"
                onClick={() => setIcon(undefined)}
                aria-label="Remove link icon"
                title="Remove link icon"
                className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 min-h-10 sm:min-h-9 text-base shrink-0 hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span aria-hidden="true">{icon}</span>
                <PiX
                  className="h-3 w-3 text-muted-foreground"
                  aria-hidden="true"
                  focusable="false"
                />
              </button>
            )}
            <div className="flex flex-1 min-w-0 items-center rounded-md border border-input bg-transparent shadow-xs focus-within:ring-1 focus-within:ring-ring">
              <span
                className="pl-3 pr-1 text-muted-foreground text-sm select-none shrink-0"
                aria-hidden="true"
              >
                https://
              </span>
              <input
                ref={hrefInputRef}
                type="text"
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={href}
                onChange={(e) => handleHrefChange(e.target.value)}
                placeholder={hrefPlaceholder}
                aria-label="Link URL"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                disabled={isSubmitting}
                className="flex h-10 sm:h-9 w-full min-w-0 bg-transparent pr-3 py-1 text-base md:text-sm placeholder:text-muted-foreground focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50"
                required
              />
            </div>
          </div>
          <div className="flex items-center gap-2 sm:flex-1 min-w-0">
            <Input
              value={anchor}
              onChange={(e) => handleAnchorChange(e.target.value)}
              placeholder="Link text"
              aria-label="Link label"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              disabled={isSubmitting}
              className="flex-1 min-w-0 h-10 sm:h-9"
              required
            />
            <Button
              type="submit"
              disabled={isSubmitting}
              className="shrink-0 min-h-10 sm:min-h-9 px-3 gap-1.5"
              aria-label="Add link"
            >
              <PiPlus className="h-4 w-4" aria-hidden="true" focusable="false" />
              <span className="sm:hidden lg:inline">Add link</span>
            </Button>
          </div>
        </div>
        <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {prefillAnnouncement}
        </span>
        <AddLinkErrorAlert
          errorId={errorId}
          error={error}
          isLimitError={isLimitError}
          actionKind={upgradeActionState.kind}
        />
      </form>

      {showTemplates && (
        <TemplatePickerModal onSelect={handleTemplateSelect} onClose={handleCloseTemplates} />
      )}
    </>
  );
}
