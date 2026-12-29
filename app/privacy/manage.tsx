'use client'
import { useEffect, useState } from 'react'

export function Manage() {
  const [keys, setKeys] = useState<string[]>([])
  const [status, setStatus] = useState<'ready' | 'confirm' | 'busy' | 'done' | 'other' | 'error'>('ready')
  useEffect(() => {
    const load = () => {
      try {
        const values = JSON.parse(localStorage.getItem('dayfern:keys') || '[]')
        if (Array.isArray(values)) setKeys(values.filter((k) => typeof k === 'string'))
      } catch {
        /* No token available. */
      }
    }
    load()
    function reset() {
      load()
      setStatus('ready')
    }
    window.addEventListener('dayfern:joined', reset)
    return () => window.removeEventListener('dayfern:joined', reset)
  }, [])
  async function remove() {
    if (status !== 'confirm') return
    setStatus('busy')
    let removed = false
    try {
      for (const token of keys) {
        const response = await fetch('/api/early-access', {
          method: 'DELETE',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ token }),
          signal: AbortSignal.timeout(10000),
        })
        if (response.ok) removed = true
        else if (response.status !== 404) throw Error()
      }
      localStorage.removeItem('dayfern:keys')
      setKeys([])
      setStatus(removed ? 'done' : 'other')
    } catch {
      setStatus('error')
    }
  }
  return (
    <div className="manage">
      <h2>Leave the waitlist</h2>
      <p>
        Use the browser where you first joined. Only the original signup creates a working removal key.
        Clearing site data removes that key from your browser.
      </p>
      {keys.length > 0 && (
        <div>
          {status === 'confirm' || status === 'busy' ? (
            <>
              <p>
                Remove all waitlist entries first created in this browser? You can sign up again later.
              </p>
              <button className="button" disabled={status === 'busy'} onClick={remove}>
                Confirm removal
              </button>
              <button
                className="quiet-btn"
                disabled={status === 'busy'}
                onClick={() => setStatus('ready')}
              >
                Cancel
              </button>
            </>
          ) : (
            <button className="button" onClick={() => setStatus('confirm')}>
              Leave the waitlist
            </button>
          )}
        </div>
      )}
      <p role="status">
        {status === 'done'
          ? 'Your original entries from this browser have been removed.'
          : status === 'error'
            ? 'We couldn’t confirm removal. Please try again.'
            : status === 'other'
              ? 'These keys didn’t match an active signup. Try the browser where you first joined.'
              : !keys.length
                ? 'No removal key found in this browser.'
                : ''}
      </p>
    </div>
  )
}
