"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useConvex } from "convex/react";
import {
  PiArrowRightLight,
  PiCheckCircleLight,
  PiSpinnerLight,
  PiXCircleLight,
} from "react-icons/pi";
import { Button } from "@/components/ui/button";
import { useActiveReferralRedirect } from "@/hooks/use-active-referral-redirect";
import {
  trackHandleClaimWidgetChecked,
  trackHandleClaimWidgetSubmitted,
  trackLinkClick,
} from "@/lib/analytics";
import {
  checkHandleAvailabilityOnce,
  getCachedHandleAvailability,
} from "@/lib/handle-availability-cache";
import { getHandleError } from "@/lib/handles";
import {
  buildRegisterHref,
  clearPendingHandle,
  normalizePendingHandle,
  persistPendingHandle,
  sanitizeHandleDraftInput,
} from "@/lib/pending-handle";
import { cn } from "@/lib/utils";

const AVAILABILITY_DEBOUNCE_MS = 450;
const SUBMIT_CHECK_TIMEOUT_MS = 1500;

interface HandleClaimWidgetProps {
  readonly surface: string;
  readonly initialRef?: string | null;
  readonly variant?: "hero" | "compact";
  readonly placeholder?: string;
  readonly className?: string;
  readonly referralSyncEnabled?: boolean;
}

function ActiveReferralSync({
  initialRef,
  onRefChange,
}: {
  readonly initialRef?: string | null;
  readonly onRefChange: (ref: string | null) => void;
}) {
  const { activeRef } = useActiveReferralRedirect(initialRef);

  useEffect(() => {
    onRefChange(activeRef);
  }, [activeRef, onRefChange]);

  return null;
}

type CheckStatus = "checking" | "available" | "taken" | "unavailable";

interface CheckState {
  handle: string;
  status: CheckStatus;
}

function formatShortStatusHandle(handle: string): string {
  if (handle.length <= 18) return handle;
  return `${handle.slice(0, 15)}…`;
}

function getCompactValidationError(handle: string): string | null {
  const rawError = getHandleError(handle);
  if (!rawError) return null;
  if (handle.length < 3 || handle.length > 32) {
    return "Use 3–32 chars (a-z, 0-9, _ or -)";
  }
  if (rawError.toLowerCase().includes("reserved")) {
    return "That handle is reserved — try another";
  }
  return "Letters, numbers, _ and - only";
}

function checkWithTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T | null> {
  return new Promise((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, timeoutMs);

    void promise
      .then((value) => {
        if (!settled) {
          settled = true;
          resolve(value);
        }
      })
      .catch(() => {
        if (!settled) {
          settled = true;
          resolve(null);
        }
      })
      .finally(() => {
        clearTimeout(timer);
      });
  });
}

/**
 * Interactive `getat.me/yourname` handle-claim acquisition widget.
 *
 * - Validates format & reserved routes client-side via `lib/handles.ts` immediately.
 * - Uses debounced (>= 450ms) one-shot `api.users.isHandleUnique` queries with bounded
 *   client-side caching and inflight deduplication (zero WebSocket subscriptions, zero PII).
 * - Preserves `?ref=` attribution and hands off valid handles via `/register?handle=...`
 *   plus a short-TTL `sessionStorage` fallback for Clerk OAuth/email redirects.
 */
export function HandleClaimWidget({
  surface,
  initialRef,
  variant = "hero",
  placeholder = "yourname",
  className,
  referralSyncEnabled = true,
}: HandleClaimWidgetProps) {
  const router = useRouter();
  const convex = useConvex();
  const [activeRef, setActiveRef] = useState<string | null>(null);

  const inputId = useId();
  const statusId = useId();

  const [draft, setDraft] = useState("");
  const [checkState, setCheckState] = useState<CheckState | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastCheckedEventRef = useRef<string | null>(null);
  const draftRef = useRef(draft);
  const activeRefRef = useRef(activeRef);
  const isMountedRef = useRef(true);

  draftRef.current = draft;
  activeRefRef.current = activeRef;

  const cancelDebounce = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cancelDebounce();
    };
  }, [cancelDebounce]);

  const emitCheckedOnce = useCallback(
    (key: string, status: "available" | "taken" | "invalid") => {
      if (lastCheckedEventRef.current === key) return;
      lastCheckedEventRef.current = key;
      trackHandleClaimWidgetChecked({
        surface,
        status,
        hasRef: Boolean(activeRefRef.current),
      });
    },
    [surface],
  );

  const runAvailabilityCheck = useCallback(
    async (targetHandle: string) => {
      const normalized = normalizePendingHandle(targetHandle);
      if (!normalized) return null;

      const cached = getCachedHandleAvailability(normalized);
      if (cached && (cached.status === "available" || cached.status === "taken")) {
        setCheckState({ handle: normalized, status: cached.status });
        emitCheckedOnce(`${normalized}:${cached.status}`, cached.status);
        return cached;
      }

      setCheckState({ handle: normalized, status: "checking" });
      const result = await checkHandleAvailabilityOnce(convex, normalized);
      if (!isMountedRef.current || draftRef.current !== normalized) {
        return null;
      }

      if (!result) {
        setCheckState({ handle: normalized, status: "unavailable" });
        return null;
      }

      if (result.status === "available" || result.status === "taken") {
        setCheckState({ handle: normalized, status: result.status });
        emitCheckedOnce(`${normalized}:${result.status}`, result.status);
      }
      return result;
    },
    [convex, emitCheckedOnce],
  );

  // Debounced availability check (>= 450ms) strictly for valid non-reserved handles.
  useEffect(() => {
    cancelDebounce();

    if (!draft) {
      setCheckState(null);
      return;
    }

    const validationError = getHandleError(draft);
    if (validationError !== null) {
      setCheckState(null);
      if (draft.length >= 3) {
        debounceTimerRef.current = setTimeout(() => {
          debounceTimerRef.current = null;
          if (!isMountedRef.current || draftRef.current !== draft) return;
          emitCheckedOnce(`${draft}:invalid`, "invalid");
        }, AVAILABILITY_DEBOUNCE_MS);
      }
      return;
    }

    const cached = getCachedHandleAvailability(draft);
    if (cached && (cached.status === "available" || cached.status === "taken")) {
      setCheckState({ handle: draft, status: cached.status });
      emitCheckedOnce(`${draft}:${cached.status}`, cached.status);
      return;
    }

    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      void runAvailabilityCheck(draft);
    }, AVAILABILITY_DEBOUNCE_MS);

    return cancelDebounce;
  }, [cancelDebounce, draft, emitCheckedOnce, runAvailabilityCheck]);

  const validationError = draft ? getCompactValidationError(draft) : null;
  const isValidSyntax = Boolean(draft) && validationError === null;
  const currentCheckStatus = checkState?.handle === draft ? checkState.status : null;
  const isChecking = isValidSyntax && currentCheckStatus === "checking";
  const isAvailable = isValidSyntax && currentCheckStatus === "available";
  const isTaken = isValidSyntax && currentCheckStatus === "taken";
  const isUnavailable = isValidSyntax && currentCheckStatus === "unavailable";
  const isReservedInvalid = Boolean(draft) && draft.length >= 3 && validationError !== null;
  const showInvalidError = Boolean(validationError) && (hasInteracted || isReservedInvalid);
  const isErrorVisual = isTaken || showInvalidError;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = sanitizeHandleDraftInput(e.target.value);
    setDraft(cleaned);
    if (!cleaned) {
      setHasInteracted(false);
    }
  };

  const handleInputBlur = () => {
    cancelDebounce();
    if (!draft) return;
    setHasInteracted(true);

    const normalized = normalizePendingHandle(draft);
    if (!normalized) {
      emitCheckedOnce(`${draft}:invalid`, "invalid");
      return;
    }

    if (currentCheckStatus !== "available" && currentCheckStatus !== "taken" && !isChecking) {
      void runAvailabilityCheck(normalized);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    cancelDebounce();

    const currentDraft = draftRef.current;

    // Empty submit: zero-friction 1-tap signup preserving active `?ref=`, clearing any stale
    // abandoned handle so `/register` never resurrects an older draft.
    if (!currentDraft) {
      setIsSubmitting(true);
      clearPendingHandle();
      const registerHref = buildRegisterHref({ ref: activeRefRef.current });
      trackLinkClick("handle_claim_empty_signup", registerHref, {
        surface,
        has_ref: Boolean(activeRefRef.current),
      });
      router.push(registerHref);
      return;
    }

    setHasInteracted(true);
    const normalized = normalizePendingHandle(currentDraft);
    if (!normalized) {
      trackHandleClaimWidgetSubmitted({
        surface,
        status: "invalid",
        hasRef: Boolean(activeRefRef.current),
      });
      inputRef.current?.focus();
      return;
    }

    let resolvedStatus: "available" | "taken" | null = null;
    const cached = getCachedHandleAvailability(normalized);
    if (cached && (cached.status === "available" || cached.status === "taken")) {
      resolvedStatus = cached.status;
      setCheckState({ handle: normalized, status: cached.status });
    } else {
      setIsSubmitting(true);
      setCheckState({ handle: normalized, status: "checking" });
      const result = await checkWithTimeout(
        checkHandleAvailabilityOnce(convex, normalized),
        SUBMIT_CHECK_TIMEOUT_MS,
      );
      if (!isMountedRef.current || draftRef.current !== normalized) {
        if (isMountedRef.current) setIsSubmitting(false);
        return;
      }
      if (result && (result.status === "available" || result.status === "taken")) {
        resolvedStatus = result.status;
        setCheckState({ handle: normalized, status: result.status });
        emitCheckedOnce(`${normalized}:${result.status}`, result.status);
      } else {
        setCheckState({ handle: normalized, status: "unavailable" });
      }
    }

    if (resolvedStatus === "taken") {
      setIsSubmitting(false);
      trackHandleClaimWidgetSubmitted({
        surface,
        status: "taken",
        hasRef: Boolean(activeRefRef.current),
      });
      requestAnimationFrame(() => {
        if (isMountedRef.current) {
          inputRef.current?.focus();
        }
      });
      return;
    }

    setIsSubmitting(true);
    if (resolvedStatus === "available") {
      trackHandleClaimWidgetSubmitted({
        surface,
        status: "available",
        hasRef: Boolean(activeRefRef.current),
      });
    }

    persistPendingHandle(normalized);
    router.push(buildRegisterHref({ handle: normalized, ref: activeRefRef.current }));
  };

  let statusToneClass = "text-muted-foreground";
  let statusText = "3–32 chars · letters, numbers, _ or - · Free forever";

  if (isChecking) {
    statusText = "Checking availability…";
  } else if (isAvailable) {
    statusToneClass = "text-emerald-400 font-medium";
    statusText = `getat.me/${formatShortStatusHandle(draft)} is available!`;
  } else if (isTaken) {
    statusToneClass = "text-destructive font-medium";
    statusText = `@${formatShortStatusHandle(draft)} is taken — try a number or modifier`;
  } else if (showInvalidError && validationError) {
    statusToneClass = "text-destructive font-medium";
    statusText = validationError;
  } else if (draft.length > 0 && draft.length < 3) {
    statusText = "Keep typing — handles need 3–32 characters";
  } else if (isUnavailable) {
    statusText = "We'll confirm availability on the next step";
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className={cn("w-full max-w-xl", variant === "hero" ? "mx-auto" : "", className)}
    >
      {referralSyncEnabled ? (
        <ActiveReferralSync initialRef={initialRef} onRefChange={setActiveRef} />
      ) : null}
      <label htmlFor={inputId} className="sr-only">
        Claim your getat.me/ handle
      </label>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch">
        <div
          onClick={() => inputRef.current?.focus()}
          className={cn(
            "flex min-h-12 min-w-0 flex-1 cursor-text items-center rounded-lg border bg-popover/70 px-3.5 transition-colors focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 focus-within:ring-offset-background",
            isErrorVisual
              ? "border-destructive"
              : isAvailable
                ? "border-emerald-400/70"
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
            ref={inputRef}
            id={inputId}
            name="handle"
            type="text"
            inputMode="text"
            enterKeyHint="go"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={128}
            value={draft}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            disabled={isSubmitting}
            placeholder={placeholder}
            aria-describedby={statusId}
            aria-invalid={isErrorVisual || undefined}
            aria-busy={isChecking || isSubmitting || undefined}
            className="min-w-0 w-full flex-1 bg-transparent py-2.5 font-mono text-base text-foreground placeholder:text-muted-foreground focus:outline-hidden"
          />
          <span
            aria-hidden="true"
            className="ml-2 flex h-5 w-5 shrink-0 items-center justify-center"
          >
            {isChecking || isSubmitting ? (
              <PiSpinnerLight
                className="h-4 w-4 motion-safe:animate-spin text-muted-foreground"
                focusable="false"
              />
            ) : isAvailable ? (
              <PiCheckCircleLight className="h-5 w-5 text-emerald-400" focusable="false" />
            ) : isErrorVisual ? (
              <PiXCircleLight className="h-5 w-5 text-destructive" focusable="false" />
            ) : null}
          </span>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="min-h-12 shrink-0 px-6 text-base font-semibold whitespace-nowrap focus-visible:ring-2 focus-visible:ring-primary"
        >
          Claim Free Handle
          <PiArrowRightLight
            className="ml-2 h-4 w-4 shrink-0"
            aria-hidden="true"
            focusable="false"
          />
        </Button>
      </div>

      {/* Always-mounted fixed-height live status region (min-h-10 mobile / min-h-6 sm+) for 0 CLS */}
      <div
        id={statusId}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={cn(
          "mt-2 flex min-h-10 items-start gap-1.5 text-xs leading-snug sm:min-h-6 sm:items-center",
          variant === "hero"
            ? "justify-center text-center sm:justify-start sm:text-left"
            : "justify-start text-left",
          statusToneClass,
        )}
      >
        <span className="min-w-0 [overflow-wrap:anywhere]">{statusText}</span>
      </div>
    </form>
  );
}
