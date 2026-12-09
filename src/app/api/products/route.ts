import { NextRequest } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { getAllProducts } from "@/lib/store";
import { getAdminFromCookies } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await getAllProducts();
  return Response.json({ products: rows });
}

export async function POST(req: NextRequest) {
  const admin = await getAdminFromCookies();
  if (!admin) return Response.json({ error: "Admin login required" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "").trim();
  const imageUrl = String(body.imageUrl || "").trim();
  if (!name || !imageUrl) return Response.json({ error: "Name and image are required" }, { status: 400 });
  const angle = body.angleOffset === "auto" || body.angleOffset === undefined || body.angleOffset === null || body.angleOffset === ""
    ? undefined : Number(body.angleOffset);

  const existing = await getAllProducts();
  const carouselCount = existing.filter(p => p.inCarousel).length;
  const finalAngle = angle === undefined || Number.isNaN(angle) ? Math.round((existing.length * 360) / Math.max(1, existing.length + 1)) % 360 : ((Math.round(angle) % 360) + 360) % 360;

  const [row] = await db.insert(products).values({
    name: name.slice(0, 160),
    tagline: String(body.tagline || "").slice(0, 500),
    price: Math.max(0, Math.round(Number(body.price) || 9900)),
    compareAt: body.compareAt ? Math.round(Number(body.compareAt)) : null,
    category: String(body.category || "Drop 001").slice(0, 80),
    imageUrl: imageUrl.slice(0, 4000000),
    accent: String(body.accent || "#d4af37").slice(0, 40),
    angleOffset: finalAngle,
    inCarousel: body.inCarousel !== false,
    featured: !!body.featured,
    badge: String(body.badge || "").slice(0, 60),
    sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : existing.length,
  }).returning();
  return Response.json({ product: row, autoAngle: angle === undefined }, { status: 201 });
}
