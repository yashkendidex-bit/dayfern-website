import { paths } from '../../paths'
import { notFound } from 'next/navigation'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { InnerPage } from '../../navigation'
import { features } from '../../tools'
import { guides } from '../library'
import { GuideArt } from '../art'
import { Worksheet } from '../worksheet'
type Props = { params: Promise<{ slug: string }> }
async function getGuide({ params }: Props) {
  const { slug } = await params
  const g = guides.find((g) => g.slug === slug)
  if (!g) notFound()
  return g
}
export async function generateMetadata(props: Props) {
  const g = await getGuide(props)
  return { title: g.name + ' — Dayfern guides', description: g.intro }
}
export default async function Guide(props: Props) {
  const g = await getGuide(props)
  const next = guides[(guides.indexOf(g) + 1) % guides.length]
  const tool = features.find((t) => t.slug === g.tool)!
  return (
    <InnerPage url={paths.guide(g.slug)}>
      <article>
        <div className="inside-top df-guide-cover">
          <div className="wrap article-intro">
            <div>
              <nav className="crumbs" aria-label="Breadcrumb">
                <a href={paths.guides}>Guides</a>
                <ChevronRight />
                <span aria-current="page">{g.topic}</span>
              </nav>
              <h1>{g.name}</h1>
              <p>{g.intro}</p>
              <a className="tool-more df-worksheet-link" href="#worksheet">
                Go to worksheet <ArrowRight size={17} aria-hidden="true" />
              </a>
            </div>
            <div className="opt-guide-art">
              <GuideArt art={g.art} />
            </div>
          </div>
        </div>
        <div className="wrap guide-text">
          <div>
            {g.steps.map(([name, body], i) => (
              <section key={name}>
                <span>{i + 1}</span>
                <h2>{name}</h2>
                <p>{body}</p>
              </section>
            ))}
          </div>
          <Worksheet title={g.templateTitle} lines={g.template} />
        </div>
      </article>
      <nav className="related wrap" aria-label="Keep exploring">
        <a href={paths.feature(tool.slug)}>
          <small>Try the example</small>Explore {tool.name} <ArrowRight />
        </a>
        <a href={paths.guide(next.slug)}>
          <small>Next guide</small>
          {next.name} <ArrowRight />
        </a>
      </nav>
    </InnerPage>
  )
}
