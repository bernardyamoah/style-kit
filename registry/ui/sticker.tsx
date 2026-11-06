'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import './sticker.css'

// Desk's signature: a sticky note in one of the six colours, a little tilted,
// with a handwritten line. It drops in once on the desk's drop spring.

type Colour = 'sun' | 'tomato' | 'mint' | 'sky' | 'grape' | 'bubble'

export function Sticker({ colour = 'sun', eyebrow, tilt = -3, children }: { colour?: Colour; eyebrow?: string; tilt?: number; children?: ReactNode }) {
  const [shown, setShown] = useState(false)
  const el = useRef<HTMLElement>(null)
  // flush the entering styles, then show, so it drops in
  useEffect(() => {
    el.current?.getBoundingClientRect()
    setShown(true)
  }, [])
  return (
    <aside ref={el} className="sk-sticker grid gap-2.5 w-[220px] p-[18px] bg-(--sticker-bg) text-[#1e1712] border-2 border-[#1e1712] rounded-sticker shadow-rest" data-state={shown ? 'shown' : 'entering'} style={{ '--sticker-bg': `var(--${colour})`, '--tilt': `${tilt}deg` } as CSSProperties}>
      {eyebrow && <span className="[font:800_11px/1_var(--f-body)] tracking-[1px] uppercase">{eyebrow}</span>}
      <p className="m-0 [font:700_24px/1.05_var(--f-hand)]">{children}</p>
    </aside>
  )
}
