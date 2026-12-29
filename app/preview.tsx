'use client'
import { useState, useEffect } from 'react'
import { Check, Play, Pause, RotateCcw, Sun, AudioLines, FileText, CornerDownRight } from 'lucide-react'
import { signal } from './metrics'

export function useTimer(seconds: number) {
  const [until, start] = useState(0)
  const [left, set] = useState(seconds)
  useEffect(() => {
    if (!until) return
    const update = () => {
      const current = Math.max(0, Math.ceil((until - Date.now()) / 1000))
      set(current)
      if (!current) start(0)
    }
    update()
    const timer = window.setInterval(update, 250)
    return () => window.clearInterval(timer)
  }, [until])
  return {
    left,
    running: !!until,
    time: String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'),
    toggle: () => {
      if (!left) set(seconds)
      start(until ? 0 : Date.now() + (left || seconds) * 1000)
    },
    reset: (duration = seconds) => {
      start(0)
      set(duration)
    },
  }
}

const items = ['Review the outline', 'Write the first draft', 'Read for 20 minutes']
export function Preview() {
  const [done, set] = useState([true, false, false])
  const minutes = [10, 25, 20]
  const count = done.filter(Boolean).length
  const next = done.indexOf(false)
  const duration = (minutes[next] ?? 25) * 60
  const timer = useTimer(duration)
  return (
    <div
      className="preview"
      role="group"
      aria-label="Interactive task and focus example"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button,input')) signal('tool_try', 'hero')
      }}
    >
      <div className="preview-note glass" aria-hidden="true">
        <span className="preview-label">
          <FileText size={17} /> Notes
        </span>
        <div className="preview-file">
          <i />{' '}
          <div>
            <strong>Article ideas</strong>
            <span>3 linked notes</span>
          </div>
        </div>
      </div>
      <div className="preview-list glass">
        <div className="preview-heading">
          <Sun size={23} strokeWidth={2.1} />
          <strong>Today</strong>
          <span aria-live="polite">{count === 3 ? 'All done' : count + ' of 3 done'}</span>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            strokeWidth="3.5"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" stroke="#d9dfec" />
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="#315ef6"
              pathLength="3"
              strokeLinecap="round"
              strokeDasharray="3"
              strokeDashoffset={3 - count}
              transform="rotate(-90 12 12)"
            />
          </svg>
        </div>
        {items.map((item, i) => (
          <label key={item} className="preview-task" data-next={next === i}>
            <input
              type="checkbox"
              className="visually-hidden"
              checked={done[i]}
              onChange={() => {
                set(done.map((v, j) => (i === j ? !v : v)))
                if (next === -1 || i <= next) {
                  const newNext = done.findIndex((v, j) => (i === j ? v : !v))
                  timer.reset((minutes[newNext] ?? 25) * 60)
                }
              }}
            />
            <span>
              <Check size={13} strokeWidth={3} />
            </span>
            <span>{item}</span>
            {next === i ? (
              <AudioLines aria-label="Focus task" size={17} />
            ) : (
              <small>{minutes[i]} min</small>
            )}
          </label>
        ))}
      </div>
      <div className="preview-timer glass">
        <span className="preview-label">
          <AudioLines size={18} /> Focus session
        </span>
        <div className="time-line">
          <strong role="timer">{timer.time}</strong>
          <button
            aria-label={timer.running ? 'Pause focus preview' : 'Start focus preview'}
            onClick={timer.toggle}
          >
            {timer.running ? (
              <Pause fill="currentColor" size={17} />
            ) : (
              <Play fill="currentColor" size={17} />
            )}
          </button>
        </div>
        <div className="time-task">
          <CornerDownRight size={15} />
          {next === -1 ? 'Free focus' : items[next]}
          {(timer.running || timer.left !== duration) && (
            <button aria-label="Reset focus preview" onClick={() => timer.reset()}>
              <RotateCcw size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
