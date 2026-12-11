
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Our Brochures | Bistar Beverages",
    description:
        "Explore Bistar Normal and Rewake Premium digital brochures.",
};

const brochures = [
    {
        name: "Bistar Normal",
        subtitle: "Everyday hydration. Trusted quality.",
        url: "https://heyzine.com/flip-book/f5db04d29a.html",
        number: "01",
    },
    {
        name: "Rewake Premium",
        subtitle: "A premium beverage experience.",
        url: "https://heyzine.com/flip-book/4a9b7bce32.html",
        number: "02",
    },
];

export default function BrochuresPage() {
    return (
        <main className="min-h-screen bg-paper">
            <section className="relative overflow-hidden border-b border-ink/10 bg-gradient-to-br from-pink-50 via-white to-sky-50 py-20">
                <div className="container-page relative">
                    <p className="eyebrow">Bistar Beverages</p>

                    <h1 className="mt-5 max-w-3xl font-display text-5xl leading-tight md:text-7xl">
                        Explore our{" "}
                        <span className="text-[#F60293]">brochures.</span>
                    </h1>

                    <p className="mt-6 max-w-xl text-base leading-8 text-ink-soft">
                        Discover our brands, products and experiences through
                        our digital brochures.
                    </p>
                </div>
            </section>

            <section className="container-page space-y-24 py-20">
                {brochures.map((brochure) => (
                    <article key={brochure.number} id={brochure.number}>
                        <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#F60293]">
                                    Brochure {brochure.number}
                                </p>

                                <h2 className="mt-3 font-display text-3xl md:text-5xl">
                                    {brochure.name}
                                </h2>

                                <p className="mt-2 text-sm text-ink-soft md:text-base">
                                    {brochure.subtitle}
                                </p>
                            </div>

                            <a
                                href={brochure.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center rounded-full bg-[#F60293] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#d90082]"
                            >
                                Open Fullscreen ↗
                            </a>
                        </div>

                        <div className="relative overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
                            <iframe
                                src={brochure.url}
                                title={`${brochure.name} digital brochure`}
                                className="h-[650px] w-full md:h-[850px]"
                                loading="lazy"
                                allowFullScreen
                            />
                        </div>
                    </article>
                ))}
            </section>
        </main>
    );
}
