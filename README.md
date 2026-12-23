# Forno & Brace

A static, cinematic restaurant site (Italian and burgers). Vite, React, TypeScript, Tailwind, GSAP ScrollTrigger and Lenis. No backend, database, login or real payment.

## Run it

```bash
npm install
npm run dev        # development, http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build, http://localhost:4173
```

The service worker only runs in the production build, so use `build` then `preview` to test offline mode.

## Where to edit things

| What | Where |
| --- | --- |
| Menu items, prices, sizes, extras, allergens, calories, categories | `src/data/menu.ts` (the only place dishes live) |
| Restaurant name, tagline, hours, address, phone, email, WhatsApp number | `src/config.ts` |
| Dish photos | originals in `photos-src/`, web files in `public/images/` (see `PHOTO_CREDITS.md`) |
| Colors and fonts | `src/index.css` (`:root` and `@theme`) |
| Page title, description, social image, structured data | `index.html` |

Everything marked "placeholder" (address, phone, email, hours, story text, all menu data) is sample content to be replaced and verified before launch.

## Ordering

- Cart, checkout (dine-in, pickup, delivery) and a WhatsApp hand-off. The number is `whatsappNumber` in `src/config.ts` (digits with country code). The order only reaches the restaurant when the customer presses Send in WhatsApp.
- Set `whatsappNumber` to `''` to switch to **demo mode**: checkout shows a confirmation with an order number, clearly labeled "DEMO ONLY", and nothing is sent.

## Pages and URLs

| URL | Page |
| --- | --- |
| `/` | Home: hero, signature dishes, story, hours/location |
| `/menu` | Full menu. Filters live in the URL: `/menu?cat=pizza&veg=1&spicy=1&q=cheese` |
| `/menu/:slug` | One dish (the `id` in `src/data/menu.ts`), e.g. `/menu/margherita` |
| `/checkout` | Order form and confirmation |
| anything else | 404 page |

`npm run build` writes a real HTML file for each route (own title and description) plus `404.html`, so direct links and refresh work on static hosting. Redirect config is included for Netlify / Cloudflare Pages (`public/_redirects`), Vercel (`vercel.json`) and Apache (`public/.htaccess`). For nginx: `try_files $uri $uri/ /404.html;`.

## Photos

All photos are real stock photos from Pexels (free for commercial use), credited in `PHOTO_CREDITS.md`. **Replace them with the restaurant's own photos before launch.** Put originals in `photos-src/`, adjust the mapping at the top of `scripts/process-photos.mjs`, then run `npm run photos`. It crops, grades and exports AVIF + WebP in several sizes, and rewrites `og.jpg` and `precache.json`. `npm run icons` rebuilds the favicon and app icons.

## Saved data and offline

- Cart, order details and the last 10 orders are stored in `localStorage` under keys starting with `fb:`, wrapped with a version number. Missing, corrupt or old-version data is discarded safely. "Clear my data" is in the footer.
- `public/sw.js` caches the page, its scripts, fonts and all dish images on the first visit, so the site works offline afterwards. Each build gets a new id; returning visitors see a "A new version of the site is ready. Reload" message.
- If you deploy under a sub-path, set `base` in `vite.config.ts`. The service worker and manifest use root-relative paths today (`/`).

## Motion

- Desktop with a mouse: the hero is a scroll-driven film on one full-screen photo: light reveal, slow camera push-in, steam and embers drifting at different depths (pinned, scrubbed by ScrollTrigger, smooth wheel via Lenis).
- Phones and tablets: a separate short film that plays once on load. No pinning, no scrub.
- `prefers-reduced-motion`: a complete static hero, no smooth scrolling, no view transitions. Clicking a dish card morphs its photo into the dish page (View Transitions API, where supported).
