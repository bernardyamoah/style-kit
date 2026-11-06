'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import './scribble.css'

// Handwriting over the page: a circle round a word or an underline, plus an
// optional note. It draws itself in once, with the pen ease, when it scrolls into
// view. On the desk it then boils at 8 fps; the quiet styles stay still.

type Kind = 'circle' | 'underline'

const PATHS: Record<Kind, string> = {
  circle: 'M 10 52 C 6 22, 70 4, 140 8 C 205 12, 236 30, 230 52 C 224 78, 160 94, 100 92 C 40 90, 6 78, 14 46 C 18 30, 40 18, 70 14',
  underline: 'M 4 12 C 40 4, 70 18, 110 10 S 180 4, 236 12',
}

export function Scribble({ kind = 'circle', note, children }: { kind?: Kind; note?: string; children?: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [drawn, setDrawn] = useState(false)
  const [visible, setVisible] = useState(false)
  // draws once when it comes into view; the desk boil only runs while it's on screen
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting)
      if (e.intersectionRatio >= 0.6) setDrawn(true)
    }, { threshold: [0, 0.6] })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <span className={`sk-scribble sk-scribble--${kind} relative inline-block`} ref={ref} data-drawn={drawn ? '' : undefined} data-visible={visible ? '' : undefined}>
      {children}
      <svg className="sk-scribble__mark" viewBox={kind === 'circle' ? '0 0 240 100' : '0 0 240 20'} preserveAspectRatio="none" aria-hidden="true">
        <path d={PATHS[kind]} pathLength={1} />
      </svg>
      {note && <span className="absolute left-[60%] top-full mt-1.5 t-hand text-scribble-note whitespace-nowrap">{note}</span>}
    </span>
  )
}
