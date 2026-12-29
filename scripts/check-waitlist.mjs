// Run only with an isolated, local Wrangler DB. No remote origins or forwarded ports.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
const load = createRequire(resolve(process.env.DAYFERN_QA_MODULES || '.', 'package.json'))
const { chromium } = load('playwright')
const { AxeBuilder } = load('@axe-core/playwright')
const root = 'http://127.0.0.1:4340'
const routes = [
  '/',
  '/features',
  '/use-cases',
  '/use-cases/work',
  '/use-cases/study',
  '/use-cases/personal',
  '/features/habits',
  '/features/capture',
  '/features/routines',
  '/guides',
  '/privacy',
  '/pricing',
  '/method',
  '/help',
  ...['today', 'tasks', 'memory', 'assistant', 'focus'].map((t) => '/features/' + t),
  ...['return-after-a-call', 'plan-a-busy-day', 'sort-a-brain-dump', 'shorter-morning'].map(
    (g) => '/guides/' + g,
  ),
]
const browser = await chromium.launch({ headless: true, executablePath: chromium.executablePath() })
const errors = new Set()
const check = (ok, text) => {
  if (!ok) errors.add(text)
}
const out = 'output/playwright'
mkdirSync(out, { recursive: true })
const snap = async (p, name) => p.screenshot({ path: out + '/dayfern-' + name + '.png' })
const context = await browser.newContext({ reducedMotion: 'reduce' })
await context.route('**/*', (route) => {
  const url = new URL(route.request().url())
  if (url.origin !== root) {
    errors.add('External ' + url.origin)
    return route.abort()
  }
  return route.continue()
})
context.on('page', (p) => {
  p.on('pageerror', (e) => errors.add(e.message.slice(0, 145)))
  p.on('response', (r) => {
    if (r.status() >= 400 && !r.url().includes('/api/')) errors.add(r.status() + ' ' + r.url())
  })
  p.setDefaultTimeout(7000)
})
const goto = async (p, path) => {
  const r = await p.goto(root + path, { waitUntil: 'load', timeout: 30000 })
  assert.equal(r.status(), 200, path)
  assert.doesNotMatch(
    await p.locator('body').innerText(),
    /ADHD|desktop planner|Mira|summer in stereo/i,
    path,
  )
  await p.evaluate(() => document.fonts.ready)
  await p.locator('#waitlist[data-local]').waitFor({ state: 'attached' })
}
async function layouts() {
  const p = await context.newPage()
  const links = new Set(),
    targets = new Set()
  for (const path of routes) {
    await goto(p, path)
    const data = await p.evaluate(async () => {
      await Promise.all(
        [...document.images].map(async (i) => {
          i.loading = 'eager'
          await i.decode().catch(() => {})
        }),
      )
      return {
        bad: [...document.images]
          .filter((i) => !i.naturalWidth || /visuals|launch|screenshot|playbook/i.test(i.src))
          .map((i) => i.src),
        links: [...document.querySelectorAll('a[href]')].map((a) => a.pathname + a.hash),
        title: document.title,
        ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
        h1: document.querySelectorAll('h1').length,
      }
    })
    check(data.h1 === 1 && data.title.includes('Dayfern'), path + ' page title or h1')
    check(!data.bad.length, path + ' media ' + data.bad.join(','))
    data.links.forEach((l) => links.add(l))
    targets.add(path)
    data.ids.forEach((id) => targets.add(path + '#' + id))
    for (const width of [320, 390, 768, 1024, 1440]) {
      const height =
        width === 320 ? 667 : width === 390 ? 844 : width === 768 ? 1024 : width === 1024 ? 768 : 900
      await p.setViewportSize({ width, height })
      await p.evaluate(() => document.fonts.ready)
      const body = await p.evaluate(() => {
        const bad = [
          ...document.querySelectorAll(
            'button,h1,.sample,.stage,summary,input,.menu-product, .hero-body',
          ),
        ].filter((n) => n.scrollWidth > n.clientWidth + 3 && n.clientWidth && n.tagName !== 'INPUT')
        return {
          wide: document.documentElement.scrollWidth - innerWidth,
          bad: bad.map((n) => n.className || n.tagName),
          bottom: document.querySelector('#waitlist button')?.getBoundingClientRect().bottom,
        }
      })
      check(body.wide < 2, path + ' @' + width + ' body overflow ' + body.wide)
      check(!body.bad.length, path + ' @' + width + ' clipped ' + body.bad)
      if (path === '/') {
        check(body.bottom <= height + 2, 'Hero cutoff ' + width + ' ' + body.bottom)
        if (width === 1440 || width === 390) await snap(p, width === 1440 ? 'desktop' : 'mobile')
      }
      if (width === 1440 && path === '/features') await snap(p, 'product')
    }
    const issues = (
      await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    ).violations
    for (const issue of issues)
      errors.add(
        path +
          ' ' +
          issue.id +
          ' ' +
          issue.nodes
            .map((n) => n.target.join(' '))
            .join(', ')
            .slice(0, 130),
      )
  }
  for (const l of links) check(targets.has(l), 'Bad link ' + l)
  await p.close()
  console.log(
    routes.length + ' pages, ' + links.size + ' internal links, 5 widths and a WCAG A/AA scan per page',
  )
}
async function interactive() {
  const p = await context.newPage()
  await p.addInitScript(() => {
    if (location.search === '?utm_source=newsletter') {
      localStorage.removeItem('dayfern:source')
      localStorage.removeItem('dayfern:visit')
    }
  })
  const click = (text) => p.getByRole('button', { name: text, exact: true }).first().click()
  await goto(p, '/?utm_source=newsletter')
  await click('Features')
  await p.getByRole('link', { name: 'All features' }).first().waitFor()
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#product-menu').isVisible(), false)
  await p.locator('.top-join').click()
  assert.equal(await p.evaluate(() => document.activeElement.id), 'waitlist-email')
  await p.locator('#waitlist-email').fill('bad')
  await p.locator('#waitlist button').first().click()
  await p.locator('[role=alert]').first().waitFor()
  await p.locator('.explore-jump').click()
  await p.locator('.feature-panel.theme-tasks').getByRole('heading').waitFor()
  await p.locator('.suite-invite button').click()
  assert.equal(await p.evaluate(() => document.activeElement.id), 'invite-email')
  assert.equal(await p.locator('#invite-email').inputValue(), 'bad')
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#join-panel').isVisible(), false)
  await p.locator('.suite-invite button').click()
  const email = 'qa-' + crypto.randomUUID() + '@example.invalid'
  const field = p.locator('#invite-email')
  await field.fill(email)
  const endpoint = root + '/api/early-access'
  await p.route(endpoint, (r) => r.fulfill({ status: 503, json: { ok: false } }), { times: 1 })
  await p.locator('#invite button').first().click()
  await p.locator('#invite [role=alert]').waitFor()
  assert.equal(await field.inputValue(), email)
  const signup = p.waitForResponse(endpoint)
  await p.locator('#invite button').first().click()
  const res = await signup
  const saved = await res.json()
  assert.equal(res.status(), 200, 'Signup failed')
  assert.equal(saved.preview, true)
  assert.equal(res.request().postDataJSON().tags.placement, 'example')
  assert.equal(res.request().postDataJSON().tags.source, 'email')
  await p.locator('#invite [data-success]').waitFor()
  assert.equal(await p.locator('[data-success]').count(), 3)
  const after = (
    await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  ).violations
  for (const issue of after)
    errors.add('Success state ' + issue.id + ' ' + issue.nodes[0].target.join(' '))
  const survey = p.waitForResponse(
    (r) => r.url() === root + '/api/interest' && r.request().postDataJSON()?.event === 'answer',
  )
  await click('Staying focused')
  assert.deepEqual((await survey).request().postDataJSON(), {
    event: 'answer',
    answer: 'Staying focused',
  })
  await p.getByText('Thanks for sharing that.').waitFor()
  await click('Close waitlist')
  await p.locator('#last-join [data-success]').waitFor()
  const api = p.request
  const dup = await (await api.post(endpoint, { data: { email: email.toUpperCase() } })).json()
  assert.equal(dup.ok, true)
  assert.notEqual(dup.token, saved.token)
  assert.equal((await api.delete(endpoint, { data: { token: dup.token } })).status(), 404)
  assert.equal((await api.post(endpoint, { data: { email: 'bad' } })).status(), 400)
  assert.equal((await api.post(endpoint, { data: { email, company: 'bot' } })).status(), 400)
  assert.equal(
    (
      await api.post(endpoint, { data: { email }, headers: { origin: 'https://example.invalid' } })
    ).status(),
    403,
  )
  assert.equal((await api.post(endpoint, { data: { email: 'a'.repeat(2500) } })).status(), 413)
  await goto(p, '/')
  await p.locator('#last-join-email').fill(email)
  await p.locator('#last-join button').first().click()
  await click('Skip')
  await p.locator('#last-join .after-join a').waitFor()
  await goto(p, '/privacy')
  await click('Leave the waitlist')
  await click('Confirm removal')
  await p.getByText(/have been removed/).waitFor()
  assert.equal((await api.delete(endpoint, { data: { token: saved.token } })).status(), 404)
  console.log(
    'Signup, validation, retry, deduplication, optional survey, removal and request limits passed',
  )
  await p.setViewportSize({ width: 390, height: 844 })
  await goto(p, '/')
  await p.locator('.preview-task').nth(1).click()
  await p.getByText('2 of 3 done').waitFor()
  await p.locator('.time-line').getByText('20:00').waitFor()
  await click('Start focus preview')
  await click('Pause focus preview')
  await click('5 min')
  await p.getByText('Reply to a client').waitFor()
  await click('30 min')
  await p.getByText('Draft the introduction').waitFor()
  await p.locator('.tiny-step').nth(1).click()
  await p.getByText('2 of 3 steps complete').waitFor()
  await click('Friday')
  await p.getByText('Goal reached').waitFor()
  await click('Start 2 minutes')
  await p.getByText('01:59', { exact: true }).waitFor()
  await click('Pause')
  await click('Reset timer')
  await click('Pin note')
  await click('Pinned')
  await p.getByLabel('Draft time').selectOption('10:00 AM')
  await click('Apply')
  await p.getByText('Added to the example for 10:00 AM.').waitFor()
  await click('Reset')
  await click('Dismiss')
  await p.getByText('Draft dismissed.').waitFor()
  await p.locator('.suite-invite button').click()
  await p.locator('#invite-email').waitFor()
  await click('Close waitlist')
  assert.equal(await p.locator('#invite').getAttribute('data-entry'), 'example')
  await click('Open navigation')
  await click('Features')
  await p.getByRole('link', { name: 'All features' }).first().click()
  await p.waitForURL(root + '/features')
  await p.locator('.catalog a[href="/features/habits"]').click()
  await p.waitForURL(root + '/features/habits')
  await p.locator('#waitlist[data-local]').waitFor({ state: 'attached' })
  await click('Sunday')
  await p.getByText('Goal reached').waitFor()
  await goto(p, '/features/routines')
  await click('Minimal')
  await p.getByText('2 minutes · 2 steps').waitFor()
  await goto(p, '/features/capture')
  await click('Sort thoughts')
  const category = p.getByLabel('Category for Find a hotel near the station')
  await category.selectOption('Note')
  assert.equal(await category.inputValue(), 'Note')
  await click('Reset example')
  await goto(p, '/features/tasks')
  await p.getByRole('checkbox').nth(1).check()
  await p.getByText('2 of 4 steps done').waitFor()
  await goto(p, '/features/focus')
  await click('Start focus')
  await p.getByText('01:59').waitFor()
  await click('Pause')
  await click('Resume')
  await click('Reset')
  await goto(p, '/features/memory')
  await p.getByLabel('Search sample notes').fill('lake')
  assert.equal(await p.locator('.sample-memory').count(), 1)
  await goto(p, '/features/assistant')
  await click('Summary')
  await click('Preview draft')
  await p.getByText('Photo book update').waitFor()
  await click('Dismiss')
  await goto(p, '/features/today')
  await click('45 min')
  await p.getByText('Edit the article from 10:30 to 11:15').waitFor()
  await goto(p, '/method')
  await click('Overwhelmed')
  await p.getByText('Open the draft', { exact: true }).waitFor()
  await goto(p, '/help')
  await p.getByLabel('Search help').fill('offline')
  await p.locator('.questions summary').first().click()
  await p.locator('.questions details[open] p').waitFor()
  await goto(p, '/guides/return-after-a-call#worksheet')
  await p.locator('textarea').fill('local only')
  await p.locator('.worksheet-join').click()
  await p.locator('#waitlist-email').waitFor()
  await p.close()
  console.log(
    'Mobile navigation, home demos, feature links, eight feature demos, planning, help and worksheet passed',
  )
}
try {
  await layouts()
  console.log('Layout and accessibility issues', Array.from(errors))
  await interactive()
  assert.deepEqual([...errors], [])
} finally {
  await browser.close()
}
