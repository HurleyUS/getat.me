import { requireOwner } from "../lib/convex-auth";
import { resolveConvexEntitlement } from "../lib/convex-entitlements";
import { hasFeatureAccess } from "../lib/plans";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const MIN_ANALYTICS_DAYS = 1;
const MAX_ANALYTICS_DAYS = 90;
const MAX_ANALYTICS_EVENTS = 5000;

function clampDays(days?: number): number {
  const value = days ?? 30;
  if (!Number.isFinite(value)) return 30;
  return Math.min(Math.max(Math.floor(value), MIN_ANALYTICS_DAYS), MAX_ANALYTICS_DAYS);
}

export const getBasicAnalytics = query({
  args: {
    userId: v.string(),
    days: v.optional(v.number()),
  },
  returns: v.object({
    pageViews: v.number(),
    linkClicks: v.number(),
    totalEvents: v.number(),
  }),
  handler: async (ctx, args) => {
    await requireOwner(ctx, args.userId);
    const days = clampDays(args.days);
    const startTime = Date.now() - days * 24 * 60 * 60 * 1000;

    const events = await ctx.db
      .query("analytics")
      .withIndex("by_userId_createdAt", (q) =>
        q.eq("userId", args.userId).gte("createdAt", startTime),
      )
      .order("desc")
      .take(MAX_ANALYTICS_EVENTS);

    let pageViews = 0;
    let linkClicks = 0;

    for (const event of events) {
      if (event.eventType === "page_view") {
        pageViews++;
      } else if (event.eventType === "link_click") {
        linkClicks++;
      }
    }

    return {
      pageViews,
      linkClicks,
      totalEvents: events.length,
    };
  },
});

export const getAnalytics = query({
  args: {
    userId: v.string(),
    days: v.optional(v.number()), // Number of days to look back, default 30 (clamped 1..90)
  },
  returns: v.object({
    pageViews: v.number(),
    linkClicks: v.number(),
    bookingRequests: v.number(),
    messages: v.number(),
    totalEvents: v.number(),
    eventsByDay: v.array(
      v.object({
        date: v.string(),
        pageViews: v.number(),
        linkClicks: v.number(),
        bookingRequests: v.number(),
        messages: v.number(),
      }),
    ),
  }),
  handler: async (ctx, args) => {
    await requireOwner(ctx, args.userId);
    const days = clampDays(args.days);
    const now = Date.now();
    const startTime = now - days * 24 * 60 * 60 * 1000;

    const [events, entitlement] = await Promise.all([
      ctx.db
        .query("analytics")
        .withIndex("by_userId_createdAt", (q) =>
          q.eq("userId", args.userId).gte("createdAt", startTime),
        )
        .order("desc")
        .take(MAX_ANALYTICS_EVENTS),
      resolveConvexEntitlement(ctx, args.userId, now),
    ]);

    const allowProAnalytics =
      !entitlement.hasAuthoritativeSnapshot || hasFeatureAccess(entitlement.plan, "analytics");

    const stats = {
      pageViews: 0,
      linkClicks: 0,
      bookingRequests: 0,
      messages: 0,
      totalEvents: events.length,
      eventsByDay: [] as Array<{
        date: string;
        pageViews: number;
        linkClicks: number;
        bookingRequests: number;
        messages: number;
      }>,
    };

    // Group events by day
    const eventsByDayMap = new Map<
      string,
      {
        pageViews: number;
        linkClicks: number;
        bookingRequests: number;
        messages: number;
      }
    >();

    for (const event of events) {
      const date = new Date(event.createdAt).toISOString().split("T")[0];
      if (allowProAnalytics && !eventsByDayMap.has(date)) {
        eventsByDayMap.set(date, {
          pageViews: 0,
          linkClicks: 0,
          bookingRequests: 0,
          messages: 0,
        });
      }

      const dayStats = allowProAnalytics ? eventsByDayMap.get(date)! : null;

      if (event.eventType === "page_view") {
        stats.pageViews++;
        if (dayStats) dayStats.pageViews++;
      } else if (event.eventType === "link_click") {
        stats.linkClicks++;
        if (dayStats) dayStats.linkClicks++;
      } else if (allowProAnalytics && event.eventType === "booking_request") {
        stats.bookingRequests++;
        if (dayStats) dayStats.bookingRequests++;
      } else if (allowProAnalytics && event.eventType === "message") {
        stats.messages++;
        if (dayStats) dayStats.messages++;
      }
    }

    if (allowProAnalytics) {
      stats.eventsByDay = Array.from(eventsByDayMap.entries())
        .map(([date, data]) => ({ date, ...data }))
        .sort((a, b) => a.date.localeCompare(b.date));
    }

    return stats;
  },
});

const ALLOWED_TRACK_EVENTS = new Set(["page_view", "link_click", "booking_request", "message"]);
const MAX_EVENT_DATA_LENGTH = 512;

export const trackEvent = mutation({
  args: {
    userId: v.string(),
    eventType: v.string(),
    eventData: v.optional(
      v.object({
        linkId: v.optional(v.string()),
        referrer: v.optional(v.string()),
        userAgent: v.optional(v.string()),
      }),
    ),
  },
  returns: v.id("analytics"),
  handler: async (ctx, args) => {
    if (!ALLOWED_TRACK_EVENTS.has(args.eventType)) {
      throw new Error("Unsupported analytics event type");
    }
    const sanitizedEventData = args.eventData
      ? {
          ...(args.eventData.linkId !== undefined
            ? { linkId: args.eventData.linkId.slice(0, MAX_EVENT_DATA_LENGTH) }
            : {}),
          ...(args.eventData.referrer !== undefined
            ? { referrer: args.eventData.referrer.slice(0, MAX_EVENT_DATA_LENGTH) }
            : {}),
          ...(args.eventData.userAgent !== undefined
            ? { userAgent: args.eventData.userAgent.slice(0, MAX_EVENT_DATA_LENGTH) }
            : {}),
        }
      : undefined;

    return await ctx.db.insert("analytics", {
      userId: args.userId,
      eventType: args.eventType,
      eventData: sanitizedEventData,
      createdAt: Date.now(),
    });
  },
});
