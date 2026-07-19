# Generations Kits (Jersey Hub)

Football jersey e-commerce SPA — a curated archive of 1000+ kits from 26 seasons (2000–2026), for Algerian fans. Checkout is via WhatsApp. No backend — all data is PRNG-generated static.

## Run & Operate

- `pnpm --filter @workspace/generations-kits run dev` — run the storefront (port 19632, preview at `/`)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000, at `/api`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- **Frontend:** React + Vite + Tailwind CSS 4, wouter routing, framer-motion animations, lucide-react + react-icons
- **API:** Express 5 (minimal, storefront is frontend-only)
- **DB:** PostgreSQL + Drizzle ORM (not used by storefront)
- Build: esbuild (API), Vite (frontend)

## Where things live

- `artifacts/generations-kits/` — main storefront SPA
- `artifacts/generations-kits/src/data/jerseys.ts` — PRNG jersey generator (1000+ kits)
- `artifacts/generations-kits/src/hooks/use-app-context.tsx` — cart, wishlist, compare, lang, theme, currency, auth (localStorage), coupon
- `artifacts/generations-kits/src/lib/translations.ts` — bilingual (en/ar), includes wilayas array
- `artifacts/generations-kits/src/App.tsx` — all routes
- `artifacts/generations-kits/src/index.css` — dark default, light mode via `html.light-mode`, RTL via `[dir=rtl]`
- `artifacts/api-server/` — shared Express API server (health check only currently)
- `lib/api-spec/openapi.yaml` — API contract

## Routes

- `/` — Home
- `/jersey/:id` — Product detail
- `/search` — Search/filter
- `/cart` — Cart
- `/checkout` — Checkout (WhatsApp-based)
- `/account/:tab` — Account
- `/track` — Order tracking
- `/admin/:tab` — Admin panel (password: `admin123`)

## Product

Football jersey store targeting Algerian fans. ~1000 PRNG-generated kits across clubs, national teams, competitions from 2000–2026. Bilingual AR/EN, DZD currency, dark/light theme, RTL/LTR toggle.

## Contact (never change)

- WhatsApp: +213791933242
- Facebook: https://www.facebook.com/share/1ELdPiVF5V/
- Instagram: https://www.instagram.com/generations_kits
- Phone: 0791933212
- Location: Wilaya de Djelfa, Algeria — delivery to all wilayas

## Design system

- Primary gold: hsl(43 65% 52%)
- Dark default (`#0a0a0a`), light mode toggled by `.light-mode` on `<html>` + `data-theme="light"`
- RTL toggled by `dir="rtl"` + `lang="ar"` on `<html>`
- Always use CSS vars: `bg-background`, `bg-card`, `text-foreground`, `text-primary`

## Coupon codes (frontend only)

GK10=10%, GK20=20%, DZFOOT=15%, WELCOME=5%

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- `ProductCard` uses a `hovered` useState — must have `onMouseEnter`/`onMouseLeave` on the wrapper div
- All storefront data is static PRNG — no database tables needed for the storefront
- Checkout is WhatsApp only — no payment gateway
- `lib/db` requires `DATABASE_URL` env var at server start; storefront doesn't use it

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
