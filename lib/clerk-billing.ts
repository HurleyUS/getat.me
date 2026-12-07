import { z } from "zod";
import { LEGACY_PLAN_IDS, PLAN_RANK, planFromId, type PlanTier } from "./plans";

export { LEGACY_PLAN_IDS, planFromId };

const CLERK_SUBSCRIPTION_STATUSES = [
  "active",
  "canceled",
  "ended",
  "expired",
  "incomplete",
  "past_due",
  "upcoming",
  "abandoned",
] as const;

export const clerkBillingItemSchema = z.object({
  id: z.string().min(1),
  status: z.enum(CLERK_SUBSCRIPTION_STATUSES),
  plan_id: z.string().nullable().optional(),
  plan: z
    .object({
      id: z.string(),
      slug: z.string().nullable().optional(),
      is_default: z.boolean().nullable().optional(),
    })
    .nullable()
    .optional(),
  payer: z
    .object({
      user_id: z.string().nullable().optional(),
      organization_id: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  period_end: z.number().int().nonnegative().nullable().optional(),
});

export interface ClerkBillingSnapshotItem {
  id: string;
  planId: string;
  status: (typeof CLERK_SUBSCRIPTION_STATUSES)[number];
  periodEnd: number | null;
}

export interface ClerkBillingSnapshotArgs {
  userId: string;
  subscriptionId: string;
  updatedAt: number;
  items: ClerkBillingSnapshotItem[];
}

const snapshotSchema = z.object({
  id: z.string().min(1),
  object: z.literal("commerce_subscription"),
  updated_at: z.number().int().nonnegative(),
  payer: z.object({
    user_id: z.string().nullable().optional(),
    organization_id: z.string().nullable().optional(),
  }),
  items: z.array(clerkBillingItemSchema).max(100),
});

/** Parse Clerk's webhook-specific `items` snapshot only after Svix verification. */
export function parseClerkSubscription(event: unknown): ClerkBillingSnapshotArgs | null {
  const envelope = z.object({ type: z.string(), data: z.unknown() }).parse(event);
  if (
    ![
      "subscription.created",
      "subscription.updated",
      "subscription.active",
      "subscription.pastDue",
    ].includes(envelope.type)
  )
    return null;
  const data = snapshotSchema.parse(envelope.data);
  if (data.payer.organization_id || !data.payer.user_id) return null;
  return {
    userId: data.payer.user_id,
    subscriptionId: data.id,
    updatedAt: data.updated_at,
    items: data.items.map((item) => {
      const planId = item.plan_id ?? item.plan?.id;
      if (!planId) throw new Error("Billing item has no plan ID");
      return {
        id: item.id,
        planId,
        status: item.status,
        periodEnd: item.period_end ?? null,
      };
    }),
  };
}

/** Trials are active; cancellation keeps access through the paid/trial period end. */
export function highestClerkPlan(
  items: { planId: string; status: string; periodEnd: number | null }[],
  now: number,
): PlanTier {
  let highest: PlanTier = "free";
  for (const item of items) {
    const plan = planFromId(item.planId);
    const current = item.periodEnd === null ? item.status === "active" : item.periodEnd > now;
    if (
      plan &&
      current &&
      (item.status === "active" || item.status === "canceled") &&
      PLAN_RANK[plan] > PLAN_RANK[highest]
    ) {
      highest = plan;
    }
  }
  return highest;
}
