import { paths } from '../paths'
import { InnerPage } from '../navigation'
import { InviteButton } from '../access'
import { ArrowRight } from 'lucide-react'
export const metadata = {
  title: 'Waitlist and planned pricing — Dayfern',
  description:
    'Join the Dayfern waitlist for free. Review the proposed subscription price before launch.',
}
export default function Pricing() {
  return (
    <InnerPage url="/pricing">
      <div className="shell price-head">
        <h1>The waitlist is free.</h1>
        <p>
          Dayfern is in development. You can decide whether to subscribe after you receive your launch
          invitation.
        </p>
      </div>
      <div className="shell pricing-grid">
        <section>
          <h2>Join now</h2>
          <p>Leave your email for one invitation when Dayfern is ready for Mac and Windows.</p>
          <p>No card, payment, or subscription required.</p>
          <InviteButton place="inside" />
        </section>
        <section>
          <h2>After launch</h2>
          <p>
            We’re considering one plan at US$34.99 a month or US$349.90 a year. These prices are
            provisional.
          </p>
          <p>
            It would include projects, scheduling, habits, focus sessions, linked notes, and Assistant.
          </p>
          <a href={paths.overview} className="text-link">
            Explore the features <ArrowRight size={17} />
          </a>
        </section>
      </div>
    </InnerPage>
  )
}
