import type { Metadata } from "next";
import { ContactForm } from "@/components/ui/ContactForm";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Bistar Beverages Pvt. Ltd. in Rajkot for premium bottled water solutions.",
};

const mapSrc =
  "https://www.google.com/maps?q=LS%201012%2C%20Plot%20No.1%2C%20Lotus%20Park%2C%20village-Chibhda%2C%20Ta.%20Lodhika%2C%20Dist.%20Rajkot%20-%20360035&output=embed";

export default function ContactPage() {
  return (
    <div className="pt-28">
      <section className="container-page pb-10">
        <p className="eyebrow">Contact</p>
        <h1 className="mt-4 text-4xl md:text-6xl">Contact Information</h1>
      </section>
      <section className="container-page grid gap-10 pb-20 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-8">
          {site.units.map((unit) => (
            <article key={unit.name} className="rounded-[1.4rem] bg-foam p-7 border border-ink/8">
              <h2 className="font-display text-xl">{unit.name}</h2>
              <p className="mt-3 text-ink-soft">{unit.address}</p>
            </article>
          ))}
          <article className="rounded-[1.4rem] bg-foam p-7 border border-ink/8">
            <h2 className="font-display text-xl">Email Drop Us</h2>
            <a href={`mailto:${site.email}`} className="mt-3 block text-lg">
              {site.email}
            </a>
          </article>
          <article className="rounded-[1.4rem] bg-foam p-7 border border-ink/8">
            <h2 className="font-display text-xl">Call for Help</h2>
            <div className="mt-3 space-y-1 text-lg">
              {site.phones.map((p) => (
                <a key={p.href} href={p.href} className="block">
                  {p.display}
                </a>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted">
              {site.hours.primary}. {site.hours.note}
            </p>
          </article>
        </div>
        <div className="rounded-[1.6rem] bg-paper-2 p-8 md:p-12">
          <h2 className="text-4xl">Contact Form</h2>
          <div className="mt-8">
            <ContactForm compact />
          </div>
        </div>
      </section>
      <section className="container-page pb-24">
        <div className="overflow-hidden rounded-[1.6rem] border border-ink/8">
          <iframe
            title="Bistar Beverages Unit 1, Rajkot"
            src={mapSrc}
            className="h-[420px] w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  );
}
