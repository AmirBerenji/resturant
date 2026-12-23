// Turns the original stock photos in photos-src/ into the web images in public/images/.
// Every dish gets the same treatment: square 1:1 crop, a gentle warm grade, soft vignette,
// exported as AVIF + WebP in 480 / 800 / 1200 px. Also writes the hero, story, og.jpg and precache.json.
// Run: npm run photos
import { mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const SRC = 'photos-src'
const DISHES = 'public/images/dishes'
mkdirSync(DISHES, { recursive: true })
mkdirSync('public/images/hero', { recursive: true })
mkdirSync('public/images/story', { recursive: true })

// source file -> [dish image stem, brightness (1 = unchanged), crop position, saturation]
const MAP = {
  'burrata-burger': ['pancetta-cream-burger', 1, 'attention'],
  'diavolo-burger': ['diavolo-burger', 1, 'attention'],
  'parmigiana-burger': ['cutlet-burger', 1, 'attention'],
  'porcini-burger': ['mushroom-cream-burger', 1, 'attention'],
  'brace-burger': ['brace-burger', 1, 'attention'],
  margherita: ['margherita', 0.8, 'attention', 1.05],
  diavola: ['diavola', 1, 'attention'],
  'quattro-formaggi': ['quattro-formaggi', 1, 'attention'],
  'prosciutto-rucola': ['prosciutto-rucola', 0.9, 'attention'],
  ortolana: ['funghi-peperoni', 1, 'attention'],
  'spaghetti-pomodoro': ['spaghetti-pomodoro', 0.85, 'attention'],
  'rigatoni-arrabbiata': ['rigatoni-rosa', 0.9, 'attention'],
  'tagliatelle-ragu': ['tagliatelle-ragu', 0.8, 'south'],
  'gnocchi-pesto': ['gnocchi-ragu', 0.85, 'attention'],
  arancini: ['arancini', 1, 'attention'],
  'caprese-burrata': ['caprese-burrata', 0.85, 'attention'],
  'rosemary-fries': ['herb-fries', 0.9, 'attention'],
  'calamari-fritti': ['calamari-fritti', 0.7, 'attention'],
  tiramisu: ['tiramisu', 1, 'attention'],
  'panna-cotta': ['panna-cotta', 0.95, 'attention'],
  affogato: ['affogato', 1, 'attention'],
  'limonata-basilico': ['limonata-erbe', 1, 'attention'],
}
const WARM = [1.05, 1.0, 0.92] // gentle warm tint (R,G,B multipliers)

const vignette = (w, h, strength = 0.55) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><radialGradient id="v" cx="50%" cy="48%" r="75%"><stop offset="55%" stop-color="#14100d" stop-opacity="0"/><stop offset="100%" stop-color="#14100d" stop-opacity="${strength}"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#v)"/></svg>`)

async function grade(img, w, h, bright = 1, sat = 1, vig = 0.5) {
  const base = await img.modulate({ brightness: bright, saturation: sat * 1.04 }).linear(WARM, [0, 0, 0]).toBuffer()
  return sharp(base).composite([{ input: vignette(w, h, vig) }])
}
async function out(img, dir, stem, widths) {
  const buf = await img.toBuffer()
  const meta = await sharp(buf).metadata()
  for (const w of widths) {
    const h = Math.round((meta.height * w) / meta.width)
    const r = sharp(buf).resize(w, h)
    await r.clone().avif({ quality: 52, effort: 5 }).toFile(`${dir}/${stem}-${w}.avif`)
    await r.clone().webp({ quality: 76, effort: 5 }).toFile(`${dir}/${stem}-${w}.webp`)
  }
}

const precache = []
const DW = [480, 800, 1200]
for (const [src, [stem, bright, pos, sat = 1]] of Object.entries(MAP)) {
  const sq = sharp(`${SRC}/${src}.jpg`).rotate().resize(1200, 1200, { fit: 'cover', position: pos })
  const g = await grade(sq, 1200, 1200, bright, sat)
  await out(g, DISHES, stem, DW)
  precache.push(`images/dishes/${stem}-480.avif`, `images/dishes/${stem}-800.avif`)
  console.log('dish', stem)
}

// Hero: landscape (desktop) 3:2 and portrait (phones) 4:5-ish crop of the same photo
const HERO = `${SRC}/hero-burger.jpg`
await out(await grade(sharp(HERO).rotate(), 2800, 1866, 0.95, 1, 0.45), 'public/images/hero', 'hero', [1280, 1920, 2560])
await out(
  await grade(sharp(HERO).rotate().resize(1000, 1500, { fit: 'cover', position: 'centre' }), 1000, 1500, 0.95, 1, 0.5),
  'public/images/hero', 'hero-portrait', [480, 720],
)
// Story
await out(await grade(sharp(`${SRC}/story-oven.jpg`).rotate().resize(2000, 1333, { fit: 'cover' }), 2000, 1333, 1, 1, 0.35), 'public/images/story', 'story-oven', [800, 1400, 2000])

// Social image 1200x630: hero photo with the name over a dark fade
const heroCrop = await sharp(HERO).rotate().resize(1200, 630, { fit: 'cover', position: 'centre' }).modulate({ brightness: 0.9 }).linear(WARM, [0, 0, 0]).toBuffer()
const ogText = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="f" x1="0" x2="1"><stop offset=".15" stop-color="#14100d" stop-opacity=".95"/><stop offset=".7" stop-color="#14100d" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="630" fill="url(#f)"/><text x="72" y="290" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="92" fill="#efe6d6">Forno &amp; Brace</text><text x="76" y="352" font-family="Arial, Helvetica, sans-serif" font-size="36" fill="#f3b45a">Wood-fired Italian.</text><text x="76" y="400" font-family="Arial, Helvetica, sans-serif" font-size="36" fill="#f3b45a">Hand-smashed burgers.</text></svg>`)
await sharp(heroCrop).composite([{ input: ogText }]).jpeg({ quality: 82 }).toFile('public/og.jpg')

precache.push('images/hero/hero-1280.avif', 'images/hero/hero-portrait-480.avif', 'favicon.svg', 'icon-192.png', 'icon-512.png', 'og.jpg', 'manifest.webmanifest')
writeFileSync('public/precache.json', JSON.stringify(precache))
console.log('done')
