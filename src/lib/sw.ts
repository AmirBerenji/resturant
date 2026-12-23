/** Registers the service worker and reports when a newer version is waiting. */
export function registerSW(onUpdate: (reload: () => void) => void) {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return
  const base = import.meta.env.BASE_URL
  let reloading = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return
    reloading = true
    location.reload()
  })
  navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).then((reg) => {
    const announce = (w: ServiceWorker) => onUpdate(() => w.postMessage({ type: 'SKIP_WAITING' }))
    if (reg.waiting && navigator.serviceWorker.controller) announce(reg.waiting)
    reg.addEventListener('updatefound', () => {
      const w = reg.installing
      w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) announce(w) })
    })
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}) })
  }).catch(() => { /* offline support is optional */ })
}
