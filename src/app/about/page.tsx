
import type { Metadata } from "next";
import Image from "next/image";
import {
  aboutPage,
  companyOverview,
  milestones,
  qualityUsps,
  trustedClaims,
  site,
} from "@/data/site";
import { MagneticButton } from "@/components/ui/MagneticButton";


export const metadata: Metadata = {
  title: "About Bistar Beverages | Our Company & Brands",
  description:
    "Learn about Bistar Beverages Pvt. Ltd., a Gujarat-based beverage company behind Bistar Water and Rewake Premium Water. Discover our company, quality commitment and beverage brands.",

  keywords: [
    "About Bistar Beverages",
    "Bistar Beverages Pvt Ltd",
    "Bistar Water Company",
    "Rewake Premium Water",
    "Beverage Company Gujarat",
    "Water Manufacturer Rajkot",
    "Bistar Company Profile",
  ],

  alternates: {
    canonical: "/about",
  },

  openGraph: {
    title: "About Bistar Beverages | Bistar Water",
    description:
      "Discover the company, brands and quality commitment behind Bistar Beverages Pvt. Ltd.",
    url: "https://bistarwater.com/about",
    siteName: "Bistar Water",
    type: "website",
  },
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
  { name: "Kia Motors", logo: "/images/clients/Kia.png" },
  { name: "Citroën", logo: "/images/clients/Citroen.png" },
  { name: "Toyota", logo: "/images/clients/Toyota.png" },
  { name: "Hyundai", logo: "/images/clients/Hyundai.png" },
  { name: "Honda", logo: "/images/clients/Honda.png" },
  { name: "TVS Motor", logo: "/images/clients/Tvs.png" },
  { name: "IndiGo", logo: "/images/clients/Indigo.png" },
  { name: "RK University", logo: "/images/clients/rk-university.png" },
  { name: "Marwadi University", logo: "/images/clients/Marwadi.png" },
  { name: "Radisson", logo: "/images/clients/radisson.png" },
  { name: "Giva", logo: "/images/clients/giva.png" },
];

const clientLogoRows = [
  clientLogos.slice(0, 6),
  clientLogos.slice(6, 12),
  clientLogos.slice(12, 18),
];

// CLIENT LOGO STRIP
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

// ABOUT PAGE
export default function AboutPage() {
  return (
    <div className="pt-28">
      {/* INTRO */}
      <section className="container-page pb-20">
        <p className="eyebrow">About Us</p>

        <h1 className="mt-4 max-w-5xl text-4xl md:text-6xl">
          {aboutPage.heading}
        </h1>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <p className="text-xl leading-9 text-ink-soft">
            {aboutPage.p1}
          </p>

          <p className="text-xl leading-9 text-ink-soft">
            {aboutPage.p2}
          </p>
        </div>
      </section>

      {/* COMPANY OVERVIEW */}
      <section className="border-y border-ink/8 bg-paper-2 py-[var(--section-y)]">
        <div className="container-page">
          <h2 className="max-w-4xl text-4xl md:text-5xl">
            {companyOverview.headline}
          </h2>

          <div className="mt-10 grid gap-8 text-ink-soft lg:grid-cols-3">
            <p>{companyOverview.location}</p>
            <p>{companyOverview.range}</p>
            <p>{companyOverview.quality}</p>
          </div>

          <p className="mt-10 text-2xl text-ink">
            {companyOverview.close}
          </p>
        </div>
      </section>

      {/* TRUST AND QUALITY */}
      <section className="container-page py-[var(--section-y)]">
        <h2 className="text-4xl md:text-5xl">
          A Trusted Name In Bottled Water Industry
        </h2>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {trustedClaims.map((item) => (
            <article
              key={item.title}
              className="rounded-[1.4rem] border border-ink/8 bg-foam p-6"
            >
              <h3 className="font-display text-xl">
                {item.title}
              </h3>

              <p className="mt-3 text-ink-soft">
                {item.copy}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-4">
          {qualityUsps.map((usp) => (
            <article
              key={usp}
              className="rounded-3xl bg-paper-2 p-6"
            >
              <h3 className="font-display text-lg">{usp}</h3>
            </article>
          ))}
        </div>
      </section>

      {/* MILESTONES */}
      <section className="bg-paper-2 py-[var(--section-y)]">
        <div className="container-page">
          <h2 className="text-4xl md:text-5xl">
            Our Milestones
          </h2>

          <div className="mt-12 space-y-6">
            {milestones.map((item) => (
              <article
                key={item.year}
                className="grid gap-4 border-b border-ink/10 pb-6 md:grid-cols-[140px_1fr]"
              >
                <p className="font-serif text-4xl text-bistar">
                  {item.year}
                </p>

                <p className="self-center text-lg">{item.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* REWAKE */}
      <section className="container-page grid gap-12 py-[var(--section-y)] lg:grid-cols-2">
        <div>
          <h2 className="text-4xl md:text-5xl">
            {aboutPage.rewakeTitle}
          </h2>

          <div className="mt-8 space-y-6">
            {aboutPage.rewakeFeatures.map((feature) => (
              <article key={feature.title}>
                <h3 className="font-display text-2xl">
                  {feature.title}
                </h3>

                <p className="mt-2 text-ink-soft">
                  {feature.copy}
                </p>
              </article>
            ))}
          </div>
        </div>

        <Image
          src="/images/brand/rewake-lifestyle.png"
          alt="Rewake premium drinking water"
          width={1200}
          height={800}
          className="rounded-[1.6rem] object-cover"
        />
      </section>

      {/* TEAM AND PRODUCTS */}
      <section className="border-y border-ink/8 bg-paper py-[var(--section-y)]">
        <div className="container-page">
          <h2 className="max-w-4xl text-4xl md:text-5xl">
            {aboutPage.teamHeading}
          </h2>

          <blockquote className="mt-10 max-w-3xl font-serif text-3xl leading-snug text-ink">
            “{aboutPage.quote}”
          </blockquote>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              {
                src: "/images/products/bistar-premium.png",
                alt: "Bistar Drinking Water",
              },
              {
                src: "/images/products/rewake-hero.png",
                alt: "Rewake Premium Drinking Water",
              },
              {
                src: "/images/products/poppy-orange.png",
                alt: "Max Poppy Orange",
              },
            ].map((item) => (
              <div
                key={item.src}
                className="relative h-72 overflow-hidden rounded-[1.3rem] bg-paper-2"
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  unoptimized
                  className="object-contain p-6"
                  sizes="33vw"
                />
              </div>
            ))}
          </div>

          <MagneticButton
            href="/products"
            variant="pink"
            className="mt-10"
          >
            Our Products
          </MagneticButton>
        </div>
      </section>

      {/* CLIENT LOGOS */}
      <ClientsStrip />

      {/* COMPANY DETAILS */}
      <section className="container-page py-[var(--section-y)]">
        <p className="text-sm text-muted">
          {site.legalName} · {site.units[0].address}
        </p>
      </section>
    </div>
  );
}
