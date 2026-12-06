"use client";

import Image from "next/image";
import { useRef } from "react";
import type { Product } from "@/data/products";

export function ProductStage({ product }: { product: Product }) {
  const stage = useRef<HTMLDivElement>(null);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stage.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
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
      className="relative min-h-[460px] overflow-hidden rounded-[1.5rem] border border-ink/8 bg-paper-2 md:min-h-[560px]"
      style={{ ["--accent" as string]: product.accent }}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_40%,color-mix(in_srgb,var(--accent)_14%,transparent),transparent_70%)]"
        aria-hidden
      />
      <div
        className="product-stage-bottle relative z-10 mx-auto h-[420px] w-full max-w-sm transition duration-300 md:h-[520px]"
        style={{ transform: "perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))" }}
      >
        <div className="absolute bottom-6 left-1/2 h-6 w-2/5 -translate-x-1/2 rounded-[100%] bg-ink/10 blur-xl" aria-hidden />
        <Image
          src={product.image}
          alt={product.name}
          fill
          priority
          unoptimized
          sizes="(max-width: 768px) 90vw, 480px"
          className="object-contain object-bottom drop-shadow-[0_24px_40px_rgba(0,0,0,0.12)]"
        />
      </div>
    </div>
  );
}
