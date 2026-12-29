// From the desktop repository run "node website/examples/focus-example.mjs" before recording.
// Generate public example output so no desktop dependencies or personal workspaces are served.
import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
const { outputFiles } = await build({
  stdin: {
    contents:
      "export { recommend, rate } from './src/domain/adaptive'; export { support, reasons } from './src/domain/intelligence'; export { task } from './src/domain/model'",
    resolveDir: process.cwd(),
  },
  platform: 'node',
  bundle: true,
  format: 'esm',
  write: false,
})
const { recommend, rate, support, reasons, task } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64')
)
const steps = ['Open the deck', 'Replace the chart on slide 4', 'Send Mira the link']
const work = task.parse({
  id: 'plan',
  title: 'Send Mira the revised deck',
  project: '',
  detail: '',
  steps: steps.map((title, i) => ({ id: String(i + 1), title, done: i === 0 })),
  date: '',
  at: null,
  minutes: 25,
  fixed: false,
  done: null,
  archived: false,
  priority: false,
  due: '',
  after: '',
  repeat: 'Never',
})
function example({ label, tip, why, minutes }) {
  return { label, tip, why, minutes }
}
const choices = reasons.map((reason) => {
  const prefs = support.parse({ learning: true })
  const first = recommend(prefs, reason, work)
  const next = recommend(
    rate(prefs, { reason, technique: first.key, helpful: false, at: 1 }),
    reason,
    work,
  )
  return { reason, first: example(first), next: example(next) }
})
const path = new URL('../app/example.json', import.meta.url)
const sample = { title: work.title, steps, minutes: work.minutes, choices }
if (process.argv.includes('--check')) assert.deepEqual(JSON.parse(readFileSync(path)), sample)
else writeFileSync(path, JSON.stringify(sample, null, 2) + '\n')
