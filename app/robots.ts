import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/account$",
          "/account/",
          "/onboarding$",
          "/onboarding/",
          "/onboarding?",
          "/thanks",
          "/*/dashboard",
          "/*/account",
          "/login",
          "/register",
          "/upload$",
          "/upload/",
          "/sentry-example-page$",
          "/sentry-example-page/",
        ],
      },
    ],
    sitemap: "https://getat.me/sitemap.xml",
  };
}
