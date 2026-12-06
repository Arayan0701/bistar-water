import type { Metadata } from "next";
import Image from "next/image";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { MagneticButton } from "@/components/ui/MagneticButton";

export const metadata: Metadata = {
  title: "Our Team",
  description:
    "Meet the leadership behind Bistar Beverages Pvt. Ltd. — driving purity, design, finance, marketing, and operations.",
};

const leadership = [
  {
    role: "Founder & Owner",
    name: "Jagat Mataria",
    image: "/images/team/owner.png",
    initials: "OW",
    accent: "var(--bistar)",
    bio: "Guiding Bistar Beverages Pvt. Ltd. with a long-term vision for uncompromising water purity, ethical distribution, and household trust across Gujarat and beyond.",
    focus: ["Vision & Strategy", "Quality Standards", "Brand Legacy"],
  }
  // {
  //   role: "Chief Executive Officer",
  //   name: "Chief Executive Officer (CEO)",
  //   image: "/images/team/ceo.jpg",
  //   initials: "CE",
  //   accent: "var(--rewake)",
  //   bio: "Leading company-wide growth, plant expansion, and strategic partnerships across 25,000+ retail counters, 250+ distributors, and 150+ HORECA clients.",
  //   focus: ["Business Growth", "Plant Operations", "Key Partnerships"],
  // },
];

// const departments = [
//   {
//     role: "Marketing Head",
//     name: "Head of Marketing",
//     image: "/images/team/marketing.jpg",
//     initials: "MH",
//     department: "Brand & Growth",
//     bio: "Shapes Bistar and Rewake brand positioning, campaigns, and HORECA visibility across digital and retail touchpoints.",
//   },
//   {
//     role: "Accountant",
//     name: "Head of Accounts & Finance",
//     image: "/images/team/accountant.jpg",
//     initials: "AC",
//     department: "Finance & Compliance",
//     bio: "Oversees financial governance, distributor billing, GST compliance, and transparent operational reporting.",
//   },
//   {
//     role: "Designer",
//     name: "Lead Brand & Packaging Designer",
//     image: "/images/team/designer.jpg",
//     initials: "DS",
//     department: "Design & Identity",
//     bio: "Crafts the visual language, bottle aesthetics, packaging systems, and luxury digital experience.",
//   },
//   {
//     role: "Quality & Lab Head",
//     name: "Quality Assurance Lead",
//     image: "/images/team/quality.jpg",
//     initials: "QA",
//     department: "Filtration & Testing",
//     bio: "Monitors 10-stage purification, BIS & FSSAI compliance, and batch-by-batch mineral balance testing.",
//   },
//   {
//     role: "Operations Head",
//     name: "Plant & Logistics Manager",
//     image: "/images/team/operations.jpg",
//     initials: "OP",
//     department: "Production & Supply",
//     bio: "Manages 650,000+ daily bottle capacity, automated bottling lines, and timely statewide dispatch.",
//   },
//   {
//     role: "Sales Head",
//     name: "Distribution & Sales Lead",
//     image: "/images/team/sales.jpg",
//     initials: "SL",
//     department: "Retail & HORECA",
//     bio: "Supports our 250+ distributor network and expands institutional, hospitality, and retail presence.",
//   },
// ];

export default function TeamPage() {
  return (
    <div className="bg-paper text-ink">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-ink/8 bg-paper-2 pt-36 pb-20 md:pt-44 md:pb-24">
        <div
          className="pointer-events-none absolute -top-24 right-0 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--bistar)_10%,transparent),transparent_70%)] blur-2xl"
          aria-hidden
        />
        <div className="container-page relative z-10">
          <Reveal>
            <p className="eyebrow">Our Team</p>
            <h1 className="mt-5 max-w-4xl text-5xl leading-[1.03] tracking-[-0.03em] md:text-6xl lg:text-7xl">
              The people behind every pure drop.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-ink-soft md:text-xl">
              From executive leadership to marketing, finance, design, and quality assurance — meet the dedicated team powering Bistar Beverages Pvt. Ltd.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Executive Leadership */}
      <section className="container-page py-[var(--section-y)]">
        <SectionHeading
          kicker="Leadership"
          title="Owner & Executive Direction."
          copy="26+ years of industry experience anchored by hands-on leadership and clear accountability."
        />

        <div className={leadership.length === 1 ? "mt-14" : "mt-14 grid gap-8 md:grid-cols-2"}>
          {leadership.map((person, i) => (
            <Reveal key={person.role} delay={i * 90}>
              <article
                className={
                  leadership.length === 1
                    ? "group relative overflow-hidden rounded-[1.8rem] border border-ink/10 bg-paper-2 p-8 transition duration-500 hover:border-ink/20 hover:shadow-[0_24px_60px_rgba(17,17,17,0.06)] md:grid md:grid-cols-[260px_1fr] md:items-center md:gap-10 md:p-12"
                    : "group relative overflow-hidden rounded-[1.6rem] border border-ink/10 bg-paper-2 p-8 transition duration-500 hover:-translate-y-1 hover:border-ink/20 hover:shadow-[0_24px_60px_rgba(17,17,17,0.06)] md:p-10"
                }
              >
                <div
                  className={
                    leadership.length === 1
                      ? "relative h-64 w-full shrink-0 overflow-hidden rounded-2xl border-2 bg-paper shadow-md transition duration-500 group-hover:scale-[1.02] md:h-72"
                      : "relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border-2 bg-paper shadow-md transition duration-500 group-hover:scale-105"
                  }
                  style={{ borderColor: `color-mix(in srgb, ${person.accent} 35%, transparent)` }}
                >
                  <Image
                    src={person.image}
                    alt={person.name}
                    fill
                    unoptimized
                    className="object-cover object-top"
                    sizes={leadership.length === 1 ? "(max-width: 768px) 100vw, 260px" : "112px"}
                  />
                </div>

                <div className={leadership.length === 1 ? "mt-6 md:mt-0" : "mt-7"}>
                  <span
                    className="inline-block rounded-full px-3.5 py-1 text-[0.7rem] font-medium tracking-[0.18em] uppercase"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${person.accent} 10%, transparent)`,
                      color: person.accent,
                    }}
                  >
                    {person.role}
                  </span>

                  <h3 className="mt-5 font-serif text-3xl tracking-[-0.02em] text-ink md:text-4xl">
                    {person.name}
                  </h3>
                  <p className="mt-4 max-w-2xl text-base leading-7 text-ink-soft md:text-lg">
                    {person.bio}
                  </p>

                  <div className="mt-7 flex flex-wrap gap-2.5">
                    {person.focus.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-ink/10 bg-paper px-4 py-1.5 text-xs font-medium text-ink-soft"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Department Heads
      <section className="border-y border-ink/8 bg-paper-2 py-[var(--section-y)]">
        <div className="container-page">
          <SectionHeading
            kicker="Core Departments"
            title="Marketing, Accounts, Design & Operations."
            copy="Specialized leads keeping every bottle, brand touchpoint, and financial process running seamlessly."
          />

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((member, i) => (
              <Reveal key={member.role} delay={(i % 3) * 80}>
                <article className="group flex h-full flex-col justify-between rounded-[1.4rem] border border-ink/8 bg-paper p-7 transition duration-500 hover:-translate-y-1 hover:border-ink/18 hover:shadow-[0_18px_45px_rgba(17,17,17,0.05)]">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-ink/10 bg-paper-2 transition duration-300 group-hover:scale-105">
                        <Image
                          src={member.image}
                          alt={member.name}
                          fill
                          unoptimized
                          className="object-cover"
                          sizes="64px"
                        />
                      </div>
                      <span className="text-[0.68rem] font-medium tracking-[0.18em] uppercase text-muted">
                        {member.department}
                      </span>
                    </div>

                    <p className="mt-6 text-xs font-medium tracking-[0.16em] uppercase text-bistar">
                      {member.role}
                    </p>
                    <h3 className="mt-1.5 font-serif text-2xl tracking-[-0.02em] text-ink">
                      {member.name}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-ink-soft">{member.bio}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section> */}

      {/* CTA */}
      < section className="container-page py-[var(--section-y)]" >
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-8 rounded-[1.6rem] border border-ink/10 bg-paper-2 p-8 md:flex-row md:items-center md:p-12">
            <div>
              <p className="eyebrow">Work With Us</p>
              <h2 className="mt-3 text-3xl md:text-4xl">Interested in joining our team?</h2>
              <p className="mt-3 max-w-xl text-ink-soft">
                Reach out to our head office in Rajkot for distribution, HORECA supply, or career enquiries.
              </p>
            </div>
            <MagneticButton href="/contact" variant="pink">
              Contact Us
            </MagneticButton>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
