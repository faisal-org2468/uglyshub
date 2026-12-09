import { NextRequest } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAdminFromCookies } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const admin = await getAdminFromCookies();
  if (!admin) return Response.json({ error: "Admin login required" }, { status: 401 });
  const { id } = await ctx.params;
  const body = await req.json().catch(() => ({}));
  const patch: any = { updatedAt: new Date() };
  if (body.name !== undefined) patch.name = String(body.name).slice(0, 160);
  if (body.tagline !== undefined) patch.tagline = String(body.tagline).slice(0, 500);
  if (body.price !== undefined) patch.price = Math.max(0, Math.round(Number(body.price)));
  if (body.compareAt !== undefined) patch.compareAt = body.compareAt ? Math.round(Number(body.compareAt)) : null;
  if (body.category !== undefined) patch.category = String(body.category).slice(0, 80);
  if (body.imageUrl !== undefined) patch.imageUrl = String(body.imageUrl).slice(0, 4000000);
  if (body.accent !== undefined) patch.accent = String(body.accent).slice(0, 40);
  if (body.angleOffset !== undefined) patch.angleOffset = ((Math.round(Number(body.angleOffset)) % 360) + 360) % 360;
  if (body.inCarousel !== undefined) patch.inCarousel = !!body.inCarousel;
  if (body.featured !== undefined) patch.featured = !!body.featured;
  if (body.badge !== undefined) patch.badge = String(body.badge).slice(0, 60);
  if (body.sortOrder !== undefined) patch.sortOrder = Number(body.sortOrder);

  const [row] = await db.update(products).set(patch).where(eq(products.id, Number(id))).returning();
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ product: row });
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const admin = await getAdminFromCookies();
  if (!admin) return Response.json({ error: "Admin login required" }, { status: 401 });
  const { id } = await ctx.params;
  const [row] = await db.delete(products).where(eq(products.id, Number(id))).returning();
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ ok: true });
}
