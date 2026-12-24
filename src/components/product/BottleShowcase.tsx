
import Image from "next/image";
import type { CSSProperties } from "react";

type Props = {
    src: string;
    alt: string;
    accent?: string;
};

export function BottleShowcase({
    src,
    alt,
    accent = "#d80880",
}: Props) {
    return (
        <div
            className="relative mx-auto flex h-[420px] w-full max-w-md items-center justify-center md:h-[480px]"
            style={{ "--bottle-accent": accent } as CSSProperties}
        >
            {/* Background glow */}
            <div
                className="pointer-events-none absolute inset-0 rounded-full blur-3xl opacity-20"
                style={{
                    background:
                        "radial-gradient(circle, var(--bottle-accent), transparent 65%)",
                }}
            />

            {/* Ripple rings */}
            <div className="animate-ripple pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[color:var(--bottle-accent)]/30 md:h-[380px] md:w-[380px]" />

            <div className="animate-ripple pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[color:var(--bottle-accent)]/20 [animation-delay:2.7s] md:h-[380px] md:w-[380px]" />

            <div className="animate-ripple pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[color:var(--bottle-accent)]/15 [animation-delay:5.4s] md:h-[380px] md:w-[380px]" />

            {/* Bottle shadow */}
            <div className="absolute bottom-[8%] left-1/2 h-8 w-[55%] -translate-x-1/2 rounded-full bg-black/15 blur-xl" />

            {/* Main Bottle */}
            <div className="relative z-10 h-full w-full transition-transform duration-700 hover:scale-[1.04]">
                <Image
                    src={src}
                    alt={alt}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1024px) 90vw, 420px"
                    className="object-contain object-center drop-shadow-[0_24px_35px_rgba(0,0,0,0.16)]"
                />
            </div>
        </div>
    );
}
