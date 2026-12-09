import { pgTable, serial, text, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull().default("Ugly Owner"),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  tagline: text("tagline").notNull().default(""),
  price: integer("price").notNull().default(9900), // cents
  compareAt: integer("compare_at"),
  category: varchar("category", { length: 80 }).notNull().default("Drop 001"),
  imageUrl: text("image_url").notNull(),
  accent: varchar("accent", { length: 40 }).notNull().default("#d4af37"),
  angleOffset: integer("angle_offset").notNull().default(0), // 0-359 starting angle on ellipse
  inCarousel: boolean("in_carousel").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  badge: varchar("badge", { length: 60 }).notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type AdminRow = typeof admins.$inferSelect;
export type ProductRow = typeof products.$inferSelect;
