import { paths } from '../paths'
import { InnerPage } from '../navigation'
import { CaseLinks } from './directory'
import { ArrowRight } from 'lucide-react'
export const metadata = {
  title: 'Dayfern for work, study, and personal life',
  description:
    'Explore how Dayfern helps you manage projects, study for exams, and follow through on everyday routines.',
}
export default function Cases() {
  return (
    <InnerPage url="/use-cases">
      <section className="shell uses case-index">
        <h1>How will you use Dayfern?</h1>
        <p>Choose an example to explore the tools that fit your day.</p>
        <CaseLinks />
        <a className="text-link" href={paths.overview}>
          See all features <ArrowRight size={17} />
        </a>
      </section>
    </InnerPage>
  )
}
