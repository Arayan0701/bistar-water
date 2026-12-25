"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { geoMercator, geoPath } from "d3-geo";

type DistrictFeature = {
    type: "Feature";
    properties: Record<string, string>;
    geometry: unknown;
};

type GeoData = {
    type: "FeatureCollection";
    features: DistrictFeature[];
};

type CityNode = {
    name: string;
    gu: string;
    coords: [number, number];
    areas: string[];
    isHub?: boolean;
};

const CITIES: CityNode[] = [
    { name: "Rajkot", gu: "રાજકોટ", coords: [70.8022, 22.3039], areas: ["Rajkot", "Gondal", "Jasdan"], isHub: true },
    { name: "Jamnagar", gu: "જામનગર", coords: [70.0577, 22.4707], areas: ["Jamnagar", "Dhrol", "Kalavad"] },
    { name: "Devbhumi Dwarka", gu: "દેવભૂમિ દ્વારકા", coords: [69.6552, 22.2442], areas: ["Khambhalia", "Dwarka", "Bhanvad"] },
    { name: "Morbi", gu: "મોરબી", coords: [70.8491, 22.8173], areas: ["Morbi", "Wankaner", "Maliya"] },
    { name: "Surendranagar", gu: "સુરેન્દ્રનગર", coords: [71.6370, 22.7284], areas: ["Wadhwan", "Dhrangadhra", "Chotila"] },
    { name: "Porbandar", gu: "પોરબંદર", coords: [69.6293, 21.6417], areas: ["Porbandar", "Kutiyana", "Ranavav"] },
    { name: "Junagadh", gu: "જૂનાગઢ", coords: [70.4579, 21.5222], areas: ["Junagadh", "Keshod", "Manavadar"] },
    { name: "Somnath", gu: "સોમનાથ", coords: [70.4012, 20.9060], areas: ["Veraval", "Kodinar", "Una"] },
    { name: "Amreli", gu: "અમરેલી", coords: [71.2221, 21.6015], areas: ["Amreli", "Savarkundla", "Babra"] },
    { name: "Bhavnagar", gu: "ભાવનગર", coords: [72.1519, 21.7645], areas: ["Bhavnagar", "Palitana", "Mahuva"] },
    { name: "Botad", gu: "બોટાદ", coords: [71.6636, 22.1704], areas: ["Botad", "Gadhada", "Barwala"] },
    { name: "Ahmedabad", gu: "અમદાવાદ", coords: [72.5714, 23.0225], areas: ["Ahmedabad", "Dholka", "Sanand"] },
    { name: "Kutch", gu: "કચ્છ", coords: [69.6669, 23.2420], areas: ["Bhuj", "Anjar", "Gandhidham"] },
    { name: "Nadiad", gu: "નડિયાદ", coords: [72.8634, 22.6916], areas: ["Nadiad", "Kapadvanj", "Mahudha"] },
    { name: "Vadodara", gu: "વડોદરા", coords: [73.1812, 22.3072], areas: ["Vadodara", "Padra", "Savli"] },
];

export default function DistributionMap() {
    const [geo, setGeo] = useState<GeoData | null>(null);
    const [active, setActive] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        fetch("/maps/GUJARAT_DISTRICTS.geojson")
            .then((r) => {
                if (!r.ok) throw new Error("Map data not found");
                return r.json();
            })
            .then(setGeo)
            .catch(console.error);
    }, []);

    useEffect(() => {
        if (isPaused) return;
        const timer = window.setInterval(() => {
            setActive((v) => (v + 1) % CITIES.length);
        }, 3000);
        return () => window.clearInterval(timer);
    }, [isPaused]);

    const { mapPaths, projectedCities, hubPoint } = useMemo(() => {
        if (!geo) {
            return {
                mapPaths: [],
                projectedCities: [],
                hubPoint: [300, 310] as [number, number],
            };
        }

        const projection = geoMercator().fitExtent(
            [
                [24, 24],
                [576, 476],
            ],
            geo as never
        );

        const pathGenerator = geoPath(projection);

        const paths = geo.features.map((feature) => ({
            name:
                feature.properties.dtname ||
                feature.properties.DISTRICT ||
                feature.properties.district ||
                "District",
            d: pathGenerator(feature as never) || "",
        }));

        const projected = CITIES.map((city) => {
            const pt = projection(city.coords) || [0, 0];
            return { ...city, px: pt[0], py: pt[1] };
        });

        const hub = projected.find((c) => c.isHub) || projected[0];

        return {
            mapPaths: paths,
            projectedCities: projected,
            hubPoint: [hub.px, hub.py] as [number, number],
        };
    }, [geo]);

    const selected = CITIES[active];

    const createArc = (x1: number, y1: number, x2: number, y2: number) => {
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2 - 28;
        return `M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`;
    };

    return (
        <section
            className="relative py-[var(--section-y)] overflow-hidden"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            <style jsx>{`
        @keyframes flowBeam {
          0% {
            stroke-dashoffset: 180;
            opacity: 0.25;
          }
          50% {
            opacity: 1;
          }
          100% {
            stroke-dashoffset: 0;
            opacity: 0.25;
          }
        }
        .supply-beam {
          stroke-dasharray: 14 166;
          animation: flowBeam 2.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
      `}</style>

            <div className="container-page">
                <div className="max-w-2xl mb-10 md:mb-14">
                    <span className="eyebrow mb-4" style={{ color: "var(--bistar)" }}>
                        Our Distribution Network
                    </span>
                    <h2 className="text-4xl sm:text-5xl md:text-6xl text-[var(--ink)]">
                        Across Gujarat.
                        <br />
                        <span style={{ color: "var(--bistar)" }}>Closer to You.</span>
                    </h2>
                    <p className="mt-4 text-base md:text-lg text-[var(--ink-soft)] leading-relaxed">
                        From our central hub to every major district, connecting businesses and
                        communities across Gujarat with reliable supply.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                    {/* LEFT: Gujarat Map Card */}
                    <div
                        className="lg:col-span-7 relative rounded-[var(--radius)] p-4 sm:p-6 md:p-8 border"
                        style={{
                            background: "var(--paper-2)",
                            borderColor: "var(--line)",
                        }}
                    >
                        <div
                            className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full blur-3xl opacity-40"
                            style={{ background: "var(--bistar-soft)" }}
                        />

                        <div className="flex items-center justify-between mb-3 relative z-10">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[var(--line)] text-xs font-medium text-[var(--ink)] shadow-xs">
                                <span
                                    className="w-2 h-2 rounded-full animate-ping"
                                    style={{ background: "var(--rewake)" }}
                                />
                                <span>15+ Active Distribution Hubs</span>
                            </div>

                            <span className="text-xs uppercase tracking-widest text-[var(--muted)] hidden sm:inline">
                                Click any city pin
                            </span>
                        </div>

                        <div className="relative w-full aspect-[600/620] max-h-[540px] mx-auto">
                            {!geo ? (
                                <div className="w-full h-full grid place-items-center text-sm text-[var(--muted)]">
                                    Loading Gujarat network map...
                                </div>
                            ) : (
                                <svg
                                    viewBox="0 0 600 620"
                                    className="w-full h-full overflow-visible"
                                    role="img"
                                    aria-label="Gujarat district distribution map"
                                >
                                    {/* District Boundaries */}
                                    <g>
                                        {mapPaths.map((district, i) => {
                                            const isCityDistrict = district.name
                                                .toLowerCase()
                                                .includes(selected.name.toLowerCase().split(" ")[0]);

                                            return (
                                                <path
                                                    key={`${district.name}-${i}`}
                                                    d={district.d}
                                                    fill={isCityDistrict ? "var(--bistar-soft)" : "#ffffff"}
                                                    stroke={isCityDistrict ? "var(--bistar)" : "rgba(17,17,17,0.14)"}
                                                    strokeWidth={isCityDistrict ? 1.5 : 0.9}
                                                    className="transition-colors duration-500"
                                                />
                                            );
                                        })}
                                    </g>

                                    {/* Supply Arcs */}
                                    <g>
                                        {projectedCities
                                            .filter((c) => !c.isHub)
                                            .map((city, idx) => {
                                                const d = createArc(hubPoint[0], hubPoint[1], city.px, city.py);
                                                const isSelected = selected.name === city.name;

                                                return (
                                                    <g key={`arc-${city.name}`}>
                                                        <path
                                                            d={d}
                                                            fill="none"
                                                            stroke={isSelected ? "var(--bistar)" : "rgba(216, 8, 128, 0.22)"}
                                                            strokeWidth={isSelected ? 2.4 : 1.2}
                                                            strokeDasharray={isSelected ? "none" : "4 4"}
                                                            className="transition-all duration-300"
                                                        />
                                                        <path
                                                            d={d}
                                                            fill="none"
                                                            stroke="var(--bistar)"
                                                            strokeWidth={isSelected ? 3.2 : 2}
                                                            strokeLinecap="round"
                                                            className="supply-beam"
                                                            style={{ animationDelay: `${idx * 0.22}s` }}
                                                        />
                                                    </g>
                                                );
                                            })}
                                    </g>

                                    {/* City Pins & Ripples */}
                                    <g>
                                        {projectedCities.map((city, idx) => {
                                            const isSelected = selected.name === city.name;

                                            return (
                                                <g
                                                    key={city.name}
                                                    className="cursor-pointer"
                                                    onClick={() => setActive(idx)}
                                                >
                                                    {(isSelected || city.isHub) && (
                                                        <circle
                                                            cx={city.px}
                                                            cy={city.py}
                                                            r={city.isHub ? 18 : 15}
                                                            fill="none"
                                                            stroke={city.isHub ? "var(--rewake)" : "var(--bistar)"}
                                                            strokeWidth="1.5"
                                                            opacity="0.55"
                                                        >
                                                            <animate
                                                                attributeName="r"
                                                                from={city.isHub ? "7" : "6"}
                                                                to={city.isHub ? "24" : "20"}
                                                                dur="1.8s"
                                                                repeatCount="indefinite"
                                                            />
                                                        </circle>
                                                    )}
                                                    <circle
                                                        cx={city.px}
                                                        cy={city.py}
                                                        r={city.isHub ? 7.5 : isSelected ? 7 : 4.8}
                                                        fill={
                                                            city.isHub
                                                                ? "var(--rewake)"
                                                                : isSelected
                                                                    ? "var(--bistar)"
                                                                    : "var(--ink)"
                                                        }
                                                        stroke="#ffffff"
                                                        strokeWidth="2"
                                                        className="transition-all duration-300"
                                                    />
                                                    {(isSelected || city.isHub) && (
                                                        <g transform={`translate(${city.px}, ${city.py - 14})`}>
                                                            <rect
                                                                x="-52"
                                                                y="-16"
                                                                width="104"
                                                                height="20"
                                                                rx="10"
                                                                fill={city.isHub ? "var(--rewake)" : "var(--ink)"}
                                                            />
                                                            <text
                                                                x="0"
                                                                y="-2"
                                                                textAnchor="middle"
                                                                fill="#ffffff"
                                                                fontSize="10"
                                                                fontWeight="600"
                                                            >
                                                                {city.name}
                                                            </text>
                                                        </g>
                                                    )}
                                                </g>
                                            );
                                        })}
                                    </g>
                                </svg>
                            )}
                        </div>
                    </div>

                    {/* RIGHT: Active City Card & Selector */}
                    <div className="space-y-6">
                        <div
                            key={selected.name}
                            className="page-enter rounded-[var(--radius)] p-6 sm:p-8 border bg-white shadow-xs"
                            style={{ borderColor: "var(--line)" }}
                        >
                            <div className="flex items-center justify-between gap-4">
                                <span
                                    className="px-3.5 py-1 rounded-full text-xs font-semibold tracking-wide uppercase"
                                    style={{
                                        background: selected.isHub ? "var(--rewake-soft)" : "var(--bistar-soft)",
                                        color: selected.isHub ? "var(--rewake-deep)" : "var(--bistar)",
                                    }}
                                >
                                    {selected.isHub ? "Central Supply Hub" : "Active Distribution Zone"}
                                </span>
                                <span className="text-xs font-medium text-muted">
                                    {String(active + 1).padStart(2, "0")} / {String(CITIES.length).padStart(2, "0")}
                                </span>
                            </div>

                            <div className="mt-5 flex items-baseline gap-3">
                                <h3 className="font-serif text-3xl sm:text-4xl text-ink">{selected.name}</h3>
                                <span
                                    className="text-xl sm:text-2xl font-medium"
                                    style={{ color: "var(--bistar)" }}
                                >
                                    {selected.gu}
                                </span>
                            </div>

                            <p className="mt-4 text-sm text-ink-soft">
                                Key talukas &amp; distribution coverage areas:
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {selected.areas.map((area) => (
                                    <span
                                        key={area}
                                        className="px-3.5 py-1.5 rounded-full text-xs font-medium border"
                                        style={{
                                            background: "var(--paper-2)",
                                            borderColor: "var(--line)",
                                            color: "var(--ink-soft)",
                                        }}
                                    >
                                        {area}
                                    </span>
                                ))}
                            </div>

                            <div
                                className="mt-7 pt-5 border-t flex flex-wrap items-center justify-between gap-4"
                                style={{ borderColor: "var(--line)" }}
                            >
                                <div>
                                    <p className="text-xs text-muted">Want to partner in {selected.name}?</p>
                                    <p className="text-sm font-medium text-ink">Become an Authorized Distributor</p>
                                </div>
                                <a href="/contact" className="btn-pink text-xs">
                                    Inquire
                                </a>
                            </div>
                        </div>

                        <div>
                            <p className="text-xs font-medium tracking-[0.16em] uppercase text-muted mb-3">
                                Explore All Regions
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {CITIES.map((city, idx) => {
                                    const isCurrent = idx === active;
                                    return (
                                        <button
                                            key={city.name}
                                            type="button"
                                            onClick={() => setActive(idx)}
                                            className="px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border"
                                            style={{
                                                background: isCurrent ? "var(--bistar)" : "var(--paper)",
                                                color: isCurrent ? "#ffffff" : "var(--ink-soft)",
                                                borderColor: isCurrent ? "var(--bistar)" : "var(--line)",
                                            }}
                                        >
                                            {city.name}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}