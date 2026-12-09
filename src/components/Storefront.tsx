"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Plus, Minus, X, Trash2, Sparkles, ArrowDown, RotateCcw, Check, Search, Crown, Gem, Layers } from "lucide-react";
import IntroHero from "./IntroHero";
import StickyNav from "./StickyNav";
import EllipseCarousel from "./EllipseCarousel";
import Reveal from "./Reveal";
import { money, type ProductRow } from "@/lib/store-shared";

export default function Storefront({ initialProducts }: { initialProducts: ProductRow[] }) {
  const [entered, setEntered] = useState(false);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [ordered, setOrdered] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const products = initialProducts;
  const categories = useMemo(() => ["All", ...Array.from(new Set(products.map(p => p.category)))], [products]);
  const filtered = products.filter(p => (filter === "All" || p.category === filter) && (p.name + p.tagline).toLowerCase().includes(query.toLowerCase()));

  const cartItems = Object.entries(cart).map(([id, qty]) => ({ product: products.find(p => p.id === Number(id))!, qty })).filter(x => x.product);
  const total = cartItems.reduce((s, x) => s + x.product.price * x.qty, 0);
  const count = cartItems.reduce((s, x) => s + x.qty, 0);

  const add = (p: ProductRow) => {
    setCart(c => ({ ...c, [p.id]: (c[p.id] || 0) + 1 }));
    setToast(`${p.name} added to bag`);
    window.setTimeout(() => setToast(null), 2400);
  };

  return (
    <div className="relative min-h-screen bg-[#050505]">
      {/* fixed ambience */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(212,175,55,0.07),transparent_50%)]" />
        <div className="dither-bg absolute inset-0 opacity-[0.04]" />
      </div>

      {!entered && <IntroHero onEnter={() => setEntered(true)} />}

      <StickyNav cartCount={count} onCart={() => setCartOpen(true)} onReplayIntro={() => setEntered(false)} />

      <main className={`relative z-10 transition-all duration-700 ${entered ? "opacity-100 blur-0" : "opacity-0 blur-md pointer-events-none"}`}>
        {/* HERO COPY (after intro) */}
        <section className="mx-auto w-[min(1240px,94%)] pt-6 pb-4 text-center">
          <Reveal>
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[10px] font-black tracking-[0.3em] text-[#ffec9a]">
              <Sparkles className="h-3.5 w-3.5" /> {products.length} PIECES LIVE FROM THE DATABASE · ADMIN-UPLOADED
            </span>
          </Reveal>
          <Reveal delay={120}>
            <h1 className="mx-auto mt-5 max-w-4xl font-serif text-[clamp(2.6rem,7vw,5.4rem)] font-black leading-[0.95]">
              Ugly on purpose.<br /><span className="gold-text">Golden on contact.</span>
            </h1>
          </Reveal>
          <Reveal delay={220}>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
              You&apos;ve seen <b className="text-white/85">Before</b>. This is <b className="text-[#f5c542]">After</b> — a 3D elliptical runway where every garment starts at its own angle and spins into the light. Drag the orbit.
            </p>
          </Reveal>
          <Reveal delay={320}>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a href="#carousel" className="gold-btn flex items-center gap-2 rounded-full px-6 py-3.5 text-xs font-black tracking-widest">ENTER THE ORBIT <ArrowDown className="h-4 w-4" /></a>
              <a href="#drop" className="glass rounded-full px-6 py-3.5 text-xs font-black tracking-widest text-white/85 hover:text-[#ffec9a]">SHOP THE DROP</a>
              <button onClick={() => setEntered(false)} className="neu-inset flex items-center gap-2 rounded-full px-5 py-3.5 text-[11px] font-black tracking-widest text-white/70"><RotateCcw className="h-3.5 w-3.5 text-[#f5c542]" /> REPLAY BEFORE/AFTER</button>
            </div>
          </Reveal>

          <Reveal delay={420} variant="zoom">
            <div className="mx-auto mt-10 grid max-w-3xl grid-cols-3 gap-3">
              {[[String(products.length), "PIECES ON ORBIT"], [`${products.filter(p => p.inCarousel).length}`, "IN CAROUSEL"], [new Set(products.map(p => p.category)).size + "", "COLLECTIONS"]].map(([n, l]) => (
                <div key={l} className="glass rounded-[20px] px-3 py-4">
                  <p className="font-serif text-2xl font-black text-[#ffec9a] sm:text-3xl">{n}</p>
                  <p className="mt-1 text-[9px] font-bold tracking-[0.25em] text-white/45">{l}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* MARQUEE */}
        <div className="relative overflow-hidden border-y border-[#d4af37]/25 bg-black/60 py-3 backdrop-blur">
          <div className="marquee-track flex w-max gap-8 whitespace-nowrap text-[11px] font-black tracking-[0.35em] text-[#d4af37]/80">
            {Array.from({ length: 2 }).map((_, k) => (
              <span key={k} className="flex gap-8">{["UGLY'S HUB", "GOLD ON BLACK", "3D ELLIPSE RUNWAY", "DRAG TO SPIN", "BEFORE → AFTER", "ADMIN DROPS LIVE", "TAP THE LOGO ✦ DITHER BOOM"].map(t => <span key={t}>{t} ✦</span>)}</span>
            ))}
          </div>
        </div>

        {/* CAROUSEL */}
        <section id="carousel" className="mx-auto w-[min(1240px,94%)] scroll-mt-28 pt-12">
          <Reveal variant="left">
            <p className="text-[10px] font-bold tracking-[0.35em] text-[#d4af37]">01 — THE CAROUSEL</p>
            <h2 className="mt-2 font-serif text-4xl font-black sm:text-5xl">Every piece starts<br />at <span className="gold-text">its own angle.</span></h2>
            <p className="mt-3 max-w-xl text-sm text-white/55">Admins set a starting angle (0°–359°) per product in the dashboard. The orbit is a true ellipse — front pieces swell large and golden, back pieces shrink behind the ring.</p>
          </Reveal>
          <Reveal variant="zoom" delay={150} className="mt-7">
            <EllipseCarousel products={products} onAdd={add} />
          </Reveal>
        </section>

        {/* GRID / DROP */}
        <section id="drop" className="mx-auto w-[min(1240px,94%)] scroll-mt-28 pt-20">
          <Reveal variant="right">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold tracking-[0.35em] text-[#d4af37]">02 — THE DROP</p>
                <h2 className="mt-2 font-serif text-4xl font-black sm:text-5xl">Shop the <span className="gold-text">full orbit</span></h2>
              </div>
              <label className="glass flex items-center gap-2 rounded-full px-4 py-2.5">
                <Search className="h-4 w-4 text-[#f5c542]" />
                <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search pieces…" className="w-36 bg-transparent text-sm outline-none placeholder:text-white/35 sm:w-48" />
              </label>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="mt-6 flex flex-wrap gap-2">
              {categories.map(c => (
                <button key={c} onClick={() => setFilter(c)} className={`rounded-full px-4 py-2 text-[11px] font-black tracking-widest transition ${filter === c ? "gold-btn" : "glass text-white/65 hover:text-[#ffec9a]"}`}>{c.toUpperCase()}</button>
              ))}
            </div>
          </Reveal>

          <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {filtered.map((p, idx) => (
              <Reveal key={p.id} delay={(idx % 4) * 110} variant={idx % 2 ? "right" : "left"}>
                <article className="glass group overflow-hidden rounded-[24px]">
                  <div className="relative aspect-[3/4] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.imageUrl} alt={p.name} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                    {p.badge && <span className="absolute left-3 top-3 rounded-full bg-[#d4af37] px-2.5 py-1 text-[9px] font-black tracking-widest text-black">{p.badge}</span>}
                    <span className="glass absolute right-3 top-3 rounded-full px-2.5 py-1 text-[9px] font-mono text-[#ffec9a]">{p.angleOffset}°</span>
                    <div className="absolute inset-x-3 bottom-3">
                      <p className="text-[9px] font-bold tracking-[0.25em] text-[#f5c542]">{p.category.toUpperCase()}</p>
                      <h3 className="font-serif text-lg font-bold leading-tight">{p.name}</h3>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="line-clamp-2 min-h-[36px] text-xs leading-relaxed text-white/55">{p.tagline}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <div><span className="font-black text-[#ffec9a]">{money(p.price)}</span>{p.compareAt && <span className="ml-2 text-xs text-white/35 line-through">{money(p.compareAt)}</span>}</div>
                      <button onClick={() => add(p)} className="gold-btn grid h-9 w-9 place-items-center rounded-full" aria-label={`Add ${p.name}`}><Plus className="h-4 w-4" /></button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
            {filtered.length === 0 && <p className="col-span-full glass rounded-3xl p-10 text-center text-white/60">No pieces match that filter. Try another angle.</p>}
          </div>
        </section>

        {/* LOOKBOOK */}
        <section id="lookbook" className="mx-auto w-[min(1240px,94%)] scroll-mt-28 pt-20">
          <Reveal variant="left">
            <p className="text-[10px] font-bold tracking-[0.35em] text-[#d4af37]">03 — LOOKBOOK</p>
            <h2 className="mt-2 font-serif text-4xl font-black sm:text-5xl">Before was dull.<br /><span className="gold-text">After is this.</span></h2>
          </Reveal>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {products.slice(0, 3).map((p, i) => (
              <Reveal key={p.id} variant={i === 1 ? "zoom" : i === 0 ? "left" : "right"} delay={i * 140} className={i === 1 ? "md:-mt-6" : ""}>
                <figure className="glass relative overflow-hidden rounded-[28px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.imageUrl} alt={p.name} className="aspect-[3/4] w-full object-cover object-top" loading="lazy" />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/60 to-transparent p-5 pt-14">
                    <p className="text-[10px] font-bold tracking-[0.3em] text-[#f5c542]">LOOK 0{i + 1} · {p.angleOffset}° ENTRY</p>
                    <p className="font-serif text-xl font-bold">{p.name}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </section>

        {/* WHY */}
        <section id="why" className="mx-auto w-[min(1240px,94%)] scroll-mt-28 py-20">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { icon: <Layers className="h-6 w-6" />, title: "Glass neumorphism", body: "Frosted gold-tinted glass, double-shadow neumorphic depth, inset wells — black base, molten highlights.", delay: 0, v: "left" as const },
              { icon: <Crown className="h-6 w-6" />, title: "Admin-powered orbit", body: "Log in, upload a photo, set its starting angle on the ellipse. It appears on the runway instantly — no redeploy.", delay: 140, v: "zoom" as const },
              { icon: <Gem className="h-6 w-6" />, title: "Tap the logo. Boom.", body: "The U. monogram hides a dither explosion — 90 gold pixels, dotted shockwaves, pure Ugly's Hub physics.", delay: 280, v: "right" as const },
            ].map(c => (
              <Reveal key={c.title} variant={c.v} delay={c.delay}>
                <div className="glass h-full rounded-[28px] p-6">
                  <div className="neu-inset grid h-14 w-14 place-items-center rounded-2xl text-[#f5c542]">{c.icon}</div>
                  <h3 className="mt-4 font-serif text-2xl font-black">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/55">{c.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal variant="zoom" delay={120} className="mt-6">
            <div className="glass-deep relative overflow-hidden rounded-[32px] p-8 text-center sm:p-12">
              <div className="dither-bg absolute inset-0 opacity-[0.06]" />
              <div className="relative">
                <p className="text-[10px] font-bold tracking-[0.35em] text-[#d4af37]">JOIN THE GOLD LIST</p>
                <h3 className="mt-3 font-serif text-3xl font-black sm:text-4xl">First access to ugly-beautiful drops</h3>
                {subscribed ? (
                  <p className="ticker-in mx-auto mt-6 flex max-w-md items-center justify-center gap-2 rounded-full bg-[#d4af37]/20 px-5 py-3 text-sm font-bold text-[#ffec9a]"><Check className="h-4 w-4" /> You&apos;re on the gold list, {email}</p>
                ) : (
                  <form className="mx-auto mt-6 flex max-w-md gap-2" onSubmit={(e) => { e.preventDefault(); if (email.includes("@")) setSubscribed(true); }}>
                    <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@goldmail.com" className="neu-inset min-w-0 flex-1 rounded-full px-5 py-3.5 text-sm outline-none placeholder:text-white/30" />
                    <button className="gold-btn shrink-0 rounded-full px-5 py-3.5 text-xs font-black tracking-widest">JOIN ✦</button>
                  </form>
                )}
              </div>
            </div>
          </Reveal>
        </section>

        <footer className="relative border-t border-[#d4af37]/20 bg-black/70 backdrop-blur">
          <div className="mx-auto flex w-[min(1240px,94%)] flex-col items-center justify-between gap-4 py-8 text-center sm:flex-row sm:text-left">
            <div>
              <p className="font-serif text-lg font-black">UGLY<span className="gold-text">&apos;S HUB</span></p>
              <p className="text-xs text-white/40">Gold on black · Glass neumorphism · 3D ellipse runway</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Link href="/admin" className="glass rounded-full px-4 py-2 font-bold text-[#f5c542]">Admin / Upload</Link>
              <button onClick={() => setEntered(false)} className="glass rounded-full px-4 py-2 font-bold text-white/70">Before/After Intro</button>
            </div>
            <p className="text-[11px] text-white/35">Deploy-ready for Vercel + Render · PostgreSQL via Drizzle</p>
          </div>
        </footer>
      </main>

      {/* TOAST */}
      {toast && (
        <div className="ticker-in glass-deep fixed bottom-5 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2 rounded-full px-5 py-3 text-sm font-bold shadow-2xl">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#d4af37] text-black"><Check className="h-4 w-4" /></span> {toast}
          <button onClick={() => setCartOpen(true)} className="ml-1 text-[#f5c542] underline">View bag</button>
        </div>
      )}

      {/* CART DRAWER */}
      {cartOpen && (
        <div className="fixed inset-0 z-[85]">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
          <aside className="glass-deep absolute right-0 top-0 flex h-full w-[min(420px,94vw)] flex-col rounded-l-[28px] p-5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-serif text-2xl font-black"><ShoppingBag className="h-5 w-5 text-[#f5c542]" /> Your Bag</h3>
              <button onClick={() => setCartOpen(false)} className="glass grid h-9 w-9 place-items-center rounded-full"><X className="h-4 w-4" /></button>
            </div>
            <div className="mt-5 flex-1 space-y-3 overflow-y-auto">
              {cartItems.length === 0 && !ordered && <p className="glass rounded-3xl p-8 text-center text-sm text-white/55">Bag is empty. The orbit is full though — go spin it.</p>}
              {ordered && (
                <div className="ticker-in glass rounded-3xl p-8 text-center">
                  <span className="gold-btn mx-auto grid h-14 w-14 place-items-center rounded-full"><Check className="h-7 w-7" /></span>
                  <p className="mt-3 font-serif text-xl font-black">Order placed ✦</p>
                  <p className="mt-1 text-sm text-white/55">This is a demo checkout. Wire Stripe/your PSP in <code className="text-[#f5c542]">/api/orders</code> when ready.</p>
                </div>
              )}
              {cartItems.map(({ product: p, qty }) => (
                <div key={p.id} className="glass flex items-center gap-3 rounded-3xl p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.imageUrl} alt="" className="h-16 w-14 rounded-2xl object-cover object-top" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-serif font-bold">{p.name}</p>
                    <p className="text-xs text-white/50">{money(p.price)} · {p.angleOffset}°</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <button onClick={() => setCart(c => ({ ...c, [p.id]: Math.max(0, qty - 1) }))} className="neu-inset grid h-7 w-7 place-items-center rounded-full"><Minus className="h-3 w-3" /></button>
                      <span className="w-5 text-center text-sm font-black">{qty}</span>
                      <button onClick={() => setCart(c => ({ ...c, [p.id]: qty + 1 }))} className="neu-inset grid h-7 w-7 place-items-center rounded-full"><Plus className="h-3 w-3" /></button>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-[#ffec9a]">{money(p.price * qty)}</p>
                    <button onClick={() => setCart(c => { const n = { ...c }; delete n[p.id]; return n; })} className="mt-1 text-white/40 hover:text-red-400" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
            {cartItems.length > 0 && (
              <div className="mt-4 border-t border-[#d4af37]/25 pt-4">
                <div className="flex justify-between text-sm"><span className="text-white/60">Subtotal</span><span className="font-black text-[#ffec9a]">{money(total)}</span></div>
                <button onClick={() => { setOrdered(true); setCart({}); }} className="gold-btn mt-4 w-full rounded-full py-4 text-sm font-black tracking-widest">CHECKOUT · {money(total)}</button>
                <p className="mt-2 text-center text-[11px] text-white/35">Demo checkout — no payment taken.</p>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
