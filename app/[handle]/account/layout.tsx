import type { Metadata } from "next";
import { buildPrivateHandleSubrouteMetadata } from "@/lib/profile-metadata";

export const metadata: Metadata = buildPrivateHandleSubrouteMetadata({
  title: "Account Settings",
  description: "Manage your GetAt.Me account and billing settings.",
});

export default function HandleAccountLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
