'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import './segmented.css'

// Two to four choices, one on. The active look is a second copy of the options,
// clipped to the chosen one, so the labels never crossfade (Emil Kowalski's tab
// recipe). Arrow-key changes don't animate: they happen many times in a row.

const LIST = 'sk-segmented__list flex gap-0.5 [grid-area:1/1]'
const OPTION = 'font-segmented border-0 px-4 py-2 rounded-segmented cursor-pointer'
const OFF = 'bg-transparent text-ink-soft'
// the active copy: same options, active look, clipped to the chosen one
const ON = 'bg-segmented-indicator text-segmented-indicator-fg [outline:var(--segmented-indicator-border)] -outline-offset-1'

type Option = { value: string; label: string }
type Props = { options: Option[]; value: string; onChange: (value: string) => void; label: string }

export function Segmented({ options, value, onChange, label }: Props) {
  const list = useRef<HTMLDivElement>(null)
  const [clip, setClip] = useState('inset(0 100% 0 0)')
  const [instant, setInstant] = useState(true)

  useLayoutEffect(() => {
    const root = list.current
    if (!root) return
    const measure = () => {
      const el = root.querySelector<HTMLElement>(`[data-value="${CSS.escape(value)}"]`)
      if (!el) return
      // measured against the list itself, which is what the clip applies to
      const box = root.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      setClip(`inset(0 ${box.right - r.right}px 0 ${r.left - box.left}px round var(--segmented-radius))`)
    }
    measure()
    // again when the labels change width: a webfont arriving, or a resize
    const ro = new ResizeObserver(measure)
    root.querySelectorAll('button').forEach((b) => ro.observe(b))
    return () => ro.disconnect()
  }, [value, options])

  // the first placement never animates; after that, only pointer changes do
  useLayoutEffect(() => {
    const t = requestAnimationFrame(() => setInstant(false))
    return () => cancelAnimationFrame(t)
  }, [])

  const choose = (v: string, fromKeyboard: boolean) => {
    setInstant(fromKeyboard)
    onChange(v)
  }

  const onKey = (e: KeyboardEvent) => {
    const i = options.findIndex((o) => o.value === value)
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = options[(i + step + options.length) % options.length]
    choose(next.value, true)
    list.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(next.value)}"]`)?.focus()
  }

  const row = (active: boolean) =>
    options.map((o) => (
      <button
        key={o.value}
        type="button"
        role={active ? undefined : 'radio'}
        aria-checked={active ? undefined : o.value === value}
        tabIndex={active ? -1 : o.value === value ? 0 : -1}
        data-value={active ? undefined : o.value}
        className={active ? `${OPTION} ${ON}` : `${OPTION} ${OFF}`}
        onClick={active ? undefined : () => choose(o.value, false)}
      >
        {o.label}
      </button>
    ))

  return (
    <div className="sk-segmented relative inline-grid p-[3px] bg-segmented-track border-segmented rounded-segmented shadow-segmented" role="radiogroup" aria-label={label} onKeyDown={onKey}>
      <div className={LIST} ref={list}>
        {row(false)}
      </div>
      <div className={`${LIST} sk-segmented__active pointer-events-none`} aria-hidden="true" style={{ clipPath: clip }} data-instant={instant ? '' : undefined}>
        {row(true)}
      </div>
    </div>
  )
}
