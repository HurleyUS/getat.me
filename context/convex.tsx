"use client";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { ConvexReactClient } from "convex/react";
import { useAuth, ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/themes";

const isVercelProduction = process.env.NEXT_PUBLIC_VERCEL_ENV === "production";
const rawConvexUrl = process.env.NEXT_PUBLIC_CONVEX_URL?.trim();
const rawClerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim();

if (isVercelProduction) {
  if (!rawConvexUrl) {
    throw new Error("NEXT_PUBLIC_CONVEX_URL is required in production.");
  }
  if (!rawClerkPublishableKey || rawClerkPublishableKey.startsWith("pk_test_")) {
    throw new Error("A live NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is required in production.");
  }
}

const convexUrl = rawConvexUrl || "https://placeholder.convex.cloud";
const convex = new ConvexReactClient(convexUrl);
// Non-routable RFC 2606 placeholder key used only for local builds/tests without env vars
const clerkPublishableKey = rawClerkPublishableKey || "pk_test_Y2xlcmsuZ2V0YXQubWUuZXhhbXBsZSQ";

export default function ConvexProvider({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      publishableKey={clerkPublishableKey}
      appearance={{
        theme: shadcn,
      }}
      signInUrl="/login"
      signUpUrl="/register"
      afterSignOutUrl="/"
      signUpFallbackRedirectUrl="/onboarding"
      signInFallbackRedirectUrl="/account"
    >
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        {children}
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
}
