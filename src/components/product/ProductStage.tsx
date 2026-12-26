
"use client";

import Image from "next/image";
import { useRef } from "react";
import type { MouseEvent, CSSProperties } from "react";
import type { Product } from "@/data/products";

export function ProductStage({ product }: { product: Product }) {
  const stage = useRef<HTMLDivElement>(null);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = stage.current;
    if (!el) return;

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce), (pointer: coarse)"
      ).matches
    ) {
      return;
    }

    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;

    el.style.setProperty("--rx", `${-y * 6}deg`);
    el.style.setProperty("--ry", `${x * 8}deg`);
  };

  const reset = () => {
    const el = stage.current;
    if (!el) return;

    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      ref={stage}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className="group relative flex min-h-[500px] items-center justify-center overflow-visible md:min-h-[580px]"
      style={
        {
          "--accent": product.accent,
        } as CSSProperties
      }
    >
      {/* Premium Ambient Glow */}
      <div
        className="animate-pulse-glow pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(ellipse_60%_55%_at_50%_48%,color-mix(in_srgb,var(--accent)_20%,transparent),transparent_72%)] transition duration-700 group-hover:scale-110"
        aria-hidden
      />

      {/* Animated Water Ripple Rings */}
      <div
        className="animate-ripple pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[color:var(--accent)]/30 md:h-[380px] md:w-[380px]"
        aria-hidden
      />

      <div
        className="animate-ripple pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[color:var(--accent)]/20 [animation-delay:2.5s] md:h-[380px] md:w-[380px]"
        aria-hidden
      />

      <div
        className="animate-ripple pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[color:var(--accent)]/15 [animation-delay:5s] md:h-[380px] md:w-[380px]"
        aria-hidden
      />

      {/* Bottle Shadow */}
      <div
        className="pointer-events-none absolute bottom-[12%] left-1/2 z-[1] h-7 w-[45%] -translate-x-1/2 rounded-full bg-ink/12 blur-xl"
        aria-hidden
      />

      {/* Main Product Bottle */}
      <div
        className="product-stage-bottle animate-float relative z-10 mx-auto h-[410px] w-full max-w-sm transition-transform duration-500 md:h-[480px]"
        style={{
          transform:
            "perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))",
        }}
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          priority
          unoptimized
          sizes="(max-width: 768px) 90vw, 480px"
          className="object-contain object-center drop-shadow-[0_24px_40px_rgba(0,0,0,0.14)] transition duration-500 group-hover:scale-[1.04]"
        />
      </div>

      {/* Product Information - Show on Hover */}
      {/* <div className="pointer-events-none absolute bottom-[-8px] left-1/2 z-20 w-max max-w-[90%] -translate-x-1/2 translate-y-3 text-center opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
        <p className="text-sm font-semibold tracking-wide text-ink">
          {product.sizes.join("  |  ")}
        </p>

        <p className="mt-1 text-xs font-medium tracking-wide text-ink">
          Premium Drinking Water
        </p>

        <p className="mt-1 text-xs text-ink">
          Pure • Fresh • Refreshing
        </p>
      </div> */}
    </div>
  );
}
