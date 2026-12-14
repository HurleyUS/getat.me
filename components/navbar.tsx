"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PiList, PiX } from "react-icons/pi";

const PRIMARY_NAV_LINKS = [
  { href: "/features", label: "Features" },
  { href: "/compare", label: "Compare" },
  { href: "/templates", label: "Templates" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const { isAuthenticated } = useConvexAuth();
  const userProfile = useQuery(api.users.getCurrentUserProfile, isAuthenticated ? {} : "skip");
  const showFinishSetup =
    isAuthenticated &&
    userProfile !== undefined &&
    !userProfile?.handle &&
    pathname !== "/onboarding";

  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    closeButtonRef.current?.focus();

    const desktopMediaQuery =
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(min-width: 1024px)")
        : null;

    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileOpen(false);
      }
    };

    if (desktopMediaQuery?.matches) {
      setMobileOpen(false);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        toggleButtonRef.current?.focus();
        return;
      }

      if (event.key === "Tab" && dialogPanelRef.current) {
        const focusables = dialogPanelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (!active || !dialogPanelRef.current.contains(active)) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
          return;
        }
        if (event.shiftKey && active === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    desktopMediaQuery?.addEventListener("change", handleViewportChange);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      desktopMediaQuery?.removeEventListener("change", handleViewportChange);
      window.removeEventListener("keydown", handleKeyDown);
    };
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
        <Link href="/" className="text-xl font-bold no-underline">
          GetAt.Me
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-5">
          <div className="flex items-center gap-4">
            {PRIMARY_NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium hover:underline"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <SignedIn>
            {userProfile?.handle ? (
              <>
                <Link
                  href={`/${userProfile.handle}/dashboard`}
                  className="text-sm hover:underline font-medium"
                >
                  Dashboard
                </Link>
                <Link
                  href={`/${userProfile.handle}`}
                  className="text-sm font-medium hover:underline"
                >
                  Profile
                </Link>
              </>
            ) : showFinishSetup ? (
              <Link
                href="/onboarding"
                className="inline-flex items-center rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Finish Setup
              </Link>
            ) : null}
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
          className="lg:hidden inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 hover:bg-accent focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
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
          className="lg:hidden fixed inset-0 z-70"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          onClick={closeMenu}
        >
          {/* Scrim */}
          <div className="fixed inset-0 bg-background opacity-50 backdrop-blur-md" />
          {/* Panel */}
          <div
            ref={dialogPanelRef}
            className="fixed top-14 left-0 right-0 z-80 max-h-[calc(100dvh-3.5rem)] overflow-y-auto bg-background/98 border-b border-border shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-1 bg-background opacity-95 backdrop-blur-md">
              <div className="flex justify-end pb-1">
                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label="Close mobile navigation"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-foreground hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                  onClick={closeMenu}
                >
                  <PiX className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              {PRIMARY_NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex min-h-11 items-center rounded-md px-3 py-2 font-medium text-foreground hover:bg-accent"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <SignedIn>
                {userProfile?.handle ? (
                  <>
                    <Link
                      href={`/${userProfile.handle}/dashboard`}
                      className="flex min-h-11 items-center rounded-md px-3 py-2 text-foreground hover:bg-accent font-medium"
                      onClick={() => setMobileOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <Link
                      href={`/${userProfile.handle}`}
                      className="flex min-h-11 items-center rounded-md px-3 py-2 font-medium text-foreground hover:bg-accent"
                      onClick={() => setMobileOpen(false)}
                    >
                      View Profile
                    </Link>
                  </>
                ) : showFinishSetup ? (
                  <Link
                    href="/onboarding"
                    className="flex min-h-11 items-center rounded-md px-3 py-2 font-semibold text-primary hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                    onClick={() => setMobileOpen(false)}
                  >
                    Finish Setup
                  </Link>
                ) : null}
                <div className="pt-2 px-3">
                  <UserButton />
                </div>
              </SignedIn>
              <SignedOut>
                <div className="pt-2 px-3" onClickCapture={() => setMobileOpen(false)}>
                  <SignInButton />
                </div>
              </SignedOut>
            </div>
          </div>
        </div>
      ) : null}
    </nav>
  );
}
