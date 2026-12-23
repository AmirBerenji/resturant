import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync, writeFileSync } from 'node:fs'

// Stamps the service worker with a build id so every deploy is a new, updatable worker.
function stampServiceWorker(): Plugin {
  return {
    name: 'stamp-sw',
    apply: 'build',
    closeBundle() {
      const file = 'dist/sw.js'
      const src = readFileSync(file, 'utf8')
      writeFileSync(file, src.replace('__BUILD_ID__', Date.now().toString(36)))
    },
  }
}

// Fonts get hashed file names on every build, so the preload tags are written from the final bundle.
// Only the two fonts used above the fold are preloaded: the display weight (headline) and the body weight.
function preloadFonts(): Plugin {
  const CRITICAL = [/be-vietnam-pro-latin-800-normal.*\.woff2$/, /plus-jakarta-sans-latin-400-normal.*\.woff2$/]
  let base = '/'
  return {
    name: 'preload-fonts',
    apply: 'build',
    configResolved(c) { base = c.base },
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const files = Object.keys(ctx.bundle ?? {})
        return CRITICAL.flatMap((re) => files.filter((f) => re.test(f))).map((f) => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `${base}${f}`, crossorigin: '' },
          injectTo: 'head' as const,
        }))
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadFonts(), stampServiceWorker()],
  build: { target: 'es2022', cssCodeSplit: false },
})
