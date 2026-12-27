import type { Metadata } from "next";
import Link from "next/link";
import { HandleClaimCtaBox } from "@/components/acquisition/handle-claim-cta-box";
import { ProConversionPreviewStrip } from "@/components/seo/pro-conversion-preview-strip";
import { SeoJsonLd } from "@/components/seo/seo-json-ld";
import { Button } from "@/components/ui/button";
import { Card, CardFooter, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MAX_REFERRAL_BONUS_LINKS } from "@/lib/invite-referrals";
import { FREE_LINK_LIMIT } from "@/lib/plans";
import { SEO_LAST_MODIFIED } from "@/lib/seo/sections";
import { cn } from "@/lib/utils";
import {
  SITE_URL,
  TWITTER_CREATOR,
  buildRouteOgImage,
  buildSeoPageGraphJsonLd,
} from "@/lib/structured-data";
import {
  PiBellLight,
  PiCalendarLight,
  PiChartBarLight,
  PiChatCircleLight,
  PiCheckCircleLight,
  PiChecksLight,
  PiClockClockwiseLight,
  PiCreditCardLight,
  PiGlobeLight,
  PiLinkLight,
  PiPaletteLight,
  PiShootingStarLight,
  PiStarLight,
  PiUsersLight,
  PiWalletLight,
  PiArrowRightLight,
  PiCrownLight,
  PiDiamondLight,
} from "react-icons/pi";

const featuresOgImage = buildRouteOgImage(
  "/features",
  "GetAt.Me Features — Links, Bookings, Reviews & Live Messaging",
);

const featuresJsonLd = buildSeoPageGraphJsonLd({
  path: "/features",
  name: "Features | GetAt.Me",
  description:
    "Explore GetAt.Me features across Free, Premium, Pro, and ProMax: custom links, booking forms, 30-day analytics, custom domains, appointment payment settings, referrals, and live chat.",
  dateModified: SEO_LAST_MODIFIED,
  breadcrumbs: [
    { name: "Home", path: "/" },
    { name: "Features", path: "/features" },
  ],
});

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore GetAt.Me features across Free, Premium, Pro, and ProMax: custom links, booking forms, 30-day analytics, custom domains, payments, referrals, and live chat.",
  alternates: {
    canonical: `${SITE_URL}/features`,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${SITE_URL}/features`,
    siteName: "GetAt.Me",
    title: "Features | GetAt.Me",
    description:
      "Explore GetAt.Me features across Free, Premium, Pro, and ProMax: custom links, booking forms, 30-day analytics, custom domains, payments, referrals, and live chat.",
    images: [featuresOgImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Features | GetAt.Me",
    description:
      "Explore GetAt.Me features across Free, Premium, Pro, and ProMax: custom links, booking forms, 30-day analytics, custom domains, payments, referrals, and live chat.",
    creator: TWITTER_CREATOR,
    images: [featuresOgImage],
  },
};

const badge_colors = {
  free: "bg-muted/25 text-foreground/90 border-border",
  premium: "bg-secondary/10 text-secondary border-secondary/30",
  pro: "bg-primary/10 text-primary border-primary/30",
  promax: "bg-accent text-accent-foreground border-accent-foreground/20",
};

const FeatureCard = ({
  icon: Icon,
  title,
  description,
  category,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  category?: string;
}) => (
  <Card className="group relative overflow-hidden border-border/40 bg-card/30 backdrop-blur-xs transition-all duration-300 hover:border-primary/40 hover:bg-card/50 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 flex flex-col">
    <CardHeader className="shrink">
      <div className="flex justify-between gap-4">
        <CardTitle className="text-lg font-bold">
          <h3>{title}</h3>
        </CardTitle>
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary/20"
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </CardHeader>
    <CardContent className="grow">
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </CardContent>
    <CardFooter className="shrink pt-2">
      {category && (
        <div className="flex flex-wrap gap-2">
          {category.split(", ").map((c) => (
            <Badge
              key={c}
              variant="outline"
              className={cn(
                "text-[0.65rem] px-2 py-0.5",
                badge_colors[c.toLowerCase() as keyof typeof badge_colors],
              )}
            >
              {c}
            </Badge>
          ))}
        </div>
      )}
    </CardFooter>
  </Card>
);

const FeatureSection = ({
  title,
  description,
  features,
  icon: SectionIcon,
  accentColor,
}: {
  title: string;
  description: string;
  features: Array<{
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    description: string;
    category?: string;
  }>;
  icon?: React.ComponentType<{ className?: string }>;
  accentColor?: string;
}) => (
  <section className="py-20 md:py-28">
    <div className="container mx-auto px-4">
      <div className="mb-16 text-center space-y-4">
        {SectionIcon && (
          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold",
              accentColor || "border-primary/20 bg-primary/10 text-primary",
            )}
          >
            <SectionIcon className="h-4 w-4" />
            <span>{title}</span>
          </div>
        )}
        <h2 className="text-4xl font-bold tracking-tight md:text-5xl">{title}</h2>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground">{description}</p>
      </div>
      <div className="gap-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
        {features.map((feature, index) => (
          <FeatureCard key={index} {...feature} />
        ))}
      </div>
    </div>
  </section>
);

export default function FeaturesPage() {
  const coreFeatures = [
    {
      icon: PiLinkLight,
      title: "Links Links Links",
      description: `Add unlimited links on paid plans. Free plans include ${FREE_LINK_LIMIT} base links (plus up to ${MAX_REFERRAL_BONUS_LINKS} bonus links via friend invites) to get you started.`,
      category: "Free, Premium, Pro, ProMax",
    },
    {
      icon: PiPaletteLight,
      title: "Custom Branding",
      description:
        "Personalize your profile with color themes, a cover photo, and a picture that represents your unique style.",
      category: "Free, Premium, Pro, ProMax",
    },
    {
      icon: PiGlobeLight,
      title: "Your Personal Handle",
      description:
        "Get your own personalized handle like getat.me/yourname. Easy to remember, easy to share.",
      category: "Free, Premium, Pro, ProMax",
    },
  ];

  const proFeatures = [
    {
      icon: PiLinkLight,
      title: "Unlimited Links",
      description:
        "No limits on how many links you can add. Organize them your way with categories and drag-and-drop ordering.",
      category: "Premium, Pro, ProMax",
    },
    {
      icon: PiCalendarLight,
      title: "Booking Form",
      description:
        "Let visitors request appointments directly on your page with one-click owner .ics calendar export.",
      category: "Pro, ProMax",
    },
    {
      icon: PiUsersLight,
      title: "Referrals",
      description:
        "Recommend other professionals and build a trusted network. Help your audience discover partners and colleagues.",
      category: "Pro, ProMax",
    },
    {
      icon: PiStarLight,
      title: "Social Proof",
      description:
        "Display ratings and reviews prominently. Let visitors see what others say about working with you.",
      category: "Pro, ProMax",
    },
    {
      icon: PiChatCircleLight,
      title: "Live Messaging",
      description:
        "Engage with visitors in real-time through live messaging. Build connections and answer questions instantly.",
      category: "Pro, ProMax",
    },
    {
      icon: PiChartBarLight,
      title: "Analytics",
      description:
        "Track your page performance with detailed analytics. See who visits and which links convert best.",
      category: "Pro, ProMax",
    },
    {
      icon: PiBellLight,
      title: "Notifications",
      description:
        "Stay informed with real-time notifications for bookings, messages, and important interactions.",
      category: "Pro, ProMax",
    },
    {
      icon: PiGlobeLight,
      title: "Custom Domain",
      description:
        "Connect your own custom domain to your GetAt.Me page with concierge DNS setup included on Pro and ProMax.",
      category: "Pro, ProMax",
    },
  ];

  const proMaxFeatures = [
    {
      icon: PiCreditCardLight,
      title: "Appointment Payment Settings",
      description:
        "Configure appointment pricing and currency settings for bookings directly from your ProMax dashboard.",
      category: "ProMax",
    },
    {
      icon: PiClockClockwiseLight,
      title: "Custom Availability",
      description:
        "Set custom booking availability schedules. Control exactly when visitors can book time with you.",
      category: "ProMax",
    },
    {
      icon: PiCheckCircleLight,
      title: "Verification Badge",
      description:
        "Get verified and display your verification badge. Build trust and credibility with your audience.",
      category: "ProMax",
    },
    {
      icon: PiShootingStarLight,
      title: "Rich Media Posts",
      description:
        "Create engaging rich media posts to showcase your work, announcements, or updates on your page.",
      category: "ProMax",
    },
    {
      icon: PiWalletLight,
      title: "Referral Commissions",
      description:
        "Earn commissions when referrals you send convert. Build your income while helping others grow.",
      category: "ProMax",
    },
    {
      icon: PiChecksLight,
      title: "Vetted Badge",
      description:
        "Get vetted through our process and display your vetted badge. Show that you have been thoroughly reviewed.",
      category: "ProMax",
    },
  ];

  return (
    <div className="flex min-h-dvh w-full overflow-x-clip flex-col">
      <SeoJsonLd data={featuresJsonLd} />
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/40 pt-10 pb-14 sm:pt-20 sm:pb-20 md:py-28 md:pt-32">
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.04]" />
        <div className="absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-radial-[at_50%_0%] from-primary/20 via-transparent to-transparent blur-3xl motion-safe:animate-pulse-soft" />
        <div className="absolute bottom-0 left-0 h-64 w-64 bg-radial-[at_0%_100%] from-secondary/15 to-transparent blur-3xl" />
        <div className="absolute top-1/4 right-0 h-48 w-48 bg-radial-[at_100%_50%] from-primary/10 to-transparent blur-3xl" />

        <div className="container relative mx-auto px-4">
          <div className="mx-auto max-w-4xl text-center space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs sm:text-sm font-semibold text-primary motion-safe:animate-fade-in">
              <PiShootingStarLight className="h-4 w-4" aria-hidden="true" />
              <span>Everything You Need</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight md:text-7xl motion-safe:animate-fade-in-up">
              Powerful features for
              <br />
              <span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
                your link page
              </span>
            </h1>
            <p className="mx-auto max-w-2xl text-base sm:text-xl text-muted-foreground leading-relaxed motion-safe:animate-fade-in-up-delay-1">
              Create a truly engaging link page that connects you with your audience. From simple
              links to bookings, appointment payment settings, and more.
            </p>
            <div className="space-y-3 pt-1 motion-safe:animate-fade-in-up-delay-2">
              <HandleClaimCtaBox surface="features" variant="hero" />
              <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="min-h-11 w-full sm:w-auto text-sm sm:text-base px-6 font-semibold"
                >
                  <Link href="/pricing#plan-fit-estimator" className="font-semibold">
                    Estimate Plan Fit &amp; Savings
                    <PiArrowRightLight className="ml-2 h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  size="lg"
                  className="min-h-11 w-full sm:w-auto text-sm sm:text-base px-6 font-semibold"
                >
                  <Link href="/pricing?source=features" className="font-semibold">
                    View Pricing
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <FeatureSection
        title="Core Features"
        description="Everything you need to create and customize your perfect link page. Available on all plans."
        features={coreFeatures}
        icon={PiGlobeLight}
        accentColor="border-primary/20 bg-primary/10 text-primary"
      />

      {/* Interactive Pro Capabilities & Handle Preview */}
      <ProConversionPreviewStrip surface="features" />

      {/* Pro Features */}
      <div className="bg-card/10">
        <FeatureSection
          title="Pro Features"
          description="Take your link page to the next level with advanced engagement tools and social proof."
          features={proFeatures}
          icon={PiCrownLight}
          accentColor="border-secondary/20 bg-secondary/10 text-secondary"
        />
      </div>

      {/* Divider */}
      <div className="max-w-4xl mx-auto w-full border-t border-border/30" />

      {/* ProMax Features */}
      <FeatureSection
        title="ProMax Features"
        description="Unlock the full potential with appointment payment settings, badge applications, and advanced customization."
        features={proMaxFeatures}
        icon={PiDiamondLight}
        accentColor="border-primary/20 bg-primary/10 text-primary"
      />

      {/* CTA Section */}
      <section className="relative overflow-hidden border-t border-border/40 py-28">
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.03]" />
        <div className="absolute top-0 left-1/2 h-[400px] w-[600px] -translate-x-1/2 bg-radial-[at_50%_0%] from-primary/15 via-transparent to-transparent blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-48 w-96 bg-radial-[at_50%_100%] from-secondary/10 to-transparent blur-3xl" />

        <div className="container relative mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center space-y-8">
            <div
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 motion-safe:animate-float"
              aria-hidden="true"
            >
              <PiCheckCircleLight className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-4xl font-bold tracking-tight md:text-5xl">Ready to Get Started?</h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Start free with your personal handle, or estimate which plan fits your links,
              bookings, and custom domain.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:flex-wrap">
              <Button asChild size="lg" className="text-base px-8 min-h-12 w-full sm:w-auto">
                <Link href="/register" className="font-semibold no-underline">
                  Create Your Page
                  <PiArrowRightLight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="text-base px-8 min-h-12 w-full sm:w-auto"
              >
                <Link href="/pricing#plan-fit-estimator" className="font-semibold no-underline">
                  Estimate Plan Fit
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="text-base px-8 min-h-12 w-full sm:w-auto"
              >
                <Link
                  href="/pricing#stack-savings-calculator"
                  className="font-semibold no-underline"
                >
                  Calculate Stack Savings
                </Link>
              </Button>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-sm text-muted-foreground">
              <Link
                href="/compare"
                className="inline-flex min-h-11 items-center font-medium hover:text-foreground"
              >
                Compare GetAt.Me vs Alternatives
              </Link>
              <Link
                href="/use-cases"
                className="inline-flex min-h-11 items-center font-medium hover:text-foreground"
              >
                See Industry Use Cases
              </Link>
              <Link
                href="/templates"
                className="inline-flex min-h-11 items-center font-medium hover:text-foreground"
              >
                Explore Setup Blueprints &amp; Themes
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
