import type { Metadata } from "next";
import { RegisterSignUpClient } from "@/components/invites/register-signup-client";
import { resolveRefFromSearchParams } from "@/lib/invite-referrals";
import { resolveHandleFromSearchParams } from "@/lib/pending-handle";

export const metadata: Metadata = {
  title: "Create Account",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function SignUpPage({
  searchParams,
}: {
  searchParams?: Promise<{ ref?: string | string[]; handle?: string | string[] }>;
}) {
  const [initialRef, initialHandle] = await Promise.all([
    resolveRefFromSearchParams(searchParams),
    resolveHandleFromSearchParams(searchParams),
  ]);

  return (
    <div className="flex flex-col items-center justify-start min-h-screen px-4 pt-8 sm:pt-20 pb-12 gap-5">
      <RegisterSignUpClient initialRef={initialRef} initialHandle={initialHandle} />
    </div>
  );
}
