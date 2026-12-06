"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.16 }
    );
    io.observe(el);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = window.requestAnimationFrame(() => setShown(true));
      return () => {
        io.disconnect();
        window.cancelAnimationFrame(id);
      };
    }
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(className)}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : "translateY(28px)",
        transition: `opacity 0.9s cubic-bezier(0.22,1,0.36,1) ${delay}ms, transform 0.9s cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

export function SectionHeading({
  kicker,
  title,
  copy,
  light,
}: {
  kicker?: string;
  title: string;
  copy?: string;
  light?: boolean;
}) {
  return (
    <Reveal>
      {kicker ? <p className={cn("eyebrow", light && "text-paper/55")}>{kicker}</p> : null}
      <h2 className="mt-4 max-w-4xl text-4xl md:text-5xl lg:text-6xl">{title}</h2>
      {copy ? (
        <p className={cn("mt-6 max-w-2xl text-lg leading-8", light ? "text-paper/70" : "text-ink-soft")}>
          {copy}
        </p>
      ) : null}
    </Reveal>
  );
}
