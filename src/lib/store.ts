import { db } from "@/db";
import { products, admins } from "@/db/schema";
import { sql } from "drizzle-orm";
import { hashPassword } from "./auth";

export const SEED_PRODUCTS = [
  {
    name: "MIDAS CROWN GOWN",
    tagline: "Liquid gold satin · sculpted crown neckline. The piece that starts every argument in the room.",
    price: 18900, compareAt: 24000, category: "Gold Couture", badge: "ICONIC",
    imageUrl: "https://images.pexels.com/photos/18810607/pexels-photo-18810607.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
    accent: "#f5c542", angleOffset: 0, featured: true, sortOrder: 0,
  },
  {
    name: "NOIR VELVET HOODIE",
    tagline: "Heavyweight black fleece, gold-thread chest mark. Ugly on purpose, luxury on contact.",
    price: 12900, compareAt: 16500, category: "Street", badge: "BEST SELLER",
    imageUrl: "https://images.pexels.com/photos/19225018/pexels-photo-19225018.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
    accent: "#d4af37", angleOffset: 45, featured: false, sortOrder: 1,
  },
  {
    name: "AURELIA AFTER DARK",
    tagline: "Black-and-gold column dress with a cut that catches light before it catches eyes.",
    price: 21500, compareAt: 26000, category: "Gold Couture", badge: "LIMITED",
    imageUrl: "https://images.pexels.com/photos/5618841/pexels-photo-5618841.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
    accent: "#ffd166", angleOffset: 90, featured: true, sortOrder: 2,
  },
  {
    name: "GILDED GLITTER SET",
    tagline: "Hand-finished shimmer tailoring for nights that refuse to end politely.",
    price: 16800, compareAt: 21000, category: "Night", badge: "NEW",
    imageUrl: "https://images.pexels.com/photos/36747242/pexels-photo-36747242.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
    accent: "#e8b923", angleOffset: 135, featured: false, sortOrder: 3,
  },
  {
    name: "MIDNIGHT CITY LAYER",
    tagline: "Night-city hoodie + jacket system. Built for movement, finished in matte black.",
    price: 14500, compareAt: 18000, category: "Street", badge: "NEW",
    imageUrl: "https://images.pexels.com/photos/19225019/pexels-photo-19225019.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
    accent: "#c9a227", angleOffset: 180, featured: false, sortOrder: 4,
  },
  {
    name: "ROYAL THROWDOWN DRESS",
    tagline: "Regal gold, sharp tailoring, zero apologies. Crown energy without the coronation.",
    price: 19800, compareAt: 24900, category: "Gold Couture", badge: "ICONIC",
    imageUrl: "https://images.pexels.com/photos/18810608/pexels-photo-18810608.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
    accent: "#f0c040", angleOffset: 225, featured: false, sortOrder: 5,
  },
  {
    name: "SHADOW POSE BLAZER",
    tagline: "Structured black blazer with sculpted shoulders — ugly proportions, beautiful attitude.",
    price: 17500, compareAt: 22000, category: "Night", badge: "RESTOCK",
    imageUrl: "https://images.pexels.com/photos/15523373/pexels-photo-15523373.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
    accent: "#d4af37", angleOffset: 270, featured: false, sortOrder: 6,
  },
  {
    name: "GOLDEN HOUR GLAM",
    tagline: "Studio-lit shimmer set photographed against gold — now wearable in real light.",
    price: 15200, compareAt: 19500, category: "Night", badge: "BEST SELLER",
    imageUrl: "https://images.pexels.com/photos/3430550/pexels-photo-3430550.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1200&w=800",
    accent: "#ffcf4d", angleOffset: 315, featured: true, sortOrder: 7,
  },
];

let ensured = false;

export async function ensureTablesAndSeed() {
  if (ensured) return;
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        name VARCHAR(120) NOT NULL DEFAULT 'Ugly Owner',
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(160) NOT NULL,
        tagline TEXT NOT NULL DEFAULT '',
        price INTEGER NOT NULL DEFAULT 9900,
        compare_at INTEGER,
        category VARCHAR(80) NOT NULL DEFAULT 'Drop 001',
        image_url TEXT NOT NULL,
        accent VARCHAR(40) NOT NULL DEFAULT '#d4af37',
        angle_offset INTEGER NOT NULL DEFAULT 0,
        in_carousel BOOLEAN NOT NULL DEFAULT TRUE,
        featured BOOLEAN NOT NULL DEFAULT FALSE,
        badge VARCHAR(60) NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
    // seed admin from env
    const email = (process.env.ADMIN_EMAIL || "admin@uglyshub.com").toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD || "uglygold2026";
    const name = process.env.ADMIN_NAME || "Ugly — Owner";
    const existingAdmin = await db.execute(sql`SELECT id FROM admins WHERE email = ${email} LIMIT 1`);
    const rows: any[] = (existingAdmin as any).rows ?? [];
    if (rows.length === 0) {
      await db.insert(admins).values({ email, name, passwordHash: hashPassword(password) });
    }
    // seed products if empty
    const countRes: any = await db.execute(sql`SELECT COUNT(*)::int AS c FROM products`);
    const c = countRes.rows?.[0]?.c ?? countRes[0]?.c ?? 0;
    if (!c) {
      await db.insert(products).values(SEED_PRODUCTS.map(p => ({ ...p, inCarousel: true })));
    }
    ensured = true;
  } catch (e) {
    // tables may already exist via drizzle push — try seed check without throwing
    console.error("ensureTablesAndSeed", e);
    ensured = true;
  }
}

export async function getAllProducts() {
  await ensureTablesAndSeed();
  const rows = await db.select().from(products).orderBy(products.sortOrder, products.id);
  return rows;
}
export function money(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}
