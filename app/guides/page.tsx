import Image from 'next/image'
import { paths } from '../paths'
import { ArrowRight } from 'lucide-react'
import { InnerPage } from '../navigation'
import { guides } from './library'
import { GuideArt } from './art'
export const metadata = {
  title: 'Guides for everyday planning — Dayfern',
  description:
    'Practical ways to plan a crowded day, return after interruptions, sort a brain dump or shorten a routine.',
}
export default function Guides() {
  return (
    <InnerPage url={paths.guides}>
      <div className="inside-top df-guide-cover">
        <div className="wrap article-intro">
          <div>
            <span className="opt-label">The guide library</span>
            <h1>Guides for real days.</h1>
            <p>
              Four practical guides for starting, switching and finding your place again. Each comes with
              a worksheet to make your own.
            </p>
          </div>
          <div className="opt-library-art">
            <Image unoptimized alt="" src="/images/twilight.webp" width="1816" height="866" />
          </div>
        </div>
      </div>
      <nav className="wrap guide-index" aria-label="Practical guides">
        {guides.map((g) => (
          <a key={g.slug} href={paths.guide(g.slug)}>
            <GuideArt art={g.art} />
            <div>
              <small>{g.topic}</small>
              <h2>{g.name}</h2>
              <p>{g.intro}</p>
            </div>
            <span>
              <ArrowRight />
            </span>
          </a>
        ))}
      </nav>
    </InnerPage>
  )
}
