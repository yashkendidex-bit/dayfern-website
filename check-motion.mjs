// Run against Preview Dayfern.command. This walkthrough never submits data.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const base = 'http://127.0.0.1:4179/'
const browser = await chromium.launch()
try {
  for (const [width, height, reduce] of [
    [1440, 900, false],
    [390, 844, false],
    [950, 690, true],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      reducedMotion: reduce ? 'reduce' : 'no-preference',
      hasTouch: width === 390,
    })
    const errors = []
    p.on('pageerror', (err) => errors.push(err.message))
    const get = (s) => p.locator(s)
    const click = async (s) => (width === 390 ? get(s).tap() : get(s).click())
    const center = async (s) =>
      get(s).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const scroll = async (y) =>
      p.evaluate(async (y) => {
        scrollTo({ top: y, behavior: 'instant' })
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      }, y)
    p.setDefaultTimeout(7000)
    await p.goto(base)
    await p.evaluate(() => document.fonts.ready)
    await get('.desk[data-moving="' + !reduce + '"]').waitFor()
    await p.waitForFunction(() =>
      Array.from(document.querySelectorAll('.tool img')).every((img) => img.naturalWidth > 0),
    )
    const moved = async () => {
      const read = () => get('.timepiece img').evaluate((el) => getComputedStyle(el).transform)
      // A CSS pause becomes effective on the next animation frame. Wait for
      // the browser to acknowledge it before comparing rendered transforms.
      await get('.timepiece img').evaluate((el) =>
        Promise.all(el.getAnimations().map((a) => a.ready)).then(() => {}),
      )
      const before = await read()
      await p.waitForTimeout(250)
      return before !== (await read())
    }
    assert.equal(await moved(), !reduce)
    await click('#desk-toggle')
    await get('.desk[data-moving="' + reduce + '"]').waitFor()
    assert.equal(await moved(), reduce)
    await click('#desk-toggle')
    const mask = () => get('.desk-perspective').evaluate((e) => getComputedStyle(e).transform)
    const initial = await mask()
    await scroll(height * 0.6)
    const mid = await mask()
    await scroll(height)
    const end = await mask()
    if (reduce) assert.equal(end, initial)
    else {
      assert.notEqual(initial, mid)
      assert.notEqual(mid, end)
      await scroll(0)
      assert.equal(await mask(), initial)
      await scroll(height)
    }
    if (width > 1000) {
      await scroll(1.68 * height)
      await get('.launch[data-stop="1"]').waitFor()
      await scroll(2.3 * height)
      await get('.launch[data-stop="2"]').waitFor()
      await scroll(height)
      await get('.launch[data-stop="0"]').waitFor()
    }
    await click('.launch-nav button:nth-child(2)')
    await get('.launch[data-stop="1"]').waitFor()
    await get('.phone-steps span').last().waitFor()
    await click('.launch-nav button:nth-child(3)')
    await get('.launch[data-stop="2"]').waitFor()
    assert.match(
      await get('.launch-app .reserved').textContent(),
      /9:30Send Mira the revised deck25 min/,
    )
    // Drive the receiver through its actual scroll range, then play it backwards.
    const interruption = await get('.interruption').evaluate((e) => ({
      y: e.getBoundingClientRect().top + scrollY,
      height: e.offsetHeight,
    }))
    const start = interruption.y - height * 0.94
    const finish = interruption.y + interruption.height / 2 - height * 0.47
    const readPhone = () => get('.handset').evaluate((e) => getComputedStyle(e).backgroundPosition)
    await scroll(start * 0.3 + finish * 0.7)
    const half = await readPhone()
    const number = Number(await get('.call-duration').textContent())
    await scroll(finish + 4)
    const final = await readPhone()
    assert.equal(await get('.call-duration').textContent(), '23')
    if (reduce) {
      assert.equal(half, final)
      assert.equal(number, 23)
    } else {
      assert.notEqual(half, final)
      assert.ok(number > 2 && number < 23, 'The call length counts up with scroll')
      await scroll(start * 0.3 + finish * 0.7)
      assert.equal(await readPhone(), half)
    }
    await scroll(0)
    await click('.desk-focus')
    await p.waitForFunction(
      () => Math.abs(document.querySelector('#focus-example').getBoundingClientRect().top) < 2,
    )
    await center('.support')
    await click('.start-short')
    await get('.example[data-running=true]').waitFor()
    await p.waitForFunction(() =>
      document.querySelector('.timer-digits').textContent.startsWith('01:'),
    )
    await click('.resume-focus')
    const paused = await get('.timer-digits').textContent()
    await click('.example li.current button')
    assert.match(await get('.advice .todo').innerText(), /Send Mira the link/)
    await center('.studio')
    await p.waitForFunction(() =>
      [...document.querySelectorAll('.dock-icon')].every((e) => e.naturalWidth > 0),
    )
    assert.equal(await get('.dock-icon').count(), 6)
    const sample = '.sample-draft button'
    if (width > 1000) {
      await get(sample).hover()
      await get('.studio-display[data-draft=true]').waitFor()
      await p.mouse.move(0, 0)
      await get('.studio-display[data-draft=false]').waitFor()
    }
    await click(sample)
    await get('.proposal[aria-hidden=false]').waitFor()
    await get(sample).press('Enter')
    await get('.proposal[aria-hidden=true]').waitFor({ state: 'attached' })
    assert.equal(await get('.timer-digits').textContent(), paused)
    assert.equal(await get('.example .checked').count(), 2)
    await center('#plans')
    await click('.period button:last-child')
    await get('.months[data-year=true]').waitFor()
    await p.waitForFunction(
      () =>
        getComputedStyle(document.querySelector('.months span:last-child')).backgroundColor ===
        'rgba(0, 0, 0, 0)',
    )
    assert.deepEqual(errors, [])
    console.log(
      width,
      reduce ? 'reduced' : 'motion',
      'desk, scheduling, reversible call, timer, dock, draft and price passed',
    )
    await p.close()
  }
} finally {
  await browser.close()
}
