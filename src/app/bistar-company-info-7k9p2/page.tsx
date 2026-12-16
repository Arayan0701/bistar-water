
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { site } from "@/data/site";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
    title: "Bistar | Official Company Information",
    description:
        "Discover Bistar Beverages, official company information, manufacturing details and customer support.",
    robots: { index: false, follow: false },
};

const clientLogos = [
    { name: "Sayaji Hotels", logo: "/images/clients/Sayaji.png" },
    { name: "Lords Hotels & Resorts", logo: "/images/clients/Lords.png" },
    { name: "The Fern Hotels & Resorts", logo: "/images/clients/The fern.png" },
    { name: "Fortune ITC", logo: "/images/clients/Fortune.png" },
    { name: "Comfort Inn", logo: "/images/clients/Comfort Inn.png" },
    { name: "RPJ Hotel", logo: "/images/clients/Rpj.png" },
    { name: "The Grand Thakar", logo: "/images/clients/TGT.png" },
    { name: "Kia Motors", logo: "/images/clients/Kia.png" },
    { name: "Citroën", logo: "/images/clients/Citroen.png" },
    { name: "Toyota", logo: "/images/clients/Toyota.png" },
    { name: "Hyundai", logo: "/images/clients/Hyundai.png" },
    { name: "Honda", logo: "/images/clients/Honda.png" },
    { name: "TVS Motor", logo: "/images/clients/Tvs.png" },
    { name: "IndiGo", logo: "/images/clients/Indigo.png" },
    { name: "RK University", logo: "/images/clients/rk-university.png" },
    { name: "Marwadi University", logo: "/images/clients/Marwadi.png" },
    { name: "Radisson", logo: "/images/clients/radisson.png" },
    { name: "Giva", logo: "/images/clients/giva.png" },
];

const clientLogoRows = [
    clientLogos.slice(0, 6),
    clientLogos.slice(6, 12),
    clientLogos.slice(12, 18),
];

// Bistar Values & Initiatives
const initiativeLogos = [
    {
        name: "Swachh Bharat Mission",
        describe: "Promoting cleanliness and a healthier India.",
        logo: "/images/initiatives/swachh-bharat-mission.png",
    },
    {
        name: "Make in India",
        describe: "Supporting Indian manufacturing and innovation.",
        logo: "/images/initiatives/make-in-india.png",
    },
    {
        name: "Recyclable Packaging",
        describe: "Encouraging responsible and recyclable packaging.",
        logo: "/images/initiatives/recyclable-packaging.png",
    },
    {
        name: "Save Water",
        describe: "Conserving water for a sustainable future.",
        logo: "/images/initiatives/save-water.png",
    },
    {
        name: "Save Environment",
        describe: "Protecting nature for future generations.",
        logo: "/images/initiatives/save-environment.png",
    },
    {
        name: "Reduce Plastic Waste",
        describe: "Reducing plastic waste and promoting responsibility.",
        logo: "/images/initiatives/reduce-plastic-waste.png",
    },
    {
        name: "Responsible Manufacturing",
        describe: "Committed to quality and responsible production.",
        logo: "/images/initiatives/responsible-manufacturing.png",
    },
];

const initiativeLogoRows = [
    initiativeLogos.slice(0, 7),
];

export default function QRPage() {
    return (
        <main className="overflow-hidden bg-paper text-ink">

            {/* HERO SECTION */}
            <section className="relative isolate min-h-[92svh] overflow-hidden bg-paper">

                <div className="pointer-events-none absolute inset-0" aria-hidden>
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_72%_62%_at_73%_45%,rgba(216,8,128,.13),transparent_72%)]" />
                    <div className="absolute -left-32 -top-28 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(216,8,128,.08),transparent_70%)] blur-2xl" />
                    <div className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-paper-2 via-paper-2/45 to-transparent" />
                    <div className="absolute bottom-[13%] left-1/2 h-px w-[min(76%,820px)] -translate-x-1/2 bg-gradient-to-r from-transparent via-ink/12 to-transparent" />
                </div>

                <div className="container-wide relative z-10 grid min-h-[92svh] items-center gap-8 pt-28 pb-14 lg:grid-cols-[1fr_1fr]">

                    <Reveal>
                        <div className="max-w-xl">
                            <p className="eyebrow">
                                <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-bistar align-middle" />
                                Welcome to Bistar
                            </p>

                            <h1 className="mt-5 text-[2.9rem] leading-[1.02] tracking-[-0.04em] sm:text-5xl md:text-6xl lg:text-[4.65rem]">
                                Every drop.
                                <br />
                                <span className="text-bistar">
                                    A promise of trust.
                                </span>
                            </h1>

                            <p className="mt-6 max-w-lg text-base leading-8 text-ink-soft md:text-[1.15rem] md:leading-8">
                                Discover Bistar Beverages — our company, our commitment to
                                quality and the people behind every refreshing moment.
                            </p>

                            <div className="mt-9 flex flex-wrap gap-3.5">
                                <MagneticButton href="https://bistarwater.com" variant="pink">
                                    Visit Main Website
                                </MagneticButton>

                                <MagneticButton href="#company-information" variant="light">
                                    Company Information
                                </MagneticButton>
                            </div>

                            <div className="mt-12 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-muted">
                                <span className="h-px w-10 bg-bistar" />
                                Bistar Beverages Pvt. Ltd. · Gujarat, India
                            </div>
                        </div>
                    </Reveal>

                    {/* HERO PRODUCT */}
                    <Reveal delay={120}>
                        <div className="relative mx-auto flex h-[52vh] w-full max-w-xl items-end justify-center lg:h-[66vh]">

                            <div
                                className="animate-ripple pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-bistar/20 lg:h-[420px] lg:w-[420px]"
                                aria-hidden
                            />

                            <div
                                className="animate-ripple pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-bistar/15 [animation-delay:2.7s] lg:h-[420px] lg:w-[420px]"
                                aria-hidden
                            />

                            <div className="absolute bottom-[6%] left-1/2 h-9 w-[58%] -translate-x-1/2 rounded-[100%] bg-ink/12 blur-xl" aria-hidden />

                            <div className="animate-float relative h-full w-full max-w-[400px]">
                                <Image
                                    src="/images/products/bistar-normal.png"
                                    alt="Bistar packaged drinking water bottle"
                                    fill
                                    priority
                                    unoptimized
                                    sizes="(max-width: 1024px) 70vw, 400px"
                                    className="object-contain object-bottom drop-shadow-[0_32px_48px_rgba(0,0,0,0.14)]"
                                />
                            </div>

                            <div className="absolute bottom-7 right-1 rounded-full border border-white/70 bg-white/75 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-soft shadow-lg backdrop-blur-md">
                                Pure by nature
                            </div>
                        </div>
                    </Reveal>

                </div>
            </section>

            {/* COMPANY INFORMATION */}
            <section
                id="company-information"
                className="bg-paper py-[var(--section-y)]"
            >
                <div className="container-page">

                    <Reveal>
                        <div className="grid gap-10 border-b border-ink/10 pb-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">

                            <div>
                                <p className="eyebrow">
                                    Official company information
                                </p>

                                <h2 className="mt-4 text-4xl tracking-[-0.04em] md:text-5xl">
                                    Made by Bistar.
                                    <br />
                                    <span className="text-bistar">
                                        Made with care.
                                    </span>
                                </h2>
                            </div>

                            <div className="max-w-2xl">
                                <p className="text-lg leading-8 text-ink-soft">
                                    Bistar Beverages Pvt. Ltd. is based in Gujarat, India. This
                                    QR page brings together the company and manufacturing
                                    information for customers, along with a direct link to our
                                    main website.
                                </p>

                                <Link
                                    href="https://bistarwater.com"
                                    className="mt-7 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-bistar transition hover:gap-5"
                                >
                                    Explore Bistar online <span aria-hidden>↗</span>
                                </Link>
                            </div>

                        </div>
                    </Reveal>

                    {/* MANUFACTURER AND FSSAI */}
                    <Reveal delay={80}>
                        <div className="grid gap-10 py-12 md:grid-cols-2 md:gap-16">

                            <div>
                                <p className="eyebrow">Manufacturer</p>

                                <h3 className="mt-4 text-2xl font-medium tracking-tight">
                                    Bistar Beverages Pvt. Ltd.
                                </h3>

                                <p className="mt-4 max-w-md text-sm leading-7 text-ink-soft">
                                    {site.units[0].address}
                                </p>
                            </div>

                            <div>
                                <p className="eyebrow">Food safety licence</p>

                                <div className="mt-4 flex items-center gap-5">

                                    <div className="relative flex h-[66px] w-[116px] shrink-0 items-center justify-start">
                                        <Image
                                            src="/images/certifications/fssai.png"
                                            alt="FSSAI official logo"
                                            width={116}
                                            height={66}
                                            unoptimized
                                            className="h-full w-full object-contain object-left"
                                        />
                                    </div>

                                    <span className="h-10 w-px bg-ink/15" />

                                    <div>
                                        <p className="text-[10px] uppercase tracking-[0.15em] text-muted">
                                            FSSAI licence number
                                        </p>

                                        <p className="mt-1 text-xl font-semibold tracking-wide">
                                            10726998000271
                                        </p>
                                    </div>

                                </div>
                            </div>

                        </div>
                    </Reveal>

                    {/* QUALITY AND CONTACT */}
                    <Reveal delay={120}>
                        <div className="grid gap-10 border-t border-ink/10 py-12 md:grid-cols-2 md:gap-16">

                            <div>
                                <p className="eyebrow">
                                    Quality & responsibility
                                </p>

                                <h3 className="mt-4 text-3xl tracking-[-0.03em]">
                                    Quality in every detail.
                                </h3>

                                <p className="mt-4 max-w-lg text-sm leading-7 text-ink-soft">
                                    We believe in quality-focused production, responsible
                                    packaging and doing our part for a cleaner environment.
                                </p>

                                <div className="mt-7 flex flex-wrap gap-x-7 gap-y-4 text-sm font-medium text-ink-soft">

                                    <span className="inline-flex items-center gap-2">
                                        <span className="text-xl text-[#31965c]">♻</span>
                                        Recyclable packaging
                                    </span>

                                    <span className="inline-flex items-center gap-2">
                                        <span className="text-xl text-[#4b9b3e]">♧</span>
                                        Save environment
                                    </span>

                                    <span className="inline-flex items-center gap-2">
                                        <span className="text-xl text-bistar">✳</span>
                                        Swachh Bharat
                                    </span>

                                </div>
                            </div>

                            <div>
                                <p className="eyebrow">Get in touch</p>

                                <h3 className="mt-4 text-3xl tracking-[-0.03em]">
                                    We are here to help.
                                </h3>

                                <div className="mt-5 flex flex-col gap-3 text-sm text-ink-soft">

                                    {site.phones.map((phone) => (
                                        <a
                                            key={phone.href}
                                            href={phone.href}
                                            className="w-fit transition hover:text-bistar"
                                        >
                                            {phone.display}
                                        </a>
                                    ))}

                                    <a
                                        href={`mailto:${site.email}`}
                                        className="w-fit transition hover:text-bistar"
                                    >
                                        {site.email}
                                    </a>

                                </div>
                            </div>

                        </div>
                    </Reveal>

                </div>
            </section>

            {/* BISTAR VALUES & SUSTAINABILITY INITIATIVES */}
            <section className="overflow-hidden border-t border-ink/8 bg-paper py-[var(--section-y)]">

                <div className="container-page">
                    <Reveal>
                        <p className="eyebrow">
                            Our values & initiatives
                        </p>

                        <h2 className="mt-4 max-w-3xl text-4xl md:text-5xl">
                            Small actions. A better tomorrow.
                        </h2>

                        <p className="mt-5 max-w-2xl text-ink-soft">
                            A showcase of the values Bistar supports — responsible packaging,
                            water conservation and care for our surroundings.
                        </p>
                    </Reveal>
                </div>

                {/* INITIATIVES MARQUEE */}
                <div className="relative mt-10 space-y-5">

                    <div
                        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-paper to-transparent md:w-36"
                        aria-hidden
                    />

                    <div
                        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-paper to-transparent md:w-36"
                        aria-hidden
                    />

                    {initiativeLogoRows.map((row, rowIndex) => {
                        const isReverse = rowIndex % 2 === 1;
                        const items = [...row, ...row, ...row];

                        return (
                            <div
                                key={rowIndex}
                                className="marquee-row flex overflow-hidden py-2"
                            >
                                <div
                                    className={
                                        isReverse
                                            ? "animate-marquee-right flex shrink-0 items-center gap-6 pr-6"
                                            : "animate-marquee-left flex shrink-0 items-center gap-6 pr-6"
                                    }
                                >
                                    {items.map((item, idx) => (
                                        <div
                                            key={`${item.logo}-${idx}`}
                                            className="group flex h-[260px] min-w-[250px] shrink-0 flex-col items-center justify-between rounded-2xl border border-ink/8 bg-paper-2 px-5 py-5 transition duration-300 hover:-translate-y-1 hover:border-bistar/30 hover:bg-white hover:shadow-[0_16px_38px_rgba(17,17,17,0.09)] sm:min-w-[280px]"
                                        >

                                            {/* LOGO */}
                                            <div className="relative flex h-[160px] w-full items-center justify-center overflow-hidden px-2">

                                                <Image
                                                    src={item.logo}
                                                    alt={item.name}
                                                    fill
                                                    unoptimized
                                                    sizes="280px"
                                                    className="object-contain object-center transition duration-500 group-hover:scale-105"
                                                />

                                            </div>

                                            {/* NAME AND DESCRIPTION */}
                                            <div className="w-full text-center">
                                                <h3 className="text-sm font-semibold leading-5 text-ink">
                                                    {item.name}
                                                </h3>

                                                <p className="mt-1.5 text-xs leading-5 text-ink-soft">
                                                    {item.describe}
                                                </p>
                                            </div>

                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}

                </div>
            </section>

            {/* TRUSTED CLIENTS */}
            <section className="overflow-hidden border-t border-ink/8 bg-paper-2 py-[var(--section-y)]">

                <div className="container-page">
                    <Reveal>
                        <p className="eyebrow">
                            Trusted by
                        </p>

                        <h2 className="mt-4 max-w-3xl text-4xl md:text-5xl">
                            Valuable clients across hospitality, retail and more.
                        </h2>

                        <p className="mt-5 max-w-2xl text-ink-soft">
                            A selection of organisations that rely on Bistar Beverages.
                        </p>
                    </Reveal>
                </div>

                {/* CLIENT LOGO MARQUEE */}
                <div className="relative mt-12 space-y-5">

                    <div
                        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-paper-2 to-transparent md:w-36"
                        aria-hidden
                    />

                    <div
                        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-paper-2 to-transparent md:w-36"
                        aria-hidden
                    />

                    {clientLogoRows.map((row, rowIndex) => {
                        const isReverse = rowIndex % 2 === 1;
                        const items = [...row, ...row];

                        return (
                            <div
                                key={rowIndex}
                                className="marquee-row flex overflow-hidden py-1"
                            >
                                <div
                                    className={
                                        isReverse
                                            ? "animate-marquee-right flex shrink-0 items-center gap-6 pr-6"
                                            : "animate-marquee-left flex shrink-0 items-center gap-6 pr-6"
                                    }
                                >
                                    {items.map((client, idx) => (
                                        <div
                                            key={`${client.name}-${idx}`}
                                            className="flex h-32 min-w-[240px] items-center justify-center rounded-2xl border border-ink/8 bg-paper px-5 py-4 shadow-[0_8px_24px_rgba(17,17,17,0.04)] transition duration-300 hover:border-bistar/30 hover:shadow-[0_12px_32px_rgba(17,17,17,0.08)] sm:min-w-[260px]"
                                        >
                                            <div className="relative h-24 w-52">
                                                <Image
                                                    src={client.logo}
                                                    alt={client.name}
                                                    fill
                                                    unoptimized
                                                    className="object-contain"
                                                    sizes="208px"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* FOOTER - CURRENTLY DISABLED */}

            {/*
            <footer className="relative overflow-hidden bg-[#171217] text-white">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-bistar/25 to-transparent" />

                <div className="container-page relative grid gap-8 py-12 md:grid-cols-[1fr_auto] md:items-end">

                    <div>
                        <Link
                            href="https://bistarwater.com"
                            className="font-serif text-5xl tracking-[-0.07em] text-white"
                        >
                            Bistar<span className="text-bistar">®</span>
                        </Link>

                        <p className="mt-4 max-w-md text-sm leading-7 text-white/55">
                            A refreshing part of everyday life. Discover the complete Bistar
                            range and our brand story on the official website.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-5 text-xs font-medium uppercase tracking-[0.15em] text-white/65">
                        <Link href="https://bistarwater.com" className="transition hover:text-white">
                            Main Website ↗
                        </Link>

                        <Link href="https://bistarwater.com/products" className="transition hover:text-white">
                            Products ↗
                        </Link>

                        <a href="#company-information" className="transition hover:text-white">
                            Company Info ↑
                        </a>
                    </div>

                    <div className="border-t border-white/15 pt-5 text-xs text-white/40 md:col-span-2">
                        © {new Date().getFullYear()} {site.legalName}. All rights reserved.
                    </div>

                </div>
            </footer>
            */}

        </main>
    );
}
