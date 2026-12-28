/* Forno & Brace service worker.
 * - On install: caches the page shell, its hashed JS/CSS/fonts and every dish image.
 * - Pages: network first, falling back to the cache (new deploys show up, offline still works).
 * - Everything else same-origin: cache first, filled as it is used.
 * - A new build changes BUILD_ID, which installs a new worker; the page offers a "Reload" button.
 */
const BUILD_ID = '__BUILD_ID__'
const CACHE = `fb-${BUILD_ID}`
const scope = self.registration.scope

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    const res = await fetch(scope, { cache: 'reload' })
    const html = await res.clone().text()
    await cache.put(scope, res)
    const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css|svg|png|webmanifest))"/g)].map((m) => new URL(m[1], scope).href)
    // lazy chunks (gsap, lenis…) are named inside the entry script
    const chunks = []
    for (const url of assets.filter((u) => u.endsWith('.js'))) {
      const js = await (await fetch(url)).text()
      for (const m of js.matchAll(/assets\/[A-Za-z0-9._-]+\.(?:js|css)/g)) if (!/model-viewer/.test(m[0])) chunks.push(new URL(m[0], scope).href) // the 3D viewer is large and optional: fetched on demand only
    }
    const fontUrls = []
    for (const url of assets.filter((u) => u.endsWith('.css'))) {
      const css = await (await fetch(url)).text()
      for (const m of css.matchAll(/url\(([^)]+\.woff2)\)/g)) fontUrls.push(new URL(m[1].replace(/["']/g, ''), url).href)
    }
    let extra = []
    try { extra = (await (await fetch(new URL('precache.json', scope), { cache: 'reload' })).json()).map((p) => new URL(p, scope).href) } catch { /* optional */ }
    await Promise.all([...new Set([...assets, ...chunks, ...fontUrls, ...extra])].map((u) => cache.add(u).catch(() => {})))
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('fb-') && k !== CACHE) await caches.delete(k)
    await self.clients.claim()
  })())
})

self.addEventListener('message', (e) => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting() })

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== location.origin) return

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req)
        if (fresh.ok) (await caches.open(CACHE)).put(req, fresh.clone())
        return fresh
      } catch {
        // Offline: the page itself if we have seen it, otherwise the home shell (the app routes client-side).
        return (await caches.match(req)) || (await caches.match(scope)) || Response.error()
      }
    })())
    return
  }

  event.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true })
    if (hit) return hit
    const res = await fetch(req)
    if (res.ok) (await caches.open(CACHE)).put(req, res.clone())
    return res
  })())
})
