---
name: Generations Kits scroll glitch fixes
description: Complete list of GPU compositor layer causes and fixes for horizontal glitch lines on mobile scroll
---

## Root causes (all fixed)

| Element | Was | Fixed to | Why it mattered |
|---------|-----|----------|-----------------|
| `floating-buttons.tsx` scroll-to-top | `<motion.button>` + `AnimatePresence` scale:0.5→1 | Plain `<button>` + CSS opacity/transform transition | Fixed element with Framer Motion scale animation promoted to GPU compositor layer on every scroll past 300px; produced seam line |
| `floating-buttons.tsx` WhatsApp FAB | `animate-ping` pulse ring | Removed ring entirely | Continuously-running `transform: scale()` on a `fixed` element |
| `header.tsx` | `backdrop-blur-xl/md` toggling on scroll | Solid `bg-background` | Fixed element switching blur levels repainted GPU on every scroll tick |
| `Home.tsx` filter bar | `sticky top-[72px] z-30 backdrop-blur-xl` | `sm:sticky sm:top-[72px] sm:z-30 bg-background` | sticky+backdrop-blur creates compositor seam line exactly at boundary; non-sticky on mobile eliminates it |
| `Search.tsx` grid cards | `motion.div` wrapper per card | Plain div (removed) | One GPU compositor layer per card = 40+ layers |
| `product-card.tsx` images | `transition-opacity duration-500` | `md:transition-opacity md:duration-500` | 96 GPU opacity layers on mobile (48 cards × 2 images) |
| `product-card.tsx` buttons | `backdrop-blur-sm` on 3 buttons + modal | `bg-card/90` | backdrop-filter per button = compositor layer per card |
| `index.css` `.card-hover` | `transition: transform` always | Inside `@media (hover: hover)` only | Mobile cards had hot transform compositor state permanently |
| `index.css` body | `overflow-x: hidden` | `overflow-x: clip` | `hidden` creates scroll container, breaks position:sticky on iOS Safari |
| `index.css` `.card-hover`+`.card-base` | none | `contain: layout style` | Limits reflow/style scope per card, prevents independent compositor boundaries |
| `Home.tsx` scroll indicator | `motion.div` infinite y:[0,8,0] | CSS `animate-bounce` | Perpetual active Framer Motion layer during scroll |

## Key principle
`position: fixed` + Framer Motion animation = GPU compositor layer promotion that seams against scrolling content.
`position: sticky` + `backdrop-filter` = compositor promotion at the sticky boundary = horizontal seam line.
`contain: layout style` on each card limits compositor scope without sacrificing visual fidelity.

## Verification method
Used `?scrollTo=N` URL param + `useEffect` in Home.tsx to position page for Screenshot tool captures.
Removed the useEffect after verification. Chromium 98 in nix store cannot render oklch() (Tailwind CSS 4) — unusable for visual testing.
