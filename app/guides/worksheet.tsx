'use client'
import { Check, Copy, Printer } from 'lucide-react'
import { useState, useRef } from 'react'

export function Worksheet({ title, lines }: { title: string; lines: string[] }) {
  const [note, edit] = useState(lines.join('\n\n'))
  const [result, set] = useState('')
  const area = useRef<HTMLTextAreaElement>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(area.current!.value)
      set('Copied')
    } catch {
      area.current!.focus()
      area.current!.select()
      set('Use your keyboard to copy the selected text.')
    }
  }
  return (
    <aside className="template" id="worksheet" aria-labelledby="worksheet-title" tabIndex={-1}>
      <h2 id="worksheet-title">{title}</h2>
      <p>Fill this in here or copy it into your notes. Edits stay in this tab until you leave.</p>
      <textarea
        aria-label={title}
        ref={area}
        rows={lines.length * 2}
        value={note}
        onChange={(event) => {
          edit(event.target.value)
          set('')
        }}
      />
      <pre className="print-note">{note}</pre>
      <div>
        <button className="pill dark" onClick={copy}>
          {result === 'Copied' ? <Check size={16} /> : <Copy size={16} />}Copy note
        </button>
        <button className="quiet-btn" onClick={() => window.print()}>
          <Printer size={16} />
          Print guide
        </button>
      </div>
      <span role="status">{result}</span>
      <a href="#waitlist" className="worksheet-join">
        Get your Dayfern launch invitation →
      </a>
    </aside>
  )
}
