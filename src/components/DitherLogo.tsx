"use client";
import { useCallback, useRef, useState } from "react";

type Particle = { id: number; dx: number; dy: number; rot: number; size: number; color: string; delay: number; square: boolean };
const GOLD = ["#f9dc7a", "#d4af37", "#fff3b0", "#b8912a", "#ffec9a", "#8a6d2b", "#ffffff", "#2a2410"];

export default function DitherLogo({ size = "md", onExplode }: { size?: "sm" | "md" | "lg"; onExplode?: () => void }) {
  const [bursts, setBursts] = useState<{ key: number; particles: Particle[] }[]>([]);
  const [pop, setPop] = useState(0);
  const counter = useRef(0);

  const explode = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    counter.current += 1;
    const key = counter.current;
    const count = 90;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const dist = 70 + Math.random() * 170;
      return {
        id: i,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist * 0.82,
        rot: Math.random() * 540 - 270,
        size: Math.random() < 0.75 ? 3 + Math.random() * 6 : 2 + Math.random() * 3,
        color: GOLD[Math.floor(Math.random() * GOLD.length)],
        delay: Math.random() * 90,
        square: Math.random() > 0.25,
      };
    });
    setBursts(b => [...b.slice(-3), { key, particles }]);
    setPop(key);
    onExplode?.();
    window.setTimeout(() => setBursts(b => b.filter(x => x.key !== key)), 1100);
  }, [onExplode]);

  const dims = size === "lg" ? "h-20 w-20 text-4xl rounded-[22px]" : size === "sm" ? "h-10 w-10 text-lg rounded-xl" : "h-12 w-12 text-2xl rounded-2xl";

  return (
    <button
      type="button"
      onClick={explode}
      title="Tap the logo — dither explosion"
      aria-label="Ugly's Hub logo — tap for dither explosion"
      className="group relative shrink-0 cursor-pointer select-none outline-none"
    >
      {/* shockwaves */}
      {bursts.map(b => (
        <span key={`ring-${b.key}`} className="shock-ring" />
      ))}
      {/* dither particles */}
      {bursts.map(b => (
        <span key={b.key} className="pointer-events-none absolute inset-0 z-30">
          {b.particles.map(p => (
            <span
              key={p.id}
              className="dither-particle"
              style={{
                width: p.size, height: p.size,
                background: p.color,
                borderRadius: p.square ? 1 : 999,
                // @ts-ignore css vars
                "--dx": `${p.dx}px`, "--dy": `${p.dy}px`, "--rot": `${p.rot}deg`,
                animationDelay: `${p.delay}ms`,
                boxShadow: `0 0 6px ${p.color}`,
              } as React.CSSProperties}
            />
          ))}
        </span>
      ))}

      <span
        key={pop}
        className={`${pop ? "logo-pop" : ""} glass relative z-10 grid ${dims} place-items-center font-black tracking-tighter text-[#f5c542] transition-transform group-hover:scale-105 group-active:scale-95`}
        style={{ textShadow: "0 2px 12px rgba(212,175,55,.6)" }}
      >
        U<span className="text-white">.</span>
        <span className="dither-bg absolute inset-0 rounded-[inherit] opacity-25" />
      </span>
      <span className="absolute -bottom-1 -right-1 z-20 rounded-full bg-[#d4af37] px-1.5 py-px text-[8px] font-black tracking-widest text-black shadow-lg transition group-hover:scale-110">TAP!</span>
    </button>
  );
}
