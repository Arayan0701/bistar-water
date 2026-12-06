"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { delivery, exportBlock, rewakeBrand, rewakeHome, whyBistar, companyOverview, site } from "@/data/site";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { ContactForm } from "@/components/ui/ContactForm";
import { BrandMark } from "@/components/ui/BrandMark";

gsap.registerPlugin(ScrollTrigger);

const journey = [
  { title: "Maximum Purity", copy: "Pure, clean water refined for clarity and freshness in every sip." },
  { title: "Chlorine Free", copy: "Free from chlorine and chemicals for a smooth, natural taste." },
  { title: "5 Steps Filtration", copy: "Advanced multi-step filtration ensuring safe, clean, great-tasting water." },
  { title: "Healthy Composition", copy: "Balanced minerals for safe and healthy hydration." },
  { title: "Quality Packaging", copy: "Hygienically packed for consistent quality in every bottle." },
];

export function QualityJourney() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.to(".journey-bottle", {
        y: 48,
        rotate: 7,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden bg-[#111111] text-paper">
      <div className="water-caustic opacity-25" aria-hidden />
      <div className="container-page relative grid gap-12 py-[var(--section-y)] lg:grid-cols-[0.9fr_1.1fr] lg:py-0">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:items-center">
          <div>
            <p className="eyebrow text-paper/50">Quality story</p>
            <h2 className="mt-4 max-w-lg text-4xl md:text-6xl">Water, refined through care.</h2>
            <div className="journey-bottle relative mx-auto mt-10 h-[46vh] w-full max-w-sm will-change-transform">
              <Image src="/images/products/bistar-1l.png" alt="Bistar Water" fill className="object-contain" sizes="380px" />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-20 py-6 lg:py-32">
          {journey.map((step, i) => (
            <article key={step.title} className="max-w-xl">
              <span className="text-bistar">0{i + 1}</span>
              <h3 className="mt-3 font-serif text-4xl">{step.title}</h3>
              <p className="mt-4 text-lg leading-8 text-white/75">{step.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function RewakeSpotlight() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            pin: true,
            scrub: 0.8,
            start: "top top",
            end: "+=180%",
            invalidateOnRefresh: true,
          },
        });
        tl.fromTo(
          ".rewake-bottle",
          { y: 70, rotate: -10, scale: 0.94, filter: "blur(8px)" },
          { y: -16, rotate: 10, scale: 1.05, filter: "blur(0px)", ease: "none" },
          0
        )
          .fromTo(".rewake-feature", { opacity: 0.35, y: 20 }, { opacity: 1, y: 0, stagger: 0.08, ease: "none" }, 0.12)
          .fromTo(".rewake-chip", { opacity: 0.4, y: 10 }, { opacity: 1, y: 0, stagger: 0.04, ease: "none" }, 0.28);
      });
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.to(".rewake-bottle", {
          y: -16,
          rotate: 8,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom top", scrub: true },
        });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden bg-[#0f1411] text-paper">
      <div className="water-caustic opacity-20" aria-hidden />
      <div className="container-page relative grid min-h-[100svh] items-center gap-10 py-[var(--section-y)] lg:grid-cols-[0.9fr_1.1fr_0.9fr]">
        <div className="rewake-copy lg:self-center">
          <BrandMark src="/images/logos/rewake.png" alt="Rewake" plate="light" width={200} height={56} />
          <p className="eyebrow mt-8 text-paper/55">{rewakeHome.kicker}</p>
          <h2 className="mt-4 text-4xl md:text-6xl">{rewakeHome.title}</h2>
          <p className="mt-5 text-xl text-rewake">{rewakeBrand.tagline}</p>
          <p className="mt-4 max-w-md text-white/75">{rewakeBrand.narrative}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {rewakeBrand.uses.slice(0, 4).map((use) => (
              <span key={use} className="rewake-chip rounded-full border border-white/20 px-3 py-1.5 text-xs text-white/80">
                {use}
              </span>
            ))}
          </div>
          <MagneticButton href="/products/rewake" variant="light" className="mt-8">
            View Products
          </MagneticButton>
        </div>

        <div className="rewake-bottle relative mx-auto h-[48vh] w-full max-w-md will-change-transform lg:h-[62vh]">
          <div className="absolute inset-[12%] rounded-full bg-rewake/20 blur-3xl" aria-hidden />
          <Image
            src="/images/products/rewake-hero.png"
            alt="Rewake Premium Drinking Water"
            fill
            sizes="(max-width: 1024px) 80vw, 420px"
            className="object-contain drop-shadow-[0_30px_70px_rgba(0,0,0,0.55)]"
          />
        </div>

        <ul className="space-y-8">
          {rewakeHome.features.map((f) => (
            <li key={f.title} className="rewake-feature">
              <h3 className="font-display text-xl">{f.title}</h3>
              <p className="mt-2 text-white/70">{f.copy}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function DeliveryAndWhy() {
  return (
    <>
      <section className="bg-paper py-[var(--section-y)]">
        <div className="container-page">
          <SectionHeading kicker={delivery.kicker} title={delivery.title} copy={delivery.copy} />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {delivery.steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 90}>
                <article className="rounded-[1.5rem] border border-ink/8 bg-foam p-8">
                  <span className="font-serif text-5xl text-bistar/50">0{i + 1}</span>
                  <h3 className="mt-6 font-display text-2xl">{step.title}</h3>
                  <p className="mt-3 text-ink-soft">{step.copy}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-paper-2 py-[var(--section-y)]">
        <div className="container-page">
          <SectionHeading kicker={whyBistar.kicker} title={whyBistar.title} copy={whyBistar.copy} />
          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {whyBistar.items.map((item) => (
              <article key={item.title} className="rounded-3xl bg-paper p-6">
                <h3 className="font-display text-lg">{item.title}</h3>
                <p className="mt-2 text-ink-soft">{item.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function ExportCta() {
  return (
    <section className="relative overflow-hidden bg-bistar py-[var(--section-y)] text-paper">
      <div className="container-page relative z-10">
        <p className="eyebrow text-paper/80">{exportBlock.badge}</p>
        <h2 className="mt-4 max-w-4xl text-4xl md:text-6xl">{exportBlock.title}</h2>
        <p className="mt-6 max-w-2xl text-lg text-paper/90">{exportBlock.copy}</p>
        <p className="mt-8 font-serif text-7xl md:text-8xl">100%</p>
        <p className="tracking-[0.3em] uppercase">PURE</p>
        <h3 className="mt-12 max-w-3xl text-3xl md:text-4xl">{exportBlock.ctaTitle}</h3>
        <p className="mt-4 max-w-2xl text-paper/90">{exportBlock.ctaCopy}</p>
        <ul className="mt-6 flex flex-wrap gap-6">
          {exportBlock.uses.map((use) => (
            <li key={use}>{use}</li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <a href={site.phones[1].href} className="magnetic btn-dark focus-ring">
            {site.phones[1].display}
          </a>
          <MagneticButton href="/contact" variant="light">
            Contact Us
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}

export function HomeQuote() {
  return (
    <section className="bg-paper py-[var(--section-y)]">
      <div className="container-page grid items-start gap-16 lg:grid-cols-2">
        <ContactForm />
        <div>
          <p className="eyebrow">Bistar Beverages</p>
          <h2 className="mt-4 text-4xl md:text-5xl">{companyOverview.headline}</h2>
          <div className="mt-8 space-y-4 text-lg leading-8 text-ink-soft">
            <p>{companyOverview.location}</p>
            <p>{companyOverview.range}</p>
            <p>{companyOverview.quality}</p>
            <p className="text-ink">{companyOverview.close}</p>
          </div>
          <div className="relative mt-10 h-[320px]">
            <Image
              src="/images/products/bistar-premium.png"
              alt="Bistar Drinking Water"
              fill
              className="object-contain"
              sizes="500px"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
