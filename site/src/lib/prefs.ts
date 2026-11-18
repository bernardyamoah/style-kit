import { useEffect, useState } from 'react'

// The two choices that follow you around the site: which style the previews
// show, and light / dark / auto. Both are remembered per browser.

export type StyleName = 'desk' | 'quiet' | 'quiet-serif'
export type Mode = 'light' | 'dark' | 'auto'

export const STYLE_LABEL: Record<StyleName, string> = { desk: 'Desk', quiet: 'Quiet', 'quiet-serif': 'Quiet serif' }
export const STYLES = Object.keys(STYLE_LABEL) as StyleName[]

const read = <T extends string>(key: string, fallback: T, allowed: readonly string[]): T => {
  try {
    const v = localStorage.getItem(key)
    return v && allowed.includes(v) ? (v as T) : fallback
  } catch {
    return fallback
  }
}
const write = (key: string, v: string) => {
  try {
    localStorage.setItem(key, v)
  } catch {
    // private mode: it just won't be remembered
  }
}

type Listener = () => void
const listeners = new Set<Listener>()
// ?style=desk&mode=dark in a link wins, so a preview can be shared as a URL
const q = new URLSearchParams(location.search)
const fromUrl = <T extends string>(key: string, allowed: readonly string[]) => (allowed.includes(q.get(key) ?? '') ? (q.get(key) as T) : null)
let style: StyleName = fromUrl<StyleName>('style', STYLES) ?? read('sk:style', 'quiet-serif', STYLES)
let mode: Mode = fromUrl<Mode>('mode', ['light', 'dark', 'auto']) ?? read('sk:mode', 'auto', ['light', 'dark', 'auto'])
document.documentElement.dataset.mode = mode

// The picked style dresses the previews, not the chrome. When the chrome wore
// it too, a desk preview sat on desk's cream inside a page of the same cream
// and the component had nothing to stand against. The docs keep one look and
// every preview is a Scope.
export function setStyle(s: StyleName) {
  style = s
  write('sk:style', s)
  listeners.forEach((l) => l())
}

export function setMode(m: Mode) {
  mode = m
  write('sk:mode', m)
  document.documentElement.dataset.mode = m
  listeners.forEach((l) => l())
}

export function usePrefs() {
  const [, tick] = useState(0)
  useEffect(() => {
    const l = () => tick((n) => n + 1)
    listeners.add(l)
    return () => void listeners.delete(l)
  }, [])
  return { style, mode }
}
