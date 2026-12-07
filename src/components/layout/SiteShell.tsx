
"use client";

import { usePathname } from "next/navigation";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { StayFreshLoader } from "@/components/ui/StayFreshLoader";

export function SiteShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/";

  const isAdmin =
    pathname === "/admin" ||
    pathname.startsWith("/admin/");

  const isDistributor =
    pathname === "/d" ||
    pathname.startsWith("/d/");

  const isGame =
    pathname === "/game" ||
    pathname === "/game/";

  // ADMIN PAGES
  if (isAdmin) {
    return (
      <main id="main" className="flex-1">
        {children}
      </main>
    );
  }

  // DISTRIBUTOR PAGES
  if (isDistributor) {
    return (
      <main id="main" className="flex-1">
        {children}
      </main>
    );
  }

  // GAME PAGE - FULL SCREEN
  if (isGame) {
    return (
      <main id="main" className="flex-1">
        {children}
      </main>
    );
  }

  // MAIN WEBSITE
  return (
    <>
      <StayFreshLoader />

      <SiteChrome />

      <Header />

      <main id="main" className="flex-1">
        {children}
      </main>

      <Footer />
    </>
  );
}
