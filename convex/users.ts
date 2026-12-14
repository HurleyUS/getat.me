import { v } from "convex/values";
import { requireOwner } from "../lib/convex-auth";
import { resolveConvexEntitlement } from "../lib/convex-entitlements";
import { resolveBonusLinkSlots } from "../lib/convex-invite-referrals";
import { getHandleError } from "../lib/handles";
import { MAX_REFERRAL_BONUS_LINKS, normalizeReferralHandle } from "../lib/invite-referrals";
import { hasFeatureAccess } from "../lib/plans";
import type { Id } from "./_generated/dataModel";
import {
  ActionCtx,
  MutationCtx,
  QueryCtx,
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";

const profileFields = {
  _id: v.id("users"),
  _creationTime: v.number(),
  userId: v.string(),
  handle: v.optional(v.string()),
  first: v.optional(v.string()),
  last: v.optional(v.string()),
  phone: v.optional(v.string()),
  email: v.optional(v.string()),
  avatar: v.optional(v.id("_storage")),
  cover: v.optional(v.id("_storage")),
  bio: v.optional(v.string()),
  theme: v.optional(v.string()),
  brandColor: v.optional(v.string()),
  fontFamily: v.optional(v.string()),
  buttonStyle: v.optional(v.string()),
  backgroundType: v.optional(v.string()),
  backgroundColor: v.optional(v.string()),
  backgroundImage: v.optional(v.id("_storage")),
  subscriptionPlan: v.optional(v.string()),
  avatarUrl: v.optional(v.string()),
  coverUrl: v.optional(v.string()),
};

const profileValidator = v.object(profileFields);

const publicProfileMetadataValidator = v.object({
  handle: v.string(),
  bio: v.optional(v.string()),
  theme: v.optional(v.string()),
  brandColor: v.optional(v.string()),
  avatarUrl: v.optional(v.string()),
});

const MAX_PUBLIC_METADATA_BIO_CHARS = 500;

const currentUserProfileValidator = v.object({
  ...profileFields,
  activeLegacyPlan: v.optional(v.string()),
  hasAuthoritativeSnapshot: v.optional(v.boolean()),
  bonusLinkSlots: v.optional(v.number()),
});

export async function getCurrentUser(ctx: QueryCtx | MutationCtx | ActionCtx, id?: boolean) {
  const user = await ctx.auth.getUserIdentity();

  if (id) {
    return user?.subject;
  }

  return user;
}

export const getUserByID = query({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    if (!user) {
      return null;
    }

    // Get URLs for avatar and cover
    const avatarUrl = user.avatar ? await ctx.storage.getUrl(user.avatar) : undefined;
    const coverUrl = user.cover ? await ctx.storage.getUrl(user.cover) : undefined;

    return {
      ...user,
      avatarUrl: avatarUrl ?? undefined,
      coverUrl: coverUrl ?? undefined,
    };
  },
});

export const internalUserHandleByID = internalQuery({
  args: {
    userId: v.string(),
  },
  returns: v.string(),
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    if (!user) {
      return "";
    }

    if (!user.handle) {
      return "";
    }

    return user.handle;
  },
});

export const getUserByHandle = query({
  args: {
    handle: v.string(),
  },
  returns: v.union(profileValidator, v.null()),
  handler: async (ctx, args) => {
    const profile = await ctx.db
      .query("users")
      .withIndex("by_handle", (q) => q.eq("handle", args.handle))
      .first();

    if (!profile) {
      return null;
    }

    // Get URLs for avatar, cover, and live billing plan
    const [avatarUrl, coverUrl, entitlement] = await Promise.all([
      profile.avatar ? ctx.storage.getUrl(profile.avatar) : Promise.resolve(null),
      profile.cover ? ctx.storage.getUrl(profile.cover) : Promise.resolve(null),
      resolveConvexEntitlement(ctx, profile.userId, Date.now(), {
        fallbackSubscriptionPlan: profile.subscriptionPlan,
      }),
    ]);

    return {
      ...profile,
      subscriptionPlan: entitlement.hasBillingRecords ? entitlement.plan : profile.subscriptionPlan,
      avatarUrl: avatarUrl ?? undefined,
      coverUrl: coverUrl ?? undefined,
    };
  },
});

export const getPublicProfileMetadata = query({
  args: {
    handle: v.string(),
  },
  returns: v.union(publicProfileMetadataValidator, v.null()),
  handler: async (ctx, args) => {
    const normalized = args.handle.trim().toLowerCase();
    // Require exact canonical lowercase match so metadata, OG cards, sitemap, and ProfilePage agree.
    if (args.handle !== normalized || getHandleError(normalized) !== null) {
      return null;
    }

    const profile = await ctx.db
      .query("users")
      .withIndex("by_handle", (q) => q.eq("handle", normalized))
      .first();

    if (!profile) {
      return null;
    }

    const avatarUrl = profile.avatar ? await ctx.storage.getUrl(profile.avatar) : null;
    const boundedBio =
      typeof profile.bio === "string" && profile.bio.length > 0
        ? Array.from(profile.bio).slice(0, MAX_PUBLIC_METADATA_BIO_CHARS).join("")
        : undefined;

    return {
      handle: normalized,
      ...(boundedBio !== undefined ? { bio: boundedBio } : {}),
      ...(profile.theme !== undefined ? { theme: profile.theme } : {}),
      ...(profile.brandColor !== undefined ? { brandColor: profile.brandColor } : {}),
      ...(avatarUrl ? { avatarUrl } : {}),
    };
  },
});

export const getUserByEmail = query({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();
  },
});

export const getUserByPhone = query({
  args: {
    phone: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .first();
  },
});

export const getUserBy = query({
  args: {
    key: v.string(),
    value: v.string(),
  },
  handler: async (ctx, args) => {
    const { key, value } = args;

    if (key in ["email", "phone", "userId", "handle"]) {
      switch (key) {
        case "email":
          return await ctx.db
            .query("users")
            .withIndex("by_email", (q) => q.eq("email", value))
            .first();
        case "phone":
          return await ctx.db
            .query("users")
            .withIndex("by_phone", (q) => q.eq("phone", value))
            .first();
        case "userId":
          return await ctx.db
            .query("users")
            .withIndex("by_userId", (q) => q.eq("userId", value))
            .first();
        case "handle":
          return await ctx.db
            .query("users")
            .withIndex("by_handle", (q) => q.eq("handle", value))
            .first();
      }
    }
  },
});

export const createUser = internalMutation({
  args: {
    userId: v.string(),
    handle: v.optional(v.string()),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    first: v.optional(v.string()),
    last: v.optional(v.string()),
    avatar: v.optional(v.id("_storage")),
    cover: v.optional(v.id("_storage")),
    bio: v.optional(v.string()),
    theme: v.optional(v.string()),
  },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    if (existing) return existing._id;
    return await ctx.db.insert("users", args);
  },
});

export const createUserPublic = mutation({
  args: {
    userId: v.string(),
    handle: v.optional(v.string()),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    first: v.optional(v.string()),
    last: v.optional(v.string()),
    avatar: v.optional(v.id("_storage")),
    cover: v.optional(v.id("_storage")),
    bio: v.optional(v.string()),
    theme: v.optional(v.string()),
  },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || identity.subject !== args.userId) {
      throw new Error("You can only create your own profile.");
    }
    const existing = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
    if (existing) return existing._id;
    if (args.handle !== undefined) {
      args.handle = args.handle.trim().toLowerCase();
      const handleError = getHandleError(args.handle);
      if (handleError) throw new Error(handleError);
      const claimed = await ctx.db
        .query("users")
        .withIndex("by_handle", (q) => q.eq("handle", args.handle))
        .first();
      if (claimed) throw new Error("Handle is already taken");
    }
    return await ctx.db.insert("users", args);
  },
});

export const updateUser = mutation({
  args: {
    userId: v.string(),
    handle: v.optional(v.string()),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    first: v.optional(v.string()),
    last: v.optional(v.string()),
    avatar: v.optional(v.id("_storage")),
    cover: v.optional(v.id("_storage")),
    bio: v.optional(v.string()),
    theme: v.optional(v.string()),
    brandColor: v.optional(v.string()),
    fontFamily: v.optional(v.string()),
    buttonStyle: v.optional(v.string()),
    backgroundType: v.optional(v.string()),
    backgroundColor: v.optional(v.string()),
    backgroundImage: v.optional(v.id("_storage")),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || identity.subject !== args.userId) {
      throw new Error("You can only update your own profile.");
    }
    if (args.handle !== undefined) {
      args.handle = args.handle.trim().toLowerCase();
      const handleError = getHandleError(args.handle);
      if (handleError) throw new Error(handleError);
      const claimed = await ctx.db
        .query("users")
        .withIndex("by_handle", (q) => q.eq("handle", args.handle))
        .first();
      if (claimed && claimed.userId !== identity.subject)
        throw new Error("Handle is already taken");
    }
    // we won't update the userId so clone args and drop it
    const prev = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    if (!prev) {
      throw new Error("User not found");
    }

    const user = { ...prev, ...args };
    await ctx.db.patch(prev._id, user);
    return null;
  },
});

export const internalUpdateUser = internalMutation({
  args: {
    userId: v.string(),
    email: v.optional(v.string()),
    first: v.optional(v.string()),
    last: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    if (!user) {
      // User doesn't exist yet — skip update
      return;
    }

    const { userId: _, ...updates } = args;
    await ctx.db.patch(user._id, updates);
  },
});

export const internalDeleteUser = internalMutation({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    if (!user) {
      return;
    }

    await ctx.db.delete(user._id);
  },
});

export const deleteUser = mutation({
  args: {
    userId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || identity.subject !== args.userId) {
      throw new Error("You can only delete your own profile.");
    }
    const user = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.delete(user._id);
    return null;
  },
});

export const getUserSubscriptions = query({
  args: {
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    await requireOwner(ctx, args.userId);
    return await ctx.db
      .query("subscriptions")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .take(100);
  },
});

export const userHasFeature = query({
  args: {
    userId: v.string(),
    feature: v.string(),
  },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    await requireOwner(ctx, args.userId);
    const entitlement = await resolveConvexEntitlement(ctx, args.userId, Date.now());
    return hasFeatureAccess(entitlement.plan, args.feature);
  },
});

export const isHandleUnique = query({
  args: {
    handle: v.string(),
  },
  handler: async (ctx, args) => {
    const normalized = args.handle.trim().toLowerCase();
    if (getHandleError(normalized) !== null) {
      return false;
    }
    const handle = await ctx.db
      .query("users")
      .withIndex("by_handle", (q) => q.eq("handle", normalized))
      .first();

    return !handle;
  },
});

export const getCurrentUserProfile = query({
  args: {
    userId: v.optional(v.string()),
  },
  returns: v.union(currentUserProfileValidator, v.null()),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    if (args.userId && args.userId !== identity.subject) {
      throw new Error("You can only access your own account.");
    }
    const userId = identity.subject;

    const profile = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (!profile) {
      return null;
    }

    const [avatarUrl, coverUrl, entitlement] = await Promise.all([
      profile.avatar ? ctx.storage.getUrl(profile.avatar) : Promise.resolve(null),
      profile.cover ? ctx.storage.getUrl(profile.cover) : Promise.resolve(null),
      resolveConvexEntitlement(ctx, userId, Date.now(), {
        fallbackSubscriptionPlan: profile.subscriptionPlan,
      }),
    ]);

    // Paid accounts with unlimited links skip `inviteReferrals` reads/subscriptions completely.
    const bonusLinkSlots = hasFeatureAccess(entitlement.plan, "unlimited_links")
      ? undefined
      : (await resolveBonusLinkSlots(ctx, userId)).bonusLinkSlots;

    return {
      ...profile,
      subscriptionPlan: entitlement.hasBillingRecords ? entitlement.plan : profile.subscriptionPlan,
      activeLegacyPlan:
        entitlement.activeLegacyPlan !== "free"
          ? entitlement.activeLegacyPlan
          : entitlement.hasUnmappedActiveLegacy
            ? "legacy"
            : undefined,
      hasAuthoritativeSnapshot: entitlement.hasAuthoritativeSnapshot,
      bonusLinkSlots,
      avatarUrl: avatarUrl ?? undefined,
      coverUrl: coverUrl ?? undefined,
    };
  },
});

export const uploadAvatar = mutation({
  args: {
    userId: v.string(),
    fileId: v.id("_storage"),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || identity.subject !== args.userId) {
      throw new Error("You can only update your own profile.");
    }
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    if (!currentUser) {
      // Create user if doesn't exist
      await ctx.db.insert("users", {
        userId: args.userId,
        avatar: args.fileId,
      });
    } else {
      // Update user with avatar
      await ctx.db.patch(currentUser._id, {
        avatar: args.fileId,
      });
    }
    return null;
  },
});

export const uploadCover = mutation({
  args: {
    userId: v.string(),
    fileId: v.id("_storage"),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || identity.subject !== args.userId) {
      throw new Error("You can only update your own profile.");
    }
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    if (!currentUser) {
      // Create user if doesn't exist
      await ctx.db.insert("users", {
        userId: args.userId,
        cover: args.fileId,
      });
    } else {
      // Update user with cover
      await ctx.db.patch(currentUser._id, {
        cover: args.fileId,
      });
    }
    return null;
  },
});

export interface ClaimHandleResult {
  userDocId: Id<"users">;
  handle: string;
  referralAttributed: boolean;
  referrerHandle: string | null;
  inviteeBonusLinks: number;
  referrerAwarded: boolean;
}

/**
 * Shared atomic handle-claim & optional invite-referral attribution helper.
 * Preserves 100% backward compatibility for `api.users.setHandle` while giving
 * `api.inviteReferrals.claimHandleWithReferral` atomic attribution & anti-fraud guards.
 */
export async function claimHandleInternal(
  ctx: MutationCtx,
  params: {
    userId: string;
    handle: string;
    referredByHandle?: string;
  },
): Promise<ClaimHandleResult> {
  const { userId } = params;
  const handle = params.handle.trim().toLowerCase();
  const handleError = getHandleError(handle);
  if (handleError) throw new Error(handleError);

  // Check if handle is unique
  const existingUser = await ctx.db
    .query("users")
    .withIndex("by_handle", (q) => q.eq("handle", handle))
    .first();

  if (existingUser) {
    if (existingUser.userId === userId) {
      const existingBonus = await resolveBonusLinkSlots(ctx, userId);
      return {
        userDocId: existingUser._id,
        handle,
        referralAttributed: false,
        referrerHandle: null,
        inviteeBonusLinks: existingBonus.bonusLinkSlots,
        referrerAwarded: false,
      };
    }
    throw new Error("Handle is already taken");
  }

  // Check if current user exists
  const currentUser = await ctx.db
    .query("users")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .first();

  const isFirstHandleClaim = !currentUser?.handle;

  let userDocId: Id<"users">;
  if (!currentUser) {
    userDocId = await ctx.db.insert("users", {
      userId,
      handle,
    });
  } else {
    await ctx.db.patch(currentUser._id, {
      handle,
    });
    userDocId = currentUser._id;
  }

  let referralAttributed = false;
  let attributedReferrerHandle: string | null = null;
  let referrerAwarded = false;

  const normalizedRef = isFirstHandleClaim
    ? normalizeReferralHandle(params.referredByHandle)
    : null;

  if (normalizedRef && normalizedRef !== handle) {
    const [referrer, existingIncoming, existingOutgoing, existingLink] = await Promise.all([
      ctx.db
        .query("users")
        .withIndex("by_handle", (q) => q.eq("handle", normalizedRef))
        .first(),
      ctx.db
        .query("inviteReferrals")
        .withIndex("by_inviteeUserId", (q) => q.eq("inviteeUserId", userId))
        .first(),
      ctx.db
        .query("inviteReferrals")
        .withIndex("by_referrerUserId", (q) => q.eq("referrerUserId", userId))
        .first(),
      ctx.db
        .query("links")
        .withIndex("by_userId", (q) => q.eq("userId", userId))
        .first(),
    ]);

    const isEligible =
      referrer !== null &&
      !referrer.userId.startsWith("demo_") &&
      referrer.userId !== userId &&
      existingIncoming === null &&
      existingOutgoing === null &&
      existingLink === null;

    if (isEligible && referrer) {
      const referrerBonus = await resolveBonusLinkSlots(ctx, referrer.userId);
      referrerAwarded = referrerBonus.bonusLinkSlots < MAX_REFERRAL_BONUS_LINKS;
      await ctx.db.insert("inviteReferrals", {
        referrerUserId: referrer.userId,
        inviteeUserId: userId,
        referrerHandle: normalizedRef,
        inviteeHandle: handle,
        rewardType: "bonus_link_slot",
        referrerAwarded,
        inviteeAwarded: true,
        createdAt: Date.now(),
      });
      referralAttributed = true;
      attributedReferrerHandle = normalizedRef;
    }
  }

  const finalBonus = await resolveBonusLinkSlots(ctx, userId);

  return {
    userDocId,
    handle,
    referralAttributed,
    referrerHandle: attributedReferrerHandle,
    inviteeBonusLinks: finalBonus.bonusLinkSlots,
    referrerAwarded,
  };
}

export const setHandle = mutation({
  args: {
    handle: v.string(),
    userId: v.optional(v.string()),
  },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("User not found. Please sign in.");
    }
    if (args.userId && args.userId !== identity.subject) {
      throw new Error("You can only claim a handle for your own account.");
    }
    const result = await claimHandleInternal(ctx, {
      userId: identity.subject,
      handle: args.handle,
    });
    return result.userDocId;
  },
});

const MAX_SITEMAP_HANDLES = 1000;

function resolveSitemapHandleLimit(rawLimit?: number): number {
  if (typeof rawLimit !== "number" || !Number.isFinite(rawLimit)) {
    return MAX_SITEMAP_HANDLES;
  }
  return Math.min(MAX_SITEMAP_HANDLES, Math.max(1, Math.floor(rawLimit)));
}

function getCanonicalPublicHandle(handle?: string): string | null {
  if (!handle) return null;
  const normalized = handle.trim().toLowerCase();
  if (handle !== normalized || getHandleError(normalized) !== null) {
    return null;
  }
  return normalized;
}

export const getAllPublicHandles = query({
  args: {
    limit: v.optional(v.number()),
  },
  returns: v.array(
    v.object({
      handle: v.string(),
      _creationTime: v.number(),
    }),
  ),
  handler: async (ctx, args) => {
    const effectiveLimit = resolveSitemapHandleLimit(args.limit);
    const seen = new Set<string>();
    const results: Array<{ handle: string; _creationTime: number }> = [];
    let scanned = 0;

    // Stream ordered `by_handle` rows and stop once `effectiveLimit` valid handles are found
    // (or `MAX_SITEMAP_HANDLES` rows scanned), avoiding UTF-8 prefix starvation from legacy
    // uppercase/invalid rows while keeping DB bandwidth strictly bounded.
    for await (const u of ctx.db.query("users").withIndex("by_handle", (q) => q.gt("handle", ""))) {
      scanned++;
      const canonical = getCanonicalPublicHandle(u.handle);
      if (canonical && !seen.has(canonical)) {
        seen.add(canonical);
        results.push({ handle: canonical, _creationTime: u._creationTime });
        if (results.length >= effectiveLimit) break;
      }
      if (scanned >= MAX_SITEMAP_HANDLES) break;
    }
    return results;
  },
});

// Duplicate internalUpdateUser/internalDeleteUser removed — canonical versions above (line ~261)
