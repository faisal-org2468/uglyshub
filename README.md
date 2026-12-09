# 👑 Ugly's Hub — Gold on Black

A 3D clothing storefront in **golden-black glass neumorphism**, with a before/after intro, a true **3D elliptical carousel**, scroll-reveal everywhere, a sticky glass nav, and a logo that **dither-explodes** when tapped.

## Features
- **Before/After intro hero** — on open, products are hidden behind a draggable gilt slider (dull grayscale → gold). Hit *Enter Ugly's Hub* to reveal the store.
- **3D elliptical carousel** — every product starts at **its own angle** (`angleOffset` 0–359°) on an ellipse; drag to spin, auto-orbit, click a piece to bring it front. Front = large/bright, back = small/dim.
- **Admin uploads** — `/admin` (login required): upload a photo file or paste an image URL, set price/category/badge and its **starting angle** with a live ellipse preview. Goes live instantly.
- **Scroll reveal** — IntersectionObserver reveals (left/right/zoom, staggered) as you scroll.
- **Sticky nav** — glass pill nav + gold scroll-progress bar.
- **Dither-burst logo** — tap the `U.` logo: 90 gold pixels + dotted shockwaves explode.
- **Cart drawer** — client-side bag with quantities (demo checkout).

## Stack
Next.js (App Router) · React · Tailwind v4 · PostgreSQL via Drizzle ORM · scrypt password hashing · HMAC-signed httpOnly session cookie (no external auth service).

## Run locally
```bash
npm install
cp .env.example .env   # set DATABASE_URL etc.
npx drizzle-kit push   # optional — app also auto-creates tables + seeds on first request
npm run dev            # http://localhost:3000
```
Admin: `/admin/login` — seed account `admin@uglyshub.com` / `uglygold2026` (from env `ADMIN_EMAIL` / `ADMIN_PASSWORD`).

## Deploy

### Vercel (frontend + API)
1. Import the repo in Vercel.
2. Add env vars: `DATABASE_URL` (Neon/Supabase/Render Postgres external URL), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JWT_SECRET`.
3. Deploy. Tables + seed admin + 8 products auto-create on first request.

### Render (full stack)
1. Push repo → Render → New → Blueprint → select this repo (uses `render.yaml`: web service + free Postgres).
2. Change `ADMIN_PASSWORD` in the blueprint/env before going live.
3. Deploy — health check at `/api/health`.

> Image uploads are stored as data URLs in Postgres (max ~3.5 MB in the admin UI picker) so no S3/Cloudinary is required. For production scale, swap `imageUrl` to object storage.

## API
| Route | Auth | Description |
|---|---|---|
| `GET /api/products` | public | List products |
| `POST /api/products` | admin | Create (auto-angles if omitted) |
| `PUT /api/products/:id` | admin | Update incl. `angleOffset`, `inCarousel` |
| `DELETE /api/products/:id` | admin | Delete |
| `POST /api/auth/login` | public | Login → httpOnly cookie |
| `POST /api/auth/logout` | admin | Clear cookie |
| `GET /api/auth/me` | admin | Current admin |
| `GET /api/health` | public | Health check |
