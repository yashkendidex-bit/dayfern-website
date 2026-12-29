'use client'
import { useState } from 'react'
import { Clock3 } from 'lucide-react'
const energy = ['No check-in', 'Low energy', 'Overwhelmed']
const times = [5, 15, 30]
const choices = [
  [
    'Confirm the interview',
    'A short reply fits before your meeting. Editing the article needs 25 minutes.',
    5,
  ],
  ['Revise the introduction', 'Use ten minutes to tighten the opening paragraph.', 10],
  [
    'Edit the article',
    'The article is due first. You have room for a full pass and five minutes to switch.',
    25,
  ],
  [
    'Confirm the meeting time',
    'A quick reply asks less of you right now. The article is still on your list.',
    3,
  ],
  ['Open the draft', 'Start with just the first step. You can stop when the file is open.', 2],
] as const
export function Adapt() {
  const [gap, setGap] = useState(2)
  const [mood, choose] = useState(0)
  const [title, why, duration] = choices[mood ? mood + 2 : gap]
  return (
    <section className="sample adapt" aria-label="Suggestion example">
      <h2>Before your meeting</h2>
      <div className="option-strip" role="group" aria-label="Time available">
        {times.map((t, i) => (
          <button key={t} onClick={() => setGap(i)} aria-pressed={i === gap}>
            {t} min
          </button>
        ))}
      </div>
      <h3>Energy</h3>
      <div className="energy" role="group" aria-label="Energy">
        {energy.map((v, i) => (
          <button key={v} aria-pressed={mood === i} onClick={() => choose(i)}>
            {v}
          </button>
        ))}
      </div>
      <div className="decision" role="status" aria-atomic="true">
        <div key={title}>
          <span>
            <Clock3 size={16} />
            {duration} min suggested
          </span>
          <strong>{title}</strong>
          <p>{why}</p>
        </div>
        <div className="task-progress">
          <i style={{ width: (duration / times[gap]) * 100 + '%' }} />
        </div>
        <small>{times[gap] - duration} min left before the meeting</small>
      </div>
    </section>
  )
}
