"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, KeyRound, ArrowRight, ShieldCheck, Server, Globe } from "lucide-react";
import DitherLogo from "@/components/DitherLogo";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@uglyshub.com");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setErr(data.error || "Login failed"); return; }
    router.push("/admin"); router.refresh();
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#050505] px-4 py-12">
      <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#d4af37]/20 blur-[100px]" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-[#d4af37]/15 blur-[100px]" />
      <div className="dither-bg pointer-events-none absolute inset-0 opacity-[0.06]" />

      <div className="relative w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <DitherLogo size="lg" />
          <h1 className="mt-4 font-serif text-4xl font-black">UGLY<span className="gold-text">&apos;S HUB</span></h1>
          <p className="mt-1 text-[10px] font-bold tracking-[0.35em] text-[#d4af37]">ADMIN CONSOLE · CAROUSEL UPLOADS</p>
          <p className="mt-2 text-xs text-white/40">Tap the logo up there. It explodes. Then log in.</p>
        </div>

        <form onSubmit={submit} className="glass-deep rounded-[28px] p-6 sm:p-8">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-black"><ShieldCheck className="h-6 w-6 text-[#f5c542]" /> Admin Login</h2>
          <div className="mt-5 space-y-3">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold tracking-[0.25em] text-white/55"><Mail className="h-3.5 w-3.5 text-[#f5c542]" /> EMAIL</span>
              <input value={email} onChange={e => setEmail(e.target.value)} type="email" required placeholder="admin@uglyshub.com"
                className="neu-inset w-full rounded-2xl px-4 py-3.5 text-sm outline-none placeholder:text-white/25 focus:ring-2 ring-[#d4af37]/50" />
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold tracking-[0.25em] text-white/55"><KeyRound className="h-3.5 w-3.5 text-[#f5c542]" /> PASSWORD</span>
              <input value={password} onChange={e => setPassword(e.target.value)} type="password" required placeholder="••••••••••"
                className="neu-inset w-full rounded-2xl px-4 py-3.5 text-sm outline-none placeholder:text-white/25 focus:ring-2 ring-[#d4af37]/50" />
            </label>
          </div>
          {err && <p className="mt-3 rounded-2xl bg-red-500/15 px-4 py-2.5 text-sm font-bold text-red-300">{err}</p>}
          <button disabled={busy} className="gold-btn mt-5 flex w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-black tracking-widest disabled:opacity-60">
            <Lock className="h-4 w-4" /> {busy ? "CHECKING GOLD…" : "ENTER ADMIN"} <ArrowRight className="h-4 w-4" />
          </button>

          <div className="neu-inset mt-5 rounded-2xl p-4 text-xs leading-relaxed text-white/55">
            <p className="font-bold text-[#ffec9a]">Demo seed (change in production env):</p>
            <p className="mt-1">Email: <code className="text-white">admin@uglyshub.com</code><br />Password: <code className="text-white">uglygold2026</code></p>
            <p className="mt-2 text-white/40">Set <code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD</code> &amp; <code>JWT_SECRET</code> on Vercel / Render before launch.</p>
          </div>
        </form>

        <div className="mt-4 grid grid-cols-2 gap-3 text-center">
          <div className="glass rounded-2xl p-3 text-[11px] text-white/55"><Globe className="mx-auto mb-1 h-4 w-4 text-[#f5c542]" /> Vercel: frontend + API<br />Node runtime</div>
          <div className="glass rounded-2xl p-3 text-[11px] text-white/55"><Server className="mx-auto mb-1 h-4 w-4 text-[#f5c542]" /> Render: Postgres<br />DATABASE_URL</div>
        </div>
        <p className="mt-5 text-center text-xs text-white/40"><Link href="/" className="underline decoration-[#d4af37] text-[#f5c542]">← Back to storefront</Link></p>
      </div>
    </main>
  );
}
