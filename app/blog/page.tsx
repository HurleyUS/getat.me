import type { Metadata } from "next";
import Link from "next/link";
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_TWITTER_IMAGE,
  SITE_URL,
  TWITTER_CREATOR,
} from "@/lib/structured-data";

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
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | GetAt.Me",
    description:
      "Tips, guides, and insights on personal branding, link-in-bio tools, pricing comparisons, and growing your creator business.",
    creator: TWITTER_CREATOR,
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

const posts = [
  {
    slug: "best-link-in-bio-alternatives-2026",
    title: "Best Link in Bio Alternatives in 2026",
    description:
      "We compared the top link-in-bio tools for 2026 — Linktree, Beacons, Stan Store, Bio.link, and GetAt.Me — so you can pick the right one.",
    date: "Updated December 6, 2026",
    category: "Creator Tools",
  },
  {
    slug: "linktree-vs-getat-me",
    title: "Linktree vs GetAt.Me — Which Link-in-Bio Is Right for You?",
    description:
      "An honest comparison of Linktree and GetAt.Me. See which platform wins on design, features, pricing, and relationship-building.",
    date: "Updated December 6, 2026",
    category: "Creator Tools",
  },
  {
    slug: "link-in-bio-for-consultants",
    title: "Link in Bio for Consultants — Why You Need More Than Links",
    description:
      "Consultants need a bio link that books calls, collects payments, and builds trust. Here's how to set one up.",
    date: "Updated December 6, 2026",
    category: "For Consultants",
  },
];

export default function BlogIndex() {
  return (
    <div>
      <h1 className="text-4xl font-extrabold tracking-tight">Blog</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        Guides and insights for creators and consultants who want to grow.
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
    </div>
  );
}
