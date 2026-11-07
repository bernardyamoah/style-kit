import { useEffect, useState } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Toaster } from '@/components/ui/toast'
import { componentBySlug } from '@/content/components'
import { docBySlug } from '@/content/docs'
import { NAV } from '@/content/nav'
import { STYLES, STYLE_LABEL, setMode, setStyle, usePrefs } from '@/lib/prefs'
import type { Mode, StyleName } from '@/lib/prefs'
import { linkClick, usePath } from '@/lib/router'
import { BlockView, BlocksPage } from '@/pages/blocks'
import { ComponentPage } from '@/pages/component-page'
import { DocPage } from '@/pages/doc-page'
import { Home } from '@/pages/home'
import { StylePage } from '@/pages/style-page'
import { ICONS, Icon } from '@/ui/bits'
import { Search } from '@/ui/search'

// The shell: top bar, sidebar, and the page for the path. The chrome is always
// the quiet style; each preview carries its own data-style.

const MODE_NEXT: Record<Mode, Mode> = { auto: 'light', light: 'dark', dark: 'auto' }
const MODE_ICON: Record<Mode, string> = { auto: ICONS.auto, light: ICONS.sun, dark: ICONS.moon }

function StyleSwitcher() {
  const { style } = usePrefs()
  return (
    <div className="switcher" role="radiogroup" aria-label="Style">
      {STYLES.map((s) => (
        <button key={s} type="button" role="radio" aria-checked={style === s} className="switcher__opt" onClick={() => setStyle(s)}>
          {STYLE_LABEL[s]}
        </button>
      ))}
    </div>
  )
}

// Folded groups are remembered per browser; the group holding the current page
// is always open.
const readFolded = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem('sk:nav-folded') ?? '[]')
  } catch {
    return []
  }
}

function Sidebar({ path, onGo }: { path: string; onGo?: () => void }) {
  const [q, setQ] = useState('')
  const [folded, setFolded] = useState<string[]>(readFolded)
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const match = (title: string) => words.every((w) => title.toLowerCase().includes(w))

  const fold = (title: string) =>
    setFolded((f) => {
      const next = f.includes(title) ? f.filter((t) => t !== title) : [...f, title]
      try {
        localStorage.setItem('sk:nav-folded', JSON.stringify(next))
      } catch {
        // private mode: it just won't be remembered
      }
      return next
    })

  const groups = NAV.map((g) => ({ ...g, items: words.length ? g.items.filter((it) => match(it.title)) : g.items })).filter((g) => g.items.length)

  return (
    <nav className="sidebar" aria-label="Docs">
      <input
        className="sidebar__filter"
        type="search"
        placeholder="Filter"
        aria-label="Filter the navigation"
        value={q}
        onInput={(e) => setQ((e.target as HTMLInputElement).value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setQ('')
        }}
      />
      {groups.map((g) => {
        // while filtering every group with a match is open
        const open = words.length > 0 || !folded.includes(g.title) || g.items.some((it) => it.href === path)
        const id = `nav-${g.title.toLowerCase().replace(/\W+/g, '-')}`
        return (
          <div key={g.title} className="sidebar__group" data-open={open || undefined}>
            <button type="button" className="sidebar__head eyebrow" aria-expanded={open} aria-controls={id} onClick={() => fold(g.title)}>
              {g.title}
              <svg className="sidebar__chev" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="sidebar__fold" id={id} inert={!open}>
              <div className="sidebar__items">
                {g.items.map((it) => (
                  <a
                    key={it.href}
                    href={it.href}
                    className="sidebar__item"
                    aria-current={path === it.href ? 'page' : undefined}
                    onClick={(e) => {
                      linkClick(e)
                      onGo?.()
                    }}
                  >
                    {it.title}
                    {it.tag && <span className="sidebar__tag">{it.tag}</span>}
                  </a>
                ))}
              </div>
            </div>
          </div>
        )
      })}
      {!groups.length && <p className="sidebar__empty small soft">Nothing for “{q}”.</p>}
    </nav>
  )
}

function Page({ path }: { path: string }) {
  const [, kind, slug] = path.split('/')
  if (kind === 'docs' && docBySlug(slug)) return <DocPage doc={docBySlug(slug)!} />
  if (kind === 'components' && componentBySlug(slug)) return <ComponentPage c={componentBySlug(slug)!} />
  if (kind === 'styles' && STYLES.includes(slug as StyleName)) return <StylePage s={slug as StyleName} />
  if (kind === 'blocks' && slug === 'sidebar') return <BlocksPage />
  return (
    <article className="main">
      <h1 className="h1">Not here</h1>
      <p className="lede soft">That page doesn’t exist.</p>
      <a className="link" href="/docs/introduction" onClick={linkClick}>Introduction →</a>
    </article>
  )
}

export default function App() {
  const path = usePath()
  const { mode } = usePrefs()
  const [searching, setSearching] = useState(false)
  const [menu, setMenu] = useState(false)
  // the docs navigation can be put away; the choice is remembered per browser
  const [nav, setNav] = useState<'open' | 'closed'>(() => {
    try {
      return localStorage.getItem('sk:nav') === 'closed' ? 'closed' : 'open'
    } catch {
      return 'open'
    }
  })
  const toggleNav = () =>
    setNav((n) => {
      const next = n === 'open' ? 'closed' : 'open'
      try {
        localStorage.setItem('sk:nav', next)
      } catch {
        // private mode: it just won't be remembered
      }
      return next
    })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearching((s) => !s)
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const t = path === '/' ? 'style-kit · Bernard’s design system' : `${path.split('/').pop()!.replace(/-/g, ' ')} · style-kit`
    document.title = t
  }, [path])

  const section = path === '/' ? 'home' : path.startsWith('/components') ? 'components' : path.startsWith('/styles') ? 'styles' : path.startsWith('/blocks') ? 'blocks' : 'docs'

  // a block on its own, for the gallery's frames and "Open": no site around it
  if (path.startsWith('/view/')) return <BlockView name={path.split('/')[2]} />

  return (
    <Toaster>
      <header className="topbar">
        <div className="topbar__left">
          {/* hidden, not removed, on the home page, so the wordmark never moves */}
          <button
            type="button"
            className="icon-btn nav-toggle hide-phone"
            aria-label={nav === 'open' ? 'Hide navigation' : 'Show navigation'}
            aria-expanded={nav === 'open'}
            aria-controls="docs-nav"
            data-home={section === 'home' || undefined}
            onClick={toggleNav}
          >
            <Icon d={ICONS.panel} size={18} />
          </button>
          <a className="wordmark" href="/" onClick={linkClick}>
            <span className="wordmark__dot" /> style-kit <span className="wordmark__v">0.1</span>
          </a>
          <nav className="topnav" aria-label="Main">
            {[['Docs', '/docs/introduction', 'docs'], ['Components', '/components/button', 'components'], ['Blocks', '/blocks/sidebar', 'blocks'], ['Styles', '/styles/desk', 'styles']].map(([t, h, k]) => (
              <a key={t} href={h} onClick={linkClick} aria-current={section === k ? 'page' : undefined}>
                {t}
              </a>
            ))}
          </nav>
        </div>
        <div className="topbar__right">
          <button type="button" className="searchbox" onClick={() => setSearching(true)}>
            <Icon d={ICONS.search} size={14} /> <span>Search docs</span> <kbd>⌘K</kbd>
          </button>
          <StyleSwitcher />
          <button type="button" className="icon-btn" aria-label={`Colour mode: ${mode}. Switch to ${MODE_NEXT[mode]}`} onClick={() => setMode(MODE_NEXT[mode])}>
            <Icon d={MODE_ICON[mode]} size={18} />
          </button>
          <a className="icon-btn hide-phone" href="https://github.com/bernardyamoah/style-kit" target="_blank" rel="noreferrer" aria-label="GitHub">
            <Icon d={ICONS.github} size={18} />
          </a>
          <button type="button" className="icon-btn show-phone" aria-label="Menu" onClick={() => setMenu(true)}>
            <Icon d={ICONS.menu} size={20} />
          </button>
        </div>
      </header>
      <div className="phone-switcher show-phone">
        <StyleSwitcher />
      </div>

      {section === 'home' ? (
        <Home />
      ) : (
        <div className="layout" data-nav={nav}>
          <div className="layout__nav hide-phone" id="docs-nav" inert={nav === 'closed'}>
            <Sidebar path={path} />
          </div>
          <Page path={path} />
        </div>
      )}

      <Search open={searching} onClose={() => setSearching(false)} />
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>Menu</SheetTitle>
          </SheetHeader>
          <div className="menu-sheet">
            <Sidebar path={path} onGo={() => setMenu(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </Toaster>
  )
}

