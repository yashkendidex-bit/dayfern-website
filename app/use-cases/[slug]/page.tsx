import { paths } from '../../paths'
import { notFound } from 'next/navigation'
import { ChevronRight, ArrowRight } from 'lucide-react'
import { InnerPage } from '../../navigation'
import { InviteButton } from '../../access'
import { features } from '../../tools'
import { Sample } from '../../features/samples'
import { guides } from '../../guides/library'
import { uses } from '../library'
type Props = { params: Promise<{ slug: string }> }
async function getCase({ params }: Props) {
  const { slug } = await params
  return uses.find((item) => item.slug === slug) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const item = await getCase(props)
  return {
    title: 'Dayfern for ' + item.short.toLowerCase() + ' — ' + item.title,
    description: item.blurb,
  }
}
export default async function UsePage(props: Props) {
  const item = await getCase(props)
  const next = uses[(uses.indexOf(item) + 1) % uses.length]
  const guide = guides.find((g) => g.slug === item.guide)!
  return (
    <InnerPage url={'/use-cases/' + item.slug}>
      <div className={'case-hero for-' + item.slug}>
        <div className="shell">
          <div className="intro-copy">
            <nav className="crumbs" aria-label="Breadcrumb">
              <a href={paths.cases}>Use cases</a>
              <ChevronRight />
              <span aria-current="page">{item.short}</span>
            </nav>
            <h1>{item.title}</h1>
            <p>{item.blurb}</p>
            <div className="intro-actions">
              <InviteButton place="inside" />
              <a href="#example" className="text-link">
                Try an example <ArrowRight size={17} />
              </a>
            </div>
          </div>
          <div className={'portrait portrait-' + item.slug} aria-hidden="true" />
        </div>
      </div>
      <section className="shell case-details" id="example">
        <div className={'case-demo opt-feature-' + item.topic}>
          <span className="opt-label">Interactive example</span>
          <h2>{item.example}</h2>
          <div className="sample-holder">
            <Sample tool={item.topic} />
          </div>
        </div>
        <div>
          {item.ideas.map(([tool, title, copy]) => (
            <div className="case-idea" key={tool}>
              <h3>{title}</h3>
              <p>{copy}</p>
              <a className="text-link" href={'/features/' + tool}>
                Explore {features.find((t) => t.slug === tool)?.name} <ArrowRight size={16} />
              </a>
            </div>
          ))}
        </div>
      </section>
      <nav className="related wrap" aria-label="Keep exploring">
        <a href={'/guides/' + guide.slug}>
          <small>Free worksheet</small>
          {guide.name}
          <ArrowRight />
        </a>
        <a href={'/use-cases/' + next.slug}>
          <small>Next use case</small>
          {next.short}
          <ArrowRight />
        </a>
      </nav>
    </InnerPage>
  )
}
