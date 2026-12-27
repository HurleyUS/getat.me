import type { Metadata } from "next";
import Link from "next/link";
import plans from "@/config/plans";
import { HandleClaimCtaBox } from "@/components/acquisition/handle-claim-cta-box";
import { BlogJsonLd } from "@/components/blog-jsonld";
import { ProConversionPreviewStrip } from "@/components/seo/pro-conversion-preview-strip";
import { FREE_LINK_LIMIT } from "@/lib/plans";
import { SITE_URL, TWITTER_CREATOR, buildRouteOgImage } from "@/lib/structured-data";

const PUBLISHED_TIME = "2026-03-09T12:00:00Z";
const MODIFIED_TIME = "2026-12-12T12:00:00Z";
const SLUG = "link-in-bio-for-consultants";
const TITLE = "Consultant Bio Link Strategy — Editorial Playbook";
const DESCRIPTION =
  "A consultant playbook for turning bio link clicks into discovery calls, testimonials, and referrals — plus how to structure your GetAt.Me hub.";

const OG_IMAGE = buildRouteOgImage(`/blog/${SLUG}`, TITLE);

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "link in bio for consultants",
    "consultant link in bio",
    "booking link in bio",
    "consultant personal branding",
    "getat.me for consultants",
  ],
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "article",
    locale: "en_US",
    siteName: "GetAt.Me",
    url: `${SITE_URL}/blog/${SLUG}`,
    publishedTime: PUBLISHED_TIME,
    modifiedTime: MODIFIED_TIME,
    authors: ["GetAt.Me"],
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    creator: TWITTER_CREATOR,
    images: [OG_IMAGE],
  },
  alternates: {
    canonical: `${SITE_URL}/blog/${SLUG}`,
  },
};

export default function LinkInBioForConsultants() {
  return (
    <>
      <BlogJsonLd
        title={TITLE}
        description={DESCRIPTION}
        slug={SLUG}
        publishedTime={PUBLISHED_TIME}
        modifiedTime={MODIFIED_TIME}
      />
      <article className="prose prose-lg prose-neutral dark:prose-invert mx-auto">
        <header>
          <p className="text-sm font-medium uppercase tracking-wider text-primary">
            For Consultants
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight">{TITLE}</h1>
          <p className="mt-3 text-muted-foreground">Updated December 12, 2026 · 5 min read</p>
        </header>

        <p className="lead">
          You&apos;re a consultant. Your Instagram and LinkedIn bio is prime real estate. And
          you&apos;re wasting it on a list of links that goes nowhere. Want our structured workflow
          or visual layout recipe? Check{" "}
          <Link href="/use-cases/consultants">GetAt.Me for Consultants</Link> and the{" "}
          <Link href="/templates/consultant-booking-page">
            Consultant Discovery-Call Bio Blueprint
          </Link>
          .
        </p>

        <h2>The Problem With Generic Link-in-Bio Tools</h2>
        <p>
          Most link-in-bio tools were built for influencers sharing affiliate links. They give you a
          page of buttons. That&apos;s it. As a consultant, you need something fundamentally
          different:
        </p>
        <ul>
          <li>
            <strong>Booking</strong> — Let prospects schedule a discovery call without leaving your
            page
          </li>
          <li>
            <strong>Social proof</strong> — Show client reviews and testimonials right on your bio
            page
          </li>
          <li>
            <strong>Appointment payment settings</strong> — Configure appointment pricing and
            currency settings on ProMax alongside outbound payment links
          </li>
          <li>
            <strong>Referrals</strong> — Turn happy clients into a growth engine
          </li>
        </ul>

        <h2>What a Consultant&apos;s Bio Page Should Look Like</h2>
        <p>Think of it as a micro-website with one job: convert visitors into booked calls.</p>
        <ol>
          <li>
            <strong>Hero section</strong> — Your photo, one-line value prop, and a &quot;Book a
            Call&quot; button
          </li>
          <li>
            <strong>Services</strong> — 2-3 offerings with clear pricing
          </li>
          <li>
            <strong>Reviews</strong> — 3-5 client testimonials (collected automatically)
          </li>
          <li>
            <strong>About</strong> — Brief credentials and your story
          </li>
          <li>
            <strong>Links</strong> — Your podcast, newsletter, socials — the secondary stuff
          </li>
        </ol>

        <ProConversionPreviewStrip surface="blog_consultants" />

        <h2>How to Set This Up With GetAt.Me</h2>
        <p>
          GetAt.Me was built for exactly this use case. You can launch free ($0/mo, up to{" "}
          {FREE_LINK_LIMIT} links) and upgrade as you turn on client-conversion tools. Explore the
          full list on our <Link href="/features">Features page</Link>:
        </p>
        <ol>
          <li>
            <strong>Free ($0/mo):</strong> Sign up, claim your handle (e.g.,{" "}
            <code>getat.me/yourname</code>), pick a theme, and add your core links and sections.
          </li>
          <li>
            <strong>
              {plans.pro.name} ({plans.pro.price.annual} billed annually / {plans.pro.price.month}{" "}
              monthly):
            </strong>{" "}
            Unlock unlimited links, enable the native booking widget, collect client reviews, turn
            on referral tracking, track 30-day analytics, and request concierge custom domain setup.
          </li>
          <li>
            <strong>
              {plans.promax.name} ({plans.promax.price.annual} billed annually /{" "}
              {plans.promax.price.month} monthly):
            </strong>{" "}
            Configure appointment payment settings, customize your booking availability schedule,
            track referral commissions, publish rich media posts, and apply for Verified &amp;
            Vetted badges.
          </li>
        </ol>
        <p>
          Comparing options before you switch? See our structured{" "}
          <Link href="/compare/linktree">GetAt.Me vs Linktree comparison</Link>,{" "}
          <Link href="/compare/stan-store">GetAt.Me vs Stan Store</Link>, or our{" "}
          <Link href="/blog/best-link-in-bio-alternatives-2026">
            2026 link-in-bio alternatives guide
          </Link>
          .
        </p>

        <h2>Why Relationship-First Pages Convert Better</h2>
        <p>
          Every step a prospect has to take between clicking your bio link and booking a call costs
          you leads. Bringing booking, social proof, live messaging, and payments onto a single
          branded page removes friction and builds trust immediately.
        </p>

        <h2>Stop Linking. Start Converting.</h2>
        <p>
          Your bio link is the most-clicked URL in your entire online presence. Make it count.
          Don&apos;t send people to a list of links — send them to a page that books calls, collects
          reviews, and grows your practice.
        </p>

        <div className="mt-12 rounded-xl border border-border bg-card/50 p-5 sm:p-8 text-center not-prose space-y-4">
          <p className="text-lg font-semibold">Build your consultant bio page in 5 minutes</p>
          <p className="text-sm text-muted-foreground">
            Start Free ($0/mo), then upgrade to Pro ({plans.pro.price.annual} annual /{" "}
            {plans.pro.price.month} monthly) or ProMax ({plans.promax.price.annual} annual /{" "}
            {plans.promax.price.month} monthly) whenever you&apos;re ready.
          </p>
          <div className="pt-1">
            <HandleClaimCtaBox surface="blog_consultants" variant="hero" />
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
            <Link
              href="/pricing?source=blog_consultants"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border px-6 py-2.5 text-sm font-semibold text-foreground no-underline transition hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Compare Plans &amp; Pricing
            </Link>
          </div>
        </div>
      </article>
    </>
  );
}
