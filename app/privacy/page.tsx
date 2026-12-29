import { InnerPage } from '../navigation'
import { Manage } from './manage'
export const metadata = {
  title: 'Waitlist privacy — Dayfern',
  description: 'How Dayfern uses waitlist information and how to leave the list.',
}
export default function Privacy() {
  return (
    <InnerPage url="/privacy">
      <article className="plain shell">
        <span className="label">Dayfern waitlist</span>
        <h1>Privacy and your email.</h1>
        <p>
          Joining gives Dayfern permission to send you an invitation when the app is ready.
          There’s no purchase or newsletter signup.
        </p>
        <h2>What we keep</h2>
        <p>
          The list stores your email address, signup time, invitation consent and a protected version of a
          random removal key. The original key stays in this browser. Repeated submissions of the same
          address don’t create additional entries.
        </p>
        <h2>What we count</h2>
        <p>
          We count daily visits, demo interactions, public link copies, form starts, errors and new signups by broad traffic
          source, screen size and form location. The website uses browser storage to limit repeat counts.
          These totals contain no email addresses. Optional survey answers are counted separately without
          identifying you.
        </p>
        <h2>What stays here</h2>
        <p>
          Text entered in a worksheet stays in the tab until you leave. Copy or print it to keep it. The
          interactive examples use sample data and never access your desktop.
        </p>
        <Manage />
      </article>
    </InnerPage>
  )
}
