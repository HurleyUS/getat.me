import type { Metadata } from "next";
import "./fonts/max.css";
import "./globals.css";
import Providers from "@/context";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Toaster } from "@/components/ui/toaster";
import {
  SITE_URL,
  TWITTER_CREATOR,
  buildOrganizationWebsiteJsonLd,
  serializeJsonLd,
} from "@/lib/structured-data";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "GetAt.Me — The Relationship-First Link-In-Bio",
    template: "%s | GetAt.Me",
  },
  description:
    "Turn attention into loyal relationships. The modern link-in-bio platform for creators, consultants, and service-led businesses.",
  keywords: [
    "link in bio",
    "creator platform",
    "personal branding",
    "booking",
    "reviews",
    "referrals",
    "payments",
  ],
  authors: [{ name: "GetAt.Me" }],
  creator: "GetAt.Me",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "GetAt.Me",
    title: "GetAt.Me — The Relationship-First Link-In-Bio",
    description:
      "Turn attention into loyal relationships. The modern link-in-bio platform for creators, consultants, and service-led businesses.",
  },
  twitter: {
    card: "summary_large_image",
    title: "GetAt.Me — The Relationship-First Link-In-Bio",
    description: "Turn attention into loyal relationships. The modern link-in-bio platform.",
    creator: TWITTER_CREATOR,
  },
  category: "technology",
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = serializeJsonLd(buildOrganizationWebsiteJsonLd());

  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: orgJsonLd }} />
        <Providers>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
          >
            Skip to main content
          </a>
          <Navbar />
          <main
            id="main-content"
            className="flex flex-col items-center justify-center min-h-dvh min-w-dvw max-w-dvw"
          >
            {children}
          </main>
          <Footer />
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
