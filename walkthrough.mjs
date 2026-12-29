// Film the local production build using only a disposable browser profile.
import { chromium } from 'playwright'
import { mkdirSync, unlinkSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const dir = fileURLToPath(new URL('../output/website/return-demo', import.meta.url))
mkdirSync(dir, { recursive: true })
const size = { width: 1440, height: 900 }
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: size, recordVideo: { dir, size } })
const p = await context.newPage()
p.setDefaultTimeout(4500)
const wait = (ms) => p.waitForTimeout(ms)
const snap = async (name) => p.screenshot({ path: dir + '/' + name + '.jpg', quality: 94 })
const base = 'http://127.0.0.1:4179/'
async function pan(selector, duration = 1350, offset = 0) {
  await p
    .locator(selector)
    .first()
    .evaluate(
      (el, [duration, offset]) =>
        new Promise((resolve) => {
          const rect = el.getBoundingClientRect(),
            start = scrollY,
            delta = rect.top + rect.height / 2 - innerHeight / 2 + offset
          const t = performance.now()
          function step(now) {
            const q = Math.min(1, Math.max(0, (now - t) / duration))
            const ease = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2
            scrollTo({ top: start + delta * ease, behavior: 'instant' })
            if (q < 1) requestAnimationFrame(step)
            else resolve()
          }
          requestAnimationFrame(step)
        }),
      [duration, offset],
    )
}
const click = async (sel) => p.locator(sel).first().click()
const mark = (label) => console.log(label, Date.now())
try {
  await p.goto(base)
  await p.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.querySelectorAll('.tool img')].map((i) => i.decode()))
  })
  await wait(360)
  const ready = Date.now()
  await wait(950)
  mark('Home')
  await snap('Welcome')
  await wait(1990)
  const length = await p
    .locator('#how')
    .evaluate((el) => el.offsetHeight - el.firstElementChild.offsetHeight)
  await pan('#how', 1760, -length * 0.47)
  await wait(1140)
  await snap('Up-next')
  await wait(1240)
  await pan('#how', 1560, -length * 0.06)
  await wait(1150)
  await snap('Steps')
  await wait(1000)
  await pan('#how', 2030, length * 0.48)
  await wait(1260)
  await snap('Today')
  await wait(860)
  await pan('#focus-example', 1740)
  mark('Focus')
  await wait(1300)
  await snap('Resume')
  await click('.resume-focus')
  await wait(2200)
  await click('.example .current button')
  await wait(1680)
  await click('.resume-focus')
  await wait(630)
  await pan('.support', 1620)
  await wait(1530)
  await click('.support .choice-row button:nth-child(3)')
  await wait(1660)
  await snap('Help-me-start')
  await click('.different')
  await wait(1950)
  await pan('#product', 1580)
  mark('Inside')
  await wait(1400)
  await snap('Inside-Dayfern')
  await click('#feature-3')
  await wait(1290)
  await click('.detail-view')
  await wait(1540)
  await snap('Close-up')
  await click('#feature-4')
  await wait(1570)
  await click('.detail-view')
  await wait(1250)
  await pan('#plans', 1610)
  await wait(1300)
  await click('#plans .period button:last-child')
  await wait(1170)
  await snap('Plan')
  await wait(960)
  await pan('#faq', 1370)
  await wait(520)
  await click('#faq details:nth-child(3) summary')
  await wait(1540)
  await pan('.closing', 1450, 72)
  await wait(1230)
  await snap('Closing')
  await click('.closing .pill')
  mark('Early access')
  await wait(1100)
  await p.locator('#email').pressSequentially('alex@example.test', { delay: 65 })
  await click('[name="mac"]')
  await wait(460)
  await click('[name="windows"]')
  await wait(980)
  await snap('Early-access')
  await wait(980)
  await p.keyboard.press('Escape')
  await p.mouse.move(6, 6)
  await wait(2300)
  mark('End')
  const visibleDuration = (Date.now() - ready) / 1000
  const source = await p.video().path()
  await context.close()
  // A cold browser may spend several seconds waiting for fonts and imagery.
  const duration = Number(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', source],
      { encoding: 'utf8' },
    ),
  )
  if (!Number.isFinite(duration) || duration < 1) throw Error('Recording unavailable')
  const trim = Math.max(0, duration - visibleDuration)
  execFileSync('ffmpeg', [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-ss',
    String(trim),
    '-i',
    source,
    '-vf',
    'fps=25,fade=out:st=' + Math.max(0, duration - trim - 0.72) + ':d=0.7',
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    '17',
    '-preset',
    'fast',
    '-movflags',
    '+faststart',
    '-an',
    dir + '/Dayfern.mp4',
  ])
  unlinkSync(source)
} finally {
  await browser.close()
}
