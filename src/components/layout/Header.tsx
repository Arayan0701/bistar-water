
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { nav, site } from "@/data/site";
import { cn } from "@/lib/cn";

export function Header() {
  const [open, setOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div className="pointer-events-auto w-full border-b border-ink/8 bg-paper/95 text-ink backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1180px] items-center justify-between gap-4 px-4 py-3 md:px-6">

          {/* LOGO */}
          <Link
            href="/"
            className="focus-ring relative z-10 flex h-9 w-[120px] shrink-0 items-center md:w-[140px]"
            aria-label="Bistar Water home"
          >
            <Image
              src="/images/logos/bistar game logo.png"
              alt="Bistar"
              width={140}
              height={44}
              className="h-8 w-auto max-h-9 max-w-full object-contain object-left"
              priority
              unoptimized
            />
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav
            className="hidden items-center gap-8 lg:flex"
            aria-label="Primary"
          >
            {nav.map((item) => {
              const hasChildren =
                "children" in item &&
                Array.isArray(item.children) &&
                item.children.length > 0;

              if (hasChildren) {
                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setProductsOpen(true)}
                    onMouseLeave={() => setProductsOpen(false)}
                  >
                    <Link
                      href={item.href}
                      className="focus-ring text-[0.7rem] tracking-[0.16em] uppercase text-ink/80"
                      aria-expanded={productsOpen}
                      aria-haspopup="true"
                      onClick={() => setProductsOpen(false)}
                    >
                      {item.label}
                    </Link>

                    <div
                      className={cn(
                        "absolute left-1/2 top-full w-52 -translate-x-1/2 pt-3 transition",
                        productsOpen
                          ? "visible opacity-100"
                          : "invisible opacity-0"
                      )}
                    >
                      <div className="rounded-xl border border-ink/8 bg-paper p-1.5 shadow-lg">
                        {item.children?.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className="focus-ring block rounded-lg px-3 py-2 text-sm hover:bg-ink/4"
                            onClick={() => setProductsOpen(false)}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="focus-ring text-[0.7rem] tracking-[0.16em] uppercase text-ink/80"
                >
                  {item.label}
                </Link>
              );
            })}

            {/* PLAY GAME - SAME NAV STYLE */}
            <Link
              href="/game"
              className="focus-ring text-[0.7rem] tracking-[0.16em] uppercase text-ink/80 transition hover:text-[#F60293]"
            >
              PLAY GAME
            </Link>
          </nav>

          {/* DESKTOP CONTACT */}
          <div className="hidden items-center gap-5 lg:flex">
            <a
              href={site.phones[0].href}
              className="focus-ring text-sm text-ink/80"
            >
              {site.phones[0].display}
            </a>

            <Link
              href="/contact"
              className="magnetic btn-pink focus-ring !px-4 !py-2 text-[0.7rem]"
            >
              Contact
            </Link>
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            className="focus-ring relative z-50 grid h-10 w-10 place-items-center rounded-full border border-ink/15 lg:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">Menu</span>

            <span className="flex w-4 flex-col gap-1">
              <span
                className={cn(
                  "h-px w-full bg-ink transition",
                  open && "translate-y-[5px] rotate-45"
                )}
              />
              <span
                className={cn(
                  "h-px w-full bg-ink transition",
                  open && "opacity-0"
                )}
              />
              <span
                className={cn(
                  "h-px w-full bg-ink transition",
                  open && "-translate-y-[5px] -rotate-45"
                )}
              />
            </span>
          </button>
        </div>
      </div>

      {/* MOBILE NAVIGATION */}
      <div
        className={cn(
          "pointer-events-auto fixed inset-0 z-40 bg-paper px-6 pt-24 text-ink transition-transform duration-300 lg:hidden",
          open
            ? "translate-x-0"
            : "pointer-events-none translate-x-full"
        )}
        aria-hidden={!open}
      >
        <nav
          className="flex flex-col gap-5"
          aria-label="Mobile"
        >
          {nav.map((item) => (
            <div key={item.label}>
              <Link
                href={item.href}
                tabIndex={open ? 0 : -1}
                className="focus-ring text-2xl"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>

              {"children" in item && item.children ? (
                <div className="mt-3 flex flex-col gap-2 pl-1">
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      tabIndex={open ? 0 : -1}
                      className="focus-ring text-base text-muted"
                      onClick={() => setOpen(false)}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ))}

          {/* MOBILE PLAY GAME */}
          <Link
            href="/game"
            tabIndex={open ? 0 : -1}
            className="focus-ring text-2xl transition hover:text-[#F60293]"
            onClick={() => setOpen(false)}
          >
            PLAY GAME
          </Link>

          <Link
            href="/contact"
            tabIndex={open ? 0 : -1}
            className="magnetic btn-pink focus-ring mt-4 w-fit"
            onClick={() => setOpen(false)}
          >
            Contact Us
          </Link>
        </nav>
      </div>
    </header>
  );
}
