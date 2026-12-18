"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PiArrowRightLight, PiWarningCircleLight } from "react-icons/pi";
import { trackProfileViralClaimSubmitted } from "@/lib/analytics";
import { persistReferralHandle } from "@/lib/invite-referral-storage";
import {
  clearPendingHandle,
  persistPendingHandle,
  sanitizeHandleDraftInput,
} from "@/lib/pending-handle";
import { resolveProfileViralClaimAction } from "@/lib/profile-claim-cta";

interface ProfileViralClaimBannerFormProps {
  readonly ownerHandle: string;
}

/**
 * Compact inline handle-claim form rendered inside the signed-out public profile viral banner.
 *
 * - Strictly uses 9-theme WCAG AA contrast tokens (`bg-background`/`text-foreground`/`border-foreground/60`,
 *   `bg-foreground`/`text-background`, `text-card-foreground`) so contrast passes across all 9 profile themes.
 * - Validates purely client-side (`lib/handles.ts` via `resolveProfileViralClaimAction`) with zero Convex queries.
 * - Only persists referral cookies on explicit valid submit — never on mount or failed validation.
 * - Fixed-height status line prevents CLS on `375px` mobile viewports.
 */
export function ProfileViralClaimBannerForm({ ownerHandle }: ProfileViralClaimBannerFormProps) {
  const router = useRouter();
  const inputId = useId();
  const statusId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [draft, setDraft] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = sanitizeHandleDraftInput(event.target.value);
    setDraft(cleaned);
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const action = resolveProfileViralClaimAction({ draft, ownerHandle });

    if (action.kind === "blocked") {
      return;
    }

    if (action.kind === "invalid" || action.kind === "taken_owner") {
      setErrorMessage(action.error);
      inputRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    if (action.kind === "direct_signup") {
      clearPendingHandle();
      persistReferralHandle(action.ref);
      trackProfileViralClaimSubmitted({
        surface: "profile_viral_banner",
        hasRef: true,
      });
      router.push(action.href);
      return;
    }

    persistReferralHandle(action.ref);
    persistPendingHandle(action.handle);
    trackProfileViralClaimSubmitted({
      surface: "profile_viral_banner",
      hasRef: true,
    });
    router.push(action.href);
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="w-full space-y-2">
      <label htmlFor={inputId} className="sr-only">
        Type your desired getat.me handle
      </label>

      <div className="flex flex-col sm:flex-row gap-2.5 sm:items-stretch">
        <div
          onClick={() => inputRef.current?.focus()}
          className="flex min-h-11 min-w-0 flex-1 cursor-text items-center rounded-md border border-foreground/60 bg-background px-3 text-foreground transition-colors focus-within:ring-2 focus-within:ring-foreground focus-within:ring-offset-2 focus-within:ring-offset-card"
        >
          <span
            aria-hidden="true"
            className="shrink-0 select-none font-mono text-base text-foreground/80"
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
            onChange={handleChange}
            disabled={isSubmitting}
            placeholder="yourname"
            aria-describedby={statusId}
            aria-invalid={Boolean(errorMessage) || undefined}
            className="min-w-0 w-full flex-1 bg-transparent py-2 font-mono text-base text-foreground placeholder:text-foreground/80 focus:outline-hidden"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-foreground px-4 py-2.5 text-sm font-semibold text-background transition-colors hover:bg-foreground/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:pointer-events-none disabled:opacity-60"
        >
          <span>Claim Free Handle</span>
          <PiArrowRightLight className="h-4 w-4 shrink-0" aria-hidden="true" focusable="false" />
        </button>
      </div>

      {/* Always-mounted fixed-height live status region prevents CLS across all 9 themes */}
      <div
        id={statusId}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="flex min-h-10 sm:min-h-6 items-start sm:items-center gap-1.5 text-xs leading-snug"
      >
        {errorMessage ? (
          <>
            <PiWarningCircleLight
              className="mt-0.5 sm:mt-0 h-4 w-4 shrink-0 text-card-foreground"
              aria-hidden="true"
              focusable="false"
            />
            <span className="min-w-0 font-semibold text-card-foreground [overflow-wrap:anywhere]">
              {errorMessage}
            </span>
          </>
        ) : (
          <span className="min-w-0 text-card-foreground/80 [overflow-wrap:anywhere]">
            3–32 chars (a-z, 0-9, _ or -) · Leave blank to pick later
          </span>
        )}
      </div>
    </form>
  );
}
