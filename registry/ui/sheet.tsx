'use client'

import { cloneElement, createContext, isValidElement, useCallback, useContext, useEffect, useId, useRef, useState } from 'react'
import type { ComponentProps, MouseEvent, PointerEvent as ReactPointerEvent, ReactElement, ReactNode } from 'react'
import { cn } from 'cn'
import './sheet.css'

// shadcn's Sheet, in the style's tokens. side="right" (the default), "left" and
// "top" slide in from that edge. side="bottom" is style-kit's: a bottom sheet on
// phones you can flick away, a centred dialog from 640px up. Motion after Emil
// Kowalski: in on the drawer curve (500 ms), out fast (200 ms), dismissed by a
// flick (velocity over 0.11 px/ms) rather than a distance, damped past the top.

type Side = 'top' | 'right' | 'bottom' | 'left'
type Ctx = { open: boolean; setOpen: (open: boolean) => void; titleId: string; descriptionId: string; described: boolean; setDescribed: (d: boolean) => void }

const SheetContext = createContext<Ctx | null>(null)

function useSheet() {
  const ctx = useContext(SheetContext)
  if (!ctx) throw new Error('Sheet parts go inside <Sheet>')
  return ctx
}

const EXIT_MS = 200

function Sheet({ open: openProp, defaultOpen = false, onOpenChange, children }: { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; children?: ReactNode }) {
  const [inner, setInner] = useState(defaultOpen)
  const [described, setDescribed] = useState(false)
  const open = openProp ?? inner
  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInner(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange],
  )
  const titleId = useId()
  const descriptionId = useId()
  return <SheetContext.Provider value={{ open, setOpen, titleId, descriptionId, described, setDescribed }}>{children}</SheetContext.Provider>
}

type SlotProps = ComponentProps<'button'> & { render?: ReactElement; asChild?: boolean }

/** A button, or the element passed as render (Base UI) or as the child (asChild, Radix). */
function Slot({ render, asChild = false, children, onClick, className, ...props }: SlotProps) {
  const target = render ?? (asChild && isValidElement(children) ? children : null)
  if (isValidElement(target)) {
    const t = target as ReactElement<{ className?: string; children?: ReactNode; onClick?: (e: MouseEvent<HTMLButtonElement>) => void }>
    return cloneElement(t, {
      ...props,
      className: cn(className, t.props.className),
      onClick: (e: MouseEvent<HTMLButtonElement>) => {
        t.props.onClick?.(e)
        onClick?.(e)
      },
      children: render ? children : t.props.children,
    } as object)
  }
  return (
    <button type="button" className={className} onClick={onClick} {...props}>
      {children}
    </button>
  )
}

function SheetTrigger({ onClick, ...props }: SlotProps) {
  const { open, setOpen } = useSheet()
  return (
    <Slot
      data-slot="sheet-trigger"
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) setOpen(true)
      }}
      {...props}
    />
  )
}

function SheetClose({ onClick, ...props }: SlotProps) {
  const { setOpen } = useSheet()
  return (
    <Slot
      data-slot="sheet-close"
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) setOpen(false)
      }}
      {...props}
    />
  )
}

function SheetContent({ className, children, side = 'right', showCloseButton = true, ...props }: ComponentProps<'div'> & { side?: Side; showCloseButton?: boolean }) {
  const { open, setOpen, titleId, descriptionId, described } = useSheet()
  const [mounted, setMounted] = useState(open)
  const [shown, setShown] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLElement | null>(null)
  const drag = useRef<{ y: number; t: number; dy: number } | null>(null)

  useEffect(() => {
    if (open) {
      back.current = document.activeElement as HTMLElement
      setMounted(true)
      return
    }
    setShown(false)
    const t = setTimeout(() => setMounted(false), EXIT_MS)
    return () => clearTimeout(t)
  }, [open])

  // once it's in the DOM in the closed position, flush styles and open, so the
  // entrance transitions (no requestAnimationFrame: it stalls in hidden tabs)
  useEffect(() => {
    if (!mounted || !open) return
    panel.current?.getBoundingClientRect()
    setShown(true)
  }, [mounted, open])

  useEffect(() => {
    if (!mounted) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')
        if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
      back.current?.focus?.()
    }
  }, [mounted, setOpen])

  if (!mounted) return null

  // only the bottom sheet on a phone is dragged
  const draggable = () => side === 'bottom' && window.matchMedia('(max-width: 639px)').matches

  const onDown = (e: ReactPointerEvent) => {
    if (!draggable() || (e.target as HTMLElement).closest('button, a, input, select, textarea')) return
    panel.current?.setPointerCapture(e.pointerId)
    drag.current = { y: e.clientY, t: performance.now(), dy: 0 }
    panel.current?.setAttribute('data-dragging', '')
  }
  const onMove = (e: ReactPointerEvent) => {
    const d = drag.current
    if (!d || !panel.current) return
    const raw = e.clientY - d.y
    // past the top it resists more the further you pull
    d.dy = raw < 0 ? -Math.sqrt(-raw) * 2 : raw
    panel.current.style.transform = `translateY(${d.dy}px)`
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    if (!d || !panel.current) return
    panel.current.removeAttribute('data-dragging')
    panel.current.style.transform = ''
    const velocity = d.dy / (performance.now() - d.t)
    if (velocity > 0.11 || d.dy > panel.current.offsetHeight * 0.4) setOpen(false)
  }

  return (
    <div className="sk-sheet fixed inset-0 z-50 grid" data-state={shown ? 'open' : 'closed'}>
      <div data-slot="sheet-overlay" className="sk-sheet__backdrop absolute inset-0 bg-[color-mix(in_oklab,var(--ink),transparent_80%)] backdrop-blur-[6px]" onClick={() => setOpen(false)} />
      <div
        ref={panel}
        data-slot="sheet-content"
        data-side={side}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={described ? descriptionId : undefined}
        tabIndex={-1}
        className={cn('sk-sheet__panel relative flex flex-col gap-4 overflow-auto bg-surface text-ink border-sheet shadow-sheet-panel outline-none', className)}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        {...props}
      >
        {side === 'bottom' && <div className="sk-sheet__handle mx-auto h-1 w-9 shrink-0 rounded-sm bg-line" aria-hidden="true" />}
        {children}
        {showCloseButton && (
          <button
            type="button"
            data-slot="sheet-close"
            className="absolute top-3.5 right-3.5 grid size-8 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-ink-soft hover:bg-wash focus-visible:[outline:var(--focus-ring)]"
            onClick={() => setOpen(false)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
            <span className="sr-only">Close</span>
          </button>
        )}
      </div>
    </div>
  )
}

function SheetHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="sheet-header" className={cn('flex flex-col gap-1.5 pr-8', className)} {...props} />
}

function SheetFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="sheet-footer" className={cn('mt-auto flex flex-col gap-2', className)} {...props} />
}

function SheetTitle({ className, ...props }: ComponentProps<'h2'>) {
  const { titleId } = useSheet()
  return <h2 id={titleId} data-slot="sheet-title" className={cn('m-0 t-h2', className)} {...props} />
}

function SheetDescription({ className, ...props }: ComponentProps<'p'>) {
  const { descriptionId, setDescribed } = useSheet()
  useEffect(() => {
    setDescribed(true)
    return () => setDescribed(false)
  }, [setDescribed])
  return <p id={descriptionId} data-slot="sheet-description" className={cn('m-0 t-small text-ink-soft', className)} {...props} />
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription }
