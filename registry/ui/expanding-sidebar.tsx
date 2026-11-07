'use client'

import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { ComponentProps, FocusEvent, ReactNode } from 'react'
import { cn } from 'cn'
import './expanding-sidebar.css'

// An icon strip that widens to show its labels while the pointer is on it,
// over the page rather than pushing it (Aceternity's sidebar, made calmer).
// It waits a moment before opening, so a pointer crossing it on the way to
// something else doesn't flash it open; it opens at once when focus moves
// into it, so the keyboard gets the labels too. The pin keeps it open, and
// then it takes its full width in the layout.

type Ctx = { expanded: boolean; pinned: boolean; setPinned: (p: boolean) => void }
const ExpandContext = createContext<Ctx | null>(null)
const useExpand = () => {
  const c = useContext(ExpandContext)
  if (!c) throw new Error('ExpandingSidebar parts go inside <ExpandingSidebar>')
  return c
}

type ExpandingSidebarProps = ComponentProps<'nav'> & {
  defaultPinned?: boolean
  /** how long the pointer rests before it opens, in ms */
  delay?: number
}

function ExpandingSidebar({ defaultPinned = false, delay = 150, className, children, ...props }: ExpandingSidebarProps) {
  const [pinned, setPinned] = useState(defaultPinned)
  const [open, setOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const later = (next: boolean, ms: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(next), ms)
  }
  const expanded = pinned || open

  return (
    <ExpandContext.Provider value={{ expanded, pinned, setPinned }}>
      {/* the slot keeps the strip's width in the layout; pinned, it takes the full width */}
      <div data-slot="expanding-sidebar-slot" data-pinned={pinned || undefined} className="sk-expand relative h-full shrink-0">
        <nav
          data-slot="expanding-sidebar"
          data-expanded={expanded || undefined}
          className={cn('sk-expand__panel absolute inset-y-0 left-0 z-20 flex flex-col gap-1 overflow-hidden border-r border-line bg-surface p-2', className)}
          onPointerEnter={() => later(true, delay)}
          onPointerLeave={() => later(false, 120)}
          onFocus={() => {
            clearTimeout(timer.current)
            setOpen(true)
          }}
          onBlur={(e: FocusEvent<HTMLElement>) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && open && !pinned) {
              setOpen(false)
              ;(document.activeElement as HTMLElement | null)?.blur()
            }
          }}
          {...props}
        >
          {children}
        </nav>
      </div>
    </ExpandContext.Provider>
  )
}

type ExpandingSidebarItemProps = ComponentProps<'a'> & { icon: ReactNode; label: string; active?: boolean }

/** A link: the icon always shows, the label while it's open. */
function ExpandingSidebarItem({ icon, label, active, className, ...props }: ExpandingSidebarItemProps) {
  const { expanded } = useExpand()
  return (
    <a
      data-slot="expanding-sidebar-item"
      aria-current={active ? 'page' : undefined}
      // closed, the label is hidden, so the link carries its name
      aria-label={expanded ? undefined : label}
      className={cn(
        'font-item flex h-10 shrink-0 items-center gap-3 rounded-control px-2.5 text-ink-soft no-underline whitespace-nowrap transition-[background-color,color,transform] duration-(--dur-fast) active:scale-[0.97] [&_svg]:size-5 [&_svg]:shrink-0',
        'hover:bg-wash hover:text-ink aria-[current=page]:bg-wash aria-[current=page]:text-ink',
        'focus-visible:[outline:var(--focus-ring)] focus-visible:-outline-offset-2',
        className,
      )}
      {...props}
    >
      {icon}
      <span className="sk-expand__label" aria-hidden={!expanded}>
        {label}
      </span>
    </a>
  )
}

/** Keeps it open, taking its full width in the layout. */
function ExpandingSidebarPin({ className, ...props }: ComponentProps<'button'>) {
  const { pinned, setPinned } = useExpand()
  return (
    <button
      type="button"
      data-slot="expanding-sidebar-pin"
      aria-pressed={pinned}
      aria-label={pinned ? 'Unpin the sidebar' : 'Keep the sidebar open'}
      className={cn(
        'mt-auto grid size-10 shrink-0 place-items-center rounded-control border-0 bg-transparent text-ink-soft cursor-pointer transition-[background-color,color,transform] duration-(--dur-fast) active:scale-[0.96] hover:bg-wash hover:text-ink aria-pressed:text-ink [&_svg]:size-4',
        'focus-visible:[outline:var(--focus-ring)] focus-visible:-outline-offset-2',
        className,
      )}
      onClick={() => setPinned(!pinned)}
      {...props}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 17v5M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.8a2 2 0 0 0-1.1-1.7l-1.8-.9a2 2 0 0 1-1.1-1.8V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
      </svg>
    </button>
  )
}

export { ExpandingSidebar, ExpandingSidebarItem, ExpandingSidebarPin }
