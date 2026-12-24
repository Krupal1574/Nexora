"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Gift, Snowflake, Sparkles, Star, X } from "lucide-react";

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  speedX: number;
  opacity: number;
  swayPhase: number;
  crystal: boolean;
  rotation: number;
  rotSpeed: number;
}

const STRING_LIGHT_COLORS = [
  "#EF4444", // Holly Red
  "#FBBF24", // Warm Gold
  "#22C55E", // Pine Green
  "#38BDF8", // Ice Blue
];

export default function ChristmasVibe() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ribbonDismissed, setRibbonDismissed] = useState(false);
  const [santaDismissed, setSantaDismissed] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);

  const isExcludedRoute =
    pathname?.startsWith("/payment-details") ||
    pathname?.startsWith("/indian-bank") ||
    pathname?.startsWith("/admin");

  // Show festive pop-up once per session on public pages
  useEffect(() => {
    if (isExcludedRoute) return;
    try {
      const seen = sessionStorage.getItem("nexora_xmas_popup_seen");
      if (!seen) {
        const timer = setTimeout(() => {
          setPopupOpen(true);
          sessionStorage.setItem("nexora_xmas_popup_seen", "true");
        }, 1800);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors
    }
  }, [isExcludedRoute]);

  // Multi-layered snowfall canvas (soft snow dots + 6-point crystal flakes)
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

    const flakeCount = width < 768 ? 44 : 80;
    const flakes: Flake[] = Array.from({ length: flakeCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: idx % 7 === 0 ? 4.2 + Math.random() * 2 : 1.4 + Math.random() * 2.6,
      speedY: 0.45 + Math.random() * 1.15,
      speedX: (Math.random() - 0.5) * 0.45,
      opacity: 0.35 + Math.random() * 0.55,
      swayPhase: Math.random() * Math.PI * 2,
      crystal: idx % 7 === 0,
      rotation: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.015,
    }));

    let animationFrameId = 0;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    const drawCrystal = (x: number, y: number, r: number, rot: number, color: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
      }
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark";

      for (const f of flakes) {
        f.swayPhase += 0.012;
        f.rotation += f.rotSpeed;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.swayPhase) * 0.38;

        if (f.y > height + 12) {
          f.y = -12;
          f.x = Math.random() * width;
        }
        if (f.x > width + 12) f.x = -12;
        if (f.x < -12) f.x = width + 12;

        const color = isDark
          ? `rgba(255, 255, 255, ${f.opacity})`
          : `rgba(110, 168, 212, ${Math.min(f.opacity + 0.22, 0.94)})`;

        if (f.crystal) {
          drawCrystal(f.x, f.y, f.r, f.rotation, color);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }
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

      {/* Festive Holiday Top Strip with Twinkling String Lights */}
      {!ribbonDismissed && (
        <div
          role="region"
          aria-label="Christmas holiday greeting"
          className="relative z-20 mt-16 lg:mt-20 -mb-16 lg:-mb-20 bg-gradient-to-r from-[#7F1D1D] via-[#0F2D1F] to-[#7F1D1D] text-white border-b border-[#FBBF24]/40 overflow-hidden shadow-sm"
        >
          {/* Twinkling String Lights Row */}
          <div
            aria-hidden="true"
            className="relative flex items-center justify-around px-3 py-1 bg-black/25 border-b border-white/10"
          >
            <div className="absolute inset-x-0 top-1/2 h-px bg-white/15" />
            {Array.from({ length: 20 }).map((_, idx) => (
              <span
                key={idx}
                className={`nx-light-bulb relative w-2 h-2.5 rounded-full ${
                  idx > 10 ? "hidden sm:inline-block" : "inline-block"
                }`}
                style={{
                  backgroundColor:
                    STRING_LIGHT_COLORS[idx % STRING_LIGHT_COLORS.length],
                  boxShadow: `0 0 10px ${
                    STRING_LIGHT_COLORS[idx % STRING_LIGHT_COLORS.length]
                  }`,
                  animationDelay: `${(idx % 4) * 0.35}s`,
                }}
              />
            ))}
          </div>

          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 mx-auto sm:mx-0 flex-wrap justify-center">
              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#C62828] to-[#991B1B] border border-[#FBBF24]/60 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#FEF3C7] shadow-sm">
                <Sparkles className="w-3 h-3 text-[#FBBF24]" />
                Christmas Sale · Up to 25% OFF
              </span>
              <span className="text-white/95 font-medium flex items-center gap-1.5 text-[11px] sm:text-xs">
                <Snowflake className="w-3.5 h-3.5 text-[#BAE6FD] shrink-0 animate-spin [animation-duration:10s]" />
                <span>365 Days Profile Marketing on Every Plan</span>
              </span>
              <button
                type="button"
                onClick={() => setPopupOpen(true)}
                className="inline-flex items-center gap-1 rounded-full bg-white/15 hover:bg-white/25 px-2.5 py-0.5 font-bold text-[#FDE68A] hover:text-white transition-colors cursor-pointer text-[11px]"
              >
                <Gift className="w-3 h-3" />
                <span>Unwrap Offer</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setRibbonDismissed(true)}
              aria-label="Dismiss holiday banner"
              className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Eye-Catching Mobile-Friendly Floating Santa Widget */}
      {!santaDismissed && (
        <div className="fixed bottom-20 left-3 sm:bottom-6 sm:left-6 z-40">
          <div className="nx-festive-pulse relative rounded-2xl bg-gradient-to-br from-[#FFFFFF] via-[#FFF7F5] to-[#ECFDF5] backdrop-blur-md border-2 border-[#C62828]/45 p-1.5 pr-3.5 flex items-center gap-2">
            {/* Discount Corner Pill */}
            <span className="absolute -top-2.5 left-3 rounded-full bg-gradient-to-r from-[#C62828] to-[#D97706] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white shadow">
              25% OFF
            </span>

            <button
              type="button"
              onClick={() => setSantaDismissed(true)}
              aria-label="Hide Santa"
              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#0F241B] text-white flex items-center justify-center shadow hover:bg-[#C62828] transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>

            <button
              type="button"
              onClick={() => setPopupOpen(true)}
              className="flex items-center gap-2 text-left cursor-pointer group pt-0.5"
              aria-label="Open Christmas Special Offers"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/santa.gif"
                alt="Merry Christmas Santa"
                width={54}
                height={54}
                className="w-11 h-11 sm:w-13 sm:h-13 object-contain shrink-0 transition-transform group-hover:scale-110"
              />
              <div className="leading-tight">
                <div className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#C62828]">
                  Merry Christmas!
                </div>
                <div className="text-[11px] sm:text-xs font-bold text-[#1B5E20] group-hover:text-[#C62828] transition-colors flex items-center gap-1">
                  <span>Holiday Gift</span>
                  <Gift className="w-3 h-3 text-[#D97706]" />
                </div>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Eye-Catching Mobile-First Christmas Special Pop-Up Modal */}
      {popupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="xmas-popup-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#06120C]/70 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setPopupOpen(false)}
        >
          <div
            className="relative w-full max-w-[94vw] sm:max-w-[440px] rounded-3xl overflow-hidden bg-white border-2 border-[#FBBF24]/60 shadow-[0_28px_90px_rgba(0,0,0,0.55)] animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Candy-Cane Top Accent Bar */}
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-[repeating-linear-gradient(45deg,#C62828,#C62828_12px,#FFFFFF_12px,#FFFFFF_24px,#1B5E20_24px,#1B5E20_36px)]"
            />

            {/* Close Button */}
            <button
              type="button"
              onClick={() => setPopupOpen(false)}
              aria-label="Close Christmas pop-up"
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/25 hover:bg-black/40 text-white flex items-center justify-center transition-colors cursor-pointer backdrop-blur-sm"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Festive Header */}
            <div className="relative bg-gradient-to-br from-[#7F1D1D] via-[#B91C1C] to-[#14532D] px-6 pt-6 pb-6 text-center text-white overflow-hidden">
              {/* Decorative Stars */}
              <Star className="w-4 h-4 text-[#FDE68A]/50 fill-[#FDE68A]/30 absolute top-6 left-6 animate-pulse" />
              <Star className="w-3.5 h-3.5 text-[#FDE68A]/60 fill-[#FDE68A]/40 absolute bottom-8 right-7 animate-pulse" />

              <div className="inline-flex items-center gap-1.5 rounded-full bg-black/25 border border-[#FDE68A]/50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[#FDE68A] mb-3 shadow-sm">
                <Sparkles className="w-3 h-3" />
                <span>Limited Time Christmas Offer</span>
              </div>

              {/* Animated Santa with Warm Gold Halo */}
              <div className="relative mx-auto w-24 h-24 sm:w-28 sm:h-28 mb-3 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-[#FBBF24]/25 blur-xl animate-pulse" />
                <div className="relative w-full h-full rounded-full bg-white/15 border-2 border-[#FDE68A]/45 flex items-center justify-center shadow-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/santa.gif"
                    alt="Santa Claus waving"
                    width={96}
                    height={96}
                    className="w-20 h-20 sm:w-24 sm:h-24 object-contain"
                  />
                </div>
              </div>

              <h2
                id="xmas-popup-title"
                className="text-2xl sm:text-[26px] font-extrabold tracking-tight leading-tight"
                style={{ fontFamily: "Space Grotesk, sans-serif" }}
              >
                Unwrap Your Career Gift!
              </h2>
              <p className="text-xs sm:text-sm text-white/90 mt-1.5 max-w-xs mx-auto">
                Save up to <span className="font-extrabold text-[#FDE68A]">$1,000</span> on Nexora placement plans this holiday season.
              </p>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6 bg-gradient-to-b from-[#F6F9FC] to-[#FFFFFF] space-y-4">
              {/* 3 Highlight Cards */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl bg-white border border-[#C62828]/20 p-2.5 shadow-sm">
                  <div className="text-base sm:text-lg font-extrabold text-[#C62828]">
                    25% OFF
                  </div>
                  <div className="text-[10px] font-semibold text-[#51635B] leading-tight mt-0.5">
                    Max Savings
                  </div>
                </div>
                <div className="rounded-2xl bg-white border border-[#1B5E20]/20 p-2.5 shadow-sm">
                  <div className="text-base sm:text-lg font-extrabold text-[#1B5E20]">
                    365 Days
                  </div>
                  <div className="text-[10px] font-semibold text-[#51635B] leading-tight mt-0.5">
                    Marketing
                  </div>
                </div>
                <div className="rounded-2xl bg-white border border-[#D97706]/25 p-2.5 shadow-sm">
                  <div className="text-base sm:text-lg font-extrabold text-[#D97706]">
                    $1,200
                  </div>
                  <div className="text-[10px] font-semibold text-[#51635B] leading-tight mt-0.5">
                    Plans From
                  </div>
                </div>
              </div>

              {/* Shimmering CTA + Dismiss */}
              <div className="flex flex-col gap-2">
                <Link
                  href="/shop#shop-products"
                  onClick={() => setPopupOpen(false)}
                  className="relative overflow-hidden w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C62828] via-[#B91C1C] to-[#1B5E20] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_10px_28px_rgba(198,40,40,0.35)] hover:opacity-95 transition-opacity"
                >
                  <span
                    aria-hidden="true"
                    className="nx-shimmer-sweep pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  />
                  <Gift className="w-4 h-4" />
                  <span>Claim Holiday Offers</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setPopupOpen(false)}
                  className="w-full rounded-full py-2 text-xs font-semibold text-[#51635B] hover:text-[#0F241B] transition-colors cursor-pointer"
                >
                  No thanks, continue browsing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
