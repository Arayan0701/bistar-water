"use client";

import Image from "next/image";
import { cn } from "@/lib/cn";

type Props = {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  width?: number;
  height?: number;
  plate?: "none" | "light";
};

export function BrandMark({
  src,
  alt,
  className,
  priority,
  width = 180,
  height = 64,
  plate = "none",
}: Props) {
  const mark = (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      className={cn("h-auto w-auto max-h-16 object-contain", className)}
    />
  );

  if (plate === "light") {
    return (
      <span className="inline-flex items-center rounded-2xl bg-paper px-4 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.18)]">
        {mark}
      </span>
    );
  }

  return mark;
}
