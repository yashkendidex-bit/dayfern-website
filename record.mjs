// Capture the app's real renderer from a clean Playwright profile. Run from the desktop repository root.
import { mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const directory = 'output/website/reel'
mkdirSync(directory, { recursive: true })
mkdirSync('website/public/film', { recursive: true })
import { chromium } from 'playwright'
const browser = await chromium.launch()
const ctx = await browser.newContext({
  recordVideo: { dir: directory, size: { width: 1240, height: 792 } },
  viewport: { width: 1240, height: 792 },
  timezoneId: 'America/New_York',
})
const page = await ctx.newPage()
const zero = Date.now()
page.setDefaultTimeout(18000)
const wait = (ms) => page.waitForTimeout(ms)
const btn = (name) => page.getByRole('button', { name, exact: true })
const click = (name) => btn(name).click()
await page.clock.install({ time: new Date('2026-08-20T12:12:00Z') })
await page.goto('http://127.0.0.1:4273/')
await click('Demo workspace')
await click('Open personal workspace')
await page.evaluate(() => document.fonts.ready)
const focus = process.argv.includes('--focus')
const title = focus ? 'Send Mira the revised deck' : 'Make Mum’s birthday photo book'

const markers = []
function mark() {
  markers.push((Date.now() - zero) / 1000)
  console.log(markers.at(-1))
}
await page.evaluate(() => {
  const pointer = document.createElement('i')
  pointer.id = 'recorder-cursor'
  pointer.innerHTML =
    '<svg viewBox="0 0 30 30" width="24" height="24"><path d="M2 2L9 25 L13 16 L22 13Z" stroke="white" stroke-width="1.7" fill="#162523" stroke-linejoin="round"/></svg>'
  Object.assign(pointer.style, {
    position: 'fixed',
    inset: '0 auto auto 0',
    pointerEvents: 'none',
    zIndex: 99999,
    transition: 'transform .53s cubic-bezier(.3,.06,.22,1)',
    transform: 'translate(971px,590px)',
    filter: 'drop-shadow(0px 2px 2px #242d2638)',
  })
  document.body.append(pointer)
})
async function touch(target) {
  const loc = typeof target === 'string' ? btn(target) : target
  const rect = await loc.boundingBox()
  if (!rect) throw Error('Missing control')
  await page.evaluate(({ x, y, width, height }) => {
    const pointer = document.getElementById('recorder-cursor')
    pointer.style.transform = 'translate(' + (x + width * 0.55) + 'px,' + (y + height * 0.55) + 'px)'
  }, rect)
  await wait(570)
  await page.evaluate(() => {
    const icon = document.querySelector('#recorder-cursor svg')
    icon.animate([{ scale: 1 }, { scale: 0.69 }, { scale: 1 }], { duration: 300 })
  })
  await loc.click()
  await wait(480)
}
const type = async (loc, text) => loc.pressSequentially(text, { delay: 65 })
await wait(600)
mark()
await wait(550)
await touch('Quick capture')
await type(page.getByLabel('Capture text'), title)
await wait(600)
await touch('Add task')
await wait(1350)
mark()
await wait(520)
await touch(title)
const step = page.getByPlaceholder('Add a subtask')
await touch(step)
await type(step, focus ? 'Open the deck' : 'Choose ten summer photos')
await step.press('Enter')
await wait(350)
if (focus) {
  await type(step, 'Replace the chart on slide 4')
  await step.press('Enter')
}
await type(step, focus ? 'Send Mira the link' : 'Write a birthday note')
await wait(420)
await touch('Save changes')
await wait(1100)
mark()
await wait(560)
await touch('Start focus')
if (focus) {
  await page.clock.fastForward(373000)
  await wait(450)
  mark()
}
await wait(950)
await touch(page.getByRole('checkbox', { name: 'Complete current step' }))
await wait(810)
await touch('Pause')
await wait(focus ? 1700 : 850)
if (focus) {
  await page.screenshot({ path: 'website/public/film/return.jpg', quality: 95 })
  await page.clock.fastForward(23 * 60000)
}
mark()
await wait(670)
if (!focus) {
  await touch('Capture thought')
  await type(page.getByLabel('Note', { exact: true }), 'Ask Ben for the lake photo')
  await wait(460)
  await touch('Save note')
  await wait(420)
}
await touch('Resume')
await wait(focus ? 2350 : 1330)
mark()
const original = await page.video().path()
await ctx.close()
await browser.close()
const duration = Number(
  execFileSync('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'csv=p=0',
    original,
  ]),
)
const shift = duration - markers.at(-1)
if (focus) markers.splice(0, 3)
for (let i = 0; i < (focus ? 1 : 4); i++) {
  const start = markers[i] + shift
  const length = markers[focus ? 2 : i + 1] - markers[i]
  const path = focus ? 'website/public/film/return' : 'website/public/film/part' + (i + 1)
  const ff = (args) =>
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(start), '-i', original, ...args])
  ff([
    '-t',
    String(length),
    '-an',
    '-vf',
    'fps=25',
    '-pix_fmt',
    'yuv420p',
    '-vcodec',
    'libx264',
    '-crf',
    '17',
    '-preset',
    'fast',
    '-movflags',
    '+faststart',
    path + '.mp4',
  ])
  if (!focus) ff(['-ss', String(length - 0.45), '-frames:v', '1', '-q:v', '2', path + '.jpg'])
}
