"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PostWithMeta } from "@/convex/posts";
import { type User } from "@/hooks/user";
import { shouldSkipAllPostsQuery } from "@/lib/posts";
import type { PlanTier } from "@/lib/plans";
import { useEffectivePlan } from "@/hooks/use-effective-plan";
import { PostCard } from "./card";

export function PostsList({
  user = undefined,
  userId = undefined,
  currentUserId,
  effectivePlan: providedPlan,
  isPlanLoaded: providedLoaded,
}: {
  user?: User;
  userId?: string;
  currentUserId?: string;
  effectivePlan?: PlanTier;
  isPlanLoaded?: boolean;
}) {
  const skipPlanQuery = providedPlan !== undefined && providedLoaded !== undefined;
  const planState = useEffectivePlan({ skipQuery: skipPlanQuery });
  const effectivePlan = providedPlan ?? planState.effectivePlan;
  const isPlanLoaded = providedLoaded ?? planState.isPlanLoaded;

  const targetUserId = userId ?? user?.id;
  const skipAllPosts = shouldSkipAllPostsQuery(userId, user);

  const userPosts = useQuery(api.posts.getPosts, targetUserId ? { userId: targetUserId } : "skip");
  // Global feed only — profile pages must never subscribe to getAllPosts, even while loading.
  const allPosts = useQuery(
    api.posts.getAllPosts,
    skipAllPosts ? "skip" : { currentUserId, limit: 20 },
  );

  const posts = skipAllPosts ? userPosts : allPosts;

  return (
    <>
      {posts &&
        posts.length > 0 &&
        posts.map((post) => {
          return (
            <div key={post._id}>
              <PostCard
                post={post as PostWithMeta}
                effectivePlan={effectivePlan}
                isPlanLoaded={isPlanLoaded}
              />
            </div>
          );
        })}
    </>
  );
}
