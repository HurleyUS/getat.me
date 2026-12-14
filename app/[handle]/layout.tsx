import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RESERVED_HANDLES } from "@/lib/handles";
import {
  buildPublicProfileMetadata,
  isReservedMetadataHandle,
  normalizeMetadataHandle,
} from "@/lib/profile-metadata";
import { fetchPublicProfileMetadata } from "@/lib/profile-metadata-server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  if (isReservedMetadataHandle(handle)) {
    notFound();
  }

  const canonicalHandle = normalizeMetadataHandle(handle);
  if (!canonicalHandle) {
    return buildPublicProfileMetadata({
      handle,
      result: { status: "not_found", profile: null },
    });
  }

  const result = await fetchPublicProfileMetadata(canonicalHandle);
  return buildPublicProfileMetadata({ handle: canonicalHandle, result });
}

/**
 * Guards all `/[handle]/*` dynamic subroutes (`/dashboard`, `/account/[[...rest]]`,
 * and profile root) from Next.js `dynamicParams = false` fallthrough on reserved
 * static prefixes such as `/compare`, `/use-cases`, `/templates`, and `/monitoring`.
 */
export default async function HandleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ handle: string }>;
}>) {
  const { handle } = await params;
  if (RESERVED_HANDLES.has(handle.trim().toLowerCase())) {
    notFound();
  }
  return <>{children}</>;
}
