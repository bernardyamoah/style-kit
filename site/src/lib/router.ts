import { useEffect, useState } from 'react'
import type { MouseEvent } from 'react'

// Plain paths and the history API. Cloudflare serves index.html for every path
// (single-page-application fallback), so deep links work.

const listeners = new Set<() => void>()

export function navigate(to: string) {
  if (to === location.pathname + location.hash) return
  history.pushState(null, '', to)
  listeners.forEach((l) => l())
  // new page: start at the top, unless it's an anchor on this page
  if (!to.includes('#')) scrollTo(0, 0)
}

/** Swap the address without a history entry: for pages that moved. */
export function replace(to: string) {
  history.replaceState(null, '', to)
  listeners.forEach((l) => l())
}

export function usePath() {
  const [path, setPath] = useState(location.pathname)
  useEffect(() => {
    const l = () => setPath(location.pathname)
    listeners.add(l)
    addEventListener('popstate', l)
    return () => {
      listeners.delete(l)
      removeEventListener('popstate', l)
    }
  }, [])
  return path
}

/** For <a onClick>: same-site links go through the router, new-tab clicks don't. */
export function linkClick(e: MouseEvent<HTMLAnchorElement>) {
  const href = e.currentTarget.getAttribute('href')
  if (!href || !href.startsWith('/') || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
  e.preventDefault()
  navigate(href)
}
