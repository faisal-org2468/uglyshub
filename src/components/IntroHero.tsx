"use client";
import { useRef, useState } from "react";
import { ArrowRight, ChevronsLeftRight, Sparkles, Eye } from "lucide-react";
import DitherLogo from "./DitherLogo";

const HERO_IMG = "https://images.pexels.com/photos/18810607/pexels-photo-18810607.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1400&w=1000";

export default function IntroHero({ onEnter }: { onEnter: () => void }) {
  const [pos, setPos] = useState(54);
  const [leaving, setLeaving] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const setFromClientX = (x: number) => {
    const el = boxRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    setPos(Math.min(96, Math.max(4, ((x - r.left) / r.width) * 100)));
  };
  const enter = () => { setLeaving(true); window.setTimeout(onEnter, 650); };

  return (
    <div className={`fixed inset-0 z-[90] overflow-y-auto bg-[#050505] ${leaving ? "intro-out" : ""}`}>
      {/* ambient gold blobs */}
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-[#d4af37]/20 blur-[110px]" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-[#d4af37]/15 blur-[110px]" />
      <div className="dither-bg pointer-events-none absolute inset-0 opacity-[0.07]" />

      <div className="relative mx-auto flex min-h-full w-full max-w-6xl flex-col items-center justify-center px-4 py-10 sm:px-6">
        <div className="mb-5 flex items-center gap-3">
          <DitherLogo />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#d4af37]">Before · After · Ugly&apos;s Hub</p>
            <p className="text-sm text-white/60">Drag the gold line. Watch nothing become everything.</p>
          </div>
        </div>

        <h1 className="text-center font-serif text-[clamp(2.4rem,7vw,5.2rem)] font-black leading-[0.95]">
          <span className="text-white/25 line-through decoration-[#d4af37]/50 decoration-4">PLAIN.</span>{" "}
          <span className="gold-text">GILDED.</span>
          <span className="block text-[clamp(1rem,3vw,1.6rem)] font-sans font-medium tracking-[0.3em] text-white/70 mt-3 not-italic">
            THE BEFORE / AFTER ENTRANCE
          </span>
        </h1>

        {/* BEFORE / AFTER comparison */}
        <div
          ref={boxRef}
          className="glass-deep group relative mt-8 w-full max-w-3xl overflow-hidden rounded-[28px] p-2 select-none"
          onPointerDown={(e) => { dragging.current = true; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); setFromClientX(e.clientX); }}
          onPointerMove={(e) => { if (dragging.current) setFromClientX(e.clientX); }}
          onPointerUp={() => { dragging.current = false; }}
          onPointerLeave={() => { dragging.current = false; }}
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[22px] sm:aspect-[16/10] bg-black">
            {/* BEFORE (underlying) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={HERO_IMG} alt="Before — plain dull clothing" draggable={false}
              className="absolute inset-0 h-full w-full object-cover object-top grayscale brightness-[0.55] contrast-[0.75] sepia-[0.2]" />
            {/* AFTER (clipped) */}
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={HERO_IMG} alt="After — gold styled clothing" draggable={false}
                className="absolute inset-0 h-full w-full object-cover object-top saturate-[1.35] contrast-[1.08]" />
              <div className="absolute inset-0 bg-gradient-to-tr from-[#d4af37]/25 via-transparent to-[#ffec9a]/15 mix-blend-screen" />
            </div>

            {/* labels */}
            <span className="glass absolute left-4 top-4 rounded-full px-3 py-1 text-[10px] font-black tracking-[0.25em] text-[#ffec9a]">✦ AFTER — UGLY&apos;S</span>
            <span className="glass absolute right-4 top-4 rounded-full px-3 py-1 text-[10px] font-black tracking-[0.25em] text-white/70">BEFORE — ANYWHERE ELSE</span>
            <span className="glass absolute bottom-4 left-4 hidden rounded-2xl px-3 py-2 text-[11px] text-white/80 sm:block">Same garment. Different universe.</span>

            {/* divider */}
            <div className="ba-handle absolute inset-y-0 z-10" style={{ left: `${pos}%` }}>
              <div className="absolute inset-y-0 -translate-x-1/2 w-[3px] bg-gradient-to-b from-transparent via-[#f5c542] to-transparent shadow-[0_0_18px_rgba(245,197,66,.9)]" />
              <div className="glass pulse-glow absolute top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[#f5c542]">
                <ChevronsLeftRight className="h-5 w-5" />
              </div>
            </div>
          </div>

          <input
            aria-label="Before after slider"
            type="range" min={4} max={96} value={pos}
            onChange={(e) => setPos(Number(e.target.value))}
            className="gold-range mx-auto mt-4 block w-[92%] cursor-ew-resize"
          />
          <div className="flex items-center justify-between px-4 pb-2 pt-1 text-[10px] font-bold tracking-[0.25em]">
            <span className="text-[#f5c542]">← {Math.round(pos)}% GILT</span>
            <span className="flex items-center gap-1 text-white/40"><Eye className="h-3 w-3" /> DRAG TO REVEAL</span>
            <span className="text-white/50">DULL {100 - Math.round(pos)}% →</span>
          </div>
        </div>

        <div className="mt-7 flex flex-col items-center gap-3">
          <button onClick={enter} className="gold-btn group flex items-center gap-2 rounded-full px-8 py-4 text-sm font-black tracking-[0.18em]">
            <Sparkles className="h-4 w-4" /> ENTER UGLY&apos;S HUB
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
          <p className="text-xs text-white/40">Products only appear after the reveal — that&apos;s the point. <button onClick={enter} className="underline decoration-[#d4af37] text-[#f5c542]">Skip intro</button></p>
        </div>
      </div>
    </div>
  );
}
