/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as analytics from "../analytics.js";
import type * as booking from "../booking.js";
import type * as branding from "../branding.js";
import type * as clerk from "../clerk.js";
import type * as commissions from "../commissions.js";
import type * as files from "../files.js";
import type * as http from "../http.js";
import type * as inviteReferrals from "../inviteReferrals.js";
import type * as links from "../links.js";
import type * as messages from "../messages.js";
import type * as notifications from "../notifications.js";
import type * as payments from "../payments.js";
import type * as posts from "../posts.js";
import type * as recommendations from "../recommendations.js";
import type * as referrals from "../referrals.js";
import type * as sections from "../sections.js";
import type * as seedDemoProfiles from "../seedDemoProfiles.js";
import type * as stripe from "../stripe.js";
import type * as subscriptions from "../subscriptions.js";
import type * as users from "../users.js";
import type * as verifications from "../verifications.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  analytics: typeof analytics;
  booking: typeof booking;
  branding: typeof branding;
  clerk: typeof clerk;
  commissions: typeof commissions;
  files: typeof files;
  http: typeof http;
  inviteReferrals: typeof inviteReferrals;
  links: typeof links;
  messages: typeof messages;
  notifications: typeof notifications;
  payments: typeof payments;
  posts: typeof posts;
  recommendations: typeof recommendations;
  referrals: typeof referrals;
  sections: typeof sections;
  seedDemoProfiles: typeof seedDemoProfiles;
  stripe: typeof stripe;
  subscriptions: typeof subscriptions;
  users: typeof users;
  verifications: typeof verifications;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
