import type { Metadata } from "next";
import Image from "next/image";
import { brands, products } from "@/data/products";
import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeading } from "@/components/ui/Reveal";
import { MagneticButton } from "@/components/ui/MagneticButton";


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

  return (
    <div className="pt-28">
      <section className="container-page pb-12">
        <p className="eyebrow">Catalogue</p>
        <h1 className="mt-4 max-w-4xl text-4xl md:text-6xl">Products</h1>
        <p className="mt-5 max-w-2xl text-lg text-ink-soft">
          Three brands under one house — packaged drinking water, premium Rewake, and Max soft drinks & juices.
        </p>
      </section>

      <section className="border-y border-ink/8 bg-paper py-[var(--section-y)]">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Image src={brands.bistar.logo} alt="Bistar" width={180} height={56} className="h-10 w-auto object-contain" />
            <h2 className="mt-8 text-4xl md:text-5xl">Safe water for everyday life.</h2>
            <p className="mt-6 max-w-xl text-lg text-ink-soft">{bistar.description}</p>
            <p className="mt-4 text-sm tracking-[0.16em] uppercase text-muted">Available in {bistar.sizes.join(" · ")}</p>
            <MagneticButton href="/products/bistar" variant="pink" className="mt-8">
              View Bistar
            </MagneticButton>
          </div>
          <div className="relative mx-auto h-[420px] w-full max-w-md md:h-[480px]">
            <Image
              src="/images/products/bistar-premium.png"
              alt="Bistar Drinking Water"
              fill
              unoptimized
              className="object-contain"
              sizes="420px"
            />
          </div>
        </div>
      </section>

      <section className="bg-paper-2 py-[var(--section-y)]">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div className="relative order-2 mx-auto h-[420px] w-full max-w-md md:h-[480px] lg:order-1">
            <Image
              src="/images/products/rewake-hero.png"
              alt="Rewake Premium Drinking Water"
              fill
              unoptimized
              className="object-contain"
              sizes="420px"
            />
          </div>
          <div className="order-1 lg:order-2">
            <Image
              src="/images/logos/rewake.png"
              alt="Rewake Luxe"
              width={400}
              height={150}
              className="h-20 w-auto object-contain"
            />            <h2 className="mt-8 text-4xl md:text-5xl">
              <span className="text-rewake">Rewake</span> — quietly premium.
            </h2>
            <p className="mt-6 max-w-xl text-lg text-ink-soft">{rewake?.description}</p>
            <p className="mt-4 text-sm tracking-[0.16em] uppercase text-muted">
              Available in {rewake?.sizes.join(" · ")}
            </p>
            <MagneticButton href="/products/rewake" variant="rewake" className="mt-8">
              View Rewake
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* <section className="container-page py-[var(--section-y)]">
        <SectionHeading kicker="Max Beverages" title="Soft drinks, juices and soda." />
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {products
            .filter((p) => p.brand === "max")
            .map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
        </div>
        <div className="mt-10">
          <MagneticButton href="/products/max" variant="dark">
            Explore Max
          </MagneticButton>
        </div>
      </section> */}
    </div>
  );
}
