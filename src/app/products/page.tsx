
import type { Metadata } from "next";
import Image from "next/image";
import { brands, products } from "@/data/products";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { BottleShowcase } from "@/components/product/BottleShowcase";

export const metadata: Metadata = {
  title: "Our Products | Bistar, Rewake Premium Water",
  description:
    "Explore Bistar Water and Rewake Premium Water by Bistar Beverages Pvt. Ltd. Discover our packaged drinking water and premium hydration collection from Gujarat, India.",

  keywords: [
    "Bistar Water Products",
    "Rewake Premium Water",
    "Bistar Drinking Water",
    "Premium Packaged Drinking Water",
    "Bistar Beverages Products",
    "Drinking Water Gujarat",
    "Water Bottles Rajkot",
  ],

  alternates: {
    canonical: "/products",
  },

  openGraph: {
    title: "Our Products | Bistar Water",
    description:
      "Discover Bistar Water and Rewake Premium Water. Explore the product collection by Bistar Beverages Pvt. Ltd.",
    url: "https://bistarwater.com/products",
    siteName: "Bistar Water",
    type: "website",
  },
};

export default function ProductsPage() {
  const bistar = products[0];
  const rewake = products.find((p) => p.slug === "rewake");
  const rewakeLuxe = products.find((p) => p.slug === "rewake-luxe");

  return (
    <main className="pt-28">

      {/* PAGE HEADING */}
      <section className="container-page pb-12">
        <p className="eyebrow">Catalogue</p>

        <h1 className="mt-4 max-w-4xl text-4xl md:text-6xl">
          Products
        </h1>

        <p className="mt-5 max-w-2xl text-lg text-ink-soft">
          Three brands under one house — packaged drinking water,
          premium Rewake, and Max soft drinks & juices.
        </p>
      </section>

      {/* BISTAR NORMAL */}
      <section className="border-y border-ink/8 bg-paper py-[var(--section-y)]">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">

          <div className="relative order-2 lg:order-1">
            <BottleShowcase
              src="/images/products/bistar-normal.png"
              alt="Bistar Drinking Water"
              accent="#d80880"
            />
          </div>

          <div className="order-1 lg:order-2">

            <Image
              src="/images/logos/bistar product.png"
              alt="Bistar Logo"
              width={400}
              height={150}
              className="h-20 w-auto object-contain"
            />

            <h2 className="mt-4 text-4xl md:text-5xl">
              <span className="text-bistar">Bistar</span>
              {" "}— pure everyday hydration.
            </h2>

            <p className="mt-6 max-w-xl text-lg text-ink-soft">
              {bistar.description}
            </p>

            <p className="mt-4 text-sm tracking-[0.16em] uppercase text-muted">
              Available in {bistar.sizes.join(" · ")}
            </p>

            <MagneticButton
              href="/products/bistar"
              variant="pink"
              className="mt-8"
            >
              View Bistar
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* BISTAR PRO */}
      <section className="border-b border-ink/8 bg-paper-2 py-[var(--section-y)]">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">

          <div>
            <Image
              src={brands.bistar.logo}
              alt="Bistar Pro Logo"
              width={180}
              height={56}
              className="h-10 w-auto object-contain"
            />

            <h2 className="mt-8 text-4xl md:text-5xl">
              <span className="text-bistar">Bistar Pro</span>
              {" "}— safe water for everyday life.
            </h2>

            <p className="mt-6 max-w-xl text-lg text-ink-soft">
              {bistar.description}
            </p>

            <p className="mt-4 text-sm tracking-[0.16em] uppercase text-muted">
              Available in {bistar.sizes.join(" · ")}
            </p>

            <MagneticButton
              href="/products/bistar"
              variant="pink"
              className="mt-8"
            >
              View Bistar Pro
            </MagneticButton>
          </div>

          <div className="relative">
            <BottleShowcase
              src="/images/products/bistar-premium.png"
              alt="Bistar Pro Drinking Water"
              accent="#2675d8"
            />
          </div>

        </div>
      </section>

      {/* REWAKE */}
      <section className="bg-paper-2 py-[var(--section-y)]">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">

          <div className="relative order-2 lg:order-1">
            <BottleShowcase
              src="/images/products/rewake-hero.png"
              alt="Rewake Premium Drinking Water"
              accent="#00a858"
            />
          </div>

          <div className="order-1 lg:order-2">

            <Image
              src="/images/logos/rewake.png"
              alt="Rewake Logo"
              width={400}
              height={150}
              className="h-20 w-auto object-contain"
            />

            <h2 className="mt-8 text-4xl md:text-5xl">
              <span className="text-rewake">Rewake</span>
              {" "}— quietly premium.
            </h2>

            <p className="mt-6 max-w-xl text-lg text-ink-soft">
              {rewake?.description}
            </p>

            <p className="mt-4 text-sm tracking-[0.16em] uppercase text-muted">
              Available in {rewake?.sizes.join(" · ")}
            </p>

            <MagneticButton
              href="/products/rewake"
              variant="rewake"
              className="mt-8"
            >
              View Rewake
            </MagneticButton>
          </div>

        </div>
      </section>

      {/* REWAKE LUXE */}
      {rewakeLuxe ? (
        <section className="border-t border-ink/8 bg-paper py-[var(--section-y)]">

          <div className="container-page grid items-center gap-12 lg:grid-cols-2">

            <div>
              <Image
                src="/images/logos/rewake-luxe.png"
                alt="Rewake Luxe Logo"
                width={400}
                height={150}
                className="h-20 w-auto object-contain"
              />

              <h2 className="mt-8 text-4xl md:text-5xl">
                <span className="text-rewake">Rewake Luxe</span>
                {" "}— premium glass bottle.
              </h2>

              <p className="mt-6 max-w-xl text-lg text-ink-soft">
                {rewakeLuxe.description}
              </p>

              <p className="mt-4 text-sm tracking-[0.16em] uppercase text-muted">
                Available in {rewakeLuxe.sizes.join(" · ")}
              </p>

              <MagneticButton
                href="/products/rewake-luxe"
                variant="rewake"
                className="mt-8"
              >
                View Rewake Luxe
              </MagneticButton>
            </div>

            <div className="relative">
              <BottleShowcase
                src="/images/products/rewake-luxe.png"
                alt="Rewake Luxe Premium Glass Bottle"
                accent="#b69b65"
              />
            </div>

          </div>
        </section>
      ) : null}

    </main>
  );
}
