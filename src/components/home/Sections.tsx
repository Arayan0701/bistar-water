import Link from "next/link";
import { products } from "@/data/products";
import { aboutHome, trustedClaims } from "@/data/site";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { ProductCard } from "@/components/ui/ProductCard";

export function TrustStrip() {
  return (
    <section className="bg-paper py-[var(--section-y)]">
      <div className="container-page">
        <SectionHeading kicker="Bistar Water" title="A Trusted Name In Bottled Water Industry" />
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {trustedClaims.map((item, i) => (
            <Reveal key={item.title} delay={i * 80}>
              <article className="h-full rounded-[1.4rem] border border-ink/8 bg-foam p-7">
                <span className="font-serif text-4xl text-bistar/70">0{i + 1}</span>
                <h3 className="mt-5 font-display text-xl">{item.title}</h3>
                <p className="mt-3 text-ink-soft">{item.copy}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AboutIntro() {
  return (
    <section className="overflow-hidden bg-ink py-[var(--section-y)] text-paper">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2">
        <SectionHeading kicker={aboutHome.kicker} title={aboutHome.title} copy={aboutHome.copy} light />
        <Reveal>
          <ul className="columns-1 gap-8 sm:columns-2">
            {aboutHome.points.map((point) => (
              <li key={point} className="mb-4 border-b border-white/10 pb-4 text-paper/80">
                {point}
              </li>
            ))}
          </ul>
          <Link href="/products" className="magnetic btn-pink mt-8 inline-flex focus-ring">
            Explore Products
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function MarqueeStrip() {
  const items = [
    "Maximum Purity",
    "Chlorine Free",
    "5 Steps Filtration",
    "Export Quality",
    "Laboratory Water Analysis",
    "Mineralized Water",
    "Rewake",
    "Max Beverages",
  ];
  const loop = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-ink/8 bg-paper-2 py-5">
      <div className="marquee-track gap-10 px-6 text-[0.78rem] tracking-[0.24em] uppercase text-ink/60">
        {loop.map((item, i) => (
          <span key={`${item}-${i}`} className="flex items-center gap-10">
            {item}
            <span className="h-1 w-1 rounded-full bg-bistar" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function ProductLine() {
  const featured = products.filter((p) =>
    ["bistar-water", "rewake", "happy-appy", "kutchhi-jeera", "fizzy-sprity", "mango"].includes(p.slug)
  );
  return (
    <section className="bg-paper py-[var(--section-y)]">
      <div className="container-page">
        <SectionHeading kicker="Products" title="The collection, in close-up." />
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
        <div className="mt-10">
          <Link href="/products" className="magnetic btn-dark focus-ring">
            View Products
          </Link>
        </div>
      </div>
    </section>
  );
}
