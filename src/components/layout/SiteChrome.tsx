"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export function SiteChrome() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const seen = sessionStorage.getItem("bistar-ready") === "1";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (seen || reduce) {
      const id = window.requestAnimationFrame(() => setLoaded(true));
      return () => window.cancelAnimationFrame(id);
    }

    const timer = window.setTimeout(() => {
      sessionStorage.setItem("bistar-ready", "1");
      setLoaded(true);
    }, 700);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <div className="grain" aria-hidden />
      <div className={`loader ${loaded ? "is-done" : ""}`} aria-hidden={loaded} role="status">
        <div className="relative text-center">
          <Image
            src="/images/logos/bistar game logo.png"
            alt="Bistar"
            width={180}
            height={56}
            className="mx-auto h-12 w-auto object-contain"
            priority
          />
        </div>
      </div>
    </>
  );
}
