import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { readCms } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Distributor",
  description: "Distributor contact for Bistar Beverages Pvt. Ltd.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** QR-only landing — intentionally omitted from main nav and footer. */
export default function DistributorPage() {
  const { distributor } = readCms();

  return (
    <div className="min-h-[100svh] bg-paper">
      <div className="container-page flex min-h-[100svh] flex-col justify-center py-16">
        <Image
          src="/images/logos/bistar-mark.png"
          alt="Bistar"
          width={140}
          height={44}
          className="h-9 w-auto object-contain"
          priority
        />
        <p className="eyebrow mt-10">Distributors</p>
        <h1 className="mt-4 max-w-xl text-4xl md:text-5xl">{distributor.heading}</h1>
        <p className="mt-5 max-w-md text-lg leading-8 text-ink-soft">{distributor.copy}</p>

        <div className="mt-10 flex flex-col gap-3 sm:max-w-sm">
          <a href={distributor.phoneHref} className="magnetic btn-pink focus-ring w-full !py-4 text-center">
            Call {distributor.phone}
          </a>
          <a
            href={`mailto:${distributor.email}`}
            className="magnetic btn-dark focus-ring w-full !py-4 text-center"
          >
            Email {distributor.email}
          </a>
          <Link href="/contact" className="magnetic btn-light focus-ring w-full !py-4 text-center">
            {distributor.ctaLabel}
          </Link>
        </div>

        <p className="mt-10 text-sm text-muted">{distributor.note}</p>
      </div>
    </div>
  );
}
