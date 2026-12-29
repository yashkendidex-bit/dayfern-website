import { ArrowUpRight } from 'lucide-react'
import { uses } from './library'
export function CaseLinks() {
  return (
    <nav className="case-links" aria-label="Dayfern by use case">
      {uses.map((use) => (
        <a key={use.slug} href={'/use-cases/' + use.slug}>
          <div className={'portrait portrait-' + use.slug} aria-hidden="true" />
          <div className="case-caption">
            <h3>{use.short}</h3>
            <ArrowUpRight size={26} />
          </div>
          <p>{use.blurb}</p>
        </a>
      ))}
    </nav>
  )
}
