"use client";
import { useEffect, useRef } from "react";

export default function Reveal({ children, className = "", variant = "", delay = 0, as: _ }: {
  children: React.ReactNode; className?: string; variant?: "left" | "right" | "zoom" | ""; delay?: number; as?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add("is-visible"); io.disconnect(); }
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const v = variant === "left" ? "reveal-left" : variant === "right" ? "reveal-right" : variant === "zoom" ? "reveal-zoom" : "";
  return <div ref={ref} className={`reveal ${v} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}
