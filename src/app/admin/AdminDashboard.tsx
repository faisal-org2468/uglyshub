"use client";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, LogOut, Upload, Trash2, Eye, EyeOff, Pencil, X, Check, RotateCw, Image as ImageIcon, LayoutGrid } from "lucide-react";
import { money, type ProductRow } from "@/lib/store-shared";

type Form = {
  name: string; tagline: string; priceDollars: string; compareDollars: string; category: string;
  imageUrl: string; badge: string; accent: string; angleOffset: number; autoAngle: boolean;
  inCarousel: boolean; featured: boolean;
};

const emptyForm = (count: number): Form => ({
  name: "", tagline: "", priceDollars: "129.00", compareDollars: "", category: "Drop 001",
  imageUrl: "", badge: "NEW", accent: "#d4af37", angleOffset: Math.round((count * 360) / Math.max(1, count + 1)) % 360,
  autoAngle: true, inCarousel: true, featured: false,
});

export default function AdminDashboard({ initial, adminEmail }: { initial: ProductRow[]; adminEmail: string }) {
  const router = useRouter();
  const [products, setProducts] = useState(initial);
  const [form, setForm] = useState<Form>(() => emptyForm(initial.length));
  const [editingId, setEditingId] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const visible = useMemo(() => products.filter(p => (p.name + p.category).toLowerCase().includes(search.toLowerCase())), [products, search]);
  const onCarousel = products.filter(p => p.inCarousel).length;

  // ellipse preview point for form angle
  const rad = (form.angleOffset * Math.PI) / 180;
  const px = Math.sin(rad) * 78, py = Math.cos(rad) * 26;

  function flash(t: string) { setMsg(t); window.setTimeout(() => setMsg(""), 3200); }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    if (f.size > 3_500_000) { flash("Image too large — keep under ~3.5MB, or paste an image URL."); return; }
    const r = new FileReader();
    r.onload = () => setForm(fm => ({ ...fm, imageUrl: String(r.result) }));
    r.readAsDataURL(f);
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault(); setBusy(true);
    const payload = {
      name: form.name, tagline: form.tagline,
      price: Math.round(parseFloat(form.priceDollars || "0") * 100),
      compareAt: form.compareDollars ? Math.round(parseFloat(form.compareDollars) * 100) : null,
      category: form.category, imageUrl: form.imageUrl, badge: form.badge, accent: form.accent,
      angleOffset: form.autoAngle ? "auto" : form.angleOffset,
      inCarousel: form.inCarousel, featured: form.featured,
    };
    try {
      const res = editingId
        ? await fetch(`/api/products/${editingId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, angleOffset: form.angleOffset }) })
        : await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      const listRes = await fetch("/api/products"); const list = await listRes.json();
      setProducts(list.products);
      flash(editingId ? `“${form.name}” updated on the orbit.` : `“${form.name}” uploaded at ${data.product.angleOffset}° — live on the carousel.`);
      setEditingId(null); setForm(emptyForm(list.products.length));
    } catch (e: any) { flash(e.message || "Something went wrong"); }
    setBusy(false);
  }

  async function toggle(p: ProductRow) {
    const res = await fetch(`/api/products/${p.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ inCarousel: !p.inCarousel }) });
    if (res.ok) { const d = await res.json(); setProducts(ps => ps.map(x => x.id === p.id ? d.product : x)); }
  }
  async function remove(p: ProductRow) {
    if (!confirm(`Delete “${p.name}”? This removes it from the carousel.`)) return;
    const res = await fetch(`/api/products/${p.id}`, { method: "DELETE" });
    if (res.ok) { setProducts(ps => ps.filter(x => x.id !== p.id)); flash("Deleted."); }
  }
  function edit(p: ProductRow) {
    setEditingId(p.id);
    setForm({
      name: p.name, tagline: p.tagline, priceDollars: (p.price / 100).toFixed(2), compareDollars: p.compareAt ? (p.compareAt / 100).toFixed(2) : "",
      category: p.category, imageUrl: p.imageUrl, badge: p.badge, accent: p.accent, angleOffset: p.angleOffset,
      autoAngle: false, inCarousel: p.inCarousel, featured: p.featured,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/admin/login"); router.refresh(); }

  const inputCls = "neu-inset w-full rounded-2xl px-4 py-3 text-sm outline-none placeholder:text-white/25 focus:ring-2 ring-[#d4af37]/50";
  const labelCls = "mb-1.5 block text-[10px] font-bold tracking-[0.25em] text-white/55";

  return (
    <main className="relative min-h-screen bg-[#050505]">
      <div className="pointer-events-none fixed inset-0"><div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_55%)]" /><div className="dither-bg absolute inset-0 opacity-[0.04]" /></div>

      <div className="relative z-10 mx-auto w-[min(1240px,94%)] py-6">
        {/* top bar */}
        <div className="glass sticky top-3 z-40 flex flex-wrap items-center justify-between gap-3 rounded-full px-4 py-2.5">
          <div className="flex items-center gap-3">
            <span className="glass grid h-10 w-10 place-items-center rounded-xl font-black text-[#f5c542]">U.</span>
            <div className="leading-none">
              <p className="font-serif font-black">UGLY&apos;S HUB <span className="text-[#f5c542]">ADMIN</span></p>
              <p className="mt-1 text-[10px] text-white/45">{adminEmail}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="glass rounded-full px-4 py-2 text-[11px] font-black tracking-widest text-white/80">VIEW STOREFRONT</Link>
            <button onClick={logout} className="gold-btn flex items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-black tracking-widest"><LogOut className="h-3.5 w-3.5" /> LOGOUT</button>
          </div>
        </div>

        {msg && <div className="ticker-in glass-deep mt-4 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-[#ffec9a]"><Check className="h-4 w-4 text-[#f5c542]" /> {msg}</div>}

        {/* stats */}
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[[String(products.length), "TOTAL PRODUCTS"], [String(onCarousel), "ON CAROUSEL"], [String(new Set(products.map(p => p.category)).size), "CATEGORIES"], [money(products.reduce((s, p) => s + p.price, 0)), "CATALOGUE VALUE"]].map(([n, l]) => (
            <div key={l} className="glass rounded-[22px] p-4 text-center"><p className="font-serif text-2xl font-black text-[#ffec9a]">{n}</p><p className="mt-1 text-[9px] font-bold tracking-[0.25em] text-white/45">{l}</p></div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[420px_1fr]">
          {/* FORM */}
          <form onSubmit={submit} className="glass-deep h-fit rounded-[28px] p-6 lg:sticky lg:top-24">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-black">{editingId ? <><Pencil className="h-5 w-5 text-[#f5c542]" /> Edit product</> : <><Plus className="h-5 w-5 text-[#f5c542]" /> Upload to carousel</>}</h2>
            <p className="mt-1 text-xs text-white/45">Paste an image URL <b>or</b> upload a file (stored in Postgres as data — works on Vercel/Render without S3).</p>

            {/* image drop */}
            <div className="mt-4">
              <span className={labelCls}>PRODUCT IMAGE *</span>
              <div onClick={() => fileRef.current?.click()} className="neu-inset group relative grid cursor-pointer place-items-center overflow-hidden rounded-[22px] p-4 text-center transition hover:ring-2 ring-[#d4af37]/60">
                {form.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.imageUrl} alt="Preview" className="max-h-44 w-full rounded-xl object-cover object-top" />
                ) : (
                  <span className="py-6 text-white/45 group-hover:text-[#ffec9a]"><Upload className="mx-auto mb-2 h-7 w-7" /> Click to upload<br /><span className="text-[11px]">JPG / PNG / WebP · or paste URL below</span></span>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
              <input value={form.imageUrl.startsWith("data:") ? "" : form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="…or paste https:// image URL" className={`${inputCls} mt-2`} />
            </div>

            <div className="mt-4 space-y-3">
              <div><span className={labelCls}>NAME *</span><input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="MIDAS CROWN GOWN" className={inputCls} /></div>
              <div><span className={labelCls}>TAGLINE</span><textarea rows={2} value={form.tagline} onChange={e => setForm(f => ({ ...f, tagline: e.target.value }))} placeholder="Liquid gold satin · sculpted…" className={inputCls} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><span className={labelCls}>PRICE ($)</span><input type="number" step="0.01" min="0" value={form.priceDollars} onChange={e => setForm(f => ({ ...f, priceDollars: e.target.value }))} className={inputCls} /></div>
                <div><span className={labelCls}>COMPARE AT ($)</span><input type="number" step="0.01" min="0" value={form.compareDollars} onChange={e => setForm(f => ({ ...f, compareDollars: e.target.value }))} placeholder="—" className={inputCls} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><span className={labelCls}>CATEGORY</span><input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className={inputCls} /></div>
                <div><span className={labelCls}>BADGE</span><input value={form.badge} onChange={e => setForm(f => ({ ...f, badge: e.target.value }))} placeholder="NEW / LIMITED" className={inputCls} /></div>
              </div>

              {/* ANGLE — the ellipse control */}
              <div className="neu-inset rounded-[20px] p-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.25em] text-white/60"><RotateCw className="h-3.5 w-3.5 text-[#f5c542]" /> STARTING ANGLE ON ELLIPSE</span>
                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-bold text-[#ffec9a]">
                    <input type="checkbox" checked={form.autoAngle} onChange={e => setForm(f => ({ ...f, autoAngle: e.target.checked }))} className="accent-[#d4af37]" /> Auto
                  </label>
                </div>
                <div className="mt-3 flex items-center gap-4">
                  <div className="relative h-[72px] w-[150px] shrink-0">
                    <svg viewBox="0 0 150 72" className="h-full w-full">
                      <ellipse cx="75" cy="36" rx="68" ry="26" fill="none" stroke="#d4af37" strokeOpacity="0.5" strokeDasharray="5 5" />
                      <line x1="75" y1="36" x2={75 + px} y2={36 - py} stroke="#f5c542" strokeWidth="1.5" />
                    </svg>
                    <span className="absolute grid h-5 w-5 place-items-center rounded-full bg-[#f5c542] text-[9px] font-black text-black shadow-lg" style={{ left: `calc(50% + ${px}px)`, top: `calc(50% - ${py}px)`, transform: "translate(-50%,-50%)" }}>●</span>
                    <span className="absolute left-1/2 top-0 -translate-x-1/2 text-[8px] font-bold text-[#f5c542]">FRONT 0°</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-serif text-3xl font-black text-[#ffec9a]">{form.angleOffset}°</p>
                    <input type="range" min={0} max={359} value={form.angleOffset} disabled={form.autoAngle}
                      onChange={e => setForm(f => ({ ...f, angleOffset: Number(e.target.value) }))} className="gold-range w-full disabled:opacity-40" />
                    <p className="mt-1 text-[10px] text-white/40">0° = front &amp; centre · 90° = right edge · 180° = back · 270° = left</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-bold"><input type="checkbox" checked={form.inCarousel} onChange={e => setForm(f => ({ ...f, inCarousel: e.target.checked }))} className="h-4 w-4 accent-[#d4af37]" /> On carousel</label>
                <label className="flex cursor-pointer items-center gap-2 text-sm font-bold"><input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} className="h-4 w-4 accent-[#d4af37]" /> Featured</label>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button disabled={busy} className="gold-btn flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-xs font-black tracking-widest disabled:opacity-60">
                {busy ? "UPLOADING…" : editingId ? "SAVE CHANGES ✦" : "UPLOAD TO CAROUSEL ✦"}
              </button>
              {editingId && <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm(products.length)); }} className="glass grid w-12 place-items-center rounded-full"><X className="h-4 w-4" /></button>}
            </div>
            <p className="mt-3 text-center text-[11px] text-white/35">Goes live instantly — refresh the storefront carousel.</p>
          </form>

          {/* LIST */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-serif text-2xl font-black"><LayoutGrid className="h-5 w-5 text-[#f5c542]" /> All products ({products.length})</h2>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…" className="neu-inset rounded-full px-4 py-2.5 text-sm outline-none placeholder:text-white/30" />
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {visible.map(p => (
                <article key={p.id} className="glass group flex gap-3 rounded-[24px] p-3">
                  <div className="relative h-28 w-22 shrink-0 overflow-hidden rounded-2xl" style={{ width: 88 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover object-top" />
                    <span className="absolute bottom-1 left-1 rounded-full bg-black/75 px-1.5 py-0.5 text-[9px] font-black text-[#f5c542]">{p.angleOffset}°</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate font-serif font-bold">{p.name}</h3>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-black ${p.inCarousel ? "bg-[#d4af37] text-black" : "bg-white/10 text-white/50"}`}>{p.inCarousel ? "ON ORBIT" : "HIDDEN"}</span>
                    </div>
                    <p className="text-[10px] font-bold tracking-widest text-[#d4af37]">{p.category.toUpperCase()} · START {p.angleOffset}°</p>
                    <p className="truncate-2 mt-0.5 line-clamp-1 text-xs text-white/50">{p.tagline}</p>
                    <p className="mt-1 text-sm font-black text-[#ffec9a]">{money(p.price)} {p.compareAt && <span className="text-xs text-white/35 line-through">{money(p.compareAt)}</span>}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <button onClick={() => toggle(p)} className="neu-inset flex items-center gap-1 rounded-full px-3 py-1.5 text-[10px] font-black tracking-wider text-white/80 hover:text-[#ffec9a]">{p.inCarousel ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />} {p.inCarousel ? "REMOVE FROM CAROUSEL" : "ADD TO CAROUSEL"}</button>
                      <button onClick={() => edit(p)} className="neu-inset flex items-center gap-1 rounded-full px-3 py-1.5 text-[10px] font-black tracking-wider hover:text-[#ffec9a]"><Pencil className="h-3 w-3" /> EDIT</button>
                      <button onClick={() => remove(p)} className="neu-inset flex items-center gap-1 rounded-full px-3 py-1.5 text-[10px] font-black tracking-wider text-red-300/80 hover:text-red-300"><Trash2 className="h-3 w-3" /> DELETE</button>
                    </div>
                  </div>
                </article>
              ))}
              {visible.length === 0 && <p className="glass col-span-full rounded-3xl p-10 text-center text-white/55">No products found.</p>}
            </div>
            <div className="neu-inset mt-5 rounded-[24px] p-5 text-xs leading-relaxed text-white/50">
              <p className="flex items-center gap-1.5 font-bold text-[#ffec9a]"><ImageIcon className="h-4 w-4" /> How the ellipse angle works</p>
              <p className="mt-1">Each product stores <code className="text-[#f5c542]">angleOffset</code> (0–359°) in Postgres. In the carousel its live angle = start angle + orbit rotation. 0° sits front-centre and largest; 180° hides at the back of the ellipse. Leave <b>Auto</b> on and the server spaces it evenly between existing pieces.</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
