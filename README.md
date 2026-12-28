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

## 3D / AR models

Dishes with an `ar` field in `src/data/menu.ts` show a **View in 3D / AR** button on their dish page (`/menu/:slug`). `/ar-menu` lists only those dishes and is the page to put on the table QR code. Nothing else on the site changes, and the 3D library (`@google/model-viewer`, about 290 KB gzipped) is downloaded only after a customer taps the button.

- **Android (Chrome):** AR opens via WebXR or Google Scene Viewer. **iPhone (Safari):** AR Quick Look. Both are native screens that cannot show our page, so price and "Add to cart" stay on the dish page before and after AR.
- AR only starts when the customer taps "View in AR". Devices without AR keep the interactive 3D view; a missing or broken model shows an error panel and the normal dish page.
- **The one model included is a sample.** `public/models/limonata-erbe-v2.glb` (about 1.5 MB) and `limonata-erbe-v2.usdz` (iPhone) are built by `scripts/blender/make_lemonade.py` in Blender 4.5: a tulip glass with a thick base, sparkling lemonade, irregular ice, bubbles and a lemon slice with segments and seeds. Proportions come from the reference image in `refrence/` (a generated picture supplied with the project, not a real photo of the drink), at an assumed glass height of **15 cm**; send the real glass size to adjust it. There is no straw or mint because the reference has none.
- Rebuild it: `blender --background --python scripts/blender/make_lemonade.py -- public/models/limonata-erbe-v2.glb public/models/limonata-erbe-v2.usdz`
- Glass, drink, ice and bubbles use alpha blending, not refraction, because web and AR viewers cannot show one see-through object through another. It looks like a glass in the viewer, but it is a stylised realistic model, not a photoscan.
- Source and licence: original work created for this project from the supplied reference (no third-party 3D assets). Replace it with a professional or scanned model when you have one.

### Adding or replacing a model
1. Export a **GLB** at real-world scale (1 unit = 1 metre, +Y up, origin at the base of the object). Keep it under about 5 MB (Draco mesh compression, textures at most 1024 px). Check it at https://modelviewer.dev/editing/ or with `gltf-transform inspect`.
2. Put it in `public/models/` (or a CDN such as Cloudflare R2; serve `.glb` as `model/gltf-binary`, `.usdz` as `model/vnd.usdz+zip`, with CORS allowing your site, over HTTPS).
3. Add to the item in `src/data/menu.ts`: `ar: { glb, usdz?, dimensionsCm: { w, h, d }, note }`. The `usdz` file is optional: without it iOS builds one from the GLB.
4. Only use models you made or are licensed to use, and keep the `note` honest.

### QR code
`npm run qr -- https://your-domain/ar-menu?table=12` writes `public/qr-ar-menu.png`. The committed one points to a placeholder address, so regenerate it after deploying. The `table` number is not used yet; there is no table-aware ordering.

### Testing AR (needs HTTPS and a real phone)
AR cannot be verified on a desktop. After deploying over HTTPS (or using an HTTPS tunnel to `npm run preview`):
- **Android:** Chrome → `/menu/limonata-erbe` → View in 3D / AR → View in AR. Allow the camera, move the phone slowly over the table, check the glass appears about 14 cm tall.
- **iPhone:** Safari → same steps; AR Quick Look should open. Check size with the Quick Look measure feature.
- Also try: camera permission denied, a dark room, airplane mode (the model is fetched on demand, so AR needs a connection the first time).
Status: **no physical-device AR test has been done yet.** Desktop Chrome (headless, software WebGL) was used to check the 3D view, zoom, the error state and layout at 375 and 1280 px.
