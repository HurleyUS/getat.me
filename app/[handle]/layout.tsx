import { notFound } from "next/navigation";
import { RESERVED_HANDLES } from "@/lib/handles";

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
