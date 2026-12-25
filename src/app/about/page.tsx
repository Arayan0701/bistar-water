
import type { Metadata } from "next";
import Image from "next/image";
import {
  aboutPage,
  companyOverview,
  milestones,
  qualityUsps,
  trustedClaims,
} from "@/data/site";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal } from "@/components/ui/Reveal";
import { ScaleCounters } from "@/components/home/ScaleCounters";
import { DistributorNetwork } from "@/components/sections/DistributorNetwork";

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

const productVisuals = [
  {
    name: "Bistar Water",
    subtitle: "Everyday hydration",
    image: "/images/products/bistar-normal.png",
    accent: "var(--bistar)",
  },
  {
    name: "Bistar Pro",
    subtitle: "Pure, elevated",
    image: "/images/products/bistar-premium.png",
    accent: "var(--ink)",
  },
  {
    name: "Rewake",
    subtitle: "Quietly premium",
    image: "/images/products/rewake-hero.png",
    accent: "var(--rewake)",
  },
];

function AboutHero() {
  return (
    <section className="relative isolate min-h-[88svh] overflow-hidden bg-paper text-ink">
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_65%_at_72%_45%,rgba(246,2,147,0.10),transparent_72%)]" />
        <div className="absolute -left-32 -top-28 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(69,189,242,0.10),transparent_70%)] blur-2xl" />
        <div className="absolute -bottom-20 right-0 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(246,2,147,0.08),transparent_70%)] blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-t from-paper-2/80 to-transparent" />
      </div>

      <div className="container-wide relative z-10 grid min-h-[88svh] items-center gap-8 pb-16 pt-32 lg:grid-cols-[1.05fr_0.95fr]">
        <Reveal>
          <div className="max-w-2xl">
            <p className="eyebrow flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F60293]" />
              About Bistar Beverages
            </p>

            <h1 className="mt-6 text-[2.8rem] leading-[1.04] tracking-[-0.035em] sm:text-5xl md:text-6xl lg:text-[4.6rem]">
              More than a drink.
              <span className="block text-[#F60293]">
                A commitment in every drop.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-ink-soft md:text-lg">
              {aboutPage.p1}
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <MagneticButton href="/products" variant="pink">
                Explore Our Products
              </MagneticButton>
              <MagneticButton href="/contact" variant="light">
                Get In Touch
              </MagneticButton>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs font-medium uppercase tracking-[0.18em] text-muted">
              <span>Our Story</span>
              <span className="h-1 w-1 rounded-full bg-[#F60293]" />
              <span>Our Standards</span>
              <span className="h-1 w-1 rounded-full bg-[#F60293]" />
              <span>Our Brands</span>
            </div>
          </div>
        </Reveal>

        {/* Product family visual */}
        <Reveal delay={120}>
          <div className="relative mx-auto flex h-[48vh] w-full max-w-xl items-end justify-center sm:h-[58vh] lg:h-[66vh]">
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F60293]/15 sm:h-[370px] sm:w-[370px]" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#45BDF2]/20 sm:h-[450px] sm:w-[450px]" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#45BDF2]/15 blur-[75px] sm:h-96 sm:w-96" />

            <div className="absolute bottom-[7%] left-1/2 h-8 w-[70%] -translate-x-1/2 rounded-[100%] bg-ink/10 blur-xl" />

            <div className="animate-float relative z-10 h-[90%] w-full">
              <Image
                src="/images/products/bistar-premium.png"
                alt="Bistar premium drinking water"
                fill
                priority
                unoptimized
                sizes="(max-width: 1024px) 80vw, 500px"
                className="object-contain object-bottom drop-shadow-[0_30px_45px_rgba(0,0,0,0.14)]"
              />
            </div>

            <div className="absolute bottom-2 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/80 bg-white/75 px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-soft shadow-sm backdrop-blur-md">
              A Bistar Beverage Experience
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function CompanyStory() {
  return (
    <section className="relative overflow-hidden border-y border-ink/8 bg-paper-2 py-[var(--section-y)]">
      <div className="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-[#F60293]/[0.06] blur-[90px]" />

      <div className="container-page relative z-10">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Reveal>
            <p className="eyebrow">Who We Are</p>
            <h2 className="mt-5 text-4xl leading-tight tracking-tight md:text-5xl">
              {companyOverview.headline}
            </h2>
          </Reveal>

          <Reveal delay={100}>
            <div className="space-y-6 text-base leading-8 text-ink-soft md:text-lg">
              <p>{aboutPage.p2}</p>
              <p>{companyOverview.location}</p>
              <p>{companyOverview.range}</p>
            </div>

            <div className="mt-9 border-l-2 border-[#F60293] pl-6">
              <p className="text-xl leading-8 text-ink md:text-2xl">
                {companyOverview.close}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function QualitySection() {
  return (
    <section className="relative overflow-hidden bg-[#F8FCFF] py-20 md:py-28">
      <div className="pointer-events-none absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-[#45BDF2]/10 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 left-0 h-[450px] w-[450px] rounded-full bg-[#F60293]/10 blur-[100px]" />

      <div className="container-page relative z-10">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F60293]/20 bg-white px-5 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#F60293]">
              <span className="h-2 w-2 rounded-full bg-[#F60293]" />
              The Bistar Standard
            </span>

            <h2 className="mt-7 text-4xl font-bold leading-[1.08] tracking-tight text-[#171717] md:text-6xl">
              QUALITY IS NOT
              <br />
              <span className="text-[#F60293]">AN AFTERTHOUGHT.</span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-[#687681] md:text-lg">
              {companyOverview.quality}
            </p>
          </div>
        </Reveal>

        {/* Decorative quality visual */}
        <Reveal delay={100}>
          <div className="relative mx-auto mt-10 flex h-[300px] max-w-3xl items-center justify-center md:h-[390px]">
            <div className="absolute h-[230px] w-[230px] rounded-full border border-[#45BDF2]/30 md:h-[310px] md:w-[310px]" />
            <div className="absolute h-[280px] w-[280px] rounded-full border border-[#F60293]/15 md:h-[370px] md:w-[370px]" />
            <div className="absolute h-52 w-52 rounded-full bg-[#45BDF2]/15 blur-[70px] md:h-72 md:w-72" />

            <div className="animate-float relative z-10 h-[270px] w-[155px] md:h-[340px] md:w-[200px]">
              <Image
                src="/images/products/bistar-premium.png"
                alt="Bistar premium water bottle"
                fill
                unoptimized
                sizes="200px"
                className="object-contain drop-shadow-[0_25px_35px_rgba(0,0,0,0.14)]"
              />
            </div>

            <span className="absolute left-[16%] top-[25%] h-3 w-3 animate-float rounded-full bg-gradient-to-br from-white to-[#45BDF2] shadow-lg" />
            <span className="absolute right-[17%] top-[30%] h-5 w-5 animate-float rounded-full bg-gradient-to-br from-white to-[#45BDF2] shadow-lg [animation-delay:1s]" />
            <span className="absolute bottom-[18%] left-[25%] h-3 w-3 animate-float rounded-full bg-[#F60293]/60 [animation-delay:2s]" />
            <span className="absolute bottom-[20%] right-[24%] h-4 w-4 animate-float rounded-full bg-[#45BDF2]/70 [animation-delay:1.5s]" />
          </div>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trustedClaims.map((item, i) => (
            <Reveal key={item.title} delay={i * 70}>
              <article className="group relative h-full overflow-hidden rounded-3xl border border-[#E5EDF2] bg-white p-7 shadow-[0_10px_35px_rgba(20,50,70,0.04)] transition-all duration-500 hover:-translate-y-2 hover:border-[#F60293]/30 hover:shadow-[0_22px_45px_rgba(246,2,147,0.10)]">
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#F60293]/5 transition-transform duration-500 group-hover:scale-150" />

                <h3 className="relative text-xl font-semibold leading-snug text-[#171717]">
                  {item.title}
                </h3>

                <p className="relative mt-4 text-sm leading-7 text-[#687681]">
                  {item.copy}
                </p>

                <div className="relative mt-7 h-[2px] w-10 rounded-full bg-[#F60293] transition-all duration-500 group-hover:w-full" />
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {qualityUsps.map((usp, i) => (
            <Reveal key={usp} delay={i * 60}>
              <div className="flex h-full items-center gap-3 rounded-2xl border border-[#E5EDF2] bg-white/80 px-5 py-5 transition hover:border-[#F60293]/30">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FCE8F3] text-[#F60293]">
                  ✓
                </span>
                <h3 className="text-sm font-semibold leading-6 text-[#171717]">
                  {usp}
                </h3>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}


function MilestonesSection() {
  return (
    <section className="relative overflow-hidden bg-paper py-[var(--section-y)]">
      <div className="container-page">
        <Reveal>
          <p className="eyebrow">Our Journey</p>
          <h2 className="mt-4 max-w-3xl text-4xl md:text-5xl">
            Built with purpose. Growing with trust.
          </h2>
        </Reveal>

        <div className="mt-16 overflow-x-auto pb-5">
          <div className="relative min-w-[900px]">
            {/* Journey connecting line */}
            <div className="absolute left-[10%] right-[10%] top-[19px] h-px bg-ink/15" />
            <div className="absolute left-[10%] right-[10%] top-[19px] h-px bg-gradient-to-r from-[#F60293]/30 via-[#F60293] to-[#F60293]/30" />

            <div className="grid grid-cols-5 gap-7">
              {milestones.slice(0, 5).map((item, i) => (
                <Reveal key={item.year} delay={i * 100}>
                  <article className="group relative">
                    {/* Timeline marker */}
                    <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#F60293]/40 bg-paper transition-all duration-300 group-hover:scale-110 group-hover:bg-[#F60293]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#F60293] transition-colors duration-300 group-hover:bg-white" />
                    </div>

                    {/* Year */}
                    <p className="mt-7 font-serif text-4xl text-[#F60293] transition-transform duration-300 group-hover:-translate-y-1 md:text-5xl">
                      {item.year}
                    </p>

                    {/* Accent */}
                    <div className="mt-5 h-[2px] w-9 bg-[#F60293]/50 transition-all duration-300 group-hover:w-16 group-hover:bg-[#F60293]" />

                    {/* Description */}
                    <p className="mt-5 max-w-[220px] text-sm leading-7 text-ink-soft md:text-base">
                      {item.copy}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <span className="h-1.5 w-1.5 rounded-full bg-[#F60293]" />
          <p className="text-[10px] uppercase tracking-[0.22em] text-ink-soft">
            The Bistar Journey Continues
          </p>
        </div>
      </div>
    </section>
  );
}


// function RewakeSection() {
//   return (
//     <section className="relative overflow-hidden border-y border-ink/8 bg-paper-2 py-[var(--section-y)]">
//       <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
//         <Reveal>
//           <p className="eyebrow">A Premium Expression</p>
//           <h2 className="mt-5 text-4xl leading-tight md:text-5xl">
//             {aboutPage.rewakeTitle}
//           </h2>

//           <div className="mt-9 space-y-7">
//             {aboutPage.rewakeFeatures.map((feature, i) => (
//               <article key={feature.title} className="flex gap-5">
//                 <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F60293]/20 bg-white text-sm font-semibold text-[#F60293]">
//                   0{i + 1}
//                 </span>
//                 <div>
//                   <h3 className="font-display text-xl md:text-2xl">
//                     {feature.title}
//                   </h3>
//                   <p className="mt-2 max-w-md leading-7 text-ink-soft">
//                     {feature.copy}
//                   </p>
//                 </div>
//               </article>
//             ))}
//           </div>

//           <MagneticButton href="/products/rewake" variant="rewake" className="mt-9">
//             Discover Rewake
//           </MagneticButton>
//         </Reveal>

//         <Reveal delay={120}>
//           <div className="relative mx-auto w-full max-w-xl">
//             <div className="absolute inset-[12%] rounded-full bg-[#F60293]/10 blur-[75px]" />
//             <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white/50 p-4 shadow-[0_25px_70px_rgba(17,17,17,0.08)]">
//               <Image
//                 src="/images/brand/rewake-lifestyle.png"
//                 alt="Rewake premium drinking water lifestyle"
//                 width={1200}
//                 height={1000}
//                 unoptimized
//                 className="relative z-10 h-auto w-full rounded-[1.5rem] object-cover"
//               />
//             </div>
//             <div className="absolute -bottom-5 -left-4 rounded-full border border-white/80 bg-white/85 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-soft shadow-lg backdrop-blur-md">
//               Rewake · Premium Water
//             </div>
//           </div>
//         </Reveal>
//       </div>
//     </section>
//   );
// }

function BrandFamilySection() {
  return (
    <section className="bg-paper py-[var(--section-y)]">
      <div className="container-page">
        <Reveal>
          <p className="eyebrow">Our Brand Family</p>
          <h2 className="mt-4 max-w-3xl text-4xl md:text-5xl">
            Different experiences. One beverage house.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-ink-soft md:text-lg">
            Explore the beverage brands that make up the Bistar family.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-3 md:gap-8">
          {productVisuals.map((item, i) => (
            <Reveal key={item.name} delay={i * 80}>
              <article className="group h-full overflow-hidden rounded-[1.5rem] border border-ink/8 bg-paper-2 transition duration-500 hover:-translate-y-2 hover:border-[#F60293]/25 hover:shadow-[0_22px_50px_rgba(17,17,17,0.08)]">
                <div className="relative flex h-[330px] items-end justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,rgba(246,2,147,0.08),transparent_70%)]" />
                  <div className="absolute bottom-8 left-1/2 h-5 w-1/3 -translate-x-1/2 rounded-[100%] bg-ink/10 blur-lg" />
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 90vw, 360px"
                    className="object-contain object-bottom p-8 pb-6 transition duration-700 group-hover:-translate-y-3"
                  />
                </div>

                <div className="border-t border-ink/6 bg-white px-6 py-7">
                  <p className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-muted">
                    {item.subtitle}
                  </p>
                  <h3
                    className="mt-2 font-serif text-3xl"
                    style={{ color: item.accent }}
                  >
                    {item.name}
                  </h3>
                  <div className="mt-5 h-[2px] w-10 rounded-full bg-[#F60293] transition-all duration-500 group-hover:w-full" />
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <div className="mt-10 flex justify-center">
            <MagneticButton href="/products" variant="pink">
              Explore All Products
            </MagneticButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ClientsStrip() {
  return (
    <section className="overflow-hidden bg-paper-2 py-[var(--section-y)]">
      <div className="container-page">
        <Reveal>
          <p className="eyebrow">Trusted By</p>
          <h2 className="mt-4 max-w-3xl text-4xl md:text-5xl">
            Valuable relationships. Lasting trust.
          </h2>
          <p className="mt-5 max-w-2xl leading-8 text-ink-soft">
            A selection of organisations that rely on Bistar Beverages —
            across hospitality, automotive, aviation and education.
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
                        sizes="208px"
                        className="object-contain"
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

function FinalCta() {
  return (
    <section className="bg-paper py-[var(--section-y)]">
      <div className="container-page">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-[#171717] px-7 py-12 text-white md:px-14 md:py-16">
            <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-[#F60293]/25 blur-[90px]" />
            <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-[#45BDF2]/15 blur-[90px]" />

            <div className="relative z-10 flex flex-col gap-9 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F60293]">
                  Let's Connect
                </p>
                <h2 className="mt-5 max-w-2xl text-4xl leading-tight md:text-5xl">
                  Let’s create something refreshing together.
                </h2>
                <p className="mt-5 max-w-lg leading-8 text-white/65">
                  Speak with Bistar Beverages for retail, wholesale, HORECA
                  and distribution enquiries.
                </p>
              </div>

              <MagneticButton href="/contact" variant="pink">
                Contact Bistar
              </MagneticButton>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <main>
      <AboutHero />
      <CompanyStory />
      <QualitySection />
      <MilestonesSection />
      <ScaleCounters />
      <DistributorNetwork />
      {/* <RewakeSection /> */}
      <BrandFamilySection />
      <ClientsStrip />
      {/* <FinalCta /> */}
    </main>
  );
}
