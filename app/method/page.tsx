import { paths } from '../paths'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { InnerPage } from '../navigation'
import { Adapt } from './adapt'

export const metadata = {
  title: 'How Dayfern adapts — Dayfern',
  description:
    'Explore how a change in available time or energy can change the next step in a sample day.',
}
export default function Method() {
  return (
    <InnerPage url={paths.method}>
      <div className="inside-top df-method-cover">
        <div className="wrap tool-hero">
          <div className="intro-copy">
            <nav className="crumbs" aria-label="Breadcrumb">
              <a href={paths.overview}>Features</a>
              <ChevronRight />
              <span aria-current="page">How Dayfern adapts</span>
            </nav>
            <h1>How Dayfern picks a next step.</h1>
            <p>
              You have an article due at lunch and a quick reply to send. Change the time before your next
              meeting or choose how you feel. See what moves up the list.
            </p>
          </div>
          <div className="tool-stage">
            <div className="sample-holder">
              <div className="opt-console-bar" aria-hidden="true">
                <span>
                  <i />
                  Planning
                </span>
                <span>Interactive example</span>
              </div>
              <Adapt />
            </div>
            <p className="sample-hint">A simplified example. These choices stay on this page.</p>
          </div>
        </div>
      </div>
      <div className="wrap method-copy">
        <div>
          <span className="opt-label">The method</span>
          <h2>Behind a suggestion.</h2>
        </div>
        <div>
          <h3>What can you start?</h3>
          <p>
            Dayfern checks whether a task is waiting on another step. It also considers deadlines,
            priority and work already underway. A running session keeps its place.
          </p>
          <h3>How much time is open?</h3>
          <p>
            Fixed commitments and locked time limit what fits. A due date helps set priority. It doesn’t
            reserve a place on your calendar.
          </p>
          <h3>What have you told Dayfern?</h3>
          <p>
            You can skip the energy check-in. If you choose low energy, a short reply may move ahead of a
            bigger task. Time away from the keyboard doesn’t decide how you feel.
          </p>
          <h3>What can you change?</h3>
          <p>
            Try a different suggestion, adjust the estimate or choose the task yourself. Skipping an item
            for today leaves it open. Optional learning uses feedback from your workspace to refine future
            estimates.
          </p>
          <a className="tool-more" href={paths.feature('today')}>
            Explore Today <ArrowRight size={17} />
          </a>
        </div>
      </div>
    </InnerPage>
  )
}
