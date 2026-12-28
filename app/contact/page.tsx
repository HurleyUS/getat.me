import type { Metadata } from "next";
import { ContactPageClient } from "@/components/contact/contact-page-client";
import { FreeVsProMatrixStrip } from "@/components/seo/free-vs-pro-matrix-strip";
import { TWITTER_CREATOR, buildRouteOgImage, toCanonicalUrl } from "@/lib/structured-data";

const contactUrl = toCanonicalUrl("/contact");
const contactDescription =
  "Contact the GetAt.Me team for support, plan questions, brand partnerships, or concierge custom domain setup.";
const contactOgImage = buildRouteOgImage(
  "/contact",
  "Contact GetAt.Me — Support, Plan Questions & Custom Domain Setup",
);

export const metadata: Metadata = {
  title: "Contact",
  description: contactDescription,
  alternates: {
    canonical: contactUrl,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: contactUrl,
    siteName: "GetAt.Me",
    title: "Contact | GetAt.Me",
    description: contactDescription,
    images: [contactOgImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact | GetAt.Me",
    description: contactDescription,
    creator: TWITTER_CREATOR,
    images: [contactOgImage],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function ContactPage() {
  return (
    <div className="w-full overflow-x-clip">
      <ContactPageClient />
      <FreeVsProMatrixStrip surface="contact" />
    </div>
  );
}
