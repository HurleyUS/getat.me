import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Subscription Confirmed",
  robots: {
    index: false,
    follow: false,
  },
};

export default function UpgradedLayout({ children }: { children: React.ReactNode }) {
  return children;
}
