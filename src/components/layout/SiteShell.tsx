"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { StayFreshLoader } from "@/components/ui/StayFreshLoader";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const isDistributor = pathname === "/d" || pathname.startsWith("/d/");

  if (isAdmin) {
    return <main id="main" className="flex-1">{children}</main>;
  }

  if (isDistributor) {
    return (
      <main id="main" className="flex-1">
        {children}
      </main>
    );
  }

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
