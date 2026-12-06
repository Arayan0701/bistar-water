"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

type Props = {
  href?: string;
  children: ReactNode;
  className?: string;
  variant?: "dark" | "light" | "pink" | "rewake";
  type?: "button" | "submit";
};

function magnetize(e: React.MouseEvent<HTMLElement>) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = e.clientX - r.left - r.width / 2;
  const y = e.clientY - r.top - r.height / 2;
  el.style.transform = `translate(${x * 0.18}px, ${y * 0.22}px)`;
}

function reset(e: React.MouseEvent<HTMLElement>) {
  e.currentTarget.style.transform = "";
}

export function MagneticButton({ href, children, className, variant = "dark", type = "button" }: Props) {
  const classes = cn("magnetic focus-ring", `btn-${variant}`, className);

  if (href) {
    return (
      <Link href={href} className={classes} onMouseMove={magnetize} onMouseLeave={reset}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} onMouseMove={magnetize} onMouseLeave={reset}>
      {children}
    </button>
  );
}
