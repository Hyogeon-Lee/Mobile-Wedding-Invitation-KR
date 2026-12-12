// Screenshots against a running preview server (local QA only). Playwright is not a dependency of this project.
// Usage: BASE_URL=http://localhost:4173 node scripts/qa-screenshots.mjs
// Output: qa/<device>-full.png, qa/<device>-<section>.png, qa/iphone-14-state-*.png
import { createRequire } from 'node:module'
const { chromium, devices } = createRequire(import.meta.url)('playwright')
import { mkdirSync } from 'node:fs'

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4173'
const out = 'qa'
mkdirSync(out, { recursive: true })

const SECTIONS = ['cover', 'greeting', 'family', 'calendar', 'gallery', 'location', 'account', 'rsvp', 'guestbook', 'share', 'footer']
const targets = [
  { name: 'iphone-14', device: devices['iPhone 14'], sections: true, states: true },
  { name: 'galaxy-s9', device: devices['Galaxy S9+'], sections: false, states: false },
  { name: 'desktop', device: { viewport: { width: 1280, height: 900 } }, sections: false, states: false },
]

const browser = await chromium.launch()
const errors = []
const warnings = []
async function checkPhotoFade(page, selector, button) {
  const first = await page.locator(selector).getAttribute('src')
  await button.click()
  // An opaque base photo prevents a white flash while the new one fades in.
  await page.waitForFunction((selector) => {
    const [base, next] = document.querySelectorAll(selector)
    if (!next?.naturalWidth || getComputedStyle(base.parentElement).opacity !== '1') return false
    const opacity = Number(getComputedStyle(next.parentElement).opacity)
    return opacity > 0 && opacity < 1
  }, selector, { timeout: 5000 })
  await page.waitForFunction(({ selector, first }) => {
    const frames = document.querySelectorAll(selector)
    return frames.length === 1 && frames[0].getAttribute('src') !== first
  }, { selector, first }, { timeout: 3000 })
}

const isExternal = (text) => /https?:\/\/(cdn\.jsdelivr\.net|fonts\.g(oogleapis|static)\.com|t1\.kakaocdn\.net|dapi\.kakao\.com)/.test(text) || /ERR_TUNNEL_CONNECTION_FAILED|ERR_NAME_NOT_RESOLVED/.test(text)

for (const t of targets) {
  const ctx = await browser.newContext({ ...t.device, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(`[${t.name}] pageerror: ${e.message}`))
  page.on('requestfailed', (r) => (isExternal(r.url()) ? warnings : errors).push(`[${t.name}] requestfailed: ${r.url()} ${r.failure()?.errorText ?? ''}`))
  page.on('console', (m) => {
    if (m.type() !== 'error') return
    const text = m.text()
    if (/Failed to load resource/.test(text)) return // reported via requestfailed with the URL
    ;(isExternal(text) ? warnings : errors).push(`[${t.name}] console.error: ${text}`)
  })
  await page.goto(BASE_URL, { waitUntil: 'networkidle' })
  if (t.states && await page.locator('#cover').count()) {
    await page.locator('.letter-scene.is-open').waitFor()
    await page.waitForTimeout(1700)
    await page.locator('#cover').screenshot({ path: `${out}/${t.name}-opened.png` })
    const next = page.getByRole('button', { name: '봉투에서 다음 사진 꺼내기' })
    if (await next.count()) {
      await checkPhotoFade(page, '.print-face img', next)
      await page.locator('#cover').screenshot({ path: `${out}/${t.name}-next-photo.png` })
    }
    for (const name of ['물개 정장 입히기', '다람쥐 드레스 입히기']) {
      const friend = page.locator('#cover').getByRole('button', { name })
      for (const pressed of ['true', 'false']) {
        if (await friend.getAttribute('aria-pressed') !== pressed) errors.push(name + ' 상태 오류')
        await friend.click()
      }
    }
    await page.locator('#cover .mascot-heart').first().waitFor()
    await page.locator('#cover .mascot-heart').first().waitFor({ state: 'detached' })
  }
  const h = await page.evaluate(() => document.body.scrollHeight)
  for (let y = 0; y < h; y += 400) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y)
    await page.waitForTimeout(100)
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(600)
  const hasHScroll = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
  if (hasHScroll) errors.push(`[${t.name}] horizontal overflow detected`)
  await page.screenshot({ path: `${out}/${t.name}-full.png`, fullPage: true })

  if (t.sections) {
    for (const id of SECTIONS) {
      const el = page.locator(`#${id}`).first()
      if ((await el.count()) === 0) { warnings.push(`[${t.name}] section #${id} not found`); continue }
      await el.scrollIntoViewIfNeeded()
      await page.waitForTimeout(700)
      await el.screenshot({ path: `${out}/${t.name}-${id}.png` })
    }
  }
  if (t.states) {
    const shortcuts = page.locator('main .quick-links a')
    const destinations = await shortcuts.evaluateAll((links) => links.map((link) => link.hash))
    if (destinations.length) {
      for (const hash of destinations) {
        if (!await page.locator(hash).count()) errors.push(`Missing shortcut destination ${hash}`)
      }
      await page.getByRole('button', { name: '메뉴 열기' }).click()
      const menu = page.getByRole('dialog', { name: '청첩장 메뉴' })
      await menu.screenshot({ path: `${out}/${t.name}-menu.png` })
      await menu.locator(`a[href="${destinations[0]}"]`).click()
      await menu.waitFor({ state: 'hidden' })
      await page.waitForTimeout(1100)
      const first = await page.locator(destinations[0]).boundingBox()
      if (!first || first.y < -1 || first.y > 100) errors.push('Menu shortcut missed the section')
    }
    const weddingDay = page.locator('#calendar table button')
    if (await weddingDay.count()) {
      await weddingDay.click()
      await page.locator('body > canvas').waitFor({ timeout: 2500 })
      await page.locator('body > canvas').waitFor({ state: 'detached' })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await weddingDay.click()
      await page.waitForTimeout(200)
      if (await page.locator('body > canvas').count()) errors.push('Confetti ignored reduced motion')
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    }
    const portraits = page.locator('#family .portrait')
    for (const portrait of await portraits.all()) await portrait.click()
    if (await portraits.count()) {
      await page.waitForTimeout(1250)
      await page.locator('#family').screenshot({ path: `${out}/${t.name}-portraits.png` })
    }
    for (const [id, name] of [['rsvp', '참석 여부 알리기'], ['guestbook', '축하 글 쓰기']]) {
      const section = page.locator('#' + id)
      if (!await section.count()) continue
      await section.getByRole('button', { name }).click()
      await page.waitForTimeout(500)
      await section.screenshot({ path: `${out}/${t.name}-${id}-open.png` })
      await section.getByRole('button', { name: '입력창 접기' }).click()
    }
    const contact = page.getByRole('button', { name: /연락하기/ }).first()
    if (await contact.count()) {
      await contact.scrollIntoViewIfNeeded(); await contact.click(); await page.waitForTimeout(700)
      await page.screenshot({ path: `${out}/${t.name}-state-contact.png` })
      await page.keyboard.press('Escape'); await page.waitForTimeout(500)
    }
    const acc = page.getByRole('button', { name: /신랑 ?측 계좌/ }).first()
    if (await acc.count()) {
      await acc.scrollIntoViewIfNeeded(); await acc.click(); await page.waitForTimeout(700)
      await page.locator('#account').screenshot({ path: `${out}/${t.name}-state-account-open.png` })
    }
    const nextPhoto = page.getByRole('button', { name: '다음 사진', exact: true })
    if (await nextPhoto.count()) await checkPhotoFade(page, '.album-sheet:first-child img', nextPhoto)
    const booth = page.getByRole('button', { name: '랜덤 네 컷' })
    if (await booth.count()) {
      await booth.click()
      const print = page.getByRole('dialog', { name: '랜덤 네 컷' })
      await print.getByRole('button', { name: '다시 뽑기' }).click()
      await page.waitForFunction(() => document.querySelectorAll('dialog[open] figure div img').length === 4)
      const count = await print.locator('figure div img').evaluateAll((imgs) => new Set(imgs.map((img) => img.src)).size)
      if (count !== 4) errors.push('Expected four distinct photos')
      await page.screenshot({ path: `${out}/${t.name}-photo-booth.png` })
      await page.keyboard.press('Escape')
    }
    const tile = page.locator('#gallery button, #gallery a').first()
    if (await tile.count()) {
      await tile.scrollIntoViewIfNeeded(); await tile.click(); await page.waitForTimeout(1650)
      await page.screenshot({ path: `${out}/${t.name}-state-lightbox.png` })
      await page.keyboard.press('Escape')
      await page.locator('.pswp').waitFor({ state: 'detached' })
    }
    const photo = page.locator('.album-print')
    const selected = await photo.count() ? await photo.getAttribute('aria-label') : null
    const rsvp = page.locator('#rsvp')
    if (await rsvp.count()) {
      await rsvp.getByRole('button', { name: '참석 여부 알리기' }).click()
      await rsvp.locator('[name=name]').fill('테스트')
    }
    for (const [theme, name] of [['bride', '신부 취향'], ['groom', '신랑 취향']]) {
      await page.getByRole('button', { name }).click()
      await page.locator(`html[data-theme="${theme}"]`).waitFor()
      if (new URL(page.url()).searchParams.get('theme') !== theme) errors.push('Design link did not update')
      if (selected && await photo.getAttribute('aria-label') !== selected) errors.push('Gallery selection changed')
      if (await rsvp.count() && await rsvp.locator('[name=name]').inputValue() !== '테스트') errors.push('RSVP draft lost')
    }
    const classic = new URL(BASE_URL)
    classic.searchParams.set('theme', 'bride')
    await page.goto(classic.href)
    await page.getByRole('button', { name: '바로 보기' }).click()
    await page.getByRole('button', { name: '바로 보기' }).waitFor({ state: 'detached' })
    await page.screenshot({ path: `${out}/${t.name}-bride.png` })
    const next = page.getByRole('button', { name: '다음 표지 사진 보기' })
    if (await next.count()) await checkPhotoFade(page, '.classic-photo img', next)
  }
  await ctx.close()
}
await browser.close()
if (warnings.length) console.warn(`warnings (external resources, ignored):\n${warnings.join('\n')}`)
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`screenshots written to ${out}/`)
