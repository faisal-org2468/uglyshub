import { NextRequest } from "next/server";
import { db } from "@/db";
import { admins } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, setSessionCookie } from "@/lib/auth";
import { ensureTablesAndSeed } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureTablesAndSeed();
  const { email, password } = await req.json().catch(() => ({}));
  const cleanEmail = String(email || "").toLowerCase().trim();
  if (!cleanEmail || !password) return Response.json({ error: "Email and password required" }, { status: 400 });

  const [admin] = await db.select().from(admins).where(eq(admins.email, cleanEmail)).limit(1);
  if (!admin || !verifyPassword(String(password), admin.passwordHash)) {
    return Response.json({ error: "Invalid email or password" }, { status: 401 });
  }
  await setSessionCookie(admin.id, admin.email);
  return Response.json({ ok: true, admin: { id: admin.id, email: admin.email, name: admin.name } });
}
