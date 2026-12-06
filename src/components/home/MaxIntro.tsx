"use client";

import Image from "next/image";
import { brands } from "@/data/products";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { BrandMark } from "@/components/ui/BrandMark";
import { SectionHeading } from "@/components/ui/Reveal";

/** Single restrained Max introduction — full catalogue lives on /products/max */
export function MaxIntro() {
  return (
    <section className="bg-paper-2 py-[var(--section-y)]">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2">
        <div>
          <BrandMark src={brands.max.logo} alt="Max Soft Drinks & Juice" width={180} height={70} />
          <SectionHeading
            kicker="Max Beverages"
            title="Soft drinks, juices and soda — one energetic collection."
            copy="Discover the bold and refreshing world of Max Beverages with premium sodas, juices, and flavorful drinks."
          />
          <MagneticButton href="/products/max" variant="dark" className="mt-8">
            View Max Products
          </MagneticButton>
        </div>
        <div className="relative mx-auto grid h-[420px] w-full max-w-md grid-cols-3 items-end gap-2">
          {["/images/products/fizzy-sprity.png", "/images/products/poppy-orange.png", "/images/products/happy-appy.png"].map(
            (src, i) => (
              <div key={src} className={`relative h-[70%] ${i === 1 ? "h-full" : ""}`}>
                <Image src={src} alt="" fill className="object-contain" sizes="140px" unoptimized />
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
