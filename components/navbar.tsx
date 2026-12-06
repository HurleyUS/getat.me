"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import { UserButton } from "@clerk/nextjs";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PiList, PiX } from "react-icons/pi";

export function Navbar() {
  const { isAuthenticated } = useConvexAuth();
  const userProfile = useQuery(api.users.getCurrentUserProfile, isAuthenticated ? {} : "skip");

  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        toggleButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const closeMenu = () => {
    setMobileOpen(false);
    toggleButtonRef.current?.focus();
  };

  return (
    <nav
      aria-label="Primary navigation"
      className="sticky top-4 z-50 w-full border-b border-border/5 rounded-lg shadow-xl max-w-7xl mx-auto bg-background/30 bg-linear-to-b from-foreground/5 to-background/60 backdrop-blur-sm"
    >
      <div className="px-4 h-14 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold">
          GetAt.Me
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-4">
          <div className="flex items-center gap-4">
            <Link href="/pricing" className="text-sm hover:underline">
              Pricing
            </Link>
            <Link href="/features" className="text-sm hover:underline">
              Features
            </Link>
            <Link href="/blog" className="text-sm hover:underline">
              Blog
            </Link>
            <Link href="/faq" className="text-sm hover:underline">
              FAQ
            </Link>
            <Link href="/contact" className="text-sm hover:underline">
              Contact
            </Link>
          </div>
          <SignedIn>
            {userProfile?.handle && (
              <>
                <Link
                  href={`/${userProfile.handle}/dashboard`}
                  className="text-sm hover:underline font-medium"
                >
                  Dashboard
                </Link>
                <Link href={`/${userProfile.handle}`} className="text-sm hover:underline">
                  Profile
                </Link>
              </>
            )}
            <UserButton />
          </SignedIn>
          <SignedOut>
            <SignInButton />
          </SignedOut>
        </div>

        {/* Mobile menu button */}
        <button
          ref={toggleButtonRef}
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          className="md:hidden inline-flex items-center justify-center rounded-md p-2 hover:bg-accent focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? (
            <PiX className="h-6 w-6" aria-hidden="true" />
          ) : (
            <PiList className="h-6 w-6" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile sheet */}
      {mobileOpen ? (
        <div
          id="mobile-nav-menu"
          className="md:hidden fixed inset-0 z-70"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          onClick={closeMenu}
        >
          {/* Scrim */}
          <div className="fixed inset-0 bg-background opacity-50 backdrop-blur-md" />
          {/* Panel */}
          <div
            className="fixed top-14 left-0 right-0 z-80 bg-background/98 border-b border-border shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-2 bg-background opacity-90 backdrop-blur-md">
              <div className="flex justify-end pb-1">
                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label="Close mobile navigation"
                  className="inline-flex items-center justify-center rounded-md p-2 text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                  onClick={closeMenu}
                >
                  <PiX className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <Link
                href="/pricing"
                className="rounded-md px-3 py-2 text-foreground hover:bg-accent"
                onClick={() => setMobileOpen(false)}
              >
                Pricing
              </Link>
              <Link
                href="/features"
                className="rounded-md px-3 py-2 text-foreground hover:bg-accent"
                onClick={() => setMobileOpen(false)}
              >
                Features
              </Link>
              <Link
                href="/blog"
                className="rounded-md px-3 py-2 text-foreground hover:bg-accent"
                onClick={() => setMobileOpen(false)}
              >
                Blog
              </Link>
              <Link
                href="/faq"
                className="rounded-md px-3 py-2 text-foreground hover:bg-accent"
                onClick={() => setMobileOpen(false)}
              >
                FAQ
              </Link>
              <Link
                href="/contact"
                className="rounded-md px-3 py-2 text-foreground hover:bg-accent"
                onClick={() => setMobileOpen(false)}
              >
                Contact
              </Link>
              <SignedIn>
                {userProfile?.handle && (
                  <>
                    <Link
                      href={`/${userProfile.handle}/dashboard`}
                      className="rounded-md px-3 py-2 text-foreground hover:bg-accent font-medium"
                      onClick={() => setMobileOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <Link
                      href={`/${userProfile.handle}`}
                      className="rounded-md px-3 py-2 text-foreground hover:bg-accent"
                      onClick={() => setMobileOpen(false)}
                    >
                      View Profile
                    </Link>
                  </>
                )}
                <div className="pt-2 px-3">
                  <UserButton />
                </div>
              </SignedIn>
              <SignedOut>
                <SignInButton />
              </SignedOut>
            </div>
          </div>
        </div>
      ) : null}
    </nav>
  );
}
