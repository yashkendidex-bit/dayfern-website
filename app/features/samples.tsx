'use client'

import { useState, useEffect } from 'react'
import { ArrowRight, RotateCcw, Clock3, Pin, Play, Pause, Search, Sparkles, X } from 'lucide-react'
import { Week } from './week'
import type { Tool } from '../tools'

function Switch({
  values,
  index,
  choose,
  label,
}: {
  values: string[]
  index: number
  choose: (i: number) => void
  label: string
}) {
  return (
    <div className="option-strip" role="group" aria-label={label}>
      {values.map((item, n) => (
        <button key={item} aria-pressed={index === n} onClick={() => choose(n)}>
          {item}
        </button>
      ))}
    </div>
  )
}

function Today() {
  const [index, choose] = useState(1)
  const [start, length] = [
    [10, 15],
    [30, 25],
    [90, 45],
  ][index]
  const time = (m: number) => 9 + Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0')
  return (
    <>
      <h2>Thursday morning</h2>
      <Switch values={['15 min', '25 min', '45 min']} index={index} choose={choose} label="Task length" />
      <div className="sample-schedule">
        {['9:00', '9:30', '10:00', '10:30', '11:00'].map((t) => (
          <span key={t}>{t}</span>
        ))}
        <div className="fixed-time">Team check-in</div>
        <div className="fixed-time">Design review</div>
        <div
          className="flex-time"
          style={{ top: (start / 150) * 100 + '%', height: (length / 150) * 100 + '%' }}
        >
          Edit the article
        </div>
      </div>
      <div className="sample-note" role="status">
        <Clock3 size={17} />
        Edit the article from {time(start)} to {time(start + length)}
      </div>
    </>
  )
}

function Tasks() {
  const steps = ['Choose ten photos', 'Pick the cover image', 'Write a birthday note', 'Order the book']
  const [done, set] = useState([true, false, false, false])
  const count = done.filter(Boolean).length
  return (
    <>
      <h2>Make a photo book</h2>
      <div className="task-progress">
        <i style={{ width: (count / steps.length) * 100 + '%' }} />
      </div>
      <div className="checklist">
        {steps.map((s, i) => (
          <label key={s}>
            <input
              type="checkbox"
              checked={done[i]}
              onChange={() => set(done.map((v, n) => (i === n ? !v : v)))}
            />
            <span>{s}</span>
          </label>
        ))}
      </div>
      <div className="sample-bottom">
        <span role="status">
          {count === steps.length ? 'All four steps done' : count + ' of 4 steps done'}
        </span>
        <button className="quiet-btn" onClick={() => set(steps.map(() => false))}>
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
    </>
  )
}

function Focus() {
  const [left, setLeft] = useState(120)
  const [end, setEnd] = useState<number | null>(null)
  useEffect(() => {
    if (end === null) return
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setLeft(remaining)
      if (!remaining) setEnd(null)
    }
    const id = window.setInterval(tick, 200)
    return () => clearInterval(id)
  }, [end])
  const label = end ? 'Pause' : left === 120 ? 'Start focus' : left ? 'Resume' : 'Start again'
  const Icon = end ? Pause : Play
  return (
    <>
      <h2>Write the first line</h2>
      <div className="mini-clock">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d={'M100 3v' + (i % 5 ? 4 : 8)}
              stroke={i % 5 ? '#9eb3ec' : '#fff'}
              strokeWidth={i % 5 ? 1 : 2}
              transform={'rotate(' + i * 6 + ' 100 100)'}
            />
          ))}
          <circle cx="100" cy="100" r="82" fill="none" stroke="#ffffff20" strokeWidth="3" />
          <circle
            cx="100"
            cy="100"
            r="82"
            fill="none"
            stroke="#d0dbff"
            strokeWidth="3"
            transform="rotate(-90 100 100)"
            pathLength="120"
            strokeDasharray={left + ' 120'}
          />
        </svg>
        <span role="timer">
          {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
        </span>
        <span role="status">
          {end ? 'In focus' : left === 120 ? 'Two-minute start' : left ? 'Paused' : 'Time’s up'}
        </span>
      </div>
      <div className="sample-controls">
        <button
          className="pill"
          onClick={() => {
            if (!left) setLeft(120)
            setEnd(end ? null : Date.now() + (left || 120) * 1000)
          }}
        >
          <Icon size={16} fill="currentColor" />
          {label}
        </button>
        <button
          className="quiet-btn"
          onClick={() => {
            setLeft(120)
            setEnd(null)
          }}
        >
          <RotateCcw size={16} /> Reset
        </button>
      </div>
    </>
  )
}

const notes = [
  {
    name: 'Photo book',
    body: 'Ask Ben for the photo of the canoe at the lake.',
    task: 'Choose ten photos',
  },
  {
    name: 'Book design',
    body: 'The blue cover goes well with the birthday note.',
    task: 'Pick the cover image',
  },
  {
    name: 'Print shop',
    body: 'Allow five days for printing and delivery.',
    task: 'Order the book',
  },
]
function Memory() {
  const [query, search] = useState('')
  const [pins, pin] = useState<string[]>([])
  const matches = notes
    .filter((n) => Object.values(n).join(' ').toLowerCase().includes(query.toLowerCase().trim()))
    .sort((a, b) => Number(pins.includes(b.name)) - Number(pins.includes(a.name)))
  return (
    <>
      <h2>Saved notes</h2>
      <div className="search-box">
        <Search size={19} />
        <input
          aria-label="Search sample notes"
          value={query}
          placeholder="Search notes and links"
          onChange={(e) => search(e.target.value)}
        />
        {query && (
          <button onClick={() => search('')} aria-label="Clear search">
            <X size={17} />
          </button>
        )}
      </div>
      <span className="visually-hidden" role="status">
        {matches.length} matches
      </span>
      {matches.map((n) => (
        <div className="sample-memory" key={n.name}>
          <button
            aria-label={'Pin ' + n.name}
            aria-pressed={pins.includes(n.name)}
            onClick={() =>
              pin(pins.includes(n.name) ? pins.filter((t) => t !== n.name) : [...pins, n.name])
            }
          >
            <Pin size={16} />
          </button>
          <strong>{n.name}</strong>
          <p>{n.body}</p>
          <small>Linked task · {n.task}</small>
        </div>
      ))}
      {!matches.length && <p>No matching notes. Try “photo”.</p>}
    </>
  )
}

const drafts = [
  ['“Call Maya tomorrow at 2 for 15 minutes.”', 'Call Maya', 'Tomorrow at 2 pm · 15 min'],
  ['“Move the project review to Friday at 10 am.”', 'Move project review', 'Friday · 10 am'],
  [
    '“Maya reviewed the cover. She liked the blue one. We still need the lake photo.”',
    'Photo book update',
    'Maya prefers blue. The lake photo is still missing.',
  ],
]
function Assistant() {
  const [kind, set] = useState(0)
  const [open, review] = useState(false)
  const [input, title, content] = drafts[kind]
  return (
    <>
      <h2>Try a draft</h2>
      <Switch
        label="Example type"
        index={kind}
        choose={(i) => {
          set(i)
          review(false)
        }}
        values={['Task', 'Schedule', 'Summary']}
      />
      <p className="sample-prompt">{input}</p>
      <div role="status">
        {open && (
          <div className="sample-proposal">
            <strong>{title}</strong>
            <p>{content}</p>
          </div>
        )}
      </div>
      <button className="pill dark" aria-expanded={open} onClick={() => review(!open)}>
        {open ? <X size={16} /> : <Sparkles size={16} />}
        {open ? 'Dismiss' : 'Preview draft'}
        {!open && <ArrowRight size={16} />}
      </button>
    </>
  )
}

const routines = [
  [
    ['Drink water', 2],
    ['Stretch and move', 5],
    ['Choose a priority', 3],
  ],
  [
    ['Drink water', 1],
    ['Stretch and move', 2],
    ['Choose a priority', 2],
  ],
  [
    ['Drink water', 1],
    ['Choose a priority', 1],
  ],
] as const
function Routines() {
  const [version, choose] = useState(0)
  const steps = routines[version]
  const total = steps.reduce<number>((sum, step) => sum + step[1], 0)
  return (
    <>
      <h2>Morning reset</h2>
      <Switch
        values={['Normal', 'Light', 'Minimal']}
        index={version}
        choose={choose}
        label="Routine length"
      />
      <div className="routine-steps" role="status" aria-atomic="true">
        <div className="routine-total">
          <Clock3 size={18} />
          {total} minutes · {steps.length} steps
        </div>
        <ol key={version}>
          {steps.map(([name, time], i) => (
            <li key={name}>
              <b>{i + 1}</b>
              {name}
              <span>{time} min</span>
            </li>
          ))}
        </ol>
      </div>
    </>
  )
}
const examples = [
  'Find a hotel near the station',
  'Meet Sam on Friday at 4 pm',
  'The blue room gets the morning sun',
]
function Capture() {
  const [categories, set] = useState<string[]>([])
  const sorted = !!categories.length
  return (
    <>
      <h2>{sorted ? 'Review the list' : 'Brain dump'}</h2>
      <div className="capture-list">
        {examples.map((text, i) => (
          <div key={text}>
            {text}
            {sorted && (
              <select
                value={categories[i]}
                aria-label={'Category for ' + text}
                onChange={(e) => set(categories.map((v, j) => (j === i ? e.target.value : v)))}
              >
                <option>Task</option>
                <option>Commitment</option>
                <option>Note</option>
              </select>
            )}
          </div>
        ))}
      </div>
      <button
        className="pill dark"
        aria-expanded={sorted}
        onClick={() => set(sorted ? [] : ['Task', 'Commitment', 'Note'])}
      >
        {sorted ? (
          <>
            <RotateCcw size={17} />
            Reset example
          </>
        ) : (
          <>
            Sort thoughts <ArrowRight size={17} />
          </>
        )}
      </button>
    </>
  )
}
export function Sample({ tool }: { tool: Tool }) {
  const Demo = {
    capture: Capture,
    routines: Routines,
    habits: Week,
    today: Today,
    tasks: Tasks,
    focus: Focus,

    memory: Memory,
    assistant: Assistant,
  }[tool]
  return (
    <section aria-label="Interactive example" className={'sample example-' + tool}>
      <Demo />
    </section>
  )
}
