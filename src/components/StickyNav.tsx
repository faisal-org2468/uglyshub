"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Lock, Menu, X, Zap } from "lucide-react";
import DitherLogo from "./DitherLogo";

export default function StickyNav({ cartCount, onCart, onReplayIntro }: { cartCount: number; onCart: () => void; onReplayIntro?: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [bursts, setBursts] = useState(0);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    fn(); window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const links = [["Carousel", "#carousel"], ["The Drop", "#drop"], ["Lookbook", "#lookbook"], ["Why Ugly", "#why"]] as const;

  return (
    <header className={`sticky top-0 z-50 transition-all duration-500 ${scrolled ? "py-2" : "py-4"}`}>
      <div className="mx-auto w-[min(1240px,94%)]">
        <nav className={`glass flex items-center justify-between gap-3 rounded-full px-3 sm:px-5 transition-all duration-500 ${scrolled ? "py-2 shadow-[0_18px_50px_rgba(0,0,0,.8)]" : "py-3"}`}>
          <div className="flex items-center gap-3">
            <DitherLogo size="md" onExplode={() => setBursts(b => b + 1)} />
            <div className="leading-none">
              <Link href="/" className="font-serif text-lg font-black tracking-tight sm:text-xl">
                UGLY<span className="gold-text">&apos;S HUB</span>
              </Link>
              <p className="mt-1 hidden text-[9px] font-bold tracking-[0.3em] text-white/45 sm:block">GOLD ON BLACK · TAP LOGO = DITHER BOOM {bursts > 0 && <span className="text-[#f5c542]">×{bursts}</span>}</p>
            </div>
          </div>

          <div className="hidden items-center gap-1 lg:flex">
            {links.map(([label, href]) => (
              <a key={href} href={href} className="rounded-full px-4 py-2 text-[11px] font-bold tracking-[0.18em] text-white/70 transition hover:bg-white/10 hover:text-[#ffec9a]">{label.toUpperCase()}</a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {onReplayIntro && (
              <button onClick={onReplayIntro} className="neu-inset hidden items-center gap-1.5 rounded-full px-3 py-2 text-[10px] font-black tracking-widest text-[#f5c542] transition hover:scale-105 md:flex">
                <Zap className="h-3.5 w-3.5" /> BEFORE/AFTER
              </button>
            )}
            <Link href="/admin" className="neu-inset hidden items-center gap-1.5 rounded-full px-3 py-2 text-[10px] font-black tracking-widest text-white/80 transition hover:scale-105 sm:flex">
              <Lock className="h-3.5 w-3.5 text-[#f5c542]" /> ADMIN
            </Link>
            <button onClick={onCart} className="gold-btn relative flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[11px] font-black tracking-widest" aria-label="Open bag">
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">BAG</span>
              {cartCount > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-black text-[11px] font-black text-[#f5c542] ring-2 ring-[#d4af37]">{cartCount}</span>}
            </button>
            <button onClick={() => setOpen(o => !o)} className="glass grid h-10 w-10 place-items-center rounded-full lg:hidden" aria-label="Menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {/* scroll progress */}
        <ScrollProgress />

        {open && (
          <div className="glass-deep mt-2 rounded-[24px] p-3 lg:hidden">
            {links.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-sm font-bold tracking-widest hover:bg-white/10">{label}</a>
            ))}
            <Link href="/admin" onClick={() => setOpen(false)} className="mt-1 flex items-center gap-2 rounded-2xl bg-[#d4af37]/15 px-4 py-3 text-sm font-bold text-[#f5c542]"><Lock className="h-4 w-4" /> Admin Login / Upload</Link>
          </div>
        )}
      </div>
    </header>
  );
}

function ScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const fn = () => { const h = document.documentElement; setP(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)); };
    fn(); window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <div className="mx-auto mt-2 h-[3px] w-[92%] overflow-hidden rounded-full bg-white/10">
      <div className="h-full rounded-full bg-gradient-to-r from-[#8a6d2b] via-[#f5c542] to-[#fff3b0] transition-[width] duration-150" style={{ width: `${p * 100}%` }} />
    </div>
  );
}
