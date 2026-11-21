import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { setMode, usePrefs } from '@/lib/prefs'
import type { Mode, StyleName } from '@/lib/prefs'
import { linkClick } from '@/lib/router'
import { ICONS, Icon } from '@/ui/bits'

// What every page of the style book shares: the three styles, their pictures,
// the light / dark button, and the four things you can take from each style.

export const BOOK: { s: StyleName; label: string; href: string; no: string; since: string }[] = [
  { s: 'desk', label: 'Desk', href: '/desk', no: '01', since: '2025' },
  { s: 'quiet', label: 'Quiet', href: '/quiet', no: '02', since: '2026' },
  { s: 'quiet-serif', label: 'Quiet serif', href: '/quiet-serif', no: '03', since: '2026' },
]

/** The page's style on <html> too, so the overscroll and the browser bar match it. */
export function usePageStyle(s: StyleName) {
  useEffect(() => {
    const h = document.documentElement
    const was = h.dataset.style
    h.dataset.style = s
    return () => {
      if (was) h.dataset.style = was
    }
  }, [s])
}

/** The light / dark / auto button. */
const NEXT: Record<Mode, Mode> = { auto: 'light', light: 'dark', dark: 'auto' }
const MODE_ICON: Record<Mode, string> = { auto: ICONS.auto, light: ICONS.sun, dark: ICONS.moon }
export function ModeButton({ className = '' }: { className?: string }) {
  const { mode } = usePrefs()
  return (
    <button type="button" className={`bk-mode ${className}`} aria-label={`Colour mode: ${mode}. Switch to ${NEXT[mode]}`} onClick={() => setMode(NEXT[mode])}>
      <Icon d={MODE_ICON[mode]} size={16} />
    </button>
  )
}

/** The mode attribute every page root carries, so the tokens follow the button. */
export function useMode() {
  return usePrefs().mode
}

/** A screenshot, already cropped to what the page shows (public/specimens). */
const SIZE: Record<string, [number, number]> = {
  'home-desk': [780, 709],
  'home-desk-dark': [780, 709],
  'home-quiet': [1120, 760],
  'home-serif': [1221, 757],
  'desk-hero': [1961, 1300],
  'desk-closeup': [1181, 860],
  'subtrack-home': [780, 1688],
  'subtrack-home-dark': [780, 1688],
  'subtrack-receipt': [880, 1368],
  'quiet-hero': [1728, 1200],
  'quiet-v1': [1440, 960],
  'quiet-v2': [1210, 840],
  'quiet-phone': [780, 1180],
  'serif-hero': [2246, 1430],
  'serif-worked': [2016, 1006],
  'serif-phone': [780, 1110],
}
export function Shot({ name, alt, className = '', eager }: { name: string; alt: string; className?: string; eager?: boolean }) {
  const [w, h] = SIZE[name]
  return <img className={`bk-shot ${className}`} src={`/specimens/${name}.jpg`} alt={alt} width={w} height={h} loading={eager ? 'eager' : 'lazy'} decoding="async" />
}

/** A same-site link through the router. */
export function A({ href, className, children, label }: { href: string; className?: string; children: ReactNode; label?: string }) {
  return (
    <a href={href} className={className} onClick={linkClick} aria-label={label}>
      {children}
    </a>
  )
}

/* ---------- the four things you can take from a style ---------- */

export type Take = 'globals' | 'tokens' | 'shadcn' | 'claude'
const REGISTRY = 'https://styles.bernardyamoah.com/r'
const GLOBALS = import.meta.glob('../../../css/globals/*.css', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>

export const command = (s: StyleName) => `npx shadcn@latest add ${REGISTRY}/${s}.json`
export const prompt = (s: StyleName, label: string) =>
  `Set this project up in the ${label} style from Bernard’s style-kit. Install it with \`${command(s)}\`, then read the DESIGN.md it adds and follow its rules on every screen.`

/** The text one item copies. The globals file loads only when it's asked for. */
export async function payload(s: StyleName, label: string, t: Take): Promise<string> {
  if (t === 'shadcn') return command(s)
  if (t === 'claude') return prompt(s, label)
  const css = await GLOBALS[`../../../css/globals/${s}.css`]()
  if (t === 'globals') return css
  // just the variables: the light block and the dark one
  const m = css.match(/:root \{[\s\S]*?\n\}\n\n\.dark \{[\s\S]*?\n\}/)
  return m ? m[0] + '\n' : css
}

/** Copies, remembers which item was taken for a moment, and says so out loud. */
export function useTake(s: StyleName, label: string, hold = 1600) {
  const [taken, setTaken] = useState<Take | null>(null)
  const [said, setSaid] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const take = async (t: Take, name: string) => {
    try {
      await navigator.clipboard.writeText(await payload(s, label, t))
    } catch {
      setSaid(`Couldn’t copy ${name}. Your browser said no.`)
      return
    }
    setTaken(t)
    setSaid(`${name} copied`)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setTaken(null), hold)
  }
  // the live region every copy moment renders, so a screen reader hears it
  const live = (
    <span className="bk-live" role="status" aria-live="polite">
      {said}
    </span>
  )
  return { taken, take, live }
}

export const TAKES: { t: Take; name: string; what: string }[] = [
  { t: 'globals', name: 'globals.css', what: 'The whole style, ready to drop in.' },
  { t: 'tokens', name: 'Tokens', what: 'Just the variables, light and dark.' },
  { t: 'shadcn', name: 'shadcn', what: 'One command, for an app you have.' },
  { t: 'claude', name: 'For Claude', what: 'A prompt that sets a project up.' },
]
