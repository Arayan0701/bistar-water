import Image from "next/image";
import Link from "next/link";
import { nav, site } from "@/data/site";
import { brands } from "@/data/products";

export function Footer() {
  return (
    <footer className="border-t border-ink/8 bg-paper text-ink">
      <div className="container-page pt-16 pb-6 md:pt-20 md:pb-8">        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-md">
          <Image
            src="/images/logos/bistar game logo.png"
            alt="Bistar"
            width={150}
            height={48}
            className="h-9 w-auto max-w-[150px] object-contain object-left"
            unoptimized
          />
          <p className="mt-6 text-sm leading-7 text-ink-soft">
            Bistar is a leading packaged drinking water brand, trusted across retail, HORECA and
            distribution.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={site.phones[0].href} className="magnetic btn-pink focus-ring !px-4 !py-2.5 text-[0.72rem]">
              {site.phones[0].display}
            </a>
            <a href={`mailto:${site.email}`} className="magnetic btn-dark focus-ring !px-4 !py-2.5 text-[0.72rem]">
              Email
            </a>
            {/* <a href="https://heyzine.com/flip-book/f5db04d29a.html" className="magnetic btn-dark focus-ring !px-4 !py-2.5 text-[0.72rem]">
                BistarBrochure
              </a>
              <a href="https://heyzine.com/flip-book/4a9b7bce32.html" className="magnetic btn-dark focus-ring !px-4 !py-2.5 text-[0.72rem]">
                Rewake - Brochure
              </a> */}
          </div>
        </div>

        <div className="grid flex-1 gap-10 sm:grid-cols-3">
          <div>
            <h3 className="text-[0.68rem] tracking-[0.18em] uppercase text-muted">Navigate</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="focus-ring hover:text-bistar">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-[0.68rem] tracking-[0.18em] uppercase text-muted">Brands</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {Object.values(brands).map((brand) => (
                <li key={brand.href}>
                  <Link href={brand.href} className="focus-ring hover:text-bistar">
                    {brand.name}
                  </Link>
                </li>
              ))}
            </ul>

            <h3 className="mt-8 text-[0.68rem] tracking-[0.18em] uppercase text-muted">Social</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <a href={site.social.facebook} target="_blank" rel="noreferrer" className="focus-ring hover:text-bistar">
                  Facebook
                </a>
              </li>
              <li>
                <a href={site.social.instagram} target="_blank" rel="noreferrer" className="focus-ring hover:text-bistar">
                  Instagram
                </a>
              </li>
              <li>
                <a href={site.social.linkedin} target="_blank" rel="noreferrer" className="focus-ring hover:text-bistar">
                  LinkedIn
                </a>
              </li>
              <li>
                <a href={site.social.youtube} target="_blank" rel="noreferrer" className="focus-ring hover:text-bistar">
                  YouTube
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-[0.68rem] tracking-[0.18em] uppercase text-muted">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-ink-soft">
              {site.units.map((unit) => (
                <li key={unit.name}>
                  <strong className="block text-ink">{unit.name}</strong>
                  {unit.address}
                </li>
              ))}
              <li>
                <a href={site.phones[0].href} className="focus-ring">
                  {site.phones[0].display}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="focus-ring">
                  {site.email}
                </a>
              </li>

            </ul>
          </div>
        </div>
      </div>


        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-ink/8 pt-6 sm:flex-row">
          {/* COPYRIGHT */}
          <p className="text-xs text-muted">
            © {site.legalName} All rights reserved.
          </p>
        </div>
      </div>
    </footer>

  );
}
