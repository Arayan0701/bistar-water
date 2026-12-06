
import type { Metadata } from "next";
import Image from "next/image";
import { site } from "@/data/site";
import { products } from "@/data/products";
import { ProductCard } from "@/components/ui/ProductCard";


export const metadata: Metadata = {
  title: "Media & Awards",
  description:
    "Media, certifications and brand films from Bistar Water, Rewake and Max Beverages.",
};

// CLIENT LOGOS
const clientLogos = [
  { name: "Sayaji Hotels", logo: "/images/clients/Sayaji.png" },
  { name: "Lords Hotels & Resorts", logo: "/images/clients/Lords.png" },
  { name: "The Fern Hotels & Resorts", logo: "/images/clients/The fern.png" },
  { name: "Fortune ITC", logo: "/images/clients/Fortune.png" },
  { name: "Comfort Inn", logo: "/images/clients/Comfort Inn.png" },
  { name: "RPJ Hotel", logo: "/images/clients/Rpj.png" },
  { name: "The Grand Thakar", logo: "/images/clients/TGT.png" },
  { name: "Kia Motors", logo: "/images/clients/kia.png" },
  { name: "Citroën", logo: "/images/clients/citroen.png" },
  { name: "Toyota", logo: "/images/clients/toyota.png" },
  { name: "Hyundai", logo: "/images/clients/hyundai.png" },
  { name: "Honda", logo: "/images/clients/honda.png" },
  { name: "TVS Motor", logo: "/images/clients/tvs.png" },
  { name: "IndiGo", logo: "/images/clients/indigo.png" },
  { name: "RK University", logo: "/images/clients/rk-university.png" },
  { name: "Marwadi University", logo: "/images/clients/marwadi.png" },
  { name: "Radisson", logo: "/images/clients/radisson.png" },
  { name: "Giva", logo: "/images/clients/Giva.png" },
];

const clientLogoRows = [
  clientLogos.slice(0, 6),
  clientLogos.slice(6, 12),
  clientLogos.slice(12, 18),
];

// CLIENTS MARQUEE
function ClientsStrip() {
  return (
    <section className="overflow-hidden bg-paper-2 py-[var(--section-y)]">
      <div className="container-page">
        <p className="eyebrow">Trusted by</p>

        <h2 className="mt-4 max-w-3xl text-4xl md:text-5xl">
          Valuable clients across hospitality, retail and more.
        </h2>

        <p className="mt-5 max-w-2xl text-ink-soft">
          A selection of organisations that rely on Bistar Beverages —
          rotating across hospitality, automotive, aviation, and education.
        </p>
      </div>

      <div className="relative mt-14 space-y-5">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-paper-2 to-transparent md:w-36"
          aria-hidden="true"
        />

        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-paper-2 to-transparent md:w-36"
          aria-hidden="true"
        />

        {clientLogoRows.map((row, rowIndex) => {
          const isReverse = rowIndex % 2 === 1;
          const items = [...row, ...row];

          return (
            <div
              key={rowIndex}
              className="marquee-row flex overflow-hidden py-1"
            >
              <div
                className={
                  isReverse
                    ? "animate-marquee-right flex shrink-0 items-center gap-6 pr-6"
                    : "animate-marquee-left flex shrink-0 items-center gap-6 pr-6"
                }
              >
                {items.map((client, idx) => (
                  <div
                    key={`${client.name}-${idx}`}
                    className="flex h-32 min-w-[260px] items-center justify-center rounded-2xl border border-ink/8 bg-paper px-5 py-4 shadow-[0_8px_24px_rgba(17,17,17,0.04)] transition duration-300 hover:border-bistar/30 hover:shadow-[0_12px_32px_rgba(17,17,17,0.08)]"
                  >
                    <div className="relative h-24 w-52">
                      <Image
                        src={client.logo}
                        alt={client.name}
                        fill
                        unoptimized
                        className="object-contain"
                        sizes="208px"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// MEDIA PAGE
export default function MediaPage() {
  return (
    <div className="pt-28">

      {/* PAGE INTRO */}
      <section className="container-page pb-12">
        <p className="eyebrow">Media & Awards</p>

        <h1 className="mt-4 max-w-4xl text-4xl md:text-6xl">
          Brand films, packaging and certifications.
        </h1>

        <p className="mt-6 max-w-2xl text-lg text-ink-soft">
          Media from Bistar Beverages. Certifications shown on pack include
          FSSAI and ISI IS 14543. No additional awards are listed on the
          current website.
        </p>
      </section>

      {/* VIDEO AND CERTIFICATIONS */}
      <section className="container-page grid gap-6 pb-16 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="overflow-hidden rounded-[1.6rem] bg-ink">
          <div className="aspect-video">
            <iframe
              className="h-full w-full"
              src="https://www.youtube.com/embed/8DDFFvUvxms"
              title="Bistar Water on YouTube"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>

        <article className="rounded-[1.6rem] border border-ink/8 bg-foam p-8">
          <Image
            src="/images/logos/fssai.png"
            alt="FSSAI"
            width={180}
            height={80}
            className="h-16 w-auto object-contain"
          />

          <h2 className="mt-8 font-serif text-3xl">
            On-pack certification
          </h2>

          <ul className="mt-4 space-y-2 text-ink-soft">
            {site.certificationsOnPack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <a
            href={site.social.youtube}
            className="mt-8 inline-block text-sm tracking-[0.16em] uppercase"
            target="_blank"
            rel="noreferrer"
          >
            Watch on YouTube
          </a>
        </article>
      </section>

      {/* CLIENT LOGOS */}
      <ClientsStrip />

      {/* PRODUCT PHOTOGRAPHY */}
      <section className="container-page pb-24">
        <h2 className="text-4xl">Product photography</h2>

        <p className="mt-4 max-w-2xl text-ink-soft">
          Original bottle photography from the Bistar, Rewake and Max lines.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {products.slice(0, 9).map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

    </div>
  );
}
