import type { Metadata } from "next";
import { RegisterSignUpClient } from "@/components/invites/register-signup-client";
import { resolveRefFromSearchParams } from "@/lib/invite-referrals";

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
  searchParams?: Promise<{ ref?: string | string[] }>;
}) {
  const initialRef = await resolveRefFromSearchParams(searchParams);

  return (
    <div className="flex flex-col items-center justify-start min-h-screen px-4 pt-16 sm:pt-24 pb-12 gap-6">
      <RegisterSignUpClient initialRef={initialRef} />
    </div>
  );
}
