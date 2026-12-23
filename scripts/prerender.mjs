// Runs after `vite build`.
//  1. Renders the home page nav + hero into dist/index.html (instant first paint).
//  2. Writes a real HTML file for every route (menu, each dish, checkout) with its own
//     <title>, description and social tags, so direct links, refresh and crawlers all work
//     on plain static hosting. 404.html is the fallback page for unknown URLs.
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve, dirname } from 'node:path'

await build({
  configFile: false,
  logLevel: 'warn',
  plugins: [react()],
  build: { ssr: 'src/prerender.tsx', outDir: 'dist-ssr', emptyOutDir: true, target: 'es2022' },
})

const entry = ['prerender.js', 'prerender.mjs'].map((f) => resolve('dist-ssr', f)).find((f) => { try { readFileSync(f); return true } catch { return false } })
const { render, pages, notFound } = await import(pathToFileURL(entry).href)
const html = render()

const EMPTY = '<div id="root"></div>'
const template = readFileSync('dist/index.html', 'utf8')
if (!template.includes(EMPTY)) throw new Error('prerender: empty #root not found in dist/index.html')

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
function withMeta(src, p) {
  let out = src
    .replace(/<title>.*?<\/title>/, `<title>${esc(p.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(p.description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(p.title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(p.description)}$2`)
  if (p.noindex) out = out.replace('</head>', '    <meta name="robots" content="noindex" />\n  </head>')
  // The hero preload only helps the home page.
  out = out.replace(/\s*<link rel="preload" as="image"[^>]*>/g, '')
  return out
}
function write(file, content) { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, content) }

// home: prerendered hero
writeFileSync('dist/index.html', template.replace(EMPTY, `<div id="root">${html}</div>`))

// every other route: empty root (React renders it), own meta
const list = pages()
for (const p of list) write(`dist${p.path}/index.html`, withMeta(template, p))
write('dist/404.html', withMeta(template, notFound))
// offline shell the service worker can fall back to
write('dist/shell.html', template)

rmSync('dist-ssr', { recursive: true, force: true })
console.log(`prerendered home hero (${html.length} bytes) + ${list.length} route files + 404.html`)
