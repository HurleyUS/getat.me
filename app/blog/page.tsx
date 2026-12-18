import type { Metadata } from "next";
import Link from "next/link";
import { HandleClaimCtaBox } from "@/components/acquisition/handle-claim-cta-box";
import { FREE_LINK_LIMIT, PLAN_CATALOG } from "@/lib/plans";
import { SITE_URL, TWITTER_CREATOR, buildRouteOgImage } from "@/lib/structured-data";

const blogOgImage = buildRouteOgImage("/blog", "GetAt.Me Blog — Guides for Creators & Consultants");

export const metadata: Metadata = {
  title: {
    absolute: "Blog | GetAt.Me",
  },
  description:
    "Tips, guides, and insights on personal branding, link-in-bio tools, pricing comparisons, and growing your creator business.",
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${SITE_URL}/blog`,
    siteName: "GetAt.Me",
    title: "Blog | GetAt.Me",
    description:
      "Tips, guides, and insights on personal branding, link-in-bio tools, pricing comparisons, and growing your creator business.",
    images: [blogOgImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | GetAt.Me",
    description:
      "Tips, guides, and insights on personal branding, link-in-bio tools, pricing comparisons, and growing your creator business.",
    creator: TWITTER_CREATOR,
    images: [blogOgImage],
  },
};

const posts = [
  {
    slug: "best-link-in-bio-alternatives-2026",
    title: "Best Link in Bio Alternatives 2026 — Editorial Guide",
    description:
      "We compared the top link-in-bio tools for 2026 — Linktree, Beacons, Stan Store, Bio.link, and GetAt.Me — on pricing, bookings, analytics, and custom domains.",
    date: "Updated December 12, 2026",
    category: "Creator Tools",
  },
  {
    slug: "linktree-vs-getat-me",
    title: "Why Creators & Consultants Outgrow Linktree",
    description:
      "An editorial perspective on Linktree vs GetAt.Me: when a classic link list is enough, and when native bookings, reviews, and custom domains matter.",
    date: "Updated December 12, 2026",
    category: "Creator Tools",
  },
  {
    slug: "link-in-bio-for-consultants",
    title: "Consultant Bio Link Strategy — Editorial Playbook",
    description:
      "A consultant playbook for turning bio link clicks into discovery calls, testimonials, and referrals — plus how to structure your GetAt.Me hub.",
    date: "Updated December 12, 2026",
    category: "For Consultants",
  },
];

export default function BlogIndex() {
  return (
    <div>
      <h1 className="text-4xl font-extrabold tracking-tight">Blog</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        Guides and insights for creators and consultants who want to grow. Looking for side-by-side
        specs? Explore our{" "}
        <Link href="/compare" className="text-primary hover:underline">
          Platform Comparisons
        </Link>
        ,{" "}
        <Link href="/use-cases" className="text-primary hover:underline">
          Use Cases
        </Link>
        , and{" "}
        <Link href="/templates" className="text-primary hover:underline">
          Setup Blueprints
        </Link>
        .
      </p>
      <div className="mt-10 space-y-8">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="block rounded-xl border border-border p-6 transition hover:border-primary/60 hover:shadow-md"
          >
            <p className="text-sm font-medium uppercase tracking-wider text-primary">
              {post.category}
            </p>
            <h2 className="mt-1 text-2xl font-bold">{post.title}</h2>
            <p className="mt-2 text-muted-foreground">{post.description}</p>
            <p className="mt-3 text-sm text-muted-foreground">{post.date}</p>
          </Link>
        ))}
      </div>

      <section
        aria-labelledby="blog-claim-handle-heading"
        className="mt-12 rounded-xl border border-border bg-card/50 p-5 sm:p-8 text-center space-y-4"
      >
        <h2 id="blog-claim-handle-heading" className="text-xl sm:text-2xl font-bold tracking-tight">
          Claim your personal GetAt.Me handle
        </h2>
        <p className="text-sm text-muted-foreground max-w-xl mx-auto">
          Start free forever with up to {FREE_LINK_LIMIT} base links and 9 themes, or unlock
          bookings, 30-day analytics, and a custom domain on {PLAN_CATALOG.pro.name} (
          {PLAN_CATALOG.pro.price.annual} annual / {PLAN_CATALOG.pro.price.month} monthly).
        </p>
        <div className="pt-1">
          <HandleClaimCtaBox surface="blog" variant="hero" />
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
          <Link
            href="/pricing?source=blog"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-foreground no-underline transition hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Compare Plans &amp; Pricing
          </Link>
          <Link
            href="/pricing#plan-fit-estimator"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border/70 px-5 py-2.5 text-sm font-semibold text-muted-foreground no-underline transition hover:text-foreground hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Estimate Plan Fit
          </Link>
        </div>
      </section>
    </div>
  );
}
