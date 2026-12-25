import Image from "next/image";
import Link from "next/link";
import { brands } from "@/data/products";
import { aboutHome, qualityUsps, site } from "@/data/site";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal } from "@/components/ui/Reveal";
import { DistributorNetwork } from "@/components/sections/DistributorNetwork";

export function CompanyIntro() {
  return (
    <section className="bg-paper py-[var(--section-y)]">
      <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <Reveal>
          <p className="eyebrow">{aboutHome.kicker}</p>
          <h2 className="mt-4 text-4xl md:text-5xl">{aboutHome.title}</h2>
        </Reveal>
        <Reveal delay={80}>
          <p className="max-w-2xl text-lg leading-8 text-ink-soft">{aboutHome.copy}</p>
          <Link href="/about" className="mt-8 inline-flex text-sm tracking-[0.16em] uppercase text-bistar">

          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function BrandEcosystem() {
  const items = [
    {
      brand: brands.bistar,
      image: "/images/products/bistar-normal.png",
      accent: "var(--bistar)",
    },
    {
      brand: brands.rewake,
      image: "/images/products/rewake-hero.png",
      accent: "var(--rewake)",
    },
    {
      brand: {
        ...brands.bistar,
        name: "Bistar Pro",
        href: "/products/bistar",
        description: "Elevated hydration crafted for modern lifestyles and refined hospitality.",
      },
      image: "/images/products/bistar-premium.png",
      accent: "var(--ink)",
    },
  ];

  return (
    <section className="border-y border-ink/8 bg-paper py-[var(--section-y)]">
      <div className="container-page">
        <Reveal>
          <p className="eyebrow">Our brands</p>
          <h2 className="mt-4 max-w-3xl text-4xl md:text-5xl">Three brands. One house of beverages.</h2>
        </Reveal>
        <div className="mt-14 grid gap-6 md:grid-cols-3 md:gap-8">
          {items.map((item, i) => (
            <Reveal key={item.brand.name} delay={i * 70}>
              <Link
                href={item.brand.href}
                className="group block focus-ring overflow-hidden rounded-[1.35rem] border border-ink/8 bg-paper-2 transition duration-500 hover:border-ink/15"
              >
                <div className="relative mx-auto h-72 w-full">
                  <div
                    className="absolute bottom-8 left-1/2 h-5 w-1/3 -translate-x-1/2 rounded-[100%] bg-ink/10 blur-lg"
                    aria-hidden
                  />
                  <Image
                    src={item.image}
                    alt={item.brand.name}
                    fill
                    unoptimized
                    sizes="280px"
                    className="object-contain object-bottom p-8 pb-10 transition duration-500 group-hover:-translate-y-2"
                  />
                </div>
                <div className="border-t border-ink/6 bg-paper px-6 py-6">
                  <p className="text-[0.68rem] tracking-[0.18em] uppercase text-muted">{item.brand.tagline}</p>
                  <h3 className="mt-2 font-serif text-3xl" style={{ color: item.accent }}>
                    {item.brand.name}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-ink-soft">{item.brand.summary}</p>
                  <span className="mt-5 inline-block text-[0.7rem] tracking-[0.16em] uppercase">Explore</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProductMoment() {
  return (
    <section className="bg-paper-2 py-[var(--section-y)]">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <p className="eyebrow">Craft</p>
          <h2 className="mt-4 text-4xl md:text-5xl">Water, presented with quiet confidence.</h2>
          <p className="mt-5 max-w-md text-lg leading-8 text-ink-soft">
            Packaged drinking water refined through careful filtration and hygienic bottling — designed for homes,
            hospitality and everyday refreshment.
          </p>
          <MagneticButton href="/products" variant="pink" className="mt-8">
            View Products
          </MagneticButton>
        </Reveal>
        <Reveal delay={100}>
          <div className="relative mx-auto h-[380px] w-full max-w-md">
            <div
              className="absolute bottom-10 left-1/2 h-8 w-2/5 -translate-x-1/2 rounded-[100%] bg-ink/10 blur-xl"
              aria-hidden
            />
            <div
              className="absolute inset-[20%] rounded-full opacity-30 blur-3xl"
              style={{ background: "var(--bistar)" }}
              aria-hidden
            />
            <Image
              src="/images/products/bistar-premium.png"
              alt="Bistar Drinking Water"
              fill
              unoptimized
              sizes="380px"
              className="object-contain object-bottom drop-shadow-[0_30px_50px_rgba(0,0,0,0.12)]"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const qualityCards = [
  {
    title: "121 Quality Checks",
    desc: "Batch-by-batch laboratory testing for clarity, mineral balance, and safety.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-10 w-10">
        <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 3l7 4v5c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V7l7-4z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "11-Stage Purification Process",
    desc: "Multi-stage filtration, RO, UV, and ozonation for crisp, pure taste.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-10 w-10">
        <path d="M12 2.5C12 2.5 6 9.5 6 14a6 6 0 0 0 12 0c0-4.5-6-11.5-6-11.5z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Zero Discharge Facility",
    desc: "Closed-loop water stewardship engineered for zero liquid waste.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-10 w-10">
        <path d="M3 12a9 9 0 0 1 15.5-6.3L21 8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M21 12a9 9 0 0 1-15.5 6.3L3 16" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Green Manufacturing",
    desc: "Energy-efficient automated bottling lines and recyclable packaging.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-10 w-10">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];


export function QualityStrip() {
  return (
    <section className="relative overflow-hidden bg-[#F8FCFF] py-20 md:py-28">
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-[#45BDF2]/10 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 left-0 h-[450px] w-[450px] rounded-full bg-[#F60293]/10 blur-[100px]" />

      <div className="container-page relative z-10">

        {/* Header */}
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F60293]/20 bg-white px-5 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#F60293]">
              <span className="h-2 w-2 rounded-full bg-[#F60293]" />
              The Bistar Standard
            </span>

            <h2 className="mt-7 text-4xl font-bold leading-[1.08] tracking-tight text-[#171717] md:text-6xl">
              PURE BY NATURE.
              <br />
              <span className="text-[#F60293]">
                PRECISE BY PROCESS.
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-[#687681] md:text-lg">
              Every drop reflects our commitment to careful purification,
              quality-focused production and responsible manufacturing.
            </p>
          </div>
        </Reveal>

        {/* Central bottle visual */}
        <Reveal delay={100}>
          <div className="relative mx-auto mt-10 flex h-[390px] max-w-3xl items-center justify-center md:h-[510px]">

            {/* Decorative rings */}
            <div className="absolute h-[270px] w-[270px] rounded-full border border-[#45BDF2]/30 md:h-[390px] md:w-[390px]" />
            <div className="absolute h-[330px] w-[330px] rounded-full border border-[#F60293]/15 md:h-[470px] md:w-[470px]" />

            {/* Glow */}
            <div className="absolute h-64 w-64 rounded-full bg-[#45BDF2]/20 blur-[75px] md:h-96 md:w-96" />

            {/* Water droplets */}
            <span className="absolute left-[15%] top-[25%] h-4 w-4 rounded-full bg-gradient-to-br from-white to-[#45BDF2] shadow-lg animate-float" />
            <span className="absolute right-[16%] top-[30%] h-6 w-6 rounded-full bg-gradient-to-br from-white to-[#45BDF2] shadow-lg animate-float [animation-delay:1s]" />
            <span className="absolute bottom-[20%] left-[25%] h-3 w-3 rounded-full bg-[#F60293]/60 animate-float [animation-delay:2s]" />
            <span className="absolute bottom-[25%] right-[24%] h-4 w-4 rounded-full bg-[#45BDF2]/70 animate-float [animation-delay:1.5s]" />

            {/* Bottle */}
            <div className="animate-float relative z-10 h-[330px] w-[190px] md:h-[440px] md:w-[250px]">
              <Image
                src="/images/products/bistar-premium.png"
                alt="Bistar Premium Drinking Water Bottle"
                fill
                priority={false}
                unoptimized
                sizes="(max-width: 768px) 190px, 250px"
                className="object-contain drop-shadow-[0_30px_35px_rgba(0,0,0,0.16)]"
              />
            </div>

            {/* Small visual label */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-white/80 bg-white/80 px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#687681] shadow-sm backdrop-blur-md">
              Every Drop Matters
            </div>
          </div>
        </Reveal>

        {/* Quality cards */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {qualityCards.map((card, i) => (
            <Reveal key={card.title} delay={i * 80}>
              <article className="group relative h-full overflow-hidden rounded-3xl border border-[#E5EDF2] bg-white p-7 shadow-[0_10px_35px_rgba(20,50,70,0.04)] transition-all duration-500 hover:-translate-y-2 hover:border-[#F60293]/30 hover:shadow-[0_22px_45px_rgba(246,2,147,0.10)]">

                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#F60293]/5 transition-transform duration-500 group-hover:scale-150" />

                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCE8F3] text-[#F60293] transition-all duration-300 group-hover:bg-[#F60293] group-hover:text-white">                  {card.icon}
                </div>

                <h3 className="relative mt-6 text-xl font-medium leading-snug text-[#171717]">
                  {card.title}
                </h3>

                <p className="relative mt-3 text-sm leading-7 text-[#687681]">
                  {card.desc}
                </p>

                <div className="relative mt-7 h-[2px] w-10 rounded-full bg-[#F60293] transition-all duration-500 group-hover:w-full" />
              </article>
            </Reveal>
          ))}
        </div>

      </div>
    </section>
  );
}


export function FinalCta() {
  return (
    <section className="bg-paper py-[var(--section-y)]">
      <div className="container-page flex flex-col gap-8 border-t border-ink/8 pt-[var(--section-y)] md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Contact</p>
          <h2 className="mt-4 max-w-2xl text-4xl md:text-5xl">Ready to supply your next order?</h2>
          <p className="mt-4 max-w-lg text-ink-soft">
            Speak with Bistar Beverages for retail, wholesale, HORECA and distribution enquiries.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={site.phones[0].href} className="magnetic btn-pink focus-ring">
            {site.phones[0].display}
          </a>
          <MagneticButton href="/contact" variant="dark">
            Contact Us
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}

const clientLogos = [
  { name: "Sayaji Hotels", logo: "/images/clients/Sayaji.png" },
  { name: "Lords Hotels & Resorts", logo: "/images/clients/Lords.png" },
  { name: "The Fern Hotels & Resorts", logo: "/images/clients/The fern.png" },
  { name: "Fortune ITC", logo: "/images/clients/Fortune.png" },
  { name: "Comfort Inn", logo: "/images/clients/Comfort Inn.png" },
  { name: "RPJ Hotel", logo: "/images/clients/Rpj.png" },
  // { name: "Phoenix Resort", logo: "/images/clients/Phoenix.png" },
  { name: "The Grand Thakar", logo: "/images/clients/TGT.png" },
  { name: "Kia Motors", logo: "/images/clients/Kia.png" },
  { name: "Citroën", logo: "/images/clients/Citroen.png" },
  { name: "Toyota", logo: "/images/clients/Toyota.png" },
  { name: "Hyundai", logo: "/images/clients/Hyundai.png" },
  { name: "Honda", logo: "/images/clients/Honda.png" },
  { name: "TVS Motor", logo: "/images/clients/Tvs.png" },
  { name: "IndiGo", logo: "/images/clients/Indigo.png" },
  // { name: "CaratLane", logo: "/images/clients/caratlane.png" },
  // { name: "NMIMS University", logo: "/images/clients/nmims.png" },
  { name: "RK University", logo: "/images/clients/rk-university.png" },
  { name: "Marwadi University", logo: "/images/clients/Marwadi.png" },
  // { name: "Parivar Caterers", logo: "/images/clients/parivar.png" },
  { name: "Radisson", logo: "/images/clients/radisson.png" },
  { name: "Giva", logo: "/images/clients/giva.png" },
];

const clientLogoRows = [
  clientLogos.slice(0, 6),
  clientLogos.slice(6, 12),
  clientLogos.slice(12, 18),
];

export function ClientsStrip() {
  return (
    <section className="overflow-hidden bg-paper-2 py-[var(--section-y)]">
      <div className="container-page">
        <Reveal>
          <p className="eyebrow">Trusted by</p>
          <h2 className="mt-4 max-w-3xl text-4xl md:text-5xl">Valuable clients across hospitality, retail and more.</h2>
          <p className="mt-5 max-w-2xl text-ink-soft">
            A selection of organisations that rely on Bistar Beverages — rotating across hospitality, automotive, aviation, and education.
          </p>
        </Reveal>
      </div>

      <div className="relative mt-14 space-y-5">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-paper-2 to-transparent md:w-36"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-paper-2 to-transparent md:w-36"
          aria-hidden
        />

        {clientLogoRows.map((row, rowIndex) => {
          const isReverse = rowIndex % 2 === 1;
          const items = [...row, ...row];
          return (
            <div key={rowIndex} className="marquee-row flex overflow-hidden py-1">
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
