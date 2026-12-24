"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Snowflake, Sparkles, X } from "lucide-react";

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  speedX: number;
  opacity: number;
  swayPhase: number;
}

export default function ChristmasVibe() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ribbonDismissed, setRibbonDismissed] = useState(false);

  const isExcludedRoute =
    pathname?.startsWith("/payment-details") ||
    pathname?.startsWith("/indian-bank") ||
    pathname?.startsWith("/admin");

  // Smooth, lightweight snowfall canvas
  useEffect(() => {
    if (isExcludedRoute) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const flakeCount = width < 768 ? 42 : 75;
    const flakes: Flake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 3,
      speedY: 0.45 + Math.random() * 1.15,
      speedX: (Math.random() - 0.5) * 0.4,
      opacity: 0.35 + Math.random() * 0.55,
      swayPhase: Math.random() * Math.PI * 2,
    }));

    let animationFrameId = 0;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark";

      for (const f of flakes) {
        f.swayPhase += 0.012;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.swayPhase) * 0.35;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        // Soft icy-blue tint in light mode so snow is clearly visible on cream, pure white in dark mode
        ctx.fillStyle = isDark
          ? `rgba(255, 255, 255, ${f.opacity})`
          : `rgba(143, 184, 216, ${Math.min(f.opacity + 0.18, 0.92)})`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [isExcludedRoute]);

  if (isExcludedRoute) {
    return null;
  }

  return (
    <>
      {/* Fullscreen Snowfall Overlay */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 h-full w-full"
      />

      {/* Festive Holiday Top Strip (below fixed navbar) */}
      {!ribbonDismissed && (
        <div
          role="region"
          aria-label="Christmas holiday greeting"
          className="relative z-20 mt-16 lg:mt-20 -mb-16 lg:-mb-20 bg-gradient-to-r from-[#0B1D3A] via-[#13315C] to-[#0B1D3A] text-white border-b border-[#F26A21]/30"
        >
          {/* Twinkling festive dots */}
          <div
            aria-hidden="true"
            className="h-[2px] w-full bg-gradient-to-r from-[#C62828] via-[#FFD54F] to-[#2E7D32] opacity-85"
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 mx-auto sm:mx-0 flex-wrap justify-center">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C62828]/25 border border-[#EF5350]/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FFD54F]">
                <Sparkles className="w-3 h-3" />
                Holiday Season
              </span>
              <span className="text-white/90 font-medium flex items-center gap-1.5">
                <Snowflake className="w-3.5 h-3.5 text-[#8FB8D8] animate-spin [animation-duration:10s]" />
                <span>
                  Merry Christmas from Nexora — unwrap your next career milestone
                </span>
              </span>
              <Link
                href="/shop#shop-products"
                className="font-bold text-[#F26A21] hover:text-[#FF8A4C] underline underline-offset-2 transition-colors"
              >
                Explore Holiday Plans →
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setRibbonDismissed(true)}
              aria-label="Dismiss holiday banner"
              className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
