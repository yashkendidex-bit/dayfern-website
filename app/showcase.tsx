'use client'
import { useState, useEffect, useRef, Fragment } from 'react'
import {
  ArrowRight,
  AudioLines,
  CalendarDays,
  Check,
  Clock3,
  CornerDownRight,
  FileText,
  Headphones,
  ListChecks,
  Pause,
  Pin,
  Play,
  Repeat2,
  RotateCcw,
  Sparkles,
  Sun,
} from 'lucide-react'
import { highlights as features } from './tools'
import { Week } from './features/week'
import { useTimer } from './preview'
import { signal } from './metrics'
const openings = [
  {
    gap: 5,
    length: 3,
    task: 'Reply to a client',
    why: 'A quick reply fits in the gap.',
  },
  {
    gap: 15,
    length: 12,
    task: 'Outline the proposal',
    why: 'Save three minutes to get ready.',
  },
  {
    gap: 30,
    length: 25,
    task: 'Draft the introduction',
    why: 'You have five minutes to spare.',
  },
]

function TimeDial({ gap }: { gap: number }) {
  return (
    <div className="dial" aria-hidden="true">
      <svg viewBox="0 0 500 500" fill="none">
        <defs>
          <linearGradient id="glass-tick" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#ffffff" />
            <stop offset="0.31" stopColor="#eef2ff" />
            <stop offset="1" stopColor="#a9b9e1" />
          </linearGradient>
          <linearGradient id="blue-tick" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#96baff" />
            <stop offset=".39" stopColor="#4e7dff" />
            <stop offset="1" stopColor="#2145d0" />
          </linearGradient>
        </defs>
        {Array.from({ length: 90 }, (_, i) => {
          const accent = i % 15 === 0
          return (
            <g
              key={i}
              transform={'rotate(' + (i * 3 - 133.5) + ' 250 250)'}
              className={i < gap * 3 ? 'elapsed-tick' : ''}
            >
              <rect
                x="246"
                y={accent ? 12 : 22}
                width="8"
                height={accent ? 92 : 72}
                rx="4"
                fill="url(#glass-tick)"
              />
              <rect
                style={{ transitionDelay: Math.abs(gap * 3 - i) * 3 + 'ms' }}
                x="246"
                y={accent ? 12 : 22}
                width="8"
                height={accent ? 92 : 72}
                rx="4"
                fill="url(#blue-tick)"
              />
            </g>
          )
        })}
      </svg>
      <div className="dial-reading">
        <strong key={gap}>{gap}</strong>
        <span>minutes free</span>
      </div>
    </div>
  )
}

function Gap() {
  const [index, choose] = useState(1)
  const { gap, length, task, why } = openings[index]
  return (
    <div className="gap-output">
      <TimeDial gap={gap} />
      <div className="suggestion">
        <div role="status" aria-atomic="true">
          <div className="suggest-head">
            <span>
              <Sun size={16} />
              Suggested next
            </span>
            <span>
              <Clock3 size={15} />
              {length} min
            </span>
          </div>
          <div key={index} className="suggest-result">
            <h3>{task}</h3>
            <p>{why}</p>
          </div>
        </div>
        <div className="gap-options" role="group" aria-label="Available time">
          {openings.map((v, i) => (
            <button key={v.gap} aria-pressed={index === i} onClick={() => choose(i)}>
              {v.gap} min
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
function Steps() {
  const steps = ['Choose a destination', 'Compare train tickets', 'Book a place to stay']
  const [done, setDone] = useState([true, false, false])
  const count = done.filter(Boolean).length
  return (
    <>
      <div className="sample-header">
        <ListChecks />
        Plan a weekend trip
      </div>
      {steps.map((step, i) => (
        <label className="tiny-step" key={step}>
          <input
            type="checkbox"
            checked={done[i]}
            onChange={() => setDone(done.map((v, j) => (j === i ? !v : v)))}
          />
          <span>
            <Check size={17} />
          </span>
          {step}
        </label>
      ))}
      <div className="step-meter">
        <i style={{ width: (count / 3) * 100 + '%' }} />
      </div>
      <div className="meter-caption" role="status">
        {count === 3 ? 'All steps complete' : count + ' of 3 steps complete'}
      </div>
    </>
  )
}

function Focus() {
  const { running, toggle, time, left, reset } = useTimer(120)
  return (
    <div className="focus-watch">
      <div className="focus-mode">
        <AudioLines size={20} /> Focus session
      </div>
      <div className="pocket-time" role="timer">
        {time}
      </div>
      <div className="focus-name">Review chapter three</div>
      <div className="clock-tools">
        <button aria-label="Reset timer" onClick={() => reset()}>
          <RotateCcw size={18} />
        </button>
        <button className="demo-action" onClick={toggle}>
          {running ? <Pause fill="currentColor" size={15} /> : <Play fill="currentColor" size={15} />}
          {running ? 'Pause' : left === 120 ? 'Start 2 minutes' : left ? 'Resume' : 'Again'}
        </button>
      </div>
    </div>
  )
}
function Notes() {
  const [pinned, pin] = useState(false)
  return (
    <>
      <div className="sample-header">
        <FileText />
        Surf lesson
      </div>
      <div className="memory-sample">
        <span className="tiny-waves" />
        <p>Meet by the north steps. Bring a towel and sunscreen.</p>
      </div>
      <div className="note-tools">
        <span>
          <CornerDownRight size={15} />
          Weekend plans
        </span>
        <button aria-pressed={pinned} onClick={() => pin(!pinned)}>
          <Pin fill={pinned ? 'currentColor' : 'none'} />
          {pinned ? 'Pinned' : 'Pin note'}
        </button>
      </div>
    </>
  )
}

function Proposal() {
  const [state, change] = useState<'draft' | 'saved' | 'dismissed'>('draft')
  const [hour, select] = useState('9:00 AM')
  return (
    <>
      <div className="sample-header">
        <Sparkles />
        Suggested change
      </div>
      <p className="proposal-text">“Move my design review to tomorrow at nine.”</p>
      {state === 'draft' ? (
        <>
          <label className="proposal-date">
            Tomorrow
            <select aria-label="Draft time" value={hour} onChange={(e) => select(e.target.value)}>
              {['9:00 AM', '9:30 AM', '10:00 AM'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <div className="proposal-actions">
            <button onClick={() => change('dismissed')}>Dismiss</button>
            <button className="demo-action" onClick={() => change('saved')}>
              <Check />
              Apply
            </button>
          </div>
        </>
      ) : (
        <div className="draft-result">
          <span role="status">
            {state === 'saved' ? 'Added to the example for ' + hour + '.' : 'Draft dismissed.'}
          </span>
          <button onClick={() => change('draft')}>Reset</button>
        </div>
      )}
    </>
  )
}

const demos = { tasks: Steps, today: Gap, focus: Focus, habits: Week, memory: Notes, assistant: Proposal }
const icons = {
  tasks: ListChecks,
  today: CalendarDays,
  focus: Headphones,
  habits: Repeat2,
  memory: FileText,
  assistant: Sparkles,
}
function ObjectDemo({ tool }: { tool: keyof typeof demos }) {
  const Demo = demos[tool]
  return (
    <div
      className="demo-frame"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button, input, select'))
          signal(tool === 'today' ? 'planner_try' : 'tool_try', 'example')
      }}
    >
      <div className="demo-motion">
        {tool === 'tasks' && (
          <div className="prints" aria-hidden="true">
            <i />
            <i />
          </div>
        )}
        {tool === 'memory' && (
          <div className="keycaps" aria-hidden="true">
            <kbd>⌘</kbd>
            <kbd>⇧</kbd>
            <kbd>J</kbd>
          </div>
        )}
        {tool === 'assistant' && (
          <div className="spark" aria-hidden="true">
            <Sparkles fill="currentColor" size={52} />
          </div>
        )}
        <div className={tool === 'focus' || tool === 'today' ? 'demo-free' : 'demo-sheet'}>
          <Demo />
        </div>
      </div>
    </div>
  )
}

// Keep the index in sync with native scroll, including large jumps and reverse navigation.
// The illustrations use CSS view timelines. All content is in the normal reading order.
function useShelf() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const container = root.current!
    const nav = container.querySelector('nav')!
    const marks = Array.from(container.querySelectorAll<HTMLElement>('.shelf-mark'))
    const links = Array.from(nav.querySelectorAll('a'))
    let frame = 0
    let current = -1
    let visible = false
    function paint() {
      frame = 0
      if (!visible) return
      const line = nav.getBoundingClientRect().bottom
      const threshold = line + Math.max(25, (innerHeight - line) * 0.39)
      let active = 0
      marks.forEach((mark, i) => {
        if (mark.getBoundingClientRect().top <= threshold) active = i
      })
      if (current === active) return
      current = active
      links.forEach((link, i) => {
        if (i === active) link.setAttribute('aria-current', 'location')
        else link.removeAttribute('aria-current')
      })
    }
    function update() {
      if (!frame && visible) frame = requestAnimationFrame(paint)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        update()
      },
      { rootMargin: '180px' },
    )
    observer.observe(container)
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update)
      cancelAnimationFrame(frame)
    }
  }, [])
  return root
}
export function Showcase() {
  const root = useShelf()
  return (
    <div ref={root} className="showcase" id="features">
      <nav aria-label="Jump to a feature" className="shelf-nav">
        {features.map((f) => {
          const Icon = icons[f.slug]
          return (
            <a key={f.slug} href={'#' + f.slug}>
              <Icon size={18} />
              {f.name}
            </a>
          )
        })}
      </nav>
      <div className="shell panels">
        {features.map((f) => {
          const Icon = icons[f.slug]
          return (
            <Fragment key={f.slug}>
              <div className="shelf-mark" id={f.slug} />
              <article className={'feature-panel theme-' + f.slug} aria-label={f.label}>
                <div className="feature-face">
                  <div className="feature-copy">
                    <div className="feature-name">
                      <Icon size={22} />
                      {f.label}
                    </div>
                    <h2>{f.title}</h2>
                    <p>{f.copy}</p>
                    <a href={'/features/' + f.slug} className="text-link">
                      Explore {f.name} <ArrowRight size={18} />
                    </a>
                  </div>
                  <div className="try-example">
                    <ObjectDemo tool={f.slug} />
                    <p>{f.hint}</p>
                  </div>
                </div>
              </article>
            </Fragment>
          )
        })}
      </div>
    </div>
  )
}
