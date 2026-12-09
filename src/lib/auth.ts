import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { db } from "@/db";
import { admins } from "@/db/schema";
import { eq } from "drizzle-orm";

export const COOKIE_NAME = "ugly_admin";

function secret() {
  return process.env.JWT_SECRET || process.env.AUTH_SECRET || "ugly-hub-dev-secret-change-me-in-production";
}

// scrypt: salt:hash
export function hashPassword(pw: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(pw, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}
export function verifyPassword(pw: string, stored: string) {
  try {
    const [salt, hash] = stored.split(":");
    if (!salt || !hash) return false;
    const candidate = scryptSync(pw, salt, 64).toString("hex");
    return timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(candidate, "hex"));
  } catch { return false; }
}

export function signToken(payload: { id: number; email: string }) {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })).toString("base64url");
  const sig = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}
export function verifyToken(token?: string | null): { id: number; email: string } | null {
  if (!token) return null;
  try {
    const [body, sig] = token.split(".");
    if (!body || !sig) return null;
    const expected = createHmac("sha256", secret()).update(body).digest("base64url");
    if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    if (!data.exp || Date.now() > data.exp) return null;
    return { id: data.id, email: data.email };
  } catch { return null; }
}

export async function getAdminFromCookies() {
  const c = await cookies();
  return verifyToken(c.get(COOKIE_NAME)?.value);
}

export async function ensureSeedAdmin() {
  const email = (process.env.ADMIN_EMAIL || "admin@uglyshub.com").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || "uglygold2026";
  const name = process.env.ADMIN_NAME || "Ugly — Owner";
  const [existing] = await db.select().from(admins).where(eq(admins.email, email)).limit(1);
  if (existing) {
    // If env password changed and still default hash? Keep simple: do not overwrite.
    return existing;
  }
  const [created] = await db.insert(admins).values({ email, name, passwordHash: hashPassword(password) }).returning();
  return created;
}

export async function setSessionCookie(id: number, email: string) {
  const c = await cookies();
  c.set(COOKIE_NAME, signToken({ id, email }), {
    httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
}
export async function clearSessionCookie() {
  const c = await cookies();
  c.delete(COOKIE_NAME);
}
