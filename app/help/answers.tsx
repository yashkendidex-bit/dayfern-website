'use client'
import { useState } from 'react'
import { Search, ArrowRight, X, Plus } from 'lucide-react'

const topics = ['All', 'Getting started', 'Planning', 'Focus & habits', 'Privacy & AI']
const answers: [number, string, string, string, string][] = [
  [
    1,
    'What does Dayfern do?',
    'Dayfern brings projects, tasks, routines, notes, and focus sessions into a single productivity app. It helps you choose your next action, open the work, and finish it.',
    'Find your use case',
    '/use-cases',
  ],
  [
    3,
    'Can I capture a thought from another app?',
    'With Dayfern running, use Command + Shift + J on Mac or Ctrl + Shift + J on Windows. Save a thought in Memory or leave a next action and pause your focus session. You can change the shortcut in Settings.',
    'Try Quick capture',
    '/features/capture',
  ],
  [
    1,
    'Where can I get Dayfern?',
    'Dayfern is in development for Mac and Windows. Join the waitlist for an invitation when it’s ready. The examples on this site work in your browser. There’s no public download yet.',
    'See the features',
    '/features',
  ],
  [
    1,
    'Does joining cost anything?',
    'The waitlist is free. A paid subscription is planned, and you can decide later. Joining never starts a subscription.',
    'About pricing',
    '/pricing',
  ],
  [
    1,
    'Where should I start?',
    'Pick one task you want to do today. Give it a first action and an estimate, then compare it with the next fixed event in Today. You can add more when you’re ready.',
    'Plan a busy day',
    '/guides/plan-a-busy-day',
  ],
  [
    2,
    'Why did Today suggest a different task?',
    'A new appointment can shorten the available gap. A prerequisite, a deadline, a previous step or an optional energy check-in can also change the order. You can always choose another task.',
    'Try a sample day',
    '/method',
  ],
  [
    2,
    'What’s the difference between a start time and a due date?',
    'A start time puts work on the schedule. A due date tells Dayfern when it needs to be finished. Set both if you need a specific work period and a separate deadline.',
    'Explore Today',
    '/features/today',
  ],
  [
    2,
    'Can I keep a note after turning it into a task?',
    'Yes. Open the note in Memory, choose Turn into task and review the details. The original note keeps a link back to the work.',
    'Explore Memory',
    '/features/memory',
  ],
  [
    2,
    'How do I break a project into steps?',
    'Create a task in the project and add the smallest action you can name. Continue in order. If another task must be finished first, set it as a prerequisite.',
    'Try a checklist',
    '/features/tasks',
  ],
  [
    3,
    'What if a call interrupts a focus session?',
    'Pause the timer. Leave the unfinished step in view or capture a reminder in Memory. Come back to Focus and choose Resume. Ending a session and completing a task are separate actions.',
    'Read the return guide',
    '/guides/return-after-a-call',
  ],
  [
    3,
    'Can I shorten a routine for just one day?',
    'Yes. Choose Light or Minimal and review the steps before you start. Completing the shorter version still counts toward a linked habit. The full version stays available for next time.',
    'Try a morning routine',
    '/features/routines',
  ],
  [
    3,
    'How do habits differ from recurring tasks?',
    'Recurring work gives you an individual task for each occurrence. Habits track days towards a weekly goal. You can link an activity without booking calendar time.',
    'Explore Habits',
    '/features/habits',
  ],
  [
    3,
    'Can I reduce motion on this website?',
    'Turn on reduced motion in your device’s accessibility settings. The website respects that preference so you can explore its examples with less movement.',
    'Back to the opening',
    '/',
  ],
  [
    4,
    'Does Dayfern work offline?',
    'Tasks, scheduling, notes and the focus timer work on your device. Optional cloud AI drafts need an internet connection. This site’s examples use prepared data.',
    'See the features',
    '/features',
  ],
  [
    4,
    'Can I review an AI draft before saving?',
    'Yes. In Dayfern, check the text before you share it with a cloud service, then review the returned proposal. Dismiss it or correct it before saving. The example on this site makes no AI request.',
    'Try a sample draft',
    '/features/assistant',
  ],
  [
    4,
    'What does the signup form save?',
    'We save your email, signup time, invitation consent and a removal code in protected form. Optional answers are counted separately. We don’t collect your worksheet text.',
    'Manage the waitlist',
    '/privacy',
  ],
]
export function Answers() {
  const [query, search] = useState('')
  const [topic, choose] = useState(0)
  const find = query.trim().toLowerCase().split(/\s+/)
  const rows = answers.filter(
    ([i, q, a]) =>
      (!topic || topic === i) &&
      find.every((word) => (q + ' ' + a + ' ' + topics[i]).toLowerCase().includes(word)),
  )
  const reset = () => {
    choose(0)
    search('')
  }
  return (
    <>
      <div className="inside-top df-help-cover">
        <div className="wrap centered-intro help-head">
          <div>
            <span className="opt-label">Dayfern support</span>
            <h1>How can we help?</h1>
            <p>Look up a question, or browse one topic at a time.</p>
          </div>
          <div className="search-box" role="search" aria-label="Help articles">
            <Search />
            <input
              type="search"
              aria-label="Search help"
              placeholder="Search for a topic or question"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            {query && (
              <button onClick={() => search('')} aria-label="Clear search">
                <X size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="wrap help-body">
        <div className="help-filters" role="group" aria-label="Help topics">
          {topics.map((t, i) => (
            <button key={t} aria-pressed={topic === i} onClick={() => choose(i)}>
              {t}
            </button>
          ))}
        </div>
        <div className="questions">
          <span role="status" aria-live="polite" aria-atomic="true">
            {rows.length === 1 ? '1 answer' : rows.length + ' answers'}
          </span>
          {rows.map(([, question, answer, cta, url]) => (
            <details key={question}>
              <summary>
                {question}
                <Plus className="icon" />
              </summary>
              <p>{answer}</p>
              <a className="tool-more" href={url}>
                {cta}
                <ArrowRight size={16} />
              </a>
            </details>
          ))}
          {!rows.length && (
            <div className="empty-results">
              <h2>No matching questions</h2>
              <p>Try a shorter phrase or look through all the topics.</p>
              <button className="pill dark" onClick={reset}>
                Show all answers
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
