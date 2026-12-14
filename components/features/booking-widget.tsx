"use client";

import { useEffect, useId, useRef } from "react";
import { useUser } from "@clerk/nextjs";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { hasFeatureAccess, normalizePlanTier, type PlanTier } from "@/lib/plans";
import { FeatureGate } from "./feature-gate";
import { CollapsibleAvailabilityForm } from "./collapsible-availability-form";
import { AppointmentsTable } from "./appointments-table";

interface BookingWidgetProps {
  effectivePlan?: PlanTier;
  isPlanLoaded?: boolean;
  activeLegacyPlan?: string | null;
  isLegacyPlanChecked?: boolean;
  convexSubscriptionPlan?: string;
  hasAuthoritativeSnapshot?: boolean;
}

function useAutoInitBookingAvailability(params: {
  isAuthenticated: boolean;
  userId?: string;
  availability: unknown;
  canAutoInit: boolean;
}) {
  const { isAuthenticated, userId, availability, canAutoInit } = params;
  const { toast } = useToast();
  const updateAvailability = useMutation(api.booking.updateBookingAvailability);
  const autoInitAttemptedForUserRef = useRef<string | null>(null);

  useEffect(() => {
    const blocked =
      !isAuthenticated ||
      !userId ||
      availability !== null ||
      !canAutoInit ||
      autoInitAttemptedForUserRef.current === userId;
    if (blocked) {
      return;
    }

    autoInitAttemptedForUserRef.current = userId;
    updateAvailability({
      userId,
      enabled: true,
      defaultStartTime: "09:00",
      defaultEndTime: "17:00",
      monday: true,
      tuesday: true,
      wednesday: true,
      thursday: true,
      friday: true,
      saturday: false,
      sunday: false,
    }).catch((error) => {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to initialize booking availability",
        variant: "destructive",
      });
    });
  }, [isAuthenticated, userId, availability, canAutoInit, updateAvailability, toast]);

  return updateAvailability;
}

export function BookingWidget({
  effectivePlan,
  isPlanLoaded,
  activeLegacyPlan,
  isLegacyPlanChecked,
  convexSubscriptionPlan,
  hasAuthoritativeSnapshot,
}: BookingWidgetProps) {
  const { user } = useUser();
  const { isAuthenticated } = useConvexAuth();
  const { toast } = useToast();
  const switchId = useId();
  const switchDescId = useId();
  const availability = useQuery(
    api.booking.getBookingAvailability,
    isAuthenticated && user?.id ? { userId: user.id } : "skip",
  );

  // Match Convex server enforcement: allow initialization when no authoritative snapshot
  // blocks it (pre-PR-#43 users) OR when Convex already reflects a booking-capable plan.
  const canAutoInit =
    !hasAuthoritativeSnapshot ||
    hasFeatureAccess(normalizePlanTier(convexSubscriptionPlan), "booking");
  const updateAvailability = useAutoInitBookingAvailability({
    isAuthenticated,
    userId: user?.id,
    availability,
    canAutoInit,
  });

  const handleToggle = async (enabled: boolean) => {
    if (!user?.id) return;
    try {
      // Pass only `enabled` so existing ProMax custom schedules are never overwritten.
      await updateAvailability({
        userId: user.id,
        enabled,
      });
      toast({
        title: enabled ? "Booking enabled" : "Booking disabled",
        description: enabled ? "Visitors can now book time with you" : "Booking is now disabled",
      });
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update booking settings",
        variant: "destructive",
      });
    }
  };

  if (availability === undefined) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-2xl font-semibold leading-none tracking-tight">
              Appointment Booking
            </h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground py-8">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  const isEnabled = Boolean(availability?.enabled);
  const isWaitingForSync = availability === null && !canAutoInit;

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-2xl font-semibold leading-none tracking-tight">
            Appointment Booking
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2 w-full">
          <div className="flex items-center gap-3">
            <Switch
              id={switchId}
              checked={isEnabled}
              disabled={isWaitingForSync}
              aria-describedby={switchDescId}
              onCheckedChange={handleToggle}
            />
            <Label htmlFor={switchId} className="text-base font-medium cursor-pointer">
              {isWaitingForSync ? "Syncing plan..." : "Enable Booking"}
            </Label>
          </div>
          <p id={switchDescId} className="text-sm text-muted-foreground">
            Allow visitors to book appointments with you (default schedule: Mon–Fri, 9:00 AM–5:00
            PM).
          </p>
        </div>

        <FeatureGate
          requiredPlan="promax"
          source="booking_custom_availability"
          title="Custom Availability Settings"
          description="Set custom days and hours for your booking calendar"
          compact
          headingLevel="h3"
          effectivePlan={effectivePlan}
          isPlanLoaded={isPlanLoaded}
          activeLegacyPlan={activeLegacyPlan}
          isLegacyPlanChecked={isLegacyPlanChecked}
        >
          <div className="w-full">
            <CollapsibleAvailabilityForm />
          </div>
        </FeatureGate>

        <AppointmentsTable />
      </CardContent>
    </Card>
  );
}
