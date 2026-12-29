import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  CalendarDays,
  Headphones,
  ListChecks,
  FileText,
  Repeat2,
  ListOrdered,
  Keyboard,
} from 'lucide-react'
import { InnerPage } from '../navigation'
import { features } from '../tools'
import { InviteButton } from '../access'
export const metadata = {
  title: 'Features — Dayfern',
  description:
    'Explore Dayfern’s projects, daily schedule, focus timer, habit tracker, searchable notes, and optional AI assistant. Try each tool with a hands-on example.',
}
const icons = {
  tasks: ListChecks,
  today: CalendarDays,
  focus: Headphones,
  habits: Repeat2,
  routines: ListOrdered,
  capture: Keyboard,
  memory: FileText,
  assistant: Sparkles,
}
export default function Features() {
  return (
    <InnerPage url="/features">
      <div className="shell directory-head">
        <h1>What can Dayfern do?</h1>
        <p>
          Dayfern connects the work you need to do with the time, files, and notes it takes to finish it.
          Try any of the eight examples.
        </p>
      </div>
      <nav className="shell catalog" id="tools" aria-label="All features">
        {features.map((t) => {
          const Icon = icons[t.slug]
          return (
            <a key={t.slug} className={'theme-' + t.slug} href={'/features/' + t.slug}>
              <div className="feature-name">
                <Icon size={22} />
                {t.label}
                <ArrowUpRight size={22} />
              </div>
              <h2>{t.title}</h2>
              <p>{t.copy}</p>
            </a>
          )
        })}
      </nav>
      <section className="shell method-banner">
        <div>
          <h2>How does Dayfern choose what’s next?</h2>
          <p>
            See how a deadline, a shorter gap, or an optional energy check-in can change a suggestion.
          </p>
          <a href="/method" className="text-link">
            Test a suggestion <ArrowRight size={18} />
          </a>
        </div>
        <InviteButton place="inside" />
      </section>
    </InnerPage>
  )
}
