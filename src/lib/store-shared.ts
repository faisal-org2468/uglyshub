export type ProductRow = {
  id: number;
  name: string;
  tagline: string;
  price: number;
  compareAt: number | null;
  category: string;
  imageUrl: string;
  accent: string;
  angleOffset: number;
  inCarousel: boolean;
  featured: boolean;
  badge: string;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
};
export function money(cents: number) { return `$${(cents / 100).toFixed(2)}`; }
export const moneyClient = money;
