// Run against the disposable local server used by check-waitlist.mjs.
// A stubbed response exercises the public-state UI without creating a live address.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'

const load = createRequire(resolve(process.env.DAYFERN_QA_MODULES || '.', 'package.json'))
const { chromium } = load('playwright')
const browser = await chromium.launch({ headless: true, executablePath: chromium.executablePath() })
const origin = 'http://127.0.0.1:4340'
const errors = []

async function checkScroll(width, height) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 800,
    reducedMotion: 'no-preference',
  })
  page.setDefaultTimeout(6500)
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/interest', (r) => r.fulfill({ json: { ok: true } }))
  await page.goto(origin + '/', { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  assert.ok(
    await page
      .locator('#waitlist button')
      .evaluate((n) => n.getBoundingClientRect().bottom < innerHeight),
  )
  const jump = async (id) => {
    await page.locator('#' + id).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    await page.locator('.shelf-nav a[href="#' + id + '"][aria-current]').waitFor()
    const check = await page.evaluate((id) => {
      const top = document.querySelector('.shelf-nav').getBoundingClientRect().bottom
      const article = document.querySelector('#' + id).nextElementSibling
      const box = article.querySelector('h2').getBoundingClientRect()
      const style = getComputedStyle(article.querySelector('.feature-copy'))
      const rail = document.querySelector('.shelf-nav')
      return [
        box.top >= top,
        box.bottom <= innerHeight,
        style.opacity === '1',
        rail.scrollWidth <= rail.clientWidth + 1,
      ]
    }, id)
    assert.ok(check.every(Boolean), id + ' ' + width + ' ' + check.join(','))
  }
  await page.locator('.explore-jump').click()
  await page.waitForFunction(
    () =>
      document.querySelector('#features').getBoundingClientRect().top <=
      document.querySelector('.mast').offsetHeight + 2,
  )
  for (const id of [
    'tasks',
    'today',
    'focus',
    'habits',
    'memory',
    'assistant',
    'memory',
    'focus',
    'tasks',
  ])
    await jump(id)
  await page.locator('.top-join').click()
  assert.equal(await page.evaluate(() => document.activeElement.id), 'invite-email')
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('#join-panel').isVisible(), false)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('.shelf-nav a[href="#assistant"]').click()
  await page.locator('.shelf-nav a[href="#assistant"][aria-current]').waitFor()
  assert.equal(
    await page
      .locator('.feature-face')
      .first()
      .evaluate((n) => getComputedStyle(n).animationName),
    'none',
  )
  await page.goto(origin + '/?direct#focus', { waitUntil: 'load' })
  await page.locator('.shelf-nav a[href="#focus"][aria-current]').waitFor()
  await page.getByRole('button', { name: 'Start 2 minutes' }).click()
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await page.getByRole('button', { name: 'Reset timer' }).click()
  await page.close()
  console.log(
    'Jump links, reverse scroll, modal focus, motion preferences and direct URL passed at',
    width,
    height,
  )
}
async function checkShare() {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.copied = text
        },
      },
    })
  })
  await page.route('**/api/interest', (r) => r.fulfill({ json: { ok: true } }))
  await page.route('**/api/early-access', (r) =>
    r.fulfill({ json: { ok: true, preview: false, token: 'sample-only' } }),
  )
  await page.goto(origin + '/?utm_source=newsletter&private=sample')
  await page.locator('#waitlist-email').fill('sample@example.invalid')
  await page.locator('#waitlist .signup button').click()
  await page.getByRole('button', { name: 'Copy link for a friend' }).click()
  assert.equal(await page.evaluate(() => window.copied), origin + '/?utm_source=referral')
  assert.equal(await page.locator('.top-join').innerText(), 'View signup')
  await page.close()
  console.log('Mocked public confirmation and privacy of the copied URL passed')
}
try {
  for (const [w, h] of [
    [1440, 900],
    [390, 844],
    [768, 1024],
    [360, 680],
  ])
    await checkScroll(w, h)
  await checkShare()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
