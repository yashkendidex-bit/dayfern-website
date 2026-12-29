import { paths } from '../../paths'
import { notFound } from 'next/navigation'
import { ArrowDown, ArrowRight, ChevronRight } from 'lucide-react'
import { InnerPage } from '../../navigation'
import { features } from '../../tools'
import { guides } from '../../guides/library'
import { details } from '../details'
import { InviteButton } from '../../access'
import { Sample } from '../samples'

type Props = { params: Promise<{ slug: string }> }
async function getTool({ params }: Props) {
  const { slug } = await params
  const tool = features.find((t) => t.slug === slug)
  if (!tool) notFound()
  return tool
}
export async function generateMetadata(props: Props) {
  const t = await getTool(props)
  return {
    title: t.name + ' — ' + details[t.slug].title.slice(0, -1) + ' | Dayfern',
    description: details[t.slug].intro,
  }
}
export default async function Feature(props: Props) {
  const t = await getTool(props)
  const d = details[t.slug]

  const guide = guides.find((g) => g.slug === d.guide)!
  const next = features.find((n) => n.slug === d.next)!
  return (
    <InnerPage url={paths.feature(t.slug)}>
      <div className={'inside-top df-feature-cover opt-feature-' + t.slug}>
        <div className="wrap tool-hero">
          <div className="intro-copy">
            <nav className="crumbs" aria-label="Breadcrumb">
              <a href={paths.overview}>Features</a>
              <ChevronRight />
              <span aria-current="page">{t.name}</span>
            </nav>
            <h1>{d.title}</h1>
            <p>{d.intro}</p>
            <div className="intro-actions">
              <InviteButton place="inside" />
              <a className="text-link" href="#walkthrough">
                How it works <ArrowDown size={18} />
              </a>
            </div>
          </div>
          <div className="tool-stage">
            <div className="sample-holder">
              <Sample tool={t.slug} />
            </div>
            <p className="sample-hint">
              <strong>Interactive example. </strong>
              {d.hint}
            </p>
          </div>
        </div>
      </div>
      <section id="walkthrough" className="wrap reading-block">
        <span className="opt-label">Inside {t.name}</span>
        <h2>{d.heading}</h2>
        <ol className="explain">
          {d.stops.map(([name, body], i) => (
            <li id={t.slug === 'tasks' && i === 1 ? 'habits' : undefined} key={name}>
              <span>0{i + 1}</span>
              <h3>{name}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
        <a className="tool-more" id="demo-link" href={paths.overview + '#tools'}>
          Explore all features <ArrowRight size={17} />
        </a>
      </section>
      <nav className="related wrap" aria-label="Keep exploring">
        <a href={paths.guide(guide.slug)}>
          <small>Read the guide</small>
          {guide.name} <ArrowRight />
        </a>
        <a href={paths.feature(next.slug)}>
          <small>Next feature</small>
          {next.name} <ArrowRight />
        </a>
      </nav>
    </InnerPage>
  )
}
