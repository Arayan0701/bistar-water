"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import type { Product } from "@/data/products";
import { cn } from "@/lib/cn";

export function ProductCard({ product, featured }: { product: Product; featured?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);

  const onMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    el.style.setProperty("--lift", `${(-x * 2).toFixed(2)}px`);
  };

  const reset = () => {
    ref.current?.style.setProperty("--lift", "0px");
  };

  return (
    <Link
      ref={ref}
      href={`/products/${product.slug}`}
      className="group block focus-ring"
      onMouseMove={onMove}
      onMouseLeave={reset}
    >
      <article
        className={cn(
          "overflow-hidden rounded-[1.25rem] border border-ink/8 bg-paper",
          featured ? "" : ""
        )}
      >
        <div className={cn("relative bg-paper-2", featured ? "h-[340px]" : "h-[300px]")}>
          <div
            className="absolute bottom-5 left-1/2 h-4 w-[45%] -translate-x-1/2 rounded-[100%] bg-ink/10 blur-md"
            aria-hidden
          />
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 80vw, 280px"
            className="object-contain object-bottom p-6 pb-8 transition duration-500 group-hover:-translate-y-2"
            style={{ transform: "translateY(var(--lift, 0px))" }}
            unoptimized
          />
        </div>
        <div className="px-5 py-5">
          <p className="text-[0.65rem] tracking-[0.18em] uppercase text-muted">{product.categoryLabel}</p>
          <h3 className="mt-1.5 font-serif text-2xl leading-tight">{product.name}</h3>
          <p className="mt-1.5 text-sm text-ink-soft">{product.sizes.join(" · ")}</p>
        </div>
      </article>
    </Link>
  );
}
