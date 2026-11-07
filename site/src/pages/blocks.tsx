import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { ComponentType } from 'react'
import registry from '../../../registry/registry.json'
import { useCopy } from '@/lib/copy'
import { usePrefs } from '@/lib/prefs'
import { linkClick } from '@/lib/router'
import { CopyIcon } from '@/ui/bits'

// The sidebar blocks: whole layouts, shadcn's sixteen, in style-kit's tokens.
// Each one is a full page, so the gallery shows it in a frame at desktop size,
// scaled to the column, and /view/<name> is the page alone.

type Block = { name: string; title: string; description: string; files: string[] }
export const BLOCKS: Block[] = (registry as { blocks: Block[] }).blocks

// one chunk per block, loaded only when it's shown
const PAGES = import.meta.glob<{ default: ComponentType }>('../../../registry/blocks/*/page.tsx')
const page = (name: string) => lazy(PAGES[`../../../registry/blocks/${name}/page.tsx`])
const LAZY = Object.fromEntries(BLOCKS.map((b) => [b.name, page(b.name)]))

/** /view/<name>: the block alone, filling the window, in the style and mode from the URL. */
export function BlockView({ name }: { name: string }) {
  const Page = LAZY[name]
  useEffect(() => {
    document.title = `${name.replace('-', ' ')} · style-kit`
  }, [name])
  if (!Page) return <p className="p">No block called {name}.</p>
  return (
    <div className="sk-page block-view">
      <Suspense fallback={null}>
        <Page />
      </Suspense>
    </div>
  )
}

const W = 1280
const H = 760

function Frame({ name, title }: { name: string; title: string }) {
  const { style, mode } = usePrefs()
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.6)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(el.clientWidth / W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={box} className="block-frame" style={{ height: H * scale }}>
      <iframe title={title} src={`/view/${name}?style=${style}&mode=${mode}`} loading="lazy" width={W} height={H} style={{ transform: `scale(${scale})` }} />
    </div>
  )
}

export function BlocksPage() {
  const copy = useCopy()
  return (
    <article className="main">
      <header className="page-head">
        <span className="eyebrow">Blocks</span>
        <h1 className="h1">Sidebars</h1>
        <p className="lede soft">Sixteen sidebar layouts, from shadcn, in your style. Each is a page you can install and edit.</p>
      </header>
      {BLOCKS.map((b) => {
        const cmd = `npx shadcn@latest add @style-kit/${b.name}`
        return (
          <section key={b.name} id={b.name} className="block">
            <div className="block__head">
              <div>
                <h2 className="h2">{b.title}</h2>
                <p className="small soft">{b.description}</p>
              </div>
              <a className="link small" href={`/view/${b.name}`} target="_blank" rel="noreferrer">
                Open ↗
              </a>
            </div>
            <Frame name={b.name} title={b.title} />
            <button type="button" className="install" onClick={() => copy(cmd, 'Command copied')}>
              <span className="soft">$</span> {cmd} <CopyIcon />
            </button>
          </section>
        )
      })}
      <footer className="block__foot">
        <span className="small soft">Built on shadcn/ui’s blocks (MIT).</span>
        <a className="link small" href="/components/sidebar" onClick={linkClick}>
          The Sidebar component →
        </a>
      </footer>
    </article>
  )
}
