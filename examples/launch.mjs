// Reproduce the product close-ups with the desktop renderer on loopback port 4273.
// Run from the desktop project root. Only the isolated Playwright profile is written.
import { chromium } from 'playwright'
import { mkdirSync, readFileSync } from 'node:fs'
import sharp from 'sharp'
const example = JSON.parse(readFileSync(new URL('../app/example.json', import.meta.url)))
const destination = 'website/public/launch'
mkdirSync(destination, { recursive: true })
const browser = await chromium.launch()
try {
  const page = await browser.newPage({
    viewport: { width: 1320, height: 866 },
    deviceScaleFactor: 2,
    timezoneId: 'America/New_York',
  })
  page.setDefaultTimeout(7000)
  const click = async (name) => {
    await page.getByRole('button', { name, exact: true }).click()
    await page.waitForTimeout(450)
  }
  const save = async (name, selector, clip) => {
    const view = selector ? page.locator(selector) : page
    const image = await view.screenshot({ animations: 'disabled', caret: 'hide', clip })
    await sharp(image)
      .webp({ quality: 94 })
      .toFile(destination + '/' + name + '.webp')
  }
  await page.clock.install({ time: new Date('2026-08-20T12:12:00Z') })
  await page.goto('http://127.0.0.1:4273/')
  await click('Demo workspace')
  await click('Open personal workspace')
  await page.evaluate(() => document.fonts.ready)
  await click('Quick capture')
  await page.getByLabel('Capture text').fill(example.title)
  await click('Add task')
  await click(example.title)
  const field = page.getByPlaceholder('Add a subtask')
  for (const step of example.steps) {
    await field.fill(step)
    await field.press('Enter')
  }
  await field.blur()
  const steps = page.locator('.row.step')
  const first = await steps.first().boundingBox()
  const last = await steps.nth(2).boundingBox()
  await save('steps', null, {
    x: first.x - 24,
    y: first.y - 52,
    width: first.width + 48,
    height: last.y + last.height - first.y + 76,
  })
  await click('Save changes')
  await page.clock.fastForward(9600)
  await page.waitForTimeout(600)
  await save('today')
  await save('next', '.featured')
} finally {
  await browser.close()
}
