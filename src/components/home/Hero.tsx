"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { homeHero } from "@/data/site";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { cn } from "@/lib/cn";

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [entering, setEntering] = useState(true);
  const slide = homeHero[active];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((v) => (v + 1) % homeHero.length), 9000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    el.style.setProperty("--hero-accent", slide.accent);
    setEntering(false);
    const id = window.requestAnimationFrame(() => setEntering(true));
    return () => window.cancelAnimationFrame(id);
  }, [slide.accent, slide.brand]);

  return (
    <section
      ref={root}
      className="relative min-h-[100svh] overflow-hidden bg-paper text-ink"
    >
      {/* Shared studio stage — consistent for all brands */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="animate-pulse-glow absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_72%_46%,color-mix(in_srgb,var(--hero-accent,#d80880)_16%,transparent),transparent_72%)] transition-[background] duration-700" />
        <div className="absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--hero-accent,#d80880)_8%,transparent),transparent_70%)] blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-paper-2 via-paper-2/40 to-transparent" />
        <div className="absolute bottom-[16%] left-1/2 h-px w-[min(76%,820px)] -translate-x-1/2 bg-gradient-to-r from-transparent via-ink/12 to-transparent" />
      </div>

      <div className="container-wide relative z-10 grid min-h-[100svh] items-center gap-10 pt-28 pb-16 lg:grid-cols-[1fr_1fr]">
        <div
          key={`copy-${slide.brand}`}
          className={cn(
            "max-w-xl transition duration-500",
            entering ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
          )}
        >
          <p className="eyebrow">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full bg-[color:var(--hero-accent,#d80880)] transition-colors duration-500"
              aria-hidden
            />
            {slide.kicker}
          </p>
          <h1 className="mt-5 text-[2.85rem] leading-[1.02] tracking-[-0.03em] sm:text-5xl md:text-6xl lg:text-[4.65rem] xl:text-[5.2rem]">
            {slide.brand === "rewake" ? (
              <>
                <span className="text-rewake">Rewake</span>
                <span> — quietly premium.</span>
              </>
            ) : slide.brand === "bistar pro" ? (
              <>
                Bistar Pro — <span className="text-ink-soft">pure, elevated.</span>
              </>
            ) : (
              slide.title
            )}
          </h1>
          <p className="mt-6 max-w-lg text-base leading-8 text-ink-soft md:text-[1.15rem] md:leading-8">{slide.copy}</p>
          <div className="mt-9 flex flex-wrap gap-3.5">
            <MagneticButton
              href={slide.href}
              variant={slide.brand === "rewake" ? "rewake" : slide.brand === "bistar pro" ? "dark" : "pink"}
            >
              {slide.cta}
            </MagneticButton>
            <MagneticButton href="/contact" variant="light">
              Enquire
            </MagneticButton>
          </div>
          <div className="mt-12 flex gap-8 text-xs font-medium tracking-[0.22em] uppercase text-muted">
            {homeHero.map((item, i) => (
              <button
                key={item.brand}
                type="button"
                onClick={() => setActive(i)}
                className={cn(
                  "focus-ring border-b-2 border-transparent pb-1.5 transition",
                  i === active && "text-ink",
                  i === active && "border-[color:var(--hero-accent,#d80880)]"
                )}
              >
                {item.brand}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mx-auto flex h-[52vh] w-full max-w-xl items-end justify-center lg:h-[66vh]">
          {/* Subtle luxury water-ripple rings */}
          <div
            className="animate-ripple pointer-events-none absolute top-1/2 left-1/2 h-[320px] w-[320px] rounded-full border border-[color:var(--hero-accent,#d80880)]/20 lg:h-[420px] lg:w-[420px]"
            aria-hidden
          />
          <div
            className="animate-ripple pointer-events-none absolute top-1/2 left-1/2 h-[320px] w-[320px] rounded-full border border-[color:var(--hero-accent,#d80880)]/15 [animation-delay:2.7s] lg:h-[420px] lg:w-[420px]"
            aria-hidden
          />
          {slide.products.length === 1 ? (
            <div
              key={slide.products[0]}
              className={cn(
                "animate-float relative h-full w-full max-w-[400px] transition duration-500",
                entering ? "translate-y-0 scale-100 opacity-100" : "translate-y-6 scale-[0.97] opacity-0"
              )}
            >
              <div
                className="absolute bottom-[6%] left-1/2 h-9 w-[58%] -translate-x-1/2 rounded-[100%] bg-ink/12 blur-xl"
                aria-hidden
              />
              <Image
                src={slide.products[0]}
                alt={slide.title}
                fill
                priority
                unoptimized
                sizes="(max-width: 1024px) 70vw, 400px"
                className="object-contain object-bottom drop-shadow-[0_32px_48px_rgba(0,0,0,0.14)]"
              />
            </div>
          ) : (
            <div
              key={`family-${slide.brand}`}
              className={cn(
                "grid h-full w-full grid-cols-4 items-end gap-2 px-1 transition duration-500 sm:gap-3",
                entering ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              )}
            >
              {slide.products.map((src, i) => (
                <div
                  key={src}
                  className={cn("relative w-full", i === 1 || i === 2 ? "h-[100%]" : "h-[82%]")}
                  style={{ transitionDelay: `${i * 40}ms` }}
                >
                  <div
                    className="absolute bottom-[4%] left-1/2 h-4 w-[60%] -translate-x-1/2 rounded-[100%] bg-ink/10 blur-md"
                    aria-hidden
                  />
                  <Image
                    src={src}
                    alt=""
                    fill
                    unoptimized
                    sizes="140px"
                    className="object-contain object-bottom drop-shadow-[0_18px_28px_rgba(0,0,0,0.1)]"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
