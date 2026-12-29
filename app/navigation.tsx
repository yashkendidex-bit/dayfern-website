'use client'
import Image from 'next/image'
import { paths } from './paths'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, Menu, X, ChevronDown, ArrowRight } from 'lucide-react'
import { Waitlist, focusForm, InvitePanel, InviteButton } from './access'
import { features } from './tools'
import { signal } from './metrics'
import { worksheet } from './interests'

function Brand({ light = false }: { light?: boolean }) {
  return (
    <a href={paths.home} className="brand" aria-label="Dayfern home">
      <Image
        unoptimized
        alt="Dayfern"
        width="373"
        height="119"
        src={light ? '/brand/wordmark-white.svg' : '/brand/wordmark-ink.svg'}
        loading="eager"
      />
    </a>
  )
}
export function Header({ home = false }: { home?: boolean }) {
  const [mobile, setMobile] = useState(false)
  const [open, toggle] = useState(false)
  const head = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLButtonElement>(null)
  const close = () => {
    setMobile(false)
    toggle(false)
  }
  useEffect(() => {
    signal('visit', home ? 'hero' : 'inside')
    if (location.hash === '#waitlist') focusForm()
    const bar = head.current
    const update = () => {
      const scrolled = window.scrollY > 14
      if (bar && bar.hasAttribute('data-scrolled') !== scrolled)
        bar.toggleAttribute('data-scrolled', scrolled)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [home])
  useEffect(() => {
    if (!open && !mobile) return
    function outside(e: Event) {
      if (!head.current?.contains(e.target as Node)) close()
    }
    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      if (open) {
        toggle(false)
        trigger.current?.focus()
      } else {
        close()
        menu.current?.focus()
      }
    }
    document.addEventListener('focusin', outside)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('focusin', outside)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open, mobile])
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className={'mast' + (mobile ? ' expanded' : '')} ref={head}>
        <div className="shell header-row">
          <Brand />
          <nav aria-label="Main" id="nav" className="nav">
            <div className="menu-product">
              <button
                ref={trigger}
                aria-expanded={open}
                aria-controls="product-menu"
                onClick={() => toggle(!open)}
              >
                Features <ChevronDown size={15} />
              </button>
              <div id="product-menu" hidden={!open}>
                <a href={paths.overview} onClick={close}>
                  All features <ArrowUpRight size={18} />
                </a>
                {features.map((f) => (
                  <a href={'/features/' + f.slug} key={f.slug} onClick={close}>
                    <span>{f.name}</span>
                    <small>{f.note}</small>
                  </a>
                ))}
                <a href={paths.method} onClick={close}>
                  How planning works <ArrowRight size={16} />
                </a>
              </div>
            </div>
            <a href={paths.cases} onClick={close}>
              Use cases
            </a>
            <a href={paths.guides} onClick={close}>
              Guides
            </a>
            <a href={paths.pricing} onClick={close}>
              Pricing
            </a>
            <a href={home ? '#faq' : '/#faq'} onClick={close}>
              FAQ
            </a>
          </nav>
          <div className="top-actions">
            <InviteButton className="top-join" place="header" beforeOpen={close} />
            <button
              className="hamburger"
              ref={menu}
              aria-label={mobile ? 'Close navigation' : 'Open navigation'}
              aria-expanded={mobile}
              aria-controls="nav"
              onClick={() => {
                if (mobile) close()
                else {
                  setMobile(true)
                  requestAnimationFrame(() => trigger.current?.focus())
                }
              }}
            >
              {mobile ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <InvitePanel />
    </>
  )
}
export function Closing({ home = false, guide = false }: { home?: boolean; guide?: boolean }) {
  return (
    <section className="closing">
      <div className="shell closing-inner">
        <div>
          <h2>{guide ? 'Keep that next step in sight.' : 'Get your launch invite.'}</h2>
          <p>Dayfern is coming to Mac and Windows. Join the waitlist for an invitation.</p>
        </div>
        <Waitlist
          id={home ? 'last-join' : 'waitlist'}
          place={home ? 'closing' : guide ? 'guide' : 'inside'}
        />
      </div>
    </section>
  )
}
export function Footer() {
  return (
    <footer>
      <div className="shell">
        <div className="footer-main">
          <div>
            <Brand light />
            <p>One app to get things done.</p>
          </div>
          <nav aria-label="Product">
            <strong>Product</strong>
            <a href={paths.overview}>Overview</a>
            <a href={paths.feature('today')}>Today</a>
            <a href={paths.feature('focus')}>Focus</a>
            <a href={paths.feature('tasks')}>Tasks</a>
            <a href={paths.feature('habits')}>Habits</a>
            <a href={paths.feature('routines')}>Routines</a>
            <a href={paths.feature('memory')}>Notes</a>
            <a href={paths.feature('capture')}>Quick capture</a>
            <a href={paths.feature('assistant')}>Assistant</a>
            <a href={paths.pricing}>Pricing</a>
          </nav>
          <nav aria-label="Use cases">
            <strong>Use cases</strong>
            <a href={paths.useCase('work')}>Work</a>
            <a href={paths.useCase('study')}>Study</a>
            <a href={paths.useCase('personal')}>Personal life</a>
          </nav>
          <nav aria-label="Resources">
            <strong>Resources</strong>
            <a href={paths.method}>How suggestions work</a>
            <a href={paths.guides}>Guides</a>
            <a href={worksheet}>Return note</a>
            <a href={paths.help}>Help</a>
            <a href={paths.faq}>FAQ</a>
            <a href={paths.privacy}>Privacy</a>
          </nav>
        </div>
        <div className="footnote">
          <span>© {new Date().getFullYear()} Dayfern</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  )
}
export function InnerPage({ url, children }: { url: string; children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" className="inside">
        {children}
      </main>
      <Closing guide={url.startsWith('/guides')} />
      <Footer />
    </>
  )
}
