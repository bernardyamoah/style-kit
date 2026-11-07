'use client'

import { useEffect, useRef } from 'react'
import type { ComponentProps, PointerEvent, ReactNode } from 'react'
import { cn } from 'cn'
import './dock.css'

// A row of icons that swell under the pointer, the way the macOS dock does
// (Magic UI's Dock). It's decoration: use it on a portfolio or a landing page,
// never in an app people use all day, where targets that move as you aim at
// them get in the way. Only transforms move: each icon scales from its foot
// and slides aside so neighbours never overlap, and the tray stretches to hold
// them. No magnification on touch screens or with reduced motion.

type DockProps = ComponentProps<'nav'> & {
  /** how big the icon under the pointer gets */
  magnification?: number
  /** how far, in px, the swell reaches either side of the pointer */
  distance?: number
}

function Dock({ magnification = 1.6, distance = 120, className, children, ...props }: DockProps) {
  const root = useRef<HTMLElement>(null)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const items = () => [...(root.current?.querySelectorAll<HTMLElement>('[data-slot=dock-item]') ?? [])]
  const calm = () => typeof matchMedia !== 'undefined' && (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches)

  const swell = (x: number | null) => {
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const els = items()
      const tray = root.current?.querySelector<HTMLElement>('[data-slot=dock-tray]')
      if (!root.current || !tray || !els.length) return
      root.current.toggleAttribute('data-active', x !== null)
      // centres from layout (offsetLeft), which transforms don't move
      const scales = els.map((el) => {
        if (x === null) return 1
        const d = Math.abs(x - (el.offsetLeft + el.offsetWidth / 2))
        const t = Math.min(d / distance, 1)
        return 1 + (magnification - 1) * ((Math.cos(t * Math.PI) + 1) / 2)
      })
      const extra = els.map((el, i) => el.offsetWidth * (scales[i] - 1))
      const total = extra.reduce((a, b) => a + b, 0)
      let before = 0
      els.forEach((el, i) => {
        const shift = before + extra[i] / 2 - total / 2
        before += extra[i]
        el.style.transform = scales[i] === 1 && total === 0 ? '' : `translateX(${shift.toFixed(2)}px) scale(${scales[i].toFixed(3)})`
        // the label keeps its size: it scales back by the same amount
        const label = el.querySelector<HTMLElement>('[data-slot=dock-label]')
        if (label) label.style.scale = scales[i] === 1 ? '' : (1 / scales[i]).toFixed(3)
      })
      tray.style.transform = total ? `scaleX(${((tray.offsetWidth + total) / tray.offsetWidth).toFixed(4)})` : ''
    })
  }

  return (
    <nav
      ref={root}
      data-slot="dock"
      className={cn('sk-dock relative inline-flex items-end', className)}
      onPointerMove={(e: PointerEvent<HTMLElement>) => {
        if (e.pointerType !== 'mouse' || calm()) return
        const box = e.currentTarget.getBoundingClientRect()
        swell(e.clientX - box.left)
      }}
      onPointerLeave={() => swell(null)}
      {...props}
    >
      <div data-slot="dock-tray" aria-hidden="true" className="sk-dock__tray absolute inset-0 rounded-pill border-float bg-float-bg shadow-float" />
      <div className="relative flex items-end gap-2 px-3 py-2">{children}</div>
    </nav>
  )
}

type DockItemProps = ComponentProps<'a'> & { icon: ReactNode; label: string; active?: boolean }

/** One icon. Its label shows above it on hover and focus. */
function DockItem({ icon, label, active, className, ...props }: DockItemProps) {
  return (
    <a
      data-slot="dock-item"
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'sk-dock__item group/dock relative grid size-11 place-items-center rounded-full bg-wash text-ink no-underline [&_svg]:size-5',
        'focus-visible:[outline:var(--focus-ring)] focus-visible:outline-offset-(--focus-offset)',
        className,
      )}
      {...props}
    >
      {icon}
      <span aria-hidden="true" data-slot="dock-label" className="sk-dock__label pointer-events-none absolute bottom-full left-1/2 mb-2 rounded-md bg-ink px-2 py-1 t-small whitespace-nowrap text-paper">
        {label}
      </span>
      {active && <span aria-hidden="true" className="absolute -bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-ink" />}
    </a>
  )
}

export { Dock, DockItem }
