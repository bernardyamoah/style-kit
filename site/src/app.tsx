import { useEffect, useState } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Toaster } from '@/components/ui/toast'
import { componentBySlug } from '@/content/components'
import { docBySlug } from '@/content/docs'
import { NAV } from '@/content/nav'
import { STYLES, STYLE_LABEL, setMode, setStyle, usePrefs } from '@/lib/prefs'
import type { Mode, StyleName } from '@/lib/prefs'
import { linkClick, usePath } from '@/lib/router'
import { ComponentPage } from '@/pages/component-page'
import { Create } from '@/pages/create'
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

function Sidebar({ path, onGo }: { path: string; onGo?: () => void }) {
  return (
    <nav className="sidebar" aria-label="Docs">
      {NAV.map((g) => (
        <div key={g.title} className="sidebar__group">
          <span className="eyebrow">{g.title}</span>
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
      ))}
    </nav>
  )
}

function Page({ path }: { path: string }) {
  const [, kind, slug] = path.split('/')
  if (kind === 'docs' && docBySlug(slug)) return <DocPage doc={docBySlug(slug)!} />
  if (kind === 'components' && componentBySlug(slug)) return <ComponentPage c={componentBySlug(slug)!} />
  if (kind === 'styles' && STYLES.includes(slug as StyleName)) return <StylePage s={slug as StyleName} />
  return (
    <article className="main">
      <h1 className="h1">Not here</h1>
      <p className="lede soft">That page doesn’t exist. Try search, or start at the introduction.</p>
      <a className="link" href="/docs/introduction" onClick={linkClick}>Introduction →</a>
    </article>
  )
}

export default function App() {
  const path = usePath()
  const { mode } = usePrefs()
  const [searching, setSearching] = useState(false)
  const [menu, setMenu] = useState(false)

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

  const section = path === '/' ? 'home' : path.startsWith('/components') ? 'components' : path.startsWith('/styles') ? 'styles' : path === '/create' ? 'create' : 'docs'

  return (
    <Toaster>
      <header className="topbar">
        <div className="topbar__left">
          <a className="wordmark" href="/" onClick={linkClick}>
            <span className="wordmark__dot" /> style-kit <span className="wordmark__v">0.1</span>
          </a>
          <nav className="topnav" aria-label="Main">
            {[['Docs', '/docs/introduction', 'docs'], ['Components', '/components/button', 'components'], ['Styles', '/styles/desk', 'styles'], ['Create', '/create', 'create']].map(([t, h, k]) => (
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
          <a className="icon-btn hide-phone" href="https://github.com/bernardyamoah" target="_blank" rel="noreferrer" aria-label="GitHub">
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
      ) : section === 'create' ? (
        <Create />
      ) : (
        <div className="layout">
          <div className="hide-phone">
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
            <a className="link" href="/create" onClick={(e) => { linkClick(e); setMenu(false) }}>Create a project →</a>
          </div>
        </SheetContent>
      </Sheet>
    </Toaster>
  )
}

