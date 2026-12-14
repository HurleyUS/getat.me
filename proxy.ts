import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware();

export const config = {
  matcher: [
    // Match all routes except Next internals, boundary-anchored crawler/health/tunnel endpoints
    // (`robots.txt`, `sitemap.xml`, `/api/health`, `/monitoring`), and static asset files.
    "/((?!_next|robots\\.txt$|sitemap\\.xml$|api/health/?$|monitoring(?:/|$)|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|eot|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api(?!/health/?$)|trpc)(.*)",
    "/account(.*)",
    "/onboarding(.*)",
    "/upload(.*)",
    "/upgraded(.*)",
    "/:handle/account(.*)",
    "/:handle/dashboard(.*)",
    "/api/upload(.*)",
  ],
};
