
"use client";

import { useEffect, useRef, useState } from "react";
import { scaleStats } from "@/data/site";

function formatValue(n: number) {
  return new Intl.NumberFormat("en-IN").format(n);
}

function Counter({
  value,
  suffix,
  label,
  active,
  delayMs,
}: {
  value: number;
  suffix: string;
  label: string;
  active: boolean;
  delayMs: number;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!active) return;

    let raf = 0;
    let timeout = 0;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }

    const duration = 1800;
    let startTime = 0;

    timeout = window.setTimeout(() => {
      const animate = (now: number) => {
        if (!startTime) startTime = now;

        const progress = Math.min(
          (now - startTime) / duration,
          1
        );

        const eased = 1 - Math.pow(1 - progress, 3);

        setDisplay(Math.round(value * eased));

        if (progress < 1) {
          raf = requestAnimationFrame(animate);
        } else {
          setDisplay(value);
        }
      };

      raf = requestAnimationFrame(animate);
    }, delayMs);

    return () => {
      window.clearTimeout(timeout);
      cancelAnimationFrame(raf);
    };
  }, [active, value, delayMs]);

  return (
    <article className="min-w-0 text-center md:text-center">
      <p className="flex items-baseline justify-center whitespace-nowrap text-4xl font-normal tracking-[-0.04em] text-[#171717] sm:text-5xl md:justify-start lg:text-[3.1rem]">
        <span className="tabular-nums">
          {formatValue(display)}
        </span>

        <span className="ml-1 font-normal text-[#F60293]">
          {suffix}
        </span>
      </p>

      <p className="mt-3 max-w-[220px] text-sm font-normal leading-6 text-[#777777] md:text-[15px]">
        {label}
      </p>
    </article>
  );
}

export function ScaleCounters() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    io.observe(el);

    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={root}
      className="border-y border-ink/8 bg-white py-20 md:py-24"
    >
      <div className="container-page">
        <p className="eyebrow">Company Scale</p>

        <h2 className="mt-4 max-w-3xl text-4xl font-medium tracking-[-0.035em] text-[#171717] md:text-5xl">
          Built for reach. Trusted at scale.
        </h2>

        <div className="mt-14 grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-12">
          {scaleStats.map((stat, i) => (
            <Counter
              key={stat.label}
              value={stat.value}
              suffix={stat.suffix}
              label={stat.label}
              active={active}
              delayMs={i * 120}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
