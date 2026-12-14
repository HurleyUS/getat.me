import type { Metadata } from "next";
import { buildPrivateHandleSubrouteMetadata } from "@/lib/profile-metadata";

export const metadata: Metadata = buildPrivateHandleSubrouteMetadata({
  title: "Dashboard",
  description: "Manage your GetAt.Me profile, links, and performance.",
});

export default function HandleDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
