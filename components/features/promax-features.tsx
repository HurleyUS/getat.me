"use client";

import { FeatureGate } from "./feature-gate";
import { PaymentWidget } from "./payment-widget";
import { CommissionsDashboard } from "./commissions-dashboard";
import { VerificationBadge } from "./verification-badge";
import {
  PiCreditCardLight,
  PiCheckCircleLight,
  PiWalletLight,
  PiChecksLight,
} from "react-icons/pi";
import type { PlanTier } from "@/lib/plans";

interface ProMaxFeaturesProps {
  effectivePlan?: PlanTier;
  isPlanLoaded?: boolean;
  activeLegacyPlan?: string | null;
  isLegacyPlanChecked?: boolean;
}

export function ProMaxFeatures({
  effectivePlan,
  isPlanLoaded,
  activeLegacyPlan,
  isLegacyPlanChecked,
}: ProMaxFeaturesProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">ProMax Features</h2>
        <p className="text-muted-foreground">
          Unlock appointment payments, referral commissions, and Verified &amp; Vetted badges with
          ProMax.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <FeatureGate
          title="Accept Payments"
          description="Charge customers for appointments directly"
          requiredPlan="promax"
          source="profile_payments"
          icon={PiCreditCardLight}
          effectivePlan={effectivePlan}
          isPlanLoaded={isPlanLoaded}
          activeLegacyPlan={activeLegacyPlan}
          isLegacyPlanChecked={isLegacyPlanChecked}
        >
          <PaymentWidget />
        </FeatureGate>

        <FeatureGate
          title="Referral Commissions"
          description="Earn commissions from referrals"
          requiredPlan="promax"
          source="profile_commissions"
          icon={PiWalletLight}
          effectivePlan={effectivePlan}
          isPlanLoaded={isPlanLoaded}
          activeLegacyPlan={activeLegacyPlan}
          isLegacyPlanChecked={isLegacyPlanChecked}
        >
          <CommissionsDashboard />
        </FeatureGate>

        <FeatureGate
          title="Verification Badge"
          description="Get verified and build trust"
          requiredPlan="promax"
          source="profile_verified_badge"
          icon={PiCheckCircleLight}
          effectivePlan={effectivePlan}
          isPlanLoaded={isPlanLoaded}
          activeLegacyPlan={activeLegacyPlan}
          isLegacyPlanChecked={isLegacyPlanChecked}
        >
          <VerificationBadge type="verified" />
        </FeatureGate>

        <FeatureGate
          title="Vetted Badge"
          description="Display your vetted status"
          requiredPlan="promax"
          source="profile_vetted_badge"
          icon={PiChecksLight}
          effectivePlan={effectivePlan}
          isPlanLoaded={isPlanLoaded}
          activeLegacyPlan={activeLegacyPlan}
          isLegacyPlanChecked={isLegacyPlanChecked}
        >
          <VerificationBadge type="vetted" />
        </FeatureGate>
      </div>
    </div>
  );
}
