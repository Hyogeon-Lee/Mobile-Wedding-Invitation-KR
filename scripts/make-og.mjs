// Renders public/og-image.png (1200x630) from config/wedding.json with Playwright (not a dependency of this project).
// Usage: node scripts/make-og.mjs [--dry-run]. Bump ?v= in index.html afterwards (KakaoTalk caches by URL).
// --dry-run prints the text lines without launching a browser or writing the file.
// Needs Node 22.18+ or 23.6+ because it imports TypeScript sources from src/config.
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
import { shareDescriptionOf } from '../src/config/resolve.ts'
import { validateWedding } from '../src/config/validate.ts'

const cfg = validateWedding(JSON.parse(readFileSync('config/wedding.json', 'utf8')))
const groom = cfg.couple.groom.name
const bride = cfg.couple.bride.name
const venue = cfg.event.venueName
const desc = shareDescriptionOf(cfg)
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
// Skip the venue line when the description already names it
const venueLine = venue && !desc.includes(venue) ? `<div class="venue">${esc(venue)}</div>` : ''

if (process.argv.includes('--dry-run')) {
  console.log({ groom, bride, desc, venue: venueLine ? venue : '(in description)' })
  process.exit(0)
}

const { chromium } = createRequire(import.meta.url)('playwright')
const data = (path, mime) => `data:${mime};base64,${readFileSync(path).toString('base64')}`
const icon = (name) => data(`src/art/${name}.svg`, 'image/svg+xml')
const serif = readFileSync('node_modules/@fontsource/noto-serif-kr/400.css', 'utf8')
  .replace(/url\(\.\/files\/([^)]+\.woff2)\) format\('woff2'\),[^;]+;/g, (_, file) =>
    `url(${data(`node_modules/@fontsource/noto-serif-kr/files/${file}`, 'font/woff2')}) format('woff2');`)
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<style>
  ${serif}
  @font-face{font-family:Script;src:url(${data('src/art/script.woff2','font/woff2')})}
  body{margin:0;width:1200px;height:630px;overflow:hidden;background:#fffefd;color:#302e33;font-family:'Noto Serif KR',serif}
  .wrap{position:relative;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .title{font:92px/1.25 Script;color:#a64052}
  .friends,.names{display:flex;align-items:center;gap:35px}
  .friends{margin:26px 0 18px}
  .names{font-size:74px;letter-spacing:.08em}
  .desc,.venue{font-size:33px;color:#615e64;margin-top:26px}
</style></head><body><div class="wrap">
<div class="title">${esc(cfg.cover.title || cfg.cover.eyebrow || 'Wedding Invitation')}</div>
<div class="friends">
  <img src="${icon('sparkle')}" width="36">
  <img src="${icon('seal')}" height="125">
  <img src="${icon('mail')}" width="67" style="rotate:-10deg">
  <img src="${icon('squirrel')}" height="125">
  <img src="${icon('sparkle')}" width="36">
</div>
<div class="names">${esc(groom)}<img src="${icon('heart')}" width="42">${esc(bride)}</div>
<div class="desc">${esc(desc)}</div>
${venueLine}
</div></body></html>`

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await page.setContent(html, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
const png = await page.screenshot({ type: 'png' })
await browser.close()
writeFileSync('public/og-image.png', png)
console.log(`wrote public/og-image.png (${png.length} bytes)`)
