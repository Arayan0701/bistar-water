
"use client";

import { usePathname } from "next/navigation";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { IndiaSkylineSlider } from "@/components/layout/IndiaSkylineSlider";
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
      <>
        <main id="main" className="flex-1">
          {children}
        </main>

        <IndiaSkylineSlider />
      </>
    );
  }

  // DISTRIBUTOR PAGES
  if (isDistributor) {
    return (
      <>
        <main id="main" className="flex-1">
          {children}
        </main>

        <IndiaSkylineSlider />
      </>
    );
  }

  // GAME PAGE
  if (isGame) {
    return (
      <>
        <main id="main" className="flex-1">
          {children}
        </main>

        <IndiaSkylineSlider />
      </>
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

      <IndiaSkylineSlider />

      <Footer />
    </>
  );
}
