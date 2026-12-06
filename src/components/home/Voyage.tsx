"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MagneticButton } from "@/components/ui/MagneticButton";

gsap.registerPlugin(ScrollTrigger);

const scenes = [
  {
    brand: "Bistar",
    tag: "Packaged drinking water",
    copy: "Purity, filtration and everyday hydration — crafted in Gujarat.",
    href: "/products/bistar",
    bottle: "/images/products/bistar-premium.png",
    tone: "#111111",
    accent: "#d80880",
  },
  {
    brand: "Rewake",
    tag: "Premium drinking water",
    copy: "A quieter luxury for hospitality, boardrooms and considered tables.",
    href: "/products/rewake",
    bottle: "/images/products/rewake-hero.png",
    tone: "#0f1411",
    accent: "#00a858",
  },
  {
    brand: "Max",
    tag: "Soft drinks & juices",
    copy: "Flavour, fizz and colour — sodas and juices with a premium finish.",
    href: "/products/max",
    bottle: "/images/products/poppy-orange.png",
    tone: "#111111",
    accent: "#ffffff",
  },
];

function SceneCopy({ scene }: { scene: (typeof scenes)[number] }) {
  return (
    <>
      <p className="eyebrow text-white/60">{scene.tag}</p>
      <h2 className="mt-4 text-5xl md:text-7xl" style={{ color: scene.accent }}>
        {scene.brand}
      </h2>
      <p className="mt-5 max-w-md text-lg leading-8 text-white/80">{scene.copy}</p>
      <MagneticButton href={scene.href} variant="light" className="mt-8">
        Enter {scene.brand}
      </MagneticButton>
    </>
  );
}

export function BrandVoyage() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            pin: true,
            scrub: 0.7,
            start: "top top",
            end: "+=280%",
            invalidateOnRefresh: true,
          },
        });

        tl.to(".voyage-world", { xPercent: -66.666, duration: 1, ease: "none" }, 0)
          .to(".voyage-stage", { rotate: 18, y: -28, scale: 1.08, duration: 1, ease: "none" }, 0)
          .to(".voyage-img-0", { opacity: 0, filter: "blur(10px)", duration: 0.2, ease: "none" }, 0.18)
          .fromTo(
            ".voyage-img-1",
            { opacity: 0, filter: "blur(12px)" },
            { opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "none" },
            0.18
          )
          .to(".voyage-img-1", { opacity: 0, filter: "blur(10px)", duration: 0.2, ease: "none" }, 0.58)
          .fromTo(
            ".voyage-img-2",
            { opacity: 0, filter: "blur(12px)" },
            { opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "none" },
            0.58
          )
          .fromTo(".voyage-copy-0", { opacity: 1, y: 0 }, { opacity: 0, y: -28, duration: 0.16, ease: "none" }, 0.12)
          .fromTo(".voyage-copy-1", { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.18, ease: "none" }, 0.22)
          .to(".voyage-copy-1", { opacity: 0, y: -28, duration: 0.16, ease: "none" }, 0.55)
          .fromTo(".voyage-copy-2", { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.18, ease: "none" }, 0.62)
          .to(".voyage-ripple", { scale: 1.45, opacity: 0.18, duration: 1, ease: "none" }, 0);
      });

      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".voyage-mobile-bottle").forEach((bottle) => {
          gsap.fromTo(
            bottle,
            { y: 36, rotate: -6 },
            {
              y: -12,
              rotate: 6,
              ease: "none",
              scrollTrigger: { trigger: bottle, start: "top 90%", end: "bottom 20%", scrub: true },
            }
          );
        });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="voyage relative overflow-hidden bg-ink text-paper">
      <div className="md:hidden">
        {scenes.map((scene) => (
          <article key={scene.brand} className="px-5 py-16" style={{ background: scene.tone }}>
            <SceneCopy scene={scene} />
            <div className="voyage-mobile-bottle relative mx-auto mt-8 h-[52vh] w-full max-w-xs">
              <Image src={scene.bottle} alt={scene.brand} fill className="object-contain" sizes="80vw" />
            </div>
          </article>
        ))}
      </div>

      <div className="relative hidden min-h-[100svh] md:block md:h-[100svh]">
        <div className="voyage-world absolute inset-0 flex w-[300%]">
          {scenes.map((scene) => (
            <div key={scene.brand} className="relative h-full w-1/3" style={{ background: scene.tone }}>
              <div className="water-caustic" aria-hidden />
            </div>
          ))}
        </div>

        <div className="container-page relative z-10 grid h-[100svh] items-center gap-8 md:grid-cols-[1fr_0.95fr]">
          <div className="relative min-h-[320px]">
            {scenes.map((scene, i) => (
              <div
                key={scene.brand}
                className={`voyage-copy voyage-copy-${i} ${i === 0 ? "relative" : "absolute inset-0 opacity-0"}`}
              >
                <SceneCopy scene={scene} />
              </div>
            ))}
          </div>

          <div className="relative mx-auto flex h-[68vh] w-full max-w-md items-center justify-center">
            <div className="voyage-ripple absolute h-[58%] w-[58%] rounded-full border border-white/15" aria-hidden />
            <div className="voyage-stage relative h-full w-full will-change-transform">
              {scenes.map((scene, i) => (
                <div
                  key={scene.bottle}
                  className={`voyage-img voyage-img-${i} absolute inset-0 ${i === 0 ? "" : "opacity-0"}`}
                >
                  <div
                    className="absolute inset-[18%] rounded-full blur-3xl"
                    style={{ background: `${scene.accent}40` }}
                  />
                  <Image
                    src={scene.bottle}
                    alt={scene.brand}
                    fill
                    sizes="420px"
                    className="object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.5)]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
