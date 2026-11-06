'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import './line.css'

// Quiet serif's signature: a line down the margin, inked to where you are,
// dashed after, with numbered stops and a pencil marking your place. It works in
// any style; the colour is --mark. Inking and the pencil move by transform only.

type LineProps = { progress: number; /** a few handwritten words beside the pencil; reserves a margin for them */ label?: string; children?: ReactNode }

export function Line({ progress, label, children }: LineProps) {
  const root = useRef<HTMLDivElement>(null)
  const [h, setH] = useState(0)
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(() => setH(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const p = Math.max(0, Math.min(1, progress))
  return (
    <div className={`sk-line${label ? ' sk-line--labelled' : ''}`} ref={root} style={{ '--progress': p, '--line-h': `${h}px` } as CSSProperties}>
      <div className="sk-line__rail" aria-hidden="true">
        <span className="sk-line__inked" />
        <span className="sk-line__ahead" />
      </div>
      <div className="sk-line__pencil" aria-hidden="true">
        {label && <span className="sk-line__label">{label}</span>}
        <Pencil />
      </div>
      <ol className="sk-line__items">{children}</ol>
    </div>
  )
}

Line.Item = function LineItem({ n, passed, current, children }: { n: number; passed?: boolean; current?: boolean; children?: ReactNode }) {
  return (
    <li className="sk-line__item" aria-current={current ? 'step' : undefined}>
      <span className="sk-line__stop" data-passed={passed ? '' : undefined} aria-hidden="true">
        {n}
      </span>
      <div className="sk-line__content">{children}</div>
    </li>
  )
}

function Pencil() {
  return (
    <svg className="sk-pencil" width="22" height="120" viewBox="0 0 22 120">
      <rect x="1" y="0" width="20" height="14" rx="5" fill="var(--pencil-eraser, var(--wash))" stroke="var(--line)" />
      <rect x="0" y="12" width="22" height="10" fill="var(--pencil-ferrule, #D4D4D4)" stroke="var(--line)" />
      <rect x="0" y="21" width="22" height="76" fill="var(--pencil-body, var(--ink))" stroke="var(--line)" />
      <rect x="7" y="23" width="2" height="72" fill="var(--pencil-facet, #3A3A3A)" />
      <rect x="14" y="23" width="2" height="72" fill="var(--pencil-facet, #3A3A3A)" />
      <path d="M0 96 L11 118 L22 96 Z" fill="var(--pencil-wood, #EDE4D6)" stroke="var(--line)" strokeLinejoin="round" />
      <path d="M7 110 L11 118 L15 110 Z" fill="var(--pencil-body, var(--ink))" />
    </svg>
  )
}
