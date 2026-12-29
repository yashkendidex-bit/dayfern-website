import { devices, events, placements, sources } from './interests'

export type Placement = (typeof placements)[number]
type Source = (typeof sources)[number]

function channel(): Source {
  const campaign = new URLSearchParams(location.search).get('utm_source')?.toLowerCase()
  if (campaign === 'referral') return 'referral'
  const referring = document.referrer ? new URL(document.referrer).hostname : ''
  const key = campaign || referring
  if (!key || key === location.hostname) return 'direct'
  if (/reddit|twitter|instagram|linkedin|facebook|tiktok|threads|youtube|^x$|^x\.com$|^t\.co$/.test(key))
    return 'social'
  if (/google|bing|duckduckgo|yahoo|search/.test(key)) return 'search'
  if (/email|newsletter/.test(key)) return 'email'
  return campaign ? 'other' : 'referral'
}

export function tags(placement: Placement) {
  if (navigator.doNotTrack === '1') return undefined
  const device: (typeof devices)[number] = matchMedia('(max-width: 700px)').matches ? 'phone' : 'desktop'
  const date = new Date().toISOString().slice(0, 10)
  let source: Source = 'direct'
  try {
    const [day, stored] = (localStorage.getItem('dayfern:source') || '').split('/')
    source = (day === date ? sources.find((s) => s === stored) : null) ?? channel()
    localStorage.setItem('dayfern:source', date + '/' + source)
  } catch {
    /* Storage is optional. */
  }
  return { source, device, placement }
}
export function signal(event: (typeof events)[number], placement: Placement) {
  if (navigator.doNotTrack === '1') return
  try {
    const key = 'dayfern:' + event
    const today = new Date().toISOString().slice(0, 10)
    if (event !== 'save_error' && localStorage.getItem(key) === today) return
    localStorage.setItem(key, today)
  } catch {
    /* Count the current page only. */
  }
  void fetch('/api/interest', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ event, tags: tags(placement) }),
    keepalive: true,
  }).catch(() => {})
}
