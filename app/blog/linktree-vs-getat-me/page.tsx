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
const SLUG = "linktree-vs-getat-me";
const TITLE = "Why Creators & Consultants Outgrow Linktree";
const DESCRIPTION =
  "An editorial perspective on Linktree vs GetAt.Me: when a classic link list is enough, and when native bookings, reviews, and custom domains matter.";

const OG_IMAGE = buildRouteOgImage(`/blog/${SLUG}`, TITLE);

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "linktree vs getat.me",
    "linktree alternative",
    "link in bio comparison",
    "best link in bio 2026",
    "getat.me review",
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

export default function LinktreeVsGetatMe() {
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
          <p className="text-sm font-medium uppercase tracking-wider text-primary">Creator Tools</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight">{TITLE}</h1>
          <p className="mt-3 text-muted-foreground">Updated December 12, 2026 · 6 min read</p>
        </header>

        <p className="lead">
          Linktree is the default. Everyone knows it, everyone uses it. But &quot;default&quot;
          doesn&apos;t mean &quot;best.&quot; Here&apos;s an honest look at how GetAt.Me stacks up —
          and where each one wins. Want the full structured matrix and 3-step migration guide? See
          our dedicated <Link href="/compare/linktree">GetAt.Me vs Linktree comparison page</Link>.
        </p>

        <h2>The Core Difference</h2>
        <p>
          Linktree is a list of links. That&apos;s what it was built for, and it does that well.
          GetAt.Me is a <strong>relationship platform</strong> disguised as a link-in-bio. It
          handles links, sure — and as you grow into Pro and ProMax, it also brings native bookings,
          payments, reviews, referrals, and detailed analytics onto one page. See the full list on
          our <Link href="/features">Features page</Link>.
        </p>

        <h2>Design &amp; Customization</h2>
        <p>
          Linktree gives you themes and colors. GetAt.Me gives you <strong>sections</strong> —
          drag-and-drop blocks for different content types, plus 9 custom themes included even on
          Free. Your page looks like a real landing page, not a stack of buttons.
        </p>

        <h2 id="features-comparison-heading">Features Comparison</h2>
        <div
          className="overflow-x-auto focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          tabIndex={0}
          role="region"
          aria-labelledby="features-comparison-heading"
        >
          <table>
            <caption className="sr-only">
              Feature-by-feature comparison of Linktree and GetAt.Me across Free, Premium, Pro, and
              ProMax plans
            </caption>
            <thead>
              <tr>
                <th scope="col">Feature</th>
                <th scope="col">Linktree</th>
                <th scope="col">GetAt.Me</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Custom links</th>
                <td>Included</td>
                <td>Up to {FREE_LINK_LIMIT} Free / Unlimited on Premium+</td>
              </tr>
              <tr>
                <th scope="row">Built-in booking</th>
                <td>No (third-party integration)</td>
                <td>Native (Pro / custom schedules on ProMax)</td>
              </tr>
              <tr>
                <th scope="row">Payment settings</th>
                <td>Limited</td>
                <td>Appointment payment settings (ProMax)</td>
              </tr>
              <tr>
                <th scope="row">Review collection</th>
                <td>No</td>
                <td>Included (Pro &amp; ProMax)</td>
              </tr>
              <tr>
                <th scope="row">Referral system</th>
                <td>No</td>
                <td>Included (Pro; commissions on ProMax)</td>
              </tr>
              <tr>
                <th scope="row">Visitor analytics</th>
                <td>Basic on Free</td>
                <td>Basic totals on Free / 30-day trends &amp; daily breakdown on Pro</td>
              </tr>
              <tr>
                <th scope="row">Custom domain</th>
                <td>No native custom domain (stays on linktr.ee)</td>
                <td>Pro &amp; ProMax (concierge DNS setup)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <ProConversionPreviewStrip surface="blog_linktree_vs_getatme" />

        <h2>Pricing</h2>
        <p>
          Linktree&apos;s free tier is fine for hobby use, with paid tiers starting at $5/mo and
          scaling up to $24/mo for Premium. GetAt.Me lets you start{" "}
          <strong>Free ($0/mo forever)</strong> with up to {FREE_LINK_LIMIT} links, custom themes,
          and basic totals, then choose the exact tier you need:
        </p>
        <ul>
          <li>
            <strong>{plans.premium.name}:</strong> {plans.premium.price.annual} billed annually (
            {plans.premium.price.month} monthly) — unlocks unlimited links.
          </li>
          <li>
            <strong>{plans.pro.name}:</strong> {plans.pro.price.annual} billed annually (
            {plans.pro.price.month} monthly) — unlocks native bookings, 30-day trends &amp; daily
            analytics, concierge custom domain setup, client reviews, referrals, and live messaging.
          </li>
          <li>
            <strong>{plans.promax.name}:</strong> {plans.promax.price.annual} billed annually (
            {plans.promax.price.month} monthly) — adds appointment payment settings, custom
            availability schedules, rich media posts, referral commissions, and Verified &amp;
            Vetted badges.
          </li>
        </ul>
        <p>
          <Link href="/pricing?source=blog_linktree_vs_getatme">
            Compare all GetAt.Me plans side by side →
          </Link>
        </p>

        <h2>Who Should Use What?</h2>
        <p>
          <strong>Pick Linktree</strong> if you literally just need a list of links and nothing
          else. It&apos;s simple and everyone recognizes it.
        </p>
        <p>
          <strong>Pick GetAt.Me</strong> if you&apos;re a creator, consultant, or service provider
          who wants their link-in-bio to actually <em>do something</em> — book calls, configure
          appointment payment settings, gather reviews, and grow through referrals. Want
          side-by-side specs? Visit <Link href="/compare/linktree">GetAt.Me vs Linktree</Link>,
          browse <Link href="/compare">every platform comparison</Link>, or read our{" "}
          <Link href="/blog/best-link-in-bio-alternatives-2026">
            2026 link-in-bio alternatives guide
          </Link>{" "}
          and <Link href="/use-cases/consultants">GetAt.Me for Consultants</Link>.
        </p>

        <h2>The Bottom Line</h2>
        <p>
          Linktree is a menu. GetAt.Me is a storefront. If your bio link is your primary touchpoint
          with your audience, you want the one that converts — not just the one that redirects.
        </p>

        <div className="mt-12 rounded-xl border border-border bg-card/50 p-5 sm:p-8 text-center not-prose space-y-4">
          <p className="text-lg font-semibold">Ready to upgrade your bio link?</p>
          <p className="text-sm text-muted-foreground">
            Start free forever, or unlock Pro ({plans.pro.price.annual} billed annually /{" "}
            {plans.pro.price.month} monthly) for bookings, analytics, and custom domains.
          </p>
          <div className="pt-1">
            <HandleClaimCtaBox surface="blog_linktree_vs_getatme" variant="hero" />
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
            <Link
              href="/pricing?source=blog_linktree_vs_getatme"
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
