export function GET() {
  const missing: string[] = [];
  if (!process.env.NEXT_PUBLIC_CONVEX_URL?.trim()) missing.push("NEXT_PUBLIC_CONVEX_URL");
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim()) {
    missing.push("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY");
  }

  const optionalMissing: string[] = [];
  if (!process.env.NEXT_PUBLIC_POSTHOG_API_KEY?.trim()) {
    optionalMissing.push("NEXT_PUBLIC_POSTHOG_API_KEY");
  }
  if (!process.env.RESEND_API_KEY?.trim()) {
    optionalMissing.push("RESEND_API_KEY");
  }

  return Response.json(
    {
      ok: missing.length === 0,
      env: {
        missing,
        optionalMissing,
      },
    },
    { status: missing.length === 0 ? 200 : 503 },
  );
}
