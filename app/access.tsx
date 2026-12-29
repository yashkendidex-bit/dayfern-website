'use client'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Check, Mail, LoaderCircle, ArrowUpRight, X, Copy } from 'lucide-react'
import { obstacles, worksheet, isLocal } from './interests'
import { signal, tags, type Placement } from './metrics'

export function focusForm(id = 'waitlist', source?: Placement) {
  const target = document.getElementById(id)
  if (!target) return
  if (source) target.dataset.entry = source
  else delete target.dataset.entry
  const field = target.querySelector<HTMLElement>('input[type=email], [data-success]')
  field?.focus({ preventScroll: true })
  const { top, bottom } = target.getBoundingClientRect()
  if (top >= 90 && bottom <= innerHeight) return
  const instant = Math.abs(top) > innerHeight || matchMedia('(prefers-reduced-motion: reduce)').matches
  if (target.closest('.hero')) window.scrollTo({ top: 0, behavior: instant ? 'instant' : 'smooth' })
  else target.scrollIntoView({ block: 'center', behavior: instant ? 'instant' : 'smooth' })
}

// Only open on an explicit request. Prefer a visible form when the visitor is already there.
function requestInvite(source: Placement) {
  if (source === 'header') {
    for (const form of document.querySelectorAll<HTMLElement>('.waitlist:not(#invite)')) {
      const box = form.getBoundingClientRect()
      if (box.top >= 82 && box.bottom < innerHeight) {
        focusForm(form.id)
        return
      }
    }
  }
  const panel = document.querySelector<HTMLDialogElement>('#join-panel')
  const form = document.getElementById('invite')
  if (!panel || !form || !panel.showModal) {
    focusForm('waitlist', source)
    return
  }
  form.dataset.entry = source
  panel.showModal()
  form.querySelector<HTMLElement>('input[type=email], [data-success]')?.focus({ preventScroll: true })
}

export function InvitePanel() {
  const panel = useRef<HTMLDialogElement>(null)
  return (
    <dialog
      ref={panel}
      id="join-panel"
      aria-labelledby="invite-heading"
      onClick={(event) => {
        if (event.target === event.currentTarget) panel.current?.close()
      }}
    >
      <div className="invite-content">
        <button
          aria-label="Close waitlist"
          className="close-invite"
          onClick={() => panel.current?.close()}
        >
          <X size={21} />
        </button>
        <h2 id="invite-heading">Your Dayfern invite</h2>
        <p>Join for free. We’ll email you when Dayfern is ready to try.</p>
        <Waitlist id="invite" place="header" />
      </div>
    </dialog>
  )
}

// Only offer sharing after a successful live response. Never include the
// invitation address, removal key or inbound campaign in the copied link.
function Share({ source }: { source: Placement }) {
  const [status, setStatus] = useState<'ready' | 'copied' | 'manual'>('ready')
  function link() {
    return location.origin + '/?utm_source=referral'
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(link())
      setStatus('copied')
      signal('copy_link', source)
    } catch {
      setStatus('manual')
    }
  }
  return status === 'manual' ? (
    <input
      value={link()}
      onFocus={(event) => event.target.select()}
      aria-label="Public Dayfern link"
      readOnly
    />
  ) : (
    <button className="text-link" onClick={copy} aria-live="polite">
      {status === 'copied' ? 'Link copied' : 'Copy link for a friend'}
      <Copy size={15} />
    </button>
  )
}

export function InviteButton({
  place,
  className,
  beforeOpen,
}: {
  place: Placement
  className?: string
  beforeOpen?: () => void
}) {
  const [joined, set] = useState(false)
  useEffect(() => {
    const complete = () => set(true)
    window.addEventListener('dayfern:joined', complete)
    return () => window.removeEventListener('dayfern:joined', complete)
  }, [])
  const Icon = joined ? Check : place === 'header' ? ArrowUpRight : ArrowRight
  return (
    <button
      className={'button ' + (className || '')}
      onClick={() => {
        beforeOpen?.()
        requestInvite(place)
      }}
    >
      {joined ? 'View signup' : 'Join the waitlist'} <Icon size={17} />
    </button>
  )
}

function Survey({ preview, source }: { preview: boolean; source: Placement }) {
  const [pending, setPending] = useState(false)
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState(false)
  async function respond(choice: string) {
    if (pending) return
    setPending(true)
    setError(false)
    try {
      const res = await fetch('/api/interest', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ event: 'answer', answer: choice }),
        signal: AbortSignal.timeout(9000),
      })
      if (!res.ok || !((await res.json()) as { ok: boolean }).ok) throw Error()
      setAnswer(choice)
    } catch {
      setError(true)
    } finally {
      setPending(false)
    }
  }
  return (
    <div className="after-join">
      {!answer ? (
        <fieldset disabled={pending}>
          <legend>
            What’s the hardest part of your day? <span>Optional · anonymous</span>
          </legend>
          <div className="answers">
            {obstacles.map((item) => (
              <button key={item} onClick={() => respond(item)}>
                {item}
              </button>
            ))}
            <button className="skip-answer" onClick={() => setAnswer('skip')}>
              Skip
            </button>
          </div>
          {error && (
            <p role="alert">Your signup is saved. We couldn’t save that answer. Try again or skip.</p>
          )}
        </fieldset>
      ) : (
        <div role="status">{answer === 'skip' ? '' : 'Thanks for sharing that.'}</div>
      )}
      <div className="extra-links">
        <a className="text-link" href={worksheet}>
          Try a free worksheet <ArrowUpRight size={17} />
        </a>
        {!preview && <Share source={source} />}
      </div>
    </div>
  )
}

export function Waitlist({ id = 'waitlist', place }: { id?: string; place: Placement }) {
  const [phase, setPhase] = useState<'ready' | 'busy' | 'success'>('ready')
  const [error, setError] = useState('')
  const [demo, setDemo] = useState(false)
  const [origin, setOrigin] = useState<Placement | null>(null)
  const ok = useRef<HTMLDivElement>(null)
  const started = useRef(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (isLocal(location.hostname)) document.getElementById(id)?.setAttribute('data-local', 'true')
    function sync(e: Event) {
      const { preview } = (e as CustomEvent<{ preview: boolean }>).detail
      setDemo(preview)
      setPhase('success')
    }
    // A draft stays in the open page, even when switching between the header and inline form.
    function mirror(event: Event) {
      if (
        input.current &&
        event.target !== input.current &&
        event.target instanceof HTMLInputElement &&
        event.target.closest('.waitlist') &&
        event.target.type === 'email'
      ) {
        input.current.value = event.target.value
        setError('')
      }
    }
    document.addEventListener('input', mirror)
    window.addEventListener('dayfern:joined', sync)
    return () => {
      document.removeEventListener('input', mirror)
      window.removeEventListener('dayfern:joined', sync)
    }
  }, [id])
  useEffect(() => {
    if (origin && ok.current && !ok.current.closest('dialog:not([open])')) {
      ok.current.focus({ preventScroll: true })
      if (ok.current.getBoundingClientRect().bottom > innerHeight) {
        ok.current.scrollIntoView({ block: 'center', behavior: 'instant' })
      }
    }
  }, [origin])
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (phase === 'busy') return
    const placement = (e.currentTarget.parentElement?.dataset.entry as Placement | undefined) ?? place
    const form = new FormData(e.currentTarget)
    const email = String(form.get('email') || '').trim()
    if (!email || !input.current?.validity.valid) {
      setError('Enter an email address like name@example.com.')
      input.current?.focus()
      return
    }
    setPhase('busy')
    setError('')
    try {
      const res = await fetch('/api/early-access', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({ email, company: form.get('company'), tags: tags(placement) }),
      })
      if (res.status === 400) {
        setError('Check the email address and try again.')
        setPhase('ready')
        return
      }
      if (!res.ok) throw Error()
      const result = (await res.json()) as { ok: boolean; preview: boolean; token: string }
      if (!result.ok) throw Error()
      try {
        const keys: string[] = JSON.parse(localStorage.getItem('dayfern:keys') || '[]')
        if (result.token) localStorage.setItem('dayfern:keys', JSON.stringify([...keys, result.token]))
      } catch {
        /* Do not turn a saved signup into a failed one. */
      }
      setOrigin(placement)
      window.dispatchEvent(new CustomEvent('dayfern:joined', { detail: { preview: result.preview } }))
    } catch {
      setPhase('ready')
      setError('We couldn’t confirm your signup. Your email is still here. Please try again.')
      signal('save_error', placement)
    }
  }
  const busy = phase === 'busy'
  return (
    <div id={id} className="waitlist">
      {phase === 'success' ? (
        <div className="thanks" data-success ref={ok} tabIndex={-1}>
          <div role="status">
            <h3>
              <Check size={23} />
              {demo ? 'Test signup saved.' : 'You’re on the waitlist.'}
            </h3>
            <p>
              {demo
                ? 'This preview won’t send an invitation.'
                : 'We’ll email you when Dayfern is ready to try.'}
            </p>
          </div>
          {origin && <Survey preview={demo} source={origin} />}
        </div>
      ) : (
        <form method="post" onSubmit={submit} noValidate aria-label="Join the Dayfern waitlist">
          <noscript>Please enable JavaScript to join the waitlist.</noscript>
          <div className="signup">
            <label htmlFor={id + '-email'}>
              <Mail size={20} aria-hidden="true" />
              <span className="visually-hidden">Email address</span>
            </label>
            <input
              id={id + '-email'}
              ref={input}
              name="email"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="send"
              type="email"
              aria-label="Email address"
              placeholder="Enter your email"
              aria-describedby={id + '-info'}
              aria-invalid={!!error}
              required
              maxLength={254}
              readOnly={busy}
              onChange={() => {
                if (error) setError('')
                if (!started.current) {
                  started.current = true
                  signal(
                    'form_start',
                    (document.getElementById(id)?.dataset.entry as Placement | undefined) ?? place,
                  )
                }
              }}
            />
            <input hidden name="company" tabIndex={-1} autoComplete="off" />
            <button className="button" type="submit" disabled={busy}>
              {busy ? (
                <>
                  Joining…
                  <LoaderCircle className="spin" size={18} />
                </>
              ) : (
                <>
                  Join the waitlist <ArrowRight size={18} strokeWidth={2} />
                </>
              )}
            </button>
          </div>
          <div id={id + '-info'}>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <p className="terms">
              <span className="offer">Free to join · One launch email · Mac &amp; Windows</span>
              <span className="test-hint">Local test only. No invite will be sent.</span>{' '}
              <a href="/privacy">Privacy</a>
            </p>
          </div>
        </form>
      )}
    </div>
  )
}
