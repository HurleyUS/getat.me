import { withSentryConfig } from "@sentry/nextjs";
import type { NextConfig } from "next";
import { getStaticRouteHeaders } from "./lib/llms-headers";

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["react-icons/pi", "react-icons", "lucide-react"],
  },
  typescript: {
    // Typechecking is a local pre-push gate; the production Ship workflow sets this flag.
    ignoreBuildErrors: process.env.NEXT_SKIP_BUILD_TYPECHECK === "1",
    tsconfigPath: "./tsconfig.build.json",
  },
  async headers() {
    return getStaticRouteHeaders();
  },
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.clerk.accounts.dev",
      },
      {
        protocol: "https",
        hostname: "*.convex.*",
      },
    ],
  },
};

export default withSentryConfig(nextConfig, {
  // For all available options, see:
  // https://www.npmjs.com/package/@sentry/webpack-plugin#options

  org: "hustle-launch-cq",

  project: "hustle-launch",

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // Skip build-time Sentry CLI telemetry round-trip
  telemetry: false,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Keep source map upload scoped to app chunks instead of widening to every node_modules chunk
  widenClientFileUpload: false,

  // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
  // side errors will fail.
  tunnelRoute: "/monitoring",

  // Disabled deprecated options to fix webpack infinite loop during build
  // See: https://github.com/getsentry/sentry-javascript/issues/12xxx
  // NOTE: These will need proper replacement when Sentry releases alternatives
  automaticVercelMonitors: false,
  disableLogger: true,
});
