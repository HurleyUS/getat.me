import type { Metadata } from "next";
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_TWITTER_IMAGE,
  SITE_URL,
  TWITTER_CREATOR,
} from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact the GetAt.Me team for support, plan questions, or concierge custom domain setup.",
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${SITE_URL}/contact`,
    siteName: "GetAt.Me",
    title: "Contact | GetAt.Me",
    description:
      "Contact the GetAt.Me team for support, plan questions, or concierge custom domain setup.",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact | GetAt.Me",
    description:
      "Contact the GetAt.Me team for support, plan questions, or concierge custom domain setup.",
    creator: TWITTER_CREATOR,
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
