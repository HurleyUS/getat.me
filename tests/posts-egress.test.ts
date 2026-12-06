import { describe, expect, test } from "bun:test";
import { convexTest } from "convex-test";
import { api, internal } from "../convex/_generated/api";
import schema from "../convex/schema";
import { shouldSkipAllPostsQuery } from "../lib/posts";

const modules = {
  "../convex/users.ts": () => import("../convex/users"),
  "../convex/posts.ts": () => import("../convex/posts"),
  "../convex/_generated/server.ts": () => import("../convex/_generated/server"),
};

describe("Convex getAllPosts egress fix and profile feed isolation", () => {
  test("shouldSkipAllPostsQuery prevents profile pages from subscribing to getAllPosts even when user is null", () => {
    expect(shouldSkipAllPostsQuery("user_123", undefined)).toBe(true);
    expect(shouldSkipAllPostsQuery(undefined, null)).toBe(true);
    expect(shouldSkipAllPostsQuery(undefined, { id: "user_123" })).toBe(true);
    // Global feed passes neither userId nor user
    expect(shouldSkipAllPostsQuery(undefined, undefined)).toBe(false);
  });

  test("getAllPosts, getPosts, and getReplies clamp limits (including non-finite) and exclude replies from top-level feeds", async () => {
    const t = convexTest(schema, modules);
    const owner = t.withIdentity({ subject: "owner" });

    // Seed 55 top-level posts plus 10 replies to post 0
    const postIds = [];
    for (let i = 0; i < 55; i++) {
      const id = await owner.mutation(api.posts.createPost, {
        userId: "owner",
        content: `Post ${i}`,
      });
      postIds.push(id);
    }
    for (let r = 0; r < 10; r++) {
      await owner.mutation(api.posts.createPost, {
        userId: "owner",
        content: `Reply ${r}`,
        parentId: postIds[0],
      });
    }

    const defaultFeed = await t.query(api.posts.getAllPosts, {});
    expect(defaultFeed).toHaveLength(20);
    expect(defaultFeed.every((p) => p.parentId === undefined)).toBe(true);

    expect(await t.query(api.posts.getAllPosts, { limit: 500 })).toHaveLength(50);
    expect(await t.query(api.posts.getAllPosts, { limit: 0 })).toHaveLength(1);
    expect(await t.query(api.posts.getAllPosts, { limit: -5 })).toHaveLength(1);
    expect(await t.query(api.posts.getAllPosts, { limit: Number.NaN })).toHaveLength(20);

    // getPosts caps at [1, 100] (default 50) and excludes replies
    const profileDefault = await t.query(api.posts.getPosts, { userId: "owner" });
    expect(profileDefault).toHaveLength(50);
    expect(profileDefault.every((p) => p.parentId === undefined)).toBe(true);
    expect(await t.query(api.posts.getPosts, { userId: "owner", limit: 0 })).toHaveLength(1);
    expect(await t.query(api.posts.getPosts, { userId: "owner", limit: 200 })).toHaveLength(55);

    // getReplies respects limit clamping
    expect(await t.query(api.posts.getReplies, { postId: postIds[0], limit: 3 })).toHaveLength(3);
    expect(await t.query(api.posts.getReplies, { postId: postIds[0] })).toHaveLength(10);

    // recomputePostCounts paginates across >50 posts cleanly
    const page1 = await t.mutation(internal.posts.recomputePostCounts, {});
    expect(page1.isDone).toBe(false);
    expect(page1.continueCursor).toBeTruthy();
    const page2 = await t.mutation(internal.posts.recomputePostCounts, {
      cursor: page1.continueCursor,
    });
    expect(page2.isDone).toBe(true);
  });

  test("denormalized counters stay synced, idempotent, non-negative, and reflected in getAllPosts/getPosts/getPost", async () => {
    const t = convexTest(schema, modules);
    const owner = t.withIdentity({ subject: "owner" });

    const rootId = await owner.mutation(api.posts.createPost, {
      userId: "owner",
      content: "Root post",
    });

    // Non-negative floor when decrementing a legacy post with undefined/0 counts
    await owner.mutation(api.posts.likePost, { userId: "owner", postId: rootId });
    await owner.mutation(api.posts.likePost, { userId: "owner", postId: rootId }); // duplicate idempotent
    expect((await t.run((ctx) => ctx.db.get(rootId)))?.likeCount).toBe(1);
    await t.run(async (ctx) => {
      await ctx.db.patch(rootId, { likeCount: undefined });
    });
    await owner.mutation(api.posts.unlikePost, { userId: "owner", postId: rootId });
    expect((await t.run((ctx) => ctx.db.get(rootId)))?.likeCount).toBe(0);

    // toggleLike increment + decrement
    await owner.mutation(api.posts.toggleLike, { userId: "owner", postId: rootId });
    expect((await t.run((ctx) => ctx.db.get(rootId)))?.likeCount).toBe(1);
    await owner.mutation(api.posts.toggleLike, { userId: "owner", postId: rootId });
    expect((await t.run((ctx) => ctx.db.get(rootId)))?.likeCount).toBe(0);

    // Reply create + delete
    const replyId = await owner.mutation(api.posts.createPost, {
      userId: "owner",
      content: "Reply",
      parentId: rootId,
    });
    expect((await t.run((ctx) => ctx.db.get(rootId)))?.replyCount).toBe(1);
    await owner.mutation(api.posts.deletePost, { postId: replyId });
    expect((await t.run((ctx) => ctx.db.get(rootId)))?.replyCount).toBe(0);

    // Pure repost idempotency + undoRepost + quote repost deletePost
    await owner.mutation(api.posts.repost, { userId: "owner", postId: rootId });
    await owner.mutation(api.posts.repost, { userId: "owner", postId: rootId }); // duplicate returns existing
    expect((await t.run((ctx) => ctx.db.get(rootId)))?.repostCount).toBe(1);
    await owner.mutation(api.posts.undoRepost, { userId: "owner", postId: rootId });
    expect((await t.run((ctx) => ctx.db.get(rootId)))?.repostCount).toBe(0);

    const quoteId = await owner.mutation(api.posts.repost, {
      userId: "owner",
      postId: rootId,
      content: "Great insight!",
    });
    expect((await t.run((ctx) => ctx.db.get(rootId)))?.repostCount).toBe(1);
    await owner.mutation(api.posts.deletePost, { postId: quoteId });
    expect((await t.run((ctx) => ctx.db.get(rootId)))?.repostCount).toBe(0);

    // Non-zero recomputePostCounts restores likeCount=1, replyCount=1, repostCount=1 AND queries expose them
    await owner.mutation(api.posts.toggleLike, { userId: "owner", postId: rootId });
    await owner.mutation(api.posts.createPost, {
      userId: "owner",
      content: "Kept reply",
      parentId: rootId,
    });
    await owner.mutation(api.posts.repost, { userId: "owner", postId: rootId });
    await t.run(async (ctx) => {
      await ctx.db.patch(rootId, { likeCount: 99, replyCount: 99, repostCount: 99 });
    });
    await t.mutation(internal.posts.recomputePostCounts, {});

    const single = await t.query(api.posts.getPost, { postId: rootId, currentUserId: "owner" });
    expect(single?.likeCount).toBe(1);
    expect(single?.replyCount).toBe(1);
    expect(single?.repostCount).toBe(1);
    expect(single?.isLikedByUser).toBe(true);
    expect(single?.isRepostedByUser).toBe(true);

    const allPosts = await t.query(api.posts.getAllPosts, { currentUserId: "owner" });
    const rootInFeed = allPosts.find((p) => p._id === rootId);
    expect(rootInFeed?.likeCount).toBe(1);
    expect(rootInFeed?.replyCount).toBe(1);
    expect(rootInFeed?.repostCount).toBe(1);
    expect(rootInFeed?.isLikedByUser).toBe(true);
    expect(rootInFeed?.isRepostedByUser).toBe(true);
  });
});
