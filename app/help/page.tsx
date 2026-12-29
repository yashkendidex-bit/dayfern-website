import { InnerPage } from '../navigation'
import { Answers } from './answers'

export const metadata = {
  title: 'Help center — Dayfern',
  description:
    'Find answers about planning, focus sessions, habits, offline use, cloud drafts and the waitlist.',
}
export default function Help() {
  return (
    <InnerPage url="/help">
      <Answers />
    </InnerPage>
  )
}
