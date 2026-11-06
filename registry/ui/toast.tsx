'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import './toast.css'

// A short note that something worked, with one way to undo it. After Sonner and
// Emil Kowalski: transitions rather than keyframes so a new toast retargets the
// others, it comes in over 400 ms, and the timer pauses on hover, focus and hidden tabs.

type Action = { label: string; onClick: () => void }
type Item = { id: number; message: string; action?: Action; error?: boolean; leaving?: boolean }
type Toast = (message: string, opts?: { action?: Action; error?: boolean }) => void

const Ctx = createContext<Toast>(() => {})
export const useToast = () => useContext(Ctx)

const LIFE = 4000
const EXIT = 200
const MAX = 3

export function Toaster({ children }: { children?: ReactNode }) {
  const [items, setItems] = useState<Item[]>([])
  const next = useRef(1)

  const dismiss = useCallback((id: number) => {
    setItems((all) => all.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
    setTimeout(() => setItems((all) => all.filter((t) => t.id !== id)), EXIT)
  }, [])

  const toast = useCallback<Toast>((message, opts) => {
    const id = next.current++
    setItems((all) => [...all.slice(-(MAX - 1)), { id, message, ...opts }])
  }, [])

  return (
    <Ctx.Provider value={toast}>
      {children}
      <ol className="fixed left-1/2 -translate-x-1/2 bottom-[calc(20px+env(safe-area-inset-bottom))] z-60 grid gap-2 justify-items-center m-0 p-0 list-none pointer-events-none" aria-label="Notifications">
        {items.map((t) => (
          <ToastItem key={t.id} item={t} onDone={() => dismiss(t.id)} />
        ))}
      </ol>
    </Ctx.Provider>
  )
}

function ToastItem({ item, onDone }: { item: Item; onDone: () => void }) {
  const [shown, setShown] = useState(false)
  const paused = useRef(false)
  const left = useRef(LIFE)
  // the parent hands a new onDone each render; read it from a ref so the timer isn't restarted
  const done = useRef(onDone)
  done.current = onDone

  const el = useRef<HTMLLIElement>(null)
  // flush the entering styles, then show, so it transitions in
  useEffect(() => {
    el.current?.getBoundingClientRect()
    setShown(true)
  }, [])

  // a ticking budget: pauses while hovered, focused, or the tab is hidden
  useEffect(() => {
    let last = performance.now()
    const tick = setInterval(() => {
      const now = performance.now()
      if (!paused.current && document.visibilityState === 'visible') left.current -= now - last
      last = now
      if (left.current <= 0) {
        clearInterval(tick)
        done.current()
      }
    }, 100)
    return () => clearInterval(tick)
  }, [])

  const hold = () => (paused.current = true)
  const release = () => (paused.current = false)

  return (
    <li
      ref={el}
      className="sk-toast pointer-events-auto flex items-center gap-3 max-w-[min(92vw,440px)] py-3 pr-3 pl-[18px] font-toast bg-toast-bg text-toast-fg border-toast rounded-toast shadow-toast"
      data-state={item.leaving ? 'leaving' : shown ? 'shown' : 'entering'}
      role={item.error ? 'alert' : 'status'}
      onPointerEnter={hold}
      onPointerLeave={release}
      onFocus={hold}
      onBlur={release}
    >
      <span className="text-live font-bold" aria-hidden="true">{item.error ? '!' : '✓'}</span>
      <span className="sk-toast__message">{item.message}</span>
      {item.action && (
        <button
          type="button"
          className="[font:inherit] font-semibold text-toast-action bg-transparent border-0 px-1.5 py-1 cursor-pointer underline underline-offset-3"
          onClick={() => {
            item.action!.onClick()
            onDone()
          }}
        >
          {item.action.label}
        </button>
      )}
    </li>
  )
}
