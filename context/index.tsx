"use client";

import { InviteCapture } from "@/components/invites/invite-capture";
import ConvexProvider from "./convex";
import PostHogProviderWrapper from "./posthog";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ConvexProvider>
      <PostHogProviderWrapper>
        <InviteCapture />
        {children}
      </PostHogProviderWrapper>
    </ConvexProvider>
  );
}
