import { useEffect } from 'react'
import type { ComponentType } from 'react'
import { Toaster } from '@/components/ui/toast'
import { componentBySlug } from '@/content/components'
import { replace, usePath } from '@/lib/router'
import { ComponentPage } from '@/pages/component-page'
import { BookHome } from '@/book/home'
import { BookDesk } from '@/book/desk'
import { BookQuiet } from '@/book/quiet'
import { BookSerif } from '@/book/serif'

// The style book: a home page and one page per style, each in its own style.
// The registry still serves every style and component; the site no longer
// documents them. /lab/<component> is unlinked and kept for the checks in
// scripts/check.mjs, which drive each component's preview.

const PAGES: Record<string, { page: ComponentType; title: string }> = {
  '/': { page: BookHome, title: 'Style book · Bernard Yamoah' },
  '/desk': { page: BookDesk, title: 'Desk · Style book' },
  '/quiet': { page: BookQuiet, title: 'Quiet · Style book' },
  '/quiet-serif': { page: BookSerif, title: 'Quiet serif · Style book' },
}

// old addresses: a style's page moved up a level; the docs, the component
// pages and anything else unknown go to the start of the book
function moved(path: string) {
  const [, kind, slug] = path.split('/')
  return kind === 'styles' && PAGES[`/${slug}`] ? `/${slug}` : '/'
}

export default function App() {
  const path = usePath()
  const [, kind, slug] = path.split('/')
  const lab = kind === 'lab' ? componentBySlug(slug) : undefined
  const known = PAGES[path]
  const to = known || lab ? null : moved(path)

  useEffect(() => {
    if (to) replace(to + location.search)
  }, [to])
  useEffect(() => {
    if (known || lab) document.title = known?.title ?? `${lab!.title} · lab`
  }, [known, lab])

  if (to) return null
  if (known) return <known.page />
  if (lab)
    return (
      <Toaster>
        <div className="layout" data-nav="closed">
          <div className="layout__nav" />
          <ComponentPage c={lab} />
        </div>
      </Toaster>
    )
  return null
}
