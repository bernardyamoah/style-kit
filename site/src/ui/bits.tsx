import { useState } from 'react'
import type { ReactNode } from 'react'
import { useCopy } from '@/lib/copy'
import { usePrefs } from '@/lib/prefs'
import type { StyleName } from '@/lib/prefs'

// Small pieces the docs pages share.

/** Renders children in a style (and the current mode), however the chrome is styled. */
export function Scope({
  style,
  mode,
  className = '',
  as: Tag = 'div',
  children,
}: {
  style: StyleName
  mode?: string
  className?: string
  /** A band that is a section of the page should say so, for the outline. */
  as?: 'div' | 'section'
  children?: ReactNode
}) {
  const prefs = usePrefs()
  return (
    <Tag className={`scope sk-page ${className}`} data-style={style} data-mode={mode ?? prefs.mode}>
      {children}
    </Tag>
  )
}

export function Code({ tabs, copyLabel = 'Copied' }: { tabs: [string, string][]; copyLabel?: string }) {
  const [i, setI] = useState(0)
  const copy = useCopy()
  return (
    <div className="code">
      <div className="code__head">
        <div className="code__tabs" role="tablist">
          {tabs.map(([t], j) => (
            <button key={t} type="button" role="tab" aria-selected={i === j} className="code__tab" onClick={() => setI(j)}>
              {t}
            </button>
          ))}
        </div>
        <button type="button" className="icon-btn" aria-label="Copy" onClick={() => copy(tabs[i][1], copyLabel)}>
          <CopyIcon />
        </button>
      </div>
      <pre className="code__body" tabIndex={0}>
        <code>{highlight(tabs[i][1], tabs[i][0])}</code>
      </pre>
    </div>
  )
}

// A small highlighter: comments, strings, keywords and JSX/HTML tags. Enough to
// read code at a glance; not a parser.
const KEYWORDS = /^(import|from|export|default|function|const|let|return|type|if|else|new|as|await|async|=>)$/
const TOKEN = /((?<!:)\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|`[^`]*`|'[^'\n]*'|"[^"\n]*"|<\/?[A-Za-z][\w.-]*|\b[A-Za-z_]\w*\b|=>)/g

export function highlight(code: string, label: string) {
  const shell = /terminal|command|claude|^(pnpm|npm|yarn|bun)$/i.test(label)
  const css = label.endsWith('.css')
  const out: ReactNode[] = []
  let last = 0
  // shell: comments, strings, and the command at the start of each line
  const re = shell ? /(#[^\n]*|'[^'\n]*'|"[^"\n]*"|^[\w./-]+|(?<=\n)[\w./-]+)/g : TOKEN
  for (const m of code.matchAll(re)) {
    const t = m[0]
    const at = m.index ?? 0
    if (at > last) out.push(code.slice(last, at))
    last = at + t.length
    let cls = ''
    if (t.startsWith('//') || t.startsWith('/*') || (t.startsWith('#') && (shell || label.endsWith('.md')))) cls = 'tok-comment'
    else if (/^['"`]/.test(t)) cls = 'tok-string'
    else if (t.startsWith('<') && !shell && !css) cls = 'tok-tag'
    else if (!shell && !css && KEYWORDS.test(t)) cls = 'tok-key'
    else if (shell) cls = 'tok-key'
    out.push(cls ? <span key={at} className={cls}>{t}</span> : t)
  }
  if (last < code.length) out.push(code.slice(last))
  return out
}

export function Table({ head, rows, first = 'mono' }: { head: string[]; rows: ReactNode[][]; first?: 'mono' | 'text' }) {
  return (
    <div className="table" role="table">
      <div className="table__row table__head" role="row">
        {head.map((h) => (
          <span key={h} role="columnheader">{h}</span>
        ))}
      </div>
      {rows.map((r, i) => (
        <div key={i} className="table__row" role="row">
          {r.map((c, j) => (
            <span key={j} role="cell" className={j === 0 && first === 'mono' ? 'mono' : 'soft'}>
              {c}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list">
      {items.map((t, i) => (
        <li key={i}>{t}</li>
      ))}
    </ul>
  )
}

export type Step = { title: string; text?: ReactNode; body?: ReactNode }

/** Numbered steps on a rail, like shadcn's installation pages. */
export function Steps({ items }: { items: Step[] }) {
  return (
    <ol className="steps">
      {items.map((st) => (
        <li key={st.title} className="steps__item">
          <h3 className="steps__title">{st.title}</h3>
          {st.text && <p className="p soft">{st.text}</p>}
          {st.body}
        </li>
      ))}
    </ol>
  )
}

export function DoDont({ dos, donts }: { dos: string[]; donts: string[] }) {
  return (
    <div className="dodont">
      <div className="panel">
        <strong className="dodont__head"><span className="ok">✓</span> Do</strong>
        <List items={dos} />
      </div>
      <div className="panel">
        <strong className="dodont__head"><span className="soft">✕</span> Don’t</strong>
        <List items={donts} />
      </div>
    </div>
  )
}

export function Section({ id, title, lede, children }: { id: string; title: string; lede?: ReactNode; children?: ReactNode }) {
  return (
    <section className="section" id={id}>
      <h2 className="h2">{title}</h2>
      {lede && <p className="p soft">{lede}</p>}
      {children}
    </section>
  )
}

export const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

export function Icon({ d, size = 16 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

export const ICONS = {
  search: 'M21 21l-4.3-4.3M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14z',
  sun: 'M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  auto: 'M12 3a9 9 0 1 0 0 18V3z M12 3a9 9 0 0 1 0 18',
  menu: 'M4 6h16M4 12h16M4 18h16',
  panel: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 3v18',
  github: 'M9 19c-5 1.5-5-2.5-7-3m14 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3.1-.4 6.4-1.5 6.4-7a5.4 5.4 0 0 0-1.5-3.8 5.1 5.1 0 0 0-.1-3.8s-1.2-.4-3.9 1.5a13.4 13.4 0 0 0-7 0C6.3 1.6 5.1 2 5.1 2a5.1 5.1 0 0 0-.1 3.8A5.4 5.4 0 0 0 3.5 9.6c0 5.4 3.3 6.6 6.4 7a3.4 3.4 0 0 0-.9 2.6V22',
  sparkles: 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  pen: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
}
