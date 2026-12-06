/**
 * Pure helper for `PostsList`: profile pages must NEVER subscribe to the global
 * `api.posts.getAllPosts` feed even while `user` is `null` during async loading.
 */
export function shouldSkipAllPostsQuery(userId?: string, user?: { id?: string } | null): boolean {
  return userId !== undefined || user !== undefined;
}
