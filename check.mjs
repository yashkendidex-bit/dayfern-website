// Local-only release checks. Use the desktop repository's Playwright and axe dependencies.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { DatabaseSync } from 'node:sqlite'
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const base = 'http://127.0.0.1:4179/'
const url = base + 'api/early-access'
const email = 'dayfern-check-' + Date.now() + '@example.invalid'
const dbDirectory = fileURLToPath(
  new URL('./.wrangler/state/v3/d1/miniflare-D1DatabaseObject/', import.meta.url),
)
const file = readdirSync(dbDirectory).find((s) => s.endsWith('.sqlite') && s !== 'metadata.sqlite')
assert(file, 'Build and initialize a local D1 database first')
const db = new DatabaseSync(dbDirectory + file, { readOnly: true })
const rows = () =>
  db
    .prepare(
      'SELECT mac, windows, joined_at, first_name, interest, consent FROM early_access WHERE email = ?',
    )
    .all(email)
const valid = { email, mac: true, windows: false }
const post = (data) =>
  fetch(url, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { 'content-type': 'application/json' },
  })
for (const input of [
  { ...valid, email: 'broken' },
  { ...valid, mac: false },
  { ...valid, windows: 1 },
  { ...valid, firstName: 'x'.repeat(61) },
  { ...valid, firstName: '<invalid>' },
  { ...valid, interest: 'Other' },
  { ...valid, company: 'spam' },
  { ...valid, foo: 1 },
  { ...valid, email: 'a'.repeat(2050) },
]) {
  assert.equal((await post(input)).status, 400)
}
assert.equal((await fetch(url, { method: 'POST', body: 'text' })).status, 415)
assert(!(await fetch(url)).ok)
assert.equal(rows().length, 0)
assert.equal((await fetch(base + 'scenery')).status, 404)
assert.equal((await fetch(base + 'demo.html')).status, 404)
assert.equal((await fetch(base + 'app/')).status, 404)
console.log('Invalid submissions, read access and removed browser demo routes checked')
const browser = await chromium.launch()
const failures = []
try {
  for (const width of [1440, 390]) {
    const small = width === 390
    const context = await browser.newContext({
      viewport: { width, height: small ? 844 : 900 },
      reducedMotion: small ? 'reduce' : 'no-preference',
    })
    const page = await context.newPage()
    page.setDefaultTimeout(4500)
    page.on('pageerror', (err) => failures.push(err.message))
    page.on('console', (m) => {
      if (m.type() === 'error' && !m.text().includes('503')) failures.push(m.text().slice(0, 200))
    })
    page.on('response', (r) => {
      if (!r.ok() && ![304, 503].includes(r.status())) failures.push(r.status() + ' ' + r.url())
    })
    const get = (s) => page.locator(s)
    const click = (s) => get(s).click()
    const nav = async () => {
      if (small) await click('#menu')
    }
    const scan = async (section) => {
      const violations = (await new AxeBuilder({ page }).analyze()).violations
      for (const v of violations)
        failures.push([width, section, v.id, v.nodes.map((n) => n.target)])
    }
    await page.goto(base)
    await page.evaluate(() => document.fonts.ready)
    await scan('home')
    await click('#sound')
    await get('#sound[aria-pressed="true"]').waitFor()
    assert.equal(await get('a[href="/scenery"]').count(), 0)
    assert.equal(await get('.hero video').count(), 0)
    await click('#desk-toggle')
    await get('.desk[data-moving="' + small + '"]').waitFor()
    await click('#desk-toggle')
    assert.equal(await get('#audio-error').count(), 0)
    await click('#sound')
    await nav()
    await click('header a[href="#how"]')
    await page.waitForFunction(
      () => Math.abs(document.querySelector('#how').getBoundingClientRect().top) < 2,
    )
    for (const stop of [1, 2, 0]) {
      await get('.launch-nav button').nth(stop).click()
      await get('.launch[data-stop="' + stop + '"]').waitFor()
      await page.waitForFunction((index) => {
        const stage = document.querySelector('.launch-stage')
        const css = getComputedStyle(stage)
        return (
          Number(css.getPropertyValue('--near')) === (index === 2 ? 0 : 1) &&
          Number(css.getPropertyValue('--detail')) === (index === 1 ? 1 : 0)
        )
      }, stop)
    }
    await page.waitForFunction(() =>
      Array.from(document.querySelectorAll('.launch-plane img')).every(
        (img) => !img.getClientRects().length || (img.complete && img.naturalWidth > 0),
      ),
    )
    if (small) {
      assert.equal(await get('.phone-steps span').count(), 3)
      assert.match(await get('.phone-steps').textContent(), /Replace the chart on slide 4/)
    }
    await get('header').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    await click('.actions .glass')
    await scan('tour')
    for (let i = 1; i < 5; i++) await click('.tour-controls .pill')
    assert.match(await get('#progress').innerText(), /5 of 5/)
    await click('.tour-controls .pill')
    await get('#email').fill(email.toUpperCase())
    await click('#join [type=submit]')
    assert.match(await get('.error').innerText(), /Choose/)
    await get('[name=mac]').check()
    if (!small) {
      await click('.optional summary')
      await get('input[name=firstName]').fill('Avery')
      await get('select[name=interest]').selectOption('Focus sessions')
    }
    await scan('join')
    await page.route(url, (r) => r.fulfill({ status: 503, json: { ok: false } }), { times: 1 })
    await click('#join [type=submit]')
    await page.getByText(/couldn’t confirm/).waitFor()
    assert.equal(await get('#email').inputValue(), email.toUpperCase())
    if (!small) assert.equal(rows().length, 0)
    await click('#join [type=submit]')
    await get('.success').waitFor()
    assert.match(await get('.success').innerText(), /Mac/)
    if (!small)
      assert.deepEqual(
        rows().map((r) => [r.mac, r.windows]),
        [[1, 0]],
      )
    assert.equal(rows()[0].first_name, 'Avery')
    assert.equal(rows()[0].interest, 'Focus sessions')
    assert.equal(rows()[0].consent, 'Demo only. No invitations.')
    assert.match(await get('.success').innerText(), /Demo saved/)
    const joined = rows()[0].joined_at
    await click('.success button')
    await nav()
    await click('#show-features')
    await click('#nav-features a:nth-child(2)')
    await page.waitForURL(base + 'features/tasks')
    await click('#demo-link')
    await get('#feature-1[aria-selected=true]').waitFor()
    for (let i = 0; i < 6; i++) {
      await click('#feature-' + i)
      await page.waitForFunction(() => document.querySelector('#expand img').naturalWidth > 0)
    }
    await page.keyboard.press('ArrowRight')
    await get('#feature-0[aria-selected=true]').waitFor()
    await click('.detail-view')
    await get('.detail-view[aria-pressed=true]').waitFor()
    await page.waitForFunction(() =>
      getComputedStyle(document.querySelector('#expand img')).transform.startsWith('matrix(1.68'),
    )
    await click('.detail-view')
    await get('.detail-view[aria-pressed=false]').waitFor()
    await click('#expand')
    await get('#lightbox').waitFor()
    await page.keyboard.press('Escape')
    const time = '.example [role=timer]'
    const control = '.resume-focus'
    assert.equal(await get(time).textContent(), '18:43')
    await click(control)
    await page.waitForFunction((sel) => document.querySelector(sel).textContent !== '18:43', time)
    await click(control)
    assert.equal(await get(control).innerText(), 'Resume focus')
    const paused = await get(time).textContent()
    await page.waitForTimeout(1100)
    assert.equal(await get(time).textContent(), paused)
    await get('.example .current button').focus()
    await page.keyboard.press('Enter')
    await page.waitForFunction(
      () =>
        document.activeElement.matches('.example .current button') &&
        document.activeElement.textContent.includes('Send Mira the link'),
    )
    await page.keyboard.press('Space')
    await page.waitForFunction(() => document.activeElement.matches('.resume-focus'))
    assert.equal(await get('.example .checked').count(), 3)
    assert.equal(await get(control).innerText(), 'Replay example')
    await click(control)
    assert.equal(await get(time).textContent(), '18:43')
    assert.equal(await get('.example .checked').count(), 1)
    await click('.lead .film-link')
    for (const film of ['return', 'part1', 'part2', 'part3', 'part4']) {
      if (film !== 'return') await click('.film-controls [aria-label="Next film"]')
      const video = get('#cinema video')
      await video.waitFor()
      assert.equal(await video.getAttribute('src'), '/film/' + film + '.mp4')
      if (small) {
        assert.equal(await video.evaluate((v) => v.paused), true)
        await video.evaluate((v) => v.play())
      }
      await page.waitForFunction(() => {
        const v = document.querySelector('#cinema video')
        return v && !v.paused && v.currentTime > 0.07
      })
    }
    await click('.letter-button')
    await get('.letter').waitFor()
    assert.equal(await get('#cinema video').evaluate((v) => v.paused), true)
    await click('.letter-button')
    await get('#cinema video').waitFor()
    await page.keyboard.press('Escape')
    await click('#product .film-link')
    await get('#cinema video[src="/film/part1.mp4"]').waitFor()
    await page.keyboard.press('Escape')
    async function checkAnimation(section, target) {
      const canvas = get(target)
      await canvas.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const control = get(section + ' .motion-control')
      const changed = async () => {
        const sample = () => canvas.evaluate((el) => el.toDataURL('image/png'))
        await page.waitForTimeout(160)
        const before = await sample()
        await page.waitForTimeout(270)
        return before !== (await sample())
      }
      assert.match(await control.getAttribute('aria-label'), small ? /^Play / : /^Pause /)
      if (small) {
        assert.ok(!(await changed()), target + ' respects reduced motion')
        await control.click()
      }
      assert.ok(await changed(), target + ' animates')
      await control.focus()
      await page.keyboard.press('Space')
      assert.match(await control.getAttribute('aria-label'), /^Play /)
      assert.ok(!(await changed()), target + ' pauses')
      if (!small) await control.click()
    }
    await checkAnimation('.advice', '.relief')
    const suggestions = new Set()
    for (let i = 0; i < 5; i++) {
      await get('.support .choice-row button').nth(i).click()
      const first = await get('.advice h3').innerText()
      suggestions.add(first)
      await click('.different')
      assert.notEqual(await get('.advice h3').innerText(), first)
      await click('.different')
      assert.equal(await get('.advice h3').innerText(), first)
    }
    assert.equal(suggestions.size, 5)
    await click('.learning summary')
    await get('.learning[open] p').first().waitFor()
    await click('#plans .period button:last-child')
    assert.match(await get('#plans .price').innerText(), /\$349\.90/)
    await click('.privacy-info summary')
    await click('.privacy-info button')
    await get('#policy').waitFor()
    await page.keyboard.press('Escape')
    await checkAnimation('.closing', '.companion button canvas')
    const avatar = get('.companion button')
    // Confirm that the face and both earcups made it into the canvas, even
    // with reduced motion. The moving eyes alone also change the frame.
    await page.waitForFunction(() => {
      const head = document.querySelector('.companion button canvas')
      const ctx = head.getContext('2d')
      return [0.105, 0.5, 0.895].every(
        (x) => ctx.getImageData(head.width * x, head.height * 0.79, 1, 1).data[3] > 248,
      )
    })
    if (small) await avatar.click()
    else {
      await avatar.focus()
      await page.keyboard.press('Enter')
    }
    await get('.companion [role="status"]')
      .filter({ hasText: 'Dayfern smiles back.' })
      .waitFor({ state: 'attached' })
    await page.waitForFunction(
      () => document.querySelector('.companion [role="status"]')?.textContent === '',
    )
    // Check contrast against the actual section surface even if the palette changes.
    const contrast = await get('.closing p').evaluate((el) => {
      const luminance = (css) => {
        const [r, g, b] = css.match(/\d+/g).map((v) => {
          const c = Number(v) / 255
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
        })
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const text = luminance(getComputedStyle(el).color)
      const background = luminance(getComputedStyle(el.closest('.closing')).backgroundColor)
      return (Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05)
    })
    assert.ok(contrast >= 4.5, 'Closing copy needs sufficient contrast')
    await click('.closing .pill')
    await get('#join #email').waitFor()
    await page.keyboard.press('Escape')
    await click('footer button')
    await get('#policy').waitFor()
    await click('#policy .close')
    for (const summary of await get('.faq summary').all()) {
      await summary.click()
      await get('.faq details[open] p').waitFor()
      await summary.click()
    }
    await click('footer a[href="/pricing"]')
    await page.waitForURL(base + 'pricing')
    await get('.rate').waitFor()
    // The price enters from transparent. Measure the settled text color.
    await get('.price').evaluate((el) =>
      Promise.all(el.getAnimations().map((a) => a.finished)).then(() => undefined),
    )
    await scan('pricing')
    assert.match(await get('.price').innerText(), /\$34\.99/)
    await click('.period button:last-child')
    assert.match(await get('.price').innerText(), /\$349\.90/)
    assert.match(await get('.rate').innerText(), /\$69\.98/)
    await click('.period button:first-child')
    assert.match(await get('.price').innerText(), /\$34\.99/)
    await click('.rate .pill')
    await get('#email').fill(email)
    await get('input[name=windows]').check()
    if (small) await get('input[name=mac]').check()
    await click('#join [type=submit]')
    await get('.success').waitFor()
    assert.match(await get('.success').innerText(), small ? /Mac and Windows/ : /for Windows/)
    assert.deepEqual(
      rows().map((r) => [r.mac, r.windows, r.joined_at]),
      [[1, 1, joined]],
    )
    await page.keyboard.press('Escape')
    await nav()
    await click('#show-features')
    await click('#nav-features a:nth-child(3)')
    await page.waitForURL(base + 'features/focus')
    await click('#demo-link')
    await get('#feature-2[aria-selected=true]').waitFor()
    await click('footer a[href="/pricing"]')
    await page.waitForURL(base + 'pricing')
    await click('header .brand')
    await page.waitForURL(base)
    await get('.hero').waitFor()
    console.log(
      width,
      'launch sequence, magnification, tour, navigation, audio, keyboard, waitlist, retry, duplicate platforms, Focus timer, 5 recordings, 10 suggestion states, avatar greeting, animation controls, note and pricing checked',
    )
    await context.close()
  }
  const p = await browser.newPage()
  for (const path of ['', 'pricing']) {
    await p.goto(base + path)
    await p.evaluate(() => document.fonts.ready)
    for (const [width, height] of [
      [320, 568],
      [360, 640],
      [375, 667],
      [390, 844],
      [430, 932],
      [600, 750],
      [768, 1024],
      [840, 600],
      [1024, 768],
      [1280, 720],
      [1440, 900],
      [1920, 1080],
    ]) {
      await p.setViewportSize({ width, height })
      assert.equal(
        await p.evaluate(() => document.body.scrollWidth),
        width,
        path + ' overflow ' + width,
      )
    }
  }
  console.log('Both pages fit all 12 viewport widths')
  assert.deepEqual(failures, [])
  console.log('No axe violations or unexpected browser errors')
} finally {
  db.close()
  await browser.close()
}
