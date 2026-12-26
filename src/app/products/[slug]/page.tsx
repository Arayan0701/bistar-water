
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";

import {
  brands,
  getProduct,
  getProductsByBrand,
  products,
  type BrandKey,
} from "@/data/products";

import { ProductCard } from "@/components/ui/ProductCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { MaxProductGrid } from "@/components/product/MaxProductGrid";
import { ProductStage } from "@/components/product/ProductStage";
import { rewakeBrand, site } from "@/data/site";

const brandKeys: BrandKey[] = ["bistar", "rewake"];

export function generateStaticParams() {
  return [
    ...brandKeys.map((brand) => ({ slug: brand })),
    ...products
      .filter((product) => !brandKeys.includes(product.slug as BrandKey))
      .map((product) => ({ slug: product.slug })),
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  if (brandKeys.includes(slug as BrandKey)) {
    const brand = brands[slug as BrandKey];
    return {
      title: brand.name,
      description: brand.summary,
    };
  }

  const product = getProduct(slug);
  if (!product) return {};

  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductOrBrandPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (brandKeys.includes(slug as BrandKey)) {
    return <BrandView brand={slug as BrandKey} />;
  }

  const product = getProduct(slug);

  if (!product) notFound();

  return <ProductView slug={slug} />;
}

function BrandView({ brand }: { brand: BrandKey }) {
  const info = brands[brand];
  const list = getProductsByBrand(brand);
  const isRewake = brand === "rewake";

  if (
    (brand === "bistar" || brand === "rewake") &&
    list.length > 0
  ) {
    return <ProductView slug={list[0].slug} />;
  }

  return (
    <div>
      <section className="relative overflow-hidden bg-paper pt-24 pb-16 text-ink">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_75%_40%,color-mix(in_srgb,var(--accent)_12%,transparent),transparent_70%)]"
          style={
            {
              ["--accent" as string]: isRewake
                ? "#00a858"
                : brand === "bistar"
                  ? "#d80880"
                  : "#111111",
            } as CSSProperties
          }
          aria-hidden
        />

        <div className="container-page relative grid items-center gap-10 lg:grid-cols-2">
          <div>
            <Image
              src={isRewake ? "/images/logos/rewake.png" : info.logo}
              alt={isRewake ? "Rewake Luxe" : info.name}
              width={400}
              height={150}
              className="h-20 w-auto object-contain"
              priority
            />

            <p className="mt-6 text-[0.72rem] tracking-[0.18em] uppercase text-muted">
              {info.tagline}
            </p>

            <h1 className="mt-4 text-4xl md:text-6xl">
              {info.name}
            </h1>

            <p className="mt-6 max-w-xl text-lg text-ink-soft">
              {info.summary}
            </p>

            {isRewake ? (
              <p className="mt-6 max-w-xl text-rewake">
                {rewakeBrand.tagline}
              </p>
            ) : null}
          </div>

          <div className="relative h-[420px] md:h-[520px]">
            <div
              className="absolute bottom-8 left-1/2 h-6 w-2/5 -translate-x-1/2 rounded-[100%] bg-ink/10 blur-xl"
              aria-hidden
            />

            <Image
              src={list[0]?.image || "/images/products/bistar-premium.png"}
              alt={info.name}
              fill
              priority
              unoptimized
              className="object-contain object-bottom drop-shadow-[0_24px_40px_rgba(0,0,0,0.1)]"
              sizes="(max-width: 1024px) 90vw, 520px"
            />
          </div>
        </div>
      </section>

      {brand === "rewake" ? (
        <section className="bg-paper py-[var(--section-y)]">
          <div className="container-page">
            <p className="max-w-3xl text-xl leading-8 text-ink-soft">
              {rewakeBrand.narrative}
            </p>

            <ul className="mt-8 grid gap-3 md:grid-cols-5">
              {rewakeBrand.features.map((feature) => (
                <li
                  key={feature}
                  className="rounded-2xl bg-foam p-4 text-sm"
                >
                  {feature}
                </li>
              ))}
            </ul>

            <p className="mt-12 text-[0.72rem] tracking-[0.2em] uppercase text-muted">
              Available in
            </p>

            <p className="mt-2 text-2xl">
              200 ml · 500 ml · 1 ltr
            </p>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                "/images/products/rewake-hero.png",
                "/images/products/rewake-500ml.png",
                "/images/products/rewake-1l.png",
              ].map((src, index) => (
                <div
                  key={src}
                  className="relative h-[360px] overflow-hidden rounded-[1.5rem] bg-paper-2"
                >
                  <Image
                    src={src}
                    alt={`Rewake bottle ${index + 1}`}
                    fill
                    unoptimized
                    className="object-contain p-8"
                    sizes="33vw"
                  />
                </div>
              ))}
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3 lg:grid-cols-6">
              {rewakeBrand.uses.map((use) => (
                <div
                  key={use}
                  className="rounded-2xl border border-ink/8 p-5 text-sm"
                >
                  {use}
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {brand === "max" ? (
        <MaxProductGrid products={list} />
      ) : (
        <section className="container-page py-[var(--section-y)]">
          <div className="grid gap-5 md:grid-cols-2">
            {list.map((product) => (
              <ProductCard
                key={product.slug}
                product={product}
                featured
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* Existing gallery image sizes.
   Only current images are used. */
const gallerySizeMap: Record<string, string[]> = {
  "bistar-water": ["200 ml", "500 ml", "1 ltr"],
  "bistar-pro": ["200 ml", "500 ml", "1 Ltr"],
  "rewake": ["200 ml", "500 ml", "1 Ltr"],
  "rewake-luxe": ["250 ml", "750 ml"],
};

const bottleScale: Record<string, number> = {
  "200 ml": 0.66,
  "250 ml": 0.72,
  "500 ml": 0.84,
  "750 ml": 0.94,
  "1 ltr": 1,
};

function ProductView({ slug }: { slug: string }) {
  const product = getProduct(slug)!;

  const gallerySizes =
    gallerySizeMap[product.slug] ?? product.sizes;

  return (
    <div className="pt-24">
      {/* MAIN PRODUCT SECTION */}
      <section className="bg-paper pt-6 pb-16 text-ink md:pt-8 md:pb-20">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <ProductStage product={product} />

          <div>
            <p className="eyebrow">{product.categoryLabel}</p>

            <h1 className="mt-4 text-4xl md:text-6xl">
              {product.name}
            </h1>

            {product.aka ? (
              <p className="mt-2 text-muted">{product.aka}</p>
            ) : null}

            <p className="mt-6 text-lg leading-8 text-ink-soft">
              {product.description}
            </p>

            <p className="mt-8 text-[0.72rem] tracking-[0.2em] uppercase text-muted">
              Available In
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <span
                  key={size}
                  className="rounded-full border border-ink/15 px-4 py-2"
                >
                  {size}
                </span>
              ))}
            </div>

            {product.ingredients ? (
              <>
                <p className="mt-8 text-[0.72rem] tracking-[0.2em] uppercase text-muted">
                  Ingredients
                </p>

                <ul className="mt-3 flex flex-wrap gap-2">
                  {product.ingredients.map((item) => (
                    <li
                      key={item}
                      className="rounded-full bg-paper-2 px-4 py-2 text-sm text-ink-soft"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            {product.notes ? (
              <ul className="mt-4 space-y-1 text-sm text-muted">
                {product.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            ) : null}

            <div className="mt-10 flex flex-wrap gap-3">
              <MagneticButton
                href="/contact"
                variant={product.brand === "rewake" ? "rewake" : "pink"}
              >
                Get a Free Quote
              </MagneticButton>

              <a
                href={site.phones[0].href}
                className="magnetic btn-dark focus-ring"
              >
                {site.phones[0].display}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* PREMIUM INTERACTIVE SMALL PRODUCT GALLERY */}
      {product.gallery && product.gallery.length > 0 ? (
        <section className="product-gallery container-page py-12">
          <div className="mb-8 text-center">
            <p className="eyebrow">Explore Our Sizes</p>
            <h2 className="mt-2 text-3xl md:text-4xl">
              Choose Your Bottle
            </h2>
          </div>

          <div className="gallery-grid">
            {product.gallery.map((src, index) => {
              const size =
                gallerySizes[index] ?? product.name;

              const scale =
                bottleScale[size] ?? 0.84;

              const imageStyle = {
                "--bottle-scale": scale,
              } as CSSProperties;

              return (
                <div
                  key={src}
                  tabIndex={0}
                  className="gallery-item"
                  style={
                    {
                      "--bottle-accent": product.accent,
                    } as CSSProperties
                  }
                >
                  <div className="gallery-glow" />

                  <div className="gallery-image-wrap">
                    <Image
                      src={src}
                      alt={`${product.name} ${size} bottle`}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 25vw"
                      className="gallery-bottle"
                      style={imageStyle}
                    />
                  </div>

                  <div className="gallery-info">
                    <span className="gallery-kicker">
                      PREMIUM PACKAGING
                    </span>

                    <h3>{product.name}</h3>

                    <p className="gallery-size">{size}</p>

                    <p className="gallery-description">
                      Pure. Premium. Refreshing.
                    </p>
                  </div>

                  <span className="gallery-size-mobile">
                    {size}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <Link
        href={`/products/${product.brand}`}
        className="mt-8 inline-block text-sm tracking-[0.16em] uppercase"
      >
        {/* All products */}
      </Link>
    </div>
  );
}
