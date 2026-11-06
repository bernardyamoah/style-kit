import { useEffect, useMemo, useRef, useState } from 'react'
import { COMPONENTS } from '@/content/components'
import { DOCS } from '@/content/docs'
import { FLAT } from '@/content/nav'
import { useCopy } from '@/lib/copy'
import { navigate } from '@/lib/router'

// ⌘K search. It opens and closes instantly: people use it far too often for it
// to animate (the frequency rule on the Motion page).

type Hit = { group: string; title: string; note: string; run: () => void }

export function Search({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const copy = useCopy()

  const all = useMemo<Hit[]>(() => {
    const lede = (href: string) => COMPONENTS.find((c) => `/components/${c.slug}` === href)?.lede ?? DOCS.find((d) => `/docs/${d.slug}` === href)?.lede ?? ''
    const pages = FLAT.map((p) => ({ group: p.group, title: p.title, note: lede(p.href).split('.')[0], run: () => navigate(p.href) }))
    const cmds = COMPONENTS.map((c) => ({ group: 'Commands', title: `npx shadcn@latest add @style-kit/${c.slug}`, note: 'Copy the command', run: () => copy(`npx shadcn@latest add @style-kit/${c.slug}`, 'Command copied') }))
    return [...pages, { group: 'Pages', title: 'Create', note: 'Pick a style and get one command', run: () => navigate('/create') }, ...cmds]
  }, [copy])

  const hits = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return all.filter((h) => h.group !== 'Commands').slice(0, 8)
    return all.filter((h) => words.every((w) => `${h.title} ${h.note} ${h.group}`.toLowerCase().includes(w))).slice(0, 10)
  }, [q, all])

  useEffect(() => {
    if (open) {
      setQ('')
      setI(0)
      // straight away: typing right after ⌘K must land in the box
      input.current?.focus()
    }
  }, [open])
  useEffect(() => setI(0), [q])

  if (!open) return null

  const run = (h?: Hit) => {
    if (!h) return
    onClose()
    h.run()
  }

  let last = ''
  return (
    <div className="search" onClick={onClose}>
      <div className="search__dialog" role="dialog" aria-modal="true" aria-label="Search" onClick={(e) => e.stopPropagation()}>
        <input
          ref={input}
          className="search__input"
          placeholder="Search docs, components, commands"
          value={q}
          onInput={(e) => setQ((e.target as HTMLInputElement).value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(hits.length - 1, x + 1)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(0, x - 1)) }
            if (e.key === 'Enter') run(hits[i])
            if (e.key === 'Escape') onClose()
          }}
          aria-activedescendant={hits[i] ? `hit-${i}` : undefined}
          role="combobox"
          aria-expanded="true"
          aria-controls="search-results"
        />
        <ul className="search__results" id="search-results" role="listbox">
          {hits.map((h, j) => {
            const head = h.group !== last ? h.group : ''
            last = h.group
            return (
              <li key={h.title + j} role="presentation">
                {head && <span className="eyebrow search__group">{head}</span>}
                <button type="button" id={`hit-${j}`} role="option" aria-selected={i === j} className="search__hit" onMouseEnter={() => setI(j)} onClick={() => run(h)}>
                  <strong>{h.title}</strong>
                  <span className="small soft">{h.note}</span>
                </button>
              </li>
            )
          })}
          {!hits.length && <li className="search__empty soft">Nothing for “{q}”.</li>}
        </ul>
        <div className="search__foot">
          <span className="eyebrow">↑↓ move · ↵ open · esc close</span>
          <span className="eyebrow">Opens instantly: used too often to animate</span>
        </div>
      </div>
    </div>
  )
}
