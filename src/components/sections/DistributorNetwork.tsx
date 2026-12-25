
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import "./distributor-network.css";

type City = {
    name: string;
    talukas: string[];
    x: number;
    y: number;
};

const cities: City[] = [
    { name: "Jamnagar", talukas: ["Kalavad", "Dhrol", "Jamjodhpur"], x: 30.5, y: 49.5 },
    { name: "Devbhumi Dwarka", talukas: ["Khambhalia", "Bhanvad", "Kalyanpur"], x: 20.5, y: 52.5 },
    // Morbi location will be added with its confirmed map coordinates.
    { name: "Surendranagar", talukas: ["Wadhwan", "Limbdi", "Chotila"], x: 52.5, y: 43.0 },
    { name: "Porbandar", talukas: ["Porbandar", "Ranavav", "Kutiyana"], x: 24.5, y: 62.0 },
    { name: "Junagadh", talukas: ["Keshod", "Mangrol", "Manavadar"], x: 35.0, y: 68.0 },
    { name: "Somnath", talukas: ["Veraval", "Una", "Kodinar"], x: 42.0, y: 80.0 },
    { name: "Amreli", talukas: ["Savarkundla", "Bagasara", "Rajula"], x: 49.5, y: 66.0 },
    { name: "Bhavnagar", talukas: ["Palitana", "Sihor", "Mahuva"], x: 59.5, y: 68.0 },
    { name: "Botad", talukas: ["Gadhada", "Barvala", "Ranpur"], x: 55.5, y: 53.0 },
    { name: "Ahmedabad", talukas: ["Ahmedabad", "Nikol", "Sanand"], x: 64.5, y: 43.0 },
    //vadodara
    { name: "kutchh", talukas: ["Bhuj", "Gandhidham", "Anjar"], x: 24.5, y: 30.5 },
    //morbi
    { name: "morbi", talukas: ["morbi", "Wankaner", "Tankara"], x: 42.5, y: 43.5 },
    //નડિયાદ
    { name: "nadiad", talukas: ["nadiad", "Matar", "Mahudha"], x: 76, y: 40.0 },
    //kutchh
    { name: "vadodara", talukas: ["Padra", "Dabhoi", "Savli"], x: 80, y: 53 },
    // chibhda
    { name: "chibhda", talukas: ["chibhda"], x: 38, y: 60 },
    //rajkot 
    { name: "Rajkot", talukas: ["rajkot, Padhadhari , Gondal"], x: 48, y: 54.5 },



];

const HUB = { x: 38, y: 60 };

function routePath(city: City, index: number) {
    const dx = city.x - HUB.x;
    const dy = city.y - HUB.y;
    const bend = index % 2 === 0 ? 3.5 : -3.5;
    const cx = HUB.x + dx * 0.52 + bend;
    const cy = HUB.y + dy * 0.52 - bend * 0.35;

    return `M ${HUB.x} ${HUB.y} Q ${cx} ${cy} ${city.x} ${city.y}`;
}

export function DistributorNetwork() {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        if (paused) return;

        const timer = window.setInterval(() => {
            setActive((current) => (current + 1) % cities.length);
        }, 1000);

        return () => window.clearInterval(timer);
    }, [paused]);

    const selected = cities[active];

    return (
        <section
            className="distributor-network"
            aria-label="Bistar distributor network across Gujarat"
        >
            {/* Animated ripple rings */}
            <div
                className="animate-ripple pointer-events-none absolute top-1/2 left-1/2 h-[280px] w-[280px] rounded-full border border-[#45BDF2]/30 md:h-[420px] md:w-[420px]"
                aria-hidden
            />

            <div
                className="animate-ripple pointer-events-none absolute top-1/2 left-1/2 h-[280px] w-[280px] rounded-full border border-[#F60293]/20 [animation-delay:2.5s] md:h-[420px] md:w-[420px]"
                aria-hidden
            />

            <div
                className="pointer-events-none absolute top-1/2 left-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#45BDF2]/15 md:h-[520px] md:w-[520px]"
                aria-hidden
            />

            {/* Ambient glow */}
            <div
                className="animate-pulse-glow pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(69,189,242,0.22),rgba(246,2,147,0.12),transparent_70%)] blur-[75px] md:h-[440px] md:w-[440px]"
                aria-hidden
            />

            {/* Floating bubbles */}
            <span className="animate-float pointer-events-none absolute left-[10%] top-[20%] h-4 w-4 rounded-full bg-gradient-to-br from-white to-[#45BDF2] shadow-[0_4px_14px_rgba(69,189,242,0.45)]" aria-hidden />

            <span className="animate-float pointer-events-none absolute right-[12%] top-[24%] h-6 w-6 rounded-full bg-gradient-to-br from-white to-[#45BDF2] shadow-[0_4px_14px_rgba(69,189,242,0.45)] [animation-delay:1s]" aria-hidden />

            <span className="animate-float pointer-events-none absolute left-[18%] bottom-[22%] h-3 w-3 rounded-full bg-gradient-to-br from-[#FFE4F3] to-[#F60293] shadow-[0_4px_12px_rgba(246,2,147,0.35)] [animation-delay:2s]" aria-hidden />

            <span className="animate-float pointer-events-none absolute right-[18%] bottom-[24%] h-5 w-5 rounded-full bg-gradient-to-br from-white to-[#45BDF2] shadow-[0_4px_14px_rgba(69,189,242,0.45)] [animation-delay:1.5s]" aria-hidden />

            <span className="animate-float pointer-events-none absolute left-[32%] top-[12%] h-2.5 w-2.5 rounded-full bg-[#45BDF2]/70 [animation-delay:0.8s]" aria-hidden />

            <span className="animate-float pointer-events-none absolute right-[30%] bottom-[14%] h-3 w-3 rounded-full bg-[#F60293]/50 [animation-delay:2.4s]" aria-hidden />

            <div className="container-page relative z-10 grid items-center gap-12 lg:grid-cols-[0.92fr_1.08fr]">

                {/* LEFT CONTENT */}
                <div className="space-y-6">
                    <div>
                        <p className="eyebrow text-[#F60293]">
                            Distribution Network
                        </p>

                        <h2 className="mt-3 text-4xl leading-[1.06] tracking-[-0.02em] text-ink md:text-5xl">
                            Serving Gujarat from Chibhda.
                        </h2>

                        <p className="mt-4 max-w-md text-base leading-7 text-ink-soft">
                            Direct supply across key districts and talukas
                            with 250+ distributors and 25,000+ retail counters.
                        </p>
                    </div>

                    {/* Active city information */}
                    <div className="rounded-[1.5rem] border border-[#F60293]/20 bg-white/90 p-6 shadow-[0_14px_36px_rgba(246,2,147,0.08)] backdrop-blur-md">

                        <div className="flex items-center justify-between gap-3">
                            <span className="rounded-full bg-[#FFF0F7] px-3 py-1 text-[0.68rem] font-semibold tracking-[0.16em] uppercase text-[#F60293]">
                                Active City
                            </span>

                            <span className="text-xs font-medium text-muted">
                                {String(active + 1).padStart(2, "0")} / {String(cities.length).padStart(2, "0")}
                            </span>
                        </div>

                        <div className="mt-4">
                            <h3 className="font-display text-3xl font-semibold text-ink">
                                {selected.name}
                            </h3>
                        </div>

                        <p className="mt-4 text-xs font-medium tracking-[0.14em] uppercase text-muted">
                            Key Talukas &amp; Coverage Areas
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                            {selected.talukas.map((taluka) => (
                                <span
                                    key={taluka}
                                    className="rounded-full border border-ink/10 bg-paper-2 px-3.5 py-1.5 text-xs font-medium text-ink-soft"
                                >
                                    {taluka}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Highlighted Hubs: Chibhda & Rajkot */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex flex-col overflow-hidden rounded-2xl border border-[#F60293]/20 bg-white/95 shadow-xs">
                            <div className="relative h-36 w-full overflow-hidden bg-[#FFF0F7]">
                                <Image
                                    src="/images/company/bistar-factory.jpeg"
                                    alt="Chibhda Production & Manufacturing Unit"
                                    fill
                                    unoptimized
                                    className="object-cover"
                                    sizes="(max-width: 640px) 100vw, 240px"
                                />
                            </div>
                            <div className="p-4">
                                <p className="text-[0.68rem] font-bold tracking-[0.12em] uppercase text-[#F60293]">
                                    Production &amp; Manufacturing Unit
                                </p>
                                <p className="mt-1 text-sm font-semibold text-ink">
                                    Chibhda, Rajkot, Gujarat
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col overflow-hidden rounded-2xl border border-[#45BDF2]/30 bg-white/95 shadow-xs">
                            <div className="relative h-36 w-full overflow-hidden bg-[#EAF8FF] p-3">
                                <Image
                                    src="/images/company/rajkot.webp"
                                    alt="Rajkot Main Corporate Office & Distribution Hub"
                                    fill
                                    unoptimized
                                    className="object-contain p-2"
                                    sizes="(max-width: 640px) 100vw, 240px"
                                />
                            </div>
                            <div className="p-4">
                                <p className="text-[0.68rem] font-bold tracking-[0.12em] uppercase text-[#0284C7]">
                                    Main Head Office
                                </p>
                                <p className="mt-1 text-sm font-semibold text-ink">
                                    Rajkot City
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT: MAP */}
                <div
                    className="distributor-network__stage"
                    onMouseEnter={() => setPaused(true)}
                    onMouseLeave={() => setPaused(false)}
                >
                    <div
                        className="distributor-network__map !w-full"
                        style={{ position: "relative", isolation: "isolate" }}
                    >
                        <Image
                            src="/maps/gujarat-network-map.svg"
                            alt="Gujarat map with district boundaries"
                            fill
                            priority={false}
                            unoptimized
                            sizes="(max-width: 768px) 100vw, 1440px"
                            className="distributor-network__art"
                        />

                        {/* Permanent Hub Badges on Map: Chibhda & Rajkot */}
                        <div
                            className="pointer-events-none absolute z-20 flex -translate-x-1/2 translate-y-2 items-center gap-2.5 rounded-xl border border-[#F60293]/40 bg-white/95 p-2 pr-3 shadow-md backdrop-blur-sm"
                            style={{ left: "30%", top: "53%" }}
                        >
                            <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg">
                                <Image
                                    src="/images/company/bistar-factory.jpeg"
                                    alt="Chibhda Factory"
                                    fill
                                    unoptimized
                                    className="object-cover"
                                    sizes="80px"
                                />
                            </div>
                            <div className="text-left">
                                <p className="text-[0.62rem] font-bold tracking-wider uppercase text-[#F60293]">
                                    Chibhda
                                </p>
                                <p className="text-[0.55rem] font-medium text-ink-soft whitespace-nowrap">
                                    Production &amp; Manufacturing Unit
                                </p>
                            </div>
                        </div>

                        {/* <div
                            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[190%] rounded-xl border border-[#0284C7]/40 bg-white/95 px-2.5 py-1 text-center shadow-md backdrop-blur-sm"
                            style={{ left: "35%", top: "48%" }}
                        >
                            <p className="text-[0.62rem] font-bold tracking-wider uppercase text-[#0284C7]">
                                Rajkot
                            </p>
                            <p className="text-[0.55rem] font-medium text-ink-soft whitespace-nowrap">
                                Main Corporate Office &amp; Distribution Hub
                            </p>
                        </div> */}

                        {/* Active city glow */}
                        <div
                            className="network-city-glow"
                            key={selected.name}
                            style={{
                                left: `${selected.x}%`,
                                top: `${selected.y}%`,
                                background:
                                    "radial-gradient(circle, rgba(246,2,147,0.55) 0%, rgba(246,2,147,0.22) 45%, transparent 72%)",
                                zIndex: 1,
                            }}
                            aria-hidden="true"
                        />

                        {/* Distribution routes */}
                        <svg
                            className="distributor-network__routes"
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                            style={{ zIndex: 2 }}
                        >
                            {cities.map((city, index) => (
                                <path
                                    key={city.name}
                                    d={routePath(city, index)}
                                    className={
                                        city.name === selected.name
                                            ? "network-route is-active"
                                            : "network-route"
                                    }
                                />
                            ))}
                        </svg>

                        {/* Chibhda Manufacturing Hub */}
                        <div
                            className="network-hub"
                            style={{
                                left: `${HUB.x}%`,
                                top: `${HUB.y}%`,
                                zIndex: 20,
                            }}
                            aria-label="Chibhda manufacturing hub"
                        >
                            <span className="network-hub__orbit" />
                            <span className="network-hub__pulse" />
                            <span className="network-hub__dot" />
                        </div>

                        {/* City pins */}
                        {cities.map((city, index) => {
                            const isActive = index === active;

                            return (
                                <button
                                    type="button"
                                    key={city.name}
                                    className={`network-pin${isActive ? " is-active" : ""}`}
                                    style={{
                                        left: `${city.x}%`,
                                        top: `${city.y}%`,
                                        zIndex: isActive ? 40 : 10,
                                    }}
                                    onClick={() => setActive(index)}
                                    aria-label={`Show ${city.name} distribution areas`}
                                    aria-pressed={isActive}
                                >
                                    <span className="network-pin__halo" />
                                    <span className="network-pin__dot" />

                                    {isActive && (
                                        <span
                                            className="network-popup"
                                            key={city.name}
                                            role="status"
                                        >
                                            <strong>{city.name}</strong>
                                            <span>
                                                {city.talukas.join("  ·  ")}
                                            </span>
                                        </span>
                                    )}
                                </button>
                            );
                        })}

                        {/* ACTIVE CITY LABEL - ALWAYS ABOVE ALL CITY DOTS */}
                        <div
                            key={`popup-${selected.name}`}
                            className="pointer-events-none absolute -translate-x-1/2 -translate-y-[145%] rounded-full border border-white/60 bg-[#F60293] px-3 py-1 text-[0.7rem] font-semibold tracking-wide text-white shadow-[0_10px_24px_rgba(246,2,147,0.45)] transition-all duration-300"
                            style={{
                                left: `${selected.x}%`,
                                top: `${selected.y}%`,
                                zIndex: 9999,
                            }}
                            aria-hidden="true"
                        >
                            {selected.name}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
