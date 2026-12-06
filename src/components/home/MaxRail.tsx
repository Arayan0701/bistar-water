"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getProductsByBrand } from "@/data/products";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SectionHeading } from "@/components/ui/Reveal";

gsap.registerPlugin(ScrollTrigger);

export function MaxRail() {
  const root = useRef<HTMLElement>(null);
  const products = getProductsByBrand("max");

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const track = el.querySelector<HTMLElement>(".max-track");
        if (!track) return;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
        gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: el,
            pin: true,
            scrub: 0.55,
            start: "top top",
            end: () => `+=${distance() * 0.9}`,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>(".max-bottle").forEach((bottle, i) => {
          gsap.fromTo(
            bottle,
            { y: i % 2 === 0 ? 40 : -30, rotate: i % 2 === 0 ? -8 : 8 },
            {
              y: i % 2 === 0 ? -24 : 18,
              rotate: i % 2 === 0 ? 6 : -6,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
            }
          );
        });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden bg-[#041110] text-paper">
      <div className="water-caustic opacity-30" aria-hidden />
      <div className="container-page relative z-10 pt-[var(--section-y)]">
        <SectionHeading
          kicker="Max Beverages"
          title="Bold flavour. Premium fizz."
          copy="Discover the bold and refreshing world of Max Beverages with premium sodas, juices, and flavorful drinks"
          light
        />
      </div>
      <div className="max-track relative z-10 mt-12 flex gap-5 overflow-x-auto px-[max(1.25rem,calc((100vw-1180px)/2))] pb-[var(--section-y)] md:w-max md:overflow-visible">
        {products.map((product) => (
          <Link
            key={product.slug}
            href={`/products/${product.slug}`}
            className="group relative w-[78vw] shrink-0 overflow-hidden rounded-[1.6rem] bg-[#0b1f1d] sm:w-[380px] focus-ring"
            data-cursor
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-70 transition duration-500 group-hover:opacity-100"
              style={{
                background: `radial-gradient(circle at 50% 30%, ${product.accent}55, transparent 58%)`,
              }}
            />
            <div className="max-bottle relative h-[420px] will-change-transform">
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="380px"
                className="object-contain p-8 transition duration-700 group-hover:-translate-y-3 group-hover:scale-105"
              />
            </div>
            <div className="relative p-6">
              <h3 className="font-display text-2xl">{product.name}</h3>
              <p className="mt-2 text-sm text-white/70">{product.sizes.join(" · ")}</p>
            </div>
          </Link>
        ))}
      </div>
      <div className="container-page relative z-10 pb-16">
        <MagneticButton href="/products/max" variant="light">
          View Products
        </MagneticButton>
      </div>
    </section>
  );
}
