// Favicon + PWA icons (vector flame mark). Run: npm run icons
import { writeFileSync } from 'node:fs'
import sharp from 'sharp'
const flame = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#14100d"/><path d="M256 84c20 62 98 98 98 188a98 98 0 0 1-196 0c0-48 26-70 44-96 6 28 20 38 34 40-6-52 4-94 20-132z" fill="#f3b45a"/><path d="M256 238c12 30 46 48 46 86a46 46 0 0 1-92 0c0-24 14-36 24-48 4 14 12 18 20 20-2-24 0-42 2-58z" fill="#d2402b"/></svg>`
writeFileSync('public/favicon.svg', flame)
await sharp(Buffer.from(flame)).resize(192).png().toFile('public/icon-192.png')
await sharp(Buffer.from(flame)).resize(512).png().toFile('public/icon-512.png')
await sharp(Buffer.from(flame)).resize(180).png().toFile('public/apple-touch-icon.png')
console.log('wrote icons')
