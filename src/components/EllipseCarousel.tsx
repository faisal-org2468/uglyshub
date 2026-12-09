"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Plus, RotateCw, MousePointer2 } from "lucide-react";
import { money, type ProductRow } from "@/lib/store-shared";

type Props = { products: ProductRow[]; onAdd: (p: ProductRow) => void };

export default function EllipseCarousel({ products, onAdd }: Props) {
  const items = useMemo(() => products.filter(p => p.inCarousel), [products]);
  const [rotation, setRotation] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const [width, setWidth] = useState(1000);
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; rot: number; active: boolean }>({ x: 0, rot: 0, active: false });
  const rotRef = useRef(0);
  rotRef.current = rotation;

  // responsive width
  useEffect(() => {
    const el = stageRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el); setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // auto-rotate loop
  useEffect(() => {
    if (!auto || hover || drag.current.active) return;
    let raf = 0; let last = performance.now();
    const tick = (t: number) => {
      const dt = t - last; last = t;
      setRotation(r => r + dt * 0.018); // ~1.08 deg/sec? actually 18deg per 1000ms? dt ms *0.018 = 18deg/sec
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [auto, hover]);

  const RX = Math.max(120, Math.min(430, width * 0.38));
  const RY = RX * 0.34;
  const stageH = width < 640 ? 430 : 520;

  const positioned = items.map((p, i) => {
    const base = p.angleOffset ?? (i * 360) / Math.max(1, items.length);
    const angle = base + rotation;
    const rad = (angle * Math.PI) / 180;
    const depth = Math.cos(rad); // 1 front, -1 back
    const x = Math.sin(rad) * RX;
    const y = depth * RY * 0.85;
    const z = depth * 180;
    const t = (depth + 1) / 2; // 0 back, 1 front
    const scale = 0.58 + t * 0.55;
    const opacity = 0.28 + t * 0.72;
    const rotateY = -Math.sin(rad) * 26;
    return { p, i, base, angle: ((angle % 360) + 360) % 360, depth, x, y, z, scale, opacity, rotateY, t };
  });

  const front = positioned.reduce((best, cur) => (!best || cur.depth > best.depth ? cur : best), positioned[0]);

  const step = items.length ? 360 / items.length : 45;
  const go = (dir: 1 | -1) => setRotation(r => r + dir * step);

  const focusItem = (angleOffset: number) => {
    const current = ((angleOffset + rotRef.current) % 360 + 360) % 360;
    const delta = current > 180 ? 360 - current : -current;
    setRotation(r => r + delta);
  };

  const onDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, rot: rotation, active: true }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); };
  const onMove = (e: React.PointerEvent) => { if (!drag.current.active) return; setRotation(drag.current.rot + (e.clientX - drag.current.x) * 0.35); };
  const onUp = () => { drag.current.active = false; };

  if (!items.length) return (
    <div className="glass rounded-[28px] p-10 text-center">
      <p className="font-serif text-2xl">The ellipse is empty.</p>
      <p className="mt-2 text-sm text-white/60">An admin needs to upload products and toggle <b className="text-[#f5c542]">“On carousel”</b>.</p>
      <a href="/admin" className="gold-btn mt-5 inline-block rounded-full px-6 py-3 text-xs font-black tracking-widest">GO TO ADMIN →</a>
    </div>
  );

  return (
    <div className="relative">
      {/* orbit backdrop */}
      <div className="glass-deep relative overflow-hidden rounded-[32px] px-2 pb-5 pt-4 sm:px-6">
        <div className="dither-bg pointer-events-none absolute inset-0 opacity-[0.05]" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d4af37]/15 blur-[80px]" />

        {/* header row */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-2">
          <div>
            <p className="text-[10px] font-bold tracking-[0.35em] text-[#d4af37]">3D ELLIPTICAL CAROUSEL · {items.length} PIECES ON ORBIT</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-white/50"><MousePointer2 className="h-3.5 w-3.5 text-[#f5c542]" /> Drag to spin · Click a piece to bring it to front · Each piece starts at its own angle</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => go(-1)} className="glass grid h-10 w-10 place-items-center rounded-full text-[#f5c542] hover:scale-110 transition" aria-label="Previous"><ChevronLeft className="h-5 w-5" /></button>
            <button onClick={() => setAuto(a => !a)} className="gold-btn flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[11px] font-black tracking-widest">
              {auto ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />} {auto ? "PAUSE ORBIT" : "RESUME"}
            </button>
            <button onClick={() => go(1)} className="glass grid h-10 w-10 place-items-center rounded-full text-[#f5c542] hover:scale-110 transition" aria-label="Next"><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>

        {/* STAGE */}
        <div
          ref={stageRef}
          className="relative z-10 mx-auto w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
          style={{ height: stageH, perspective: "1100px" }}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          onPointerEnter={() => setHover(true)} onPointerLeave={() => { setHover(false); onUp(); }}
        >
          {/* ellipse guides */}
          <svg className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" width={RX * 2 + 80} height={RY * 2 + 240} viewBox={`0 0 ${RX * 2 + 80} ${RY * 2 + 240}`}>
            <ellipse cx={RX + 40} cy={RY + 120} rx={RX} ry={RY} fill="none" stroke="#d4af37" strokeOpacity="0.35" strokeDasharray="6 8" strokeWidth="1.5" />
            <ellipse cx={RX + 40} cy={RY + 120} rx={RX * 0.72} ry={RY * 0.72} fill="none" stroke="#d4af37" strokeOpacity="0.12" strokeWidth="1" />
          </svg>
          <div className="pointer-events-none absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full glass text-[9px] font-black tracking-widest text-[#f5c542]">UGLY&apos;S<br />ORBIT</div>

          {positioned.map(({ p, angle, x, y, z, scale, opacity, rotateY, depth, base }) => {
            const isFront = front?.p.id === p.id;
            const cardW = width < 640 ? 150 : 205;
            const cardH = width < 640 ? 200 : 272;
            return (
              <div
                key={p.id}
                className="absolute left-1/2 top-1/2"
                style={{
                  width: cardW, height: cardH,
                  transform: `translate(-50%,-50%) translateX(${x}px) translateY(${y}px) translateZ(${z}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity, zIndex: Math.round(depth * 100) + 100,
                  transformStyle: "preserve-3d", pointerEvents: opacity < 0.35 ? "none" : "auto",
                }}
              >
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); focusItem(p.angleOffset); }}
                  className={`glass group relative block h-full w-full overflow-hidden rounded-[22px] text-left transition-shadow ${isFront ? "pulse-glow ring-2 ring-[#f5c542]" : ""}`}
                  style={{ transform: "translateZ(0)" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.imageUrl} alt={p.name} draggable={false} className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />
                  <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2.5">
                    <span className="glass rounded-full px-2 py-0.5 text-[9px] font-black tracking-widest text-[#ffec9a]">{String(Math.round(base)).padStart(3, "0")}° START</span>
                    {p.badge && <span className="rounded-full bg-[#d4af37] px-2 py-0.5 text-[9px] font-black tracking-widest text-black">{p.badge}</span>}
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <p className="text-[9px] font-bold tracking-[0.22em] text-[#f5c542]">{p.category.toUpperCase()}</p>
                    <p className="mt-0.5 font-serif text-[15px] font-bold leading-tight text-white">{p.name}</p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-sm font-black text-[#ffec9a]">{money(p.price)}</span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-mono text-white/70 backdrop-blur">{Math.round(angle)}°</span>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* FRONT PRODUCT PANEL */}
        {front && (
          <div key={front.p.id} className="ticker-in glass relative z-20 mx-auto -mt-2 flex max-w-3xl flex-col items-center gap-4 rounded-[24px] p-5 text-center sm:flex-row sm:text-left">
            <div className="neu-inset relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={front.p.imageUrl} alt="" className="h-full w-full object-cover" />
              <span className="absolute bottom-1 rounded-full bg-black/70 px-1.5 text-[8px] font-black text-[#f5c542]">FRONT {Math.round(front.angle)}°</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold tracking-[0.3em] text-[#d4af37]">NOW AT FRONT OF ORBIT · STARTED AT {front.p.angleOffset}°</p>
              <h3 className="font-serif text-2xl font-black">{front.p.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-white/60">{front.p.tagline}</p>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="text-xl font-black text-[#ffec9a]">{money(front.p.price)}</span>
                {front.p.compareAt && <span className="text-sm text-white/35 line-through">{money(front.p.compareAt)}</span>}
                <span className="rounded-full border border-[#d4af37]/40 px-2 py-0.5 text-[10px] text-[#f5c542]">{front.p.category}</span>
              </div>
            </div>
            <button onClick={() => onAdd(front.p)} className="gold-btn flex shrink-0 items-center gap-1.5 rounded-full px-5 py-3 text-xs font-black tracking-widest">
              <Plus className="h-4 w-4" /> ADD TO BAG
            </button>
          </div>
        )}

        {/* thumbnails / angle rail */}
        <div className="relative z-20 mt-5 flex gap-2 overflow-x-auto pb-1">
          {positioned.map(({ p, angle, depth }) => (
            <button key={p.id} onClick={() => focusItem(p.angleOffset)} className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] transition ${front?.p.id === p.id ? "border-[#f5c542] bg-[#d4af37]/20 text-[#ffec9a]" : "border-white/10 bg-white/5 text-white/60 hover:border-[#d4af37]/50"}`}>
              <span className="h-2 w-2 rounded-full" style={{ background: depth > 0.7 ? "#f5c542" : depth > 0 ? "#8a6d2b" : "#444" }} />
              {p.name.split(" ")[0]} · {Math.round(angle)}°
            </button>
          ))}
        </div>
        <p className="relative z-20 mt-2 flex items-center justify-center gap-1 text-center text-[10px] tracking-widest text-white/30"><RotateCw className="h-3 w-3" /> ORBIT {Math.round(((rotation % 360) + 360) % 360)}° · ELLIPSE RX {Math.round(RX)}px · DEPTH ±180px</p>
      </div>
    </div>
  );
}
