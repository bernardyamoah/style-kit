'use client'

import { createContext, useContext, useEffect, useId, useRef, useState } from 'react'
import type { ComponentProps, FocusEvent, KeyboardEvent, ReactNode } from 'react'
import { cn } from 'cn'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import './nav-rail.css'

// An icon rail that picks a section, and a panel that lists the section's
// pages. panel="pinned" keeps the panel beside the rail (mail, chat, Discord);
// panel="hover" keeps only the rail and opens the panel over the page while
// the pointer or focus is on it, or when an item is clicked (Untitled UI's
// Slim). Arrow keys move between sections without animating: they happen many
// times in a row.

type Mode = 'pinned' | 'hover'
type Ctx = {
  value: string
  select: (value: string, from: 'pointer' | 'keyboard') => void
  mode: Mode
  open: boolean
  setOpen: (open: boolean) => void
  instant: boolean
  id: string
}

const RailContext = createContext<Ctx | null>(null)
const useRail = () => {
  const c = useContext(RailContext)
  if (!c) throw new Error('NavRail parts go inside <NavRail>')
  return c
}

type NavRailProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  panel?: Mode
}

function NavRail({ value: controlled, defaultValue = '', onValueChange, panel = 'pinned', className, children, ...props }: NavRailProps) {
  const [own, setOwn] = useState(defaultValue)
  const value = controlled ?? own
  const [open, setOpenState] = useState(false)
  const [instant, setInstant] = useState(true)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const id = useId()

  // the first placement never animates
  useEffect(() => {
    const t = requestAnimationFrame(() => setInstant(false))
    return () => cancelAnimationFrame(t)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])

  const setOpen = (next: boolean) => {
    clearTimeout(timer.current)
    setOpenState(next)
  }
  // hover opens after a short pause, so a pointer crossing the rail doesn't
  // flash the panel; leaving closes a beat later, so a diagonal move to the
  // panel doesn't close it
  const later = (next: boolean, ms: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpenState(next), ms)
  }

  const select = (next: string, from: 'pointer' | 'keyboard') => {
    setInstant(from === 'keyboard')
    if (controlled === undefined) setOwn(next)
    onValueChange?.(next)
    if (panel === 'hover') setOpen(true)
  }

  const hover = panel === 'hover'
  return (
    <RailContext.Provider value={{ value, select, mode: panel, open: hover ? open : true, setOpen, instant, id }}>
      <TooltipProvider delay={400}>
        <div
          data-slot="nav-rail"
          data-panel={panel}
          data-open={(hover ? open : true) || undefined}
          className={cn('sk-rail relative flex h-full min-h-0', className)}
          onPointerEnter={hover ? () => later(true, 120) : undefined}
          onPointerLeave={hover ? () => later(false, 220) : undefined}
          onFocus={hover ? () => setOpen(true) : undefined}
          onBlur={
            hover
              ? (e: FocusEvent<HTMLDivElement>) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false)
                }
              : undefined
          }
          onKeyDown={
            hover
              ? (e: KeyboardEvent<HTMLDivElement>) => {
                  if (e.key !== 'Escape' || !open) return
                  setOpen(false)
                  e.currentTarget.querySelector<HTMLElement>('[data-slot=nav-rail-item][aria-selected=true]')?.focus()
                }
              : undefined
          }
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </RailContext.Provider>
  )
}

/** The icon column. Put NavRailItems in it, and anything for the top or foot (a logo, an avatar) around them. */
function NavRailBar({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="nav-rail-bar" className={cn('relative z-20 flex w-14 shrink-0 flex-col items-center gap-1 border-r border-line bg-surface py-3', className)} {...props}>
      {children}
    </div>
  )
}

/** The sections, in a column. Arrow keys move between them. */
function NavRailItems({ className, children, ...props }: ComponentProps<'div'>) {
  const { value, select } = useRail()
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-slot=nav-rail-item]')]
    const i = items.findIndex((el) => el.dataset.value === value)
    const next = items[(i + step + items.length) % items.length]
    select(next.dataset.value!, 'keyboard')
    next.focus()
  }
  return (
    <div role="tablist" aria-orientation="vertical" data-slot="nav-rail-items" className={cn('flex flex-col items-center gap-1', className)} onKeyDown={onKeyDown} {...props}>
      {children}
    </div>
  )
}

type NavRailItemProps = Omit<ComponentProps<'button'>, 'value'> & { value: string; label: string; icon: ReactNode }

function NavRailItem({ value, label, icon, className, ...props }: NavRailItemProps) {
  const rail = useRail()
  const on = rail.value === value
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            role="tab"
            id={`${rail.id}-tab-${value}`}
            aria-selected={on}
            aria-controls={`${rail.id}-panel`}
            aria-label={label}
            tabIndex={on ? 0 : -1}
            data-slot="nav-rail-item"
            data-value={value}
            className={cn(
              'grid size-10 place-items-center rounded-control border-0 text-ink-soft cursor-pointer transition-[background-color,color,transform] duration-(--dur-fast) ease-out active:scale-[0.96] [&_svg]:size-5',
              'hover:bg-wash hover:text-ink aria-selected:bg-wash aria-selected:text-ink',
              'focus-visible:[outline:var(--focus-ring)] focus-visible:outline-offset-(--focus-offset)',
              className,
            )}
            onClick={() => rail.select(value, 'pointer')}
            {...props}
          />
        }
      >
        {icon}
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

type NavRailPanelProps = Omit<ComponentProps<'div'>, 'title'> & { value: string; title?: ReactNode }

/** One section's pages. Only the selected section's panel shows. */
function NavRailPanel({ value, title, className, children, ...props }: NavRailPanelProps) {
  const rail = useRail()
  if (rail.value !== value) return null
  return (
    <div
      role="tabpanel"
      id={`${rail.id}-panel`}
      aria-labelledby={`${rail.id}-tab-${value}`}
      data-slot="nav-rail-panel"
      data-instant={rail.instant || undefined}
      inert={!rail.open}
      className={cn(
        'sk-rail__panel flex w-60 shrink-0 flex-col gap-1 overflow-y-auto border-r border-line bg-surface p-3',
        rail.mode === 'hover' && 'absolute inset-y-0 left-14 z-10 shadow-float',
        className,
      )}
      {...props}
    >
      {title && <div className="t-ui px-2 pt-1 pb-2 text-ink">{title}</div>}
      <div key={value} className="sk-rail__pages flex flex-col gap-0.5">
        {children}
      </div>
    </div>
  )
}

/** A small heading inside a panel. */
function NavRailLabel({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="nav-rail-label" className={cn('t-small px-2 pt-3 pb-1 text-ink-soft', className)} {...props} />
}

/** A page in a panel. `active` marks the page you're on. */
function NavRailLink({ active, className, ...props }: ComponentProps<'a'> & { active?: boolean }) {
  return (
    <a
      data-slot="nav-rail-link"
      aria-current={active ? 'page' : undefined}
      className={cn(
        'font-item flex items-center gap-2 rounded-float-item px-2 py-1.5 text-ink-soft no-underline transition-colors duration-(--dur-fast) [&_svg]:size-4',
        'hover:bg-wash hover:text-ink aria-[current=page]:bg-wash aria-[current=page]:text-ink',
        'focus-visible:[outline:var(--focus-ring)] focus-visible:outline-offset-(--focus-offset)',
        className,
      )}
      {...props}
    />
  )
}

export { NavRail, NavRailBar, NavRailItems, NavRailItem, NavRailPanel, NavRailLabel, NavRailLink }
