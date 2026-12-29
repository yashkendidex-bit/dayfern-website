// Test the public examples against the local production preview. No signup or AI requests.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'

const browser = await chromium.launch()
const origin = 'http://127.0.0.1:4179'
const tools = ['today', 'tasks', 'focus', 'routines', 'memory', 'assistant']
const pages = [
  '/features',
  ...tools.map((t) => '/features/' + t),
  '/guides',
  ...['return-after-a-call', 'plan-a-busy-day', 'shorter-morning', 'sort-a-brain-dump'].map(
    (g) => '/guides/' + g,
  ),
  '/method',
  '/help',
]
const issues = []
const routes = new Set([...pages, '/', '/pricing'])
try {
  const context = await browser.newContext({
    permissions: ['clipboard-write', 'clipboard-read'],
    reducedMotion: 'reduce',
  })
  const p = await context.newPage()
  p.setDefaultTimeout(9000)
  p.on('pageerror', (e) => issues.push(e.message))
  p.on('request', (r) => {
    if (r.method() === 'POST') issues.push('unexpected post ' + r.url())
  })
  const find = (s) => p.locator(s)
  const click = (s) => find(s).first().click()
  const content = (s) => find(s).first().innerText()
  const titles = new Set()
  for (const path of pages) {
    const res = await p.goto(origin + path)
    assert.equal(res.status(), 200)
    await p.evaluate(() => document.fonts.ready)
    await find('h1').first().waitFor()
    assert.equal(await find('h1').count(), 1, path + ' heading')
    titles.add(await p.title())
    for (const [width, height] of [
      [320, 600],
      [390, 844],
      [600, 740],
      [768, 1024],
      [821, 640],
      [1024, 768],
      [1440, 900],
    ]) {
      await p.setViewportSize({ width, height })
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      if (overflow > 0) issues.push([path, width, overflow + 'px overflow'])
      if (width === 320 || width === 1440) {
        const scan = await new AxeBuilder({ page: p }).analyze()
        for (const v of scan.violations)
          issues.push([path, width, v.id, v.nodes.slice(0, 2).map((n) => n.target)])
      }
    }
    for (const link of await find('a[href]').evaluateAll((els) => els.map((a) => a.href))) {
      if (!routes.has(new URL(link).pathname)) issues.push([path, 'unrecognized destination', link])
    }
    if (path.startsWith('/features/')) {
      const slug = path.split('/').at(-1)
      if (slug === 'today') {
        await click('.option-strip button:last-child')
        assert.match(await content('.sample-note'), /10:30 to 11:15/)
        await click('.option-strip button')
        assert.match(await content('.sample-note'), /9:10 to 9:25/)
      } else if (slug === 'tasks') {
        for (const box of await find('.checklist input').all()) await box.check()
        assert.match(await content('.sample-bottom'), /All four/)
        await click('.sample-bottom button')
        assert.equal(await find('.checklist input:checked').count(), 0)
      } else if (slug === 'focus') {
        await click('.sample-controls .pill')
        await p.waitForFunction(
          () => document.querySelector('.mini-clock [role=timer]').innerText === '01:59',
        )
        await click('.sample-controls .pill')
        assert.match(await content('.mini-clock'), /Paused/)
        await click('.sample-controls .quiet-btn')
        assert.match(await content('.mini-clock'), /02:00/)
      } else if (slug === 'routines') {
        await click('.option-strip button:last-child')
        assert.match(await content('.length-result'), /3 minutes/)
        assert.deepEqual(
          await find('.routine-step small').allTextContents(),
          Array(3).fill('1 min'),
        )
        await click('.option-strip button')
        assert.match(await content('.length-result'), /10 minutes/)
      } else if (slug === 'memory') {
        await find('.search-box input').fill('lake')
        assert.equal(await find('div.sample-memory').count(), 1)
        await click('.search-box button')
        await click('div.sample-memory:last-child button')
        assert.match(await content('div.sample-memory'), /Print shop/)
      } else if (slug === 'assistant') {
        for (const btn of await find('.option-strip button').all()) {
          await btn.click()
          await click('.example-assistant .pill')
          assert.ok(await find('.sample-proposal').isVisible())
          await click('.example-assistant .pill')
          assert.equal(await find('.sample-proposal').count(), 0)
        }
      }
      for (const point of await find('.point').all()) {
        await point.click()
        assert.equal(await point.getAttribute('aria-pressed'), 'true')
      }
      await click('.inspect-photo .quiet-btn')
      await click('.inspect-zoom')
      await find('dialog img').waitFor()
      await p.keyboard.press('Escape')
      await find('dialog').waitFor({ state: 'detached' })
    }
    if (path.startsWith('/guides/')) {
      const sheet = find('.template textarea')
      await sheet.fill('Example handoff')
      await click('.template .pill')
      assert.equal(await p.evaluate(() => navigator.clipboard.readText()), 'Example handoff')
      await p.emulateMedia({ media: 'print' })
      assert.equal(await find('header').isVisible(), false)
      assert.equal(await content('.print-note'), 'Example handoff')
      await p.emulateMedia({ media: 'screen' })
    }
    if (path === '/method') {
      await click('.option-strip button')
      assert.match(await content('.decision'), /Reply/)
      await click('.energy button:last-child')
      assert.match(await content('.decision'), /Open the deck/)
    }
    if (path === '/help') {
      const q = find('.help-head input')
      await q.fill('offline')
      assert.equal(await find('details').count(), 1)
      await click('summary')
      await find('details[open] a').waitFor()
      await q.fill('xyzabc')
      await click('.empty-results button')
      assert.equal(await find('details').count(), 13)
      await click('.help-filters button:last-child')
      assert.equal(await find('details').count(), 3)
    }
    console.log(path, await p.title())
  }
  assert.equal(titles.size, pages.length)
  for (const route of ['/features/missing', '/guides/missing'])
    assert.equal((await p.request.get(origin + route)).status(), 404)
  await p.setViewportSize({ width: 390, height: 844 })
  await p.goto(origin + '/features')
  await click('#menu')
  await click('#show-features')
  await click('#nav-features a[href="/features/focus"]')
  await find('.mini-clock').waitFor()
  await click('.head-actions .pill')
  await find('#email').waitFor()
  await p.keyboard.press('Escape')
  await click('.related a')
  await find('.template').waitFor()
  await click('.mini-join .pill')
  await find('#email').waitFor()
  await p.keyboard.press('Escape')
  await click('footer button')
  await find('#policy').waitFor()
  await p.keyboard.press('Escape')
  console.log('All 14 pages, examples, navigation, worksheets and help checked')
  assert.deepEqual(issues, [])
  console.log('7 widths per new page, axe on desktop and mobile, valid titles, links and 404s')
} finally {
  await browser.close()
}
