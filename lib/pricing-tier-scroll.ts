import { PLAN_ANCHOR_IDS, getClerkCardSelectorsForTier } from "./plan-fit-estimator";
import type { PaidPlanKey } from "./plans";

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function findVisiblePricingCardForTier(
  tier: PaidPlanKey,
  root: ParentNode | null = typeof document !== "undefined" ? document : null,
): HTMLElement | null {
  if (!root) return null;
  for (const selector of getClerkCardSelectorsForTier(tier)) {
    const candidates = root.querySelectorAll<HTMLElement>(selector);
    for (const candidate of candidates) {
      const rect = candidate.getBoundingClientRect();
      if (rect.height > 0 && rect.width > 0) {
        return candidate;
      }
    }
  }
  return null;
}

export function ensureTierCardAnchorAttributes(card: HTMLElement, tier: PaidPlanKey): void {
  const anchorId = PLAN_ANCHOR_IDS[tier];
  if (!card.id) card.id = anchorId;
  if (!card.hasAttribute("tabindex")) card.setAttribute("tabindex", "-1");
}

function resolveManualTierJumpTarget(tier: PaidPlanKey): HTMLElement | null {
  const visibleClerkCard = findVisiblePricingCardForTier(tier, document);
  if (visibleClerkCard) {
    ensureTierCardAnchorAttributes(visibleClerkCard, tier);
    return visibleClerkCard;
  }
  return (
    document.querySelector<HTMLElement>(`[data-pricing-skeleton="${tier}"]`) ??
    document.getElementById(PLAN_ANCHOR_IDS[tier]) ??
    document.getElementById("legacy-plan-notice-heading") ??
    document.getElementById("compare-plans-heading")
  );
}

/**
 * Smooth-scrolls (respecting `prefers-reduced-motion`) and focuses the requested paid plan card
 * inside Clerk's live PricingTable, falling back cleanly to the matching skeleton card, the
 * legacy Stripe notice heading, or `#compare-plans-heading`.
 */
export function scrollAndFocusPricingTierCard(tier: PaidPlanKey): boolean {
  if (typeof document === "undefined") return false;
  const target = resolveManualTierJumpTarget(tier);
  if (!target) return false;

  target.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
  target.focus({ preventScroll: true });
  return true;
}
