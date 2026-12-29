'use client'
import { useState } from 'react'
import { Check, BookOpen } from 'lucide-react'
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
export function Week() {
  const [checked, setDays] = useState([true, false, true, true, false, false, false])
  const count = checked.filter(Boolean).length
  return (
    <div className="week">
      <div className="week-title">
        <BookOpen size={22} /> Read 20 pages
      </div>
      <div className="week-count" role="status">
        <strong>{count}</strong> / 4 days <span>{count >= 4 ? 'Goal reached' : 'Weekly goal'}</span>
      </div>
      <div className="week-grid">
        {days.map((day, i) => (
          <button
            type="button"
            key={day}
            aria-label={day}
            aria-pressed={checked[i]}
            onClick={() => setDays(checked.map((v, j) => (j === i ? !v : v)))}
          >
            <span>
              <Check strokeWidth={3} />
            </span>
            {day[0]}
          </button>
        ))}
      </div>
    </div>
  )
}
