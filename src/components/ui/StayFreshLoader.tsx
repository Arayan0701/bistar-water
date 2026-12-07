
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface Drop {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  phase: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  r: number;
  color: string;
}

interface FloatingPlus {
  id: number;
  x: number;
  y: number;
}

const MAX_FILL_DROPS = 10;

export function StayFreshLoader({ manual = false }: { manual?: boolean }) {
  const [visible, setVisible] = useState(manual);
  const [fading, setFading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [paused, setPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(true);
  const [plusOnes, setPlusOnes] = useState<FloatingPlus[]>([]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bottleRef = useRef<HTMLDivElement>(null);
  const targetXRef = useRef<number | null>(null);
  const currentXRef = useRef<number>(0);
  const pausedRef = useRef(false);
  const plusIdRef = useRef(0);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Register Service Worker for offline support
  useEffect(() => {
    if (
      process.env.NODE_ENV === "production" &&
      "serviceWorker" in navigator
    ) {
      navigator.serviceWorker
        .register("/sw.js")
        .catch((error) => {
          console.error("Service Worker registration failed:", error);
        });
    }
  }, []);

  // Track online/offline & page readiness
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const isOfflineNow = !navigator.onLine;
      setOffline(isOfflineNow);

      if (manual) {
        setVisible(true);
        return;
      }

      if (document.readyState !== "complete" || isOfflineNow) {
        setVisible(true);
      }
    });

    const dismiss = () => {
      if (manual || !navigator.onLine) return;
      setFading(true);
      window.setTimeout(() => setVisible(false), 450);
    };

    const handleLoad = () => dismiss();

    const handleOnline = () => {
      setOffline(false);
      if (!manual && document.readyState === "complete") {
        dismiss();
      }
    };

    const handleOffline = () => {
      setOffline(true);
      setFading(false);
      setVisible(true);
    };

    window.addEventListener("load", handleLoad);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("load", handleLoad);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [manual]);

  // 2D Canvas Game Loop
  useEffect(() => {
    if (!visible) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    if (targetXRef.current === null) {
      targetXRef.current = width / 2;
      currentXRef.current = width / 2;
    }

    const drops: Drop[] = [];
    const particles: Particle[] = [];

    let rafId = 0;
    let lastSpawn = 0;

    const bottleWidth = 104;
    const bottleHeight = 196;
    const bottleBottomOffset = 28;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;

      if (targetXRef.current !== null) {
        targetXRef.current = Math.max(
          bottleWidth / 2 + 12,
          Math.min(
            width - bottleWidth / 2 - 12,
            targetXRef.current
          )
        );
      }
    };

    const spawnDrop = () => {
      const r = 11 + Math.random() * 7;

      drops.push({
        x:
          r +
          16 +
          Math.random() * Math.max(40, width - (r + 16) * 2),
        y: -r * 2,
        r,
        vy: reducedMotion ? 1.8 : 2.6 + Math.random() * 2.2,
        drift: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
      });
    };

    const spawnSplash = (
      x: number,
      y: number,
      isCatch: boolean
    ) => {
      const count = reducedMotion ? 4 : isCatch ? 12 : 6;

      for (let i = 0; i < count; i++) {
        const angle = isCatch
          ? -Math.PI * Math.random()
          : -Math.PI * (0.15 + Math.random() * 0.7);

        const speed =
          (isCatch ? 2.0 : 1.2) + Math.random() * 2.8;

        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          alpha: 1,
          r: (isCatch ? 2.5 : 2) + Math.random() * 2.5,
          color:
            isCatch && i % 3 === 0
              ? "#F60293"
              : "#45BDF2",
        });
      }
    };

    const triggerPlusOne = (x: number, y: number) => {
      const id = ++plusIdRef.current;

      setPlusOnes((prev) => [
        ...prev.slice(-4),
        { id, x, y },
      ]);

      window.setTimeout(() => {
        setPlusOnes((prev) =>
          prev.filter((item) => item.id !== id)
        );
      }, 750);
    };

    const drawDrop = (d: Drop) => {
      ctx.save();
      ctx.translate(d.x, d.y);

      ctx.beginPath();
      ctx.moveTo(0, -d.r * 1.3);
      ctx.bezierCurveTo(
        d.r * 0.92,
        -d.r * 0.2,
        d.r,
        d.r * 0.6,
        0,
        d.r
      );
      ctx.bezierCurveTo(
        -d.r,
        d.r * 0.6,
        -d.r * 0.92,
        -d.r * 0.2,
        0,
        -d.r * 1.3
      );
      ctx.closePath();

      const grad = ctx.createRadialGradient(
        -d.r * 0.25,
        -d.r * 0.1,
        2,
        0,
        0,
        d.r * 1.25
      );

      grad.addColorStop(0, "#E8F8FF");
      grad.addColorStop(0.55, "#45BDF2");
      grad.addColorStop(1, "#0EA5E9");

      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(
        -d.r * 0.26,
        -d.r * 0.15,
        d.r * 0.22,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fill();

      ctx.restore();
    };

    const loop = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      const minX = bottleWidth / 2 + 12;
      const maxX = width - bottleWidth / 2 - 12;

      const desiredX = Math.max(
        minX,
        Math.min(
          maxX,
          targetXRef.current ?? width / 2
        )
      );

      currentXRef.current +=
        (desiredX - currentXRef.current) * 0.22;

      if (bottleRef.current) {
        bottleRef.current.style.transform =
          `translate3d(${currentXRef.current - bottleWidth / 2}px, 0, 0)`;
      }

      if (!pausedRef.current) {
        if (time - lastSpawn > 620 && drops.length < 14) {
          spawnDrop();
          lastSpawn = time;
        }

        const bottleTopY =
          height - bottleBottomOffset - bottleHeight;

        const catchTop = bottleTopY + 6;
        const catchBottom = bottleTopY + 46;
        const catchHalfWidth = 30;

        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];

          d.y += d.vy;
          d.x +=
            Math.sin(time * 0.0022 + d.phase) * 0.35 +
            d.drift;

          const inY =
            d.y + d.r >= catchTop &&
            d.y - d.r <= catchBottom;

          const inX =
            Math.abs(d.x - currentXRef.current) <=
            catchHalfWidth + d.r * 0.5;

          if (inY && inX) {
            drops.splice(i, 1);
            spawnSplash(d.x, catchTop, true);
            setScore((s) => s + 1);
            triggerPlusOne(
              currentXRef.current,
              bottleTopY - 12
            );
            continue;
          }

          drawDrop(d);

          if (d.y - d.r > height - 8) {
            drops.splice(i, 1);
            spawnSplash(d.x, height - 10, false);
          }
        }
      } else {
        for (const d of drops) {
          drawDrop(d);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.alpha -= 0.032;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener("resize", handleResize);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [visible]);

  if (!visible) return null;

  const fillPercent = Math.min(
    100,
    Math.round((score / MAX_FILL_DROPS) * 100)
  );

  const updatePointer = (clientX: number) => {
    targetXRef.current = clientX;
    if (showHint) setShowHint(false);
  };

  const handleSkip = () => {
    if (manual) {
      window.location.href = "/";
      return;
    }

    setFading(true);
    window.setTimeout(() => setVisible(false), 350);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      onPointerMove={(e) => updatePointer(e.clientX)}
      onPointerDown={(e) => updatePointer(e.clientX)}
      onTouchMove={(e) => {
        if (e.touches[0]) {
          updatePointer(e.touches[0].clientX);
        }
      }}
      className={`fixed inset-0 z-[9999] touch-none select-none overflow-hidden bg-gradient-to-b from-white via-[#FFF5FA] to-[#EAF8FF] transition-opacity duration-400 ${fading
        ? "pointer-events-none opacity-0"
        : "opacity-100"
        }`}
    >
      {/* Background Ambient Glows */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[#F60293]/8 blur-3xl"
        aria-hidden
      />

      <div
        className="pointer-events-none absolute bottom-0 left-1/2 h-64 w-full max-w-2xl -translate-x-1/2 rounded-full bg-[#45BDF2]/15 blur-3xl"
        aria-hidden
      />

      {/* Falling Drops Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      {/* Top HUD */}
      <header className="relative z-30 mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 pt-5 md:px-8 md:pt-7">
        <div className="flex flex-col">
          <span className="font-display text-xl font-bold tracking-tight text-[#F60293] md:text-2xl">
            Bistar
          </span>

          <span className="font-sans text-[0.65rem] font-semibold tracking-[0.18em] uppercase text-[#6b6b6b]">
            Catch the Drops
          </span>
        </div>

        {/* Score */}
        <div className="flex flex-col items-center rounded-2xl border border-[#45BDF2]/30 bg-white/85 px-4 py-2 shadow-[0_8px_24px_rgba(17,17,17,0.06)] backdrop-blur-md md:px-6">
          <span className="font-sans text-[0.62rem] font-bold tracking-[0.18em] uppercase text-[#6b6b6b]">
            Drops Collected
          </span>

          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-2xl font-bold leading-none text-[#111111] md:text-3xl">
              {score}
            </span>

            <span className="font-sans text-xs font-semibold text-[#45BDF2]">
              {fillPercent}% full
            </span>
          </div>

          <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-[#EAF8FF] md:w-36">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#45BDF2] to-[#F60293] transition-all duration-300"
              style={{ width: `${fillPercent}%` }}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPaused((p) => !p);
            }}
            className="rounded-full border border-[#111111]/12 bg-white/85 px-3 py-1.5 font-sans text-xs font-semibold text-[#111111] shadow-sm transition hover:border-[#45BDF2] hover:text-[#0284C7]"
          >
            {paused ? "Resume" : "Pause"}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSkip();
            }}
            className="px-2 py-1.5 font-sans text-xs font-semibold tracking-wider uppercase text-[#6b6b6b] transition hover:text-[#F60293]"
          >
            Skip
          </button>
        </div>
      </header>

      {/* Offline Banner */}
      {offline ? (
        <div className="pointer-events-none relative z-30 mt-3 flex justify-center px-4">
          <p className="rounded-full border border-[#F60293]/30 bg-[#FFF0F7]/95 px-4 py-1.5 font-sans text-xs font-medium text-[#F60293] shadow-sm">
            You&apos;re offline – Enjoy a little water break!
          </p>
        </div>
      ) : null}

      {/* Instruction */}
      {showHint ? (
        <div className="pointer-events-none absolute inset-x-0 top-1/3 z-20 flex flex-col items-center px-6 text-center">
          <p className="font-display text-2xl font-semibold text-[#111111] md:text-3xl">
            Move the bottle to catch the drops!
          </p>

          <div className="mt-3 flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 font-sans text-xs font-medium text-[#3a3a3a] shadow-sm">
            <span className="inline-block animate-bounce text-[#F60293]">
              ↔
            </span>
            <span>Drag or move pointer left &amp; right</span>
          </div>
        </div>
      ) : null}

      {/* Floating +1 Indicators */}
      {plusOnes.map((item) => (
        <span
          key={item.id}
          className="pointer-events-none absolute z-30 -translate-x-1/2 font-display text-xl font-bold text-[#F60293] drop-shadow-sm animate-bounce"
          style={{ left: item.x, top: item.y }}
        >
          +1
        </span>
      ))}

      {/* Bistar Bottle */}
      <div
        ref={bottleRef}
        className="pointer-events-none absolute bottom-7 left-0 z-20 h-[196px] w-[104px] will-change-transform"
        style={{
          transform: "translate3d(calc(50vw - 52px), 0, 0)",
        }}
      >
        {/* Water Fill */}
        <div className="absolute inset-x-[18px] bottom-[10px] top-[52px] overflow-hidden rounded-b-[20px] rounded-t-[10px]">
          <div
            className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0EA5E9]/70 via-[#45BDF2]/60 to-[#93E2FF]/55 transition-all duration-300"
            style={{ height: `${fillPercent}%` }}
          >
            <div className="absolute -top-1.5 inset-x-0 h-3 rounded-[100%] bg-[#E0F4FF]/80" />
          </div>
        </div>

        <Image
          src="/images/products/Bistar-game.png"
          alt="Bistar Water Bottle"
          fill
          priority
          unoptimized
          className="relative z-10 object-contain drop-shadow-[0_14px_24px_rgba(17,17,17,0.16)]"
          sizes="104px"
        />
      </div>
    </div>
  );
}
