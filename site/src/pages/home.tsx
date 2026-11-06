import { Button } from '@/components/ui/button'
import { useEffect, useState } from 'react'
import { STYLES, STYLE_LABEL, setStyle, usePrefs } from '@/lib/prefs'
import { useCopy } from '@/lib/copy'
import { linkClick, navigate } from '@/lib/router'
import { CopyIcon, Scope } from '@/ui/bits'
import { HomeStage } from '@/stage/home-stage'

// The front door: what it is, the scene that shows it, and the three styles.

function useDark() {
  const { mode } = usePrefs()
  const [system, setSystem] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => {
    const m = matchMedia('(prefers-color-scheme: dark)')
    const on = () => setSystem(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return mode === 'dark' || (mode === 'auto' && system)
}

const SHORT = { desk: 'Cream paper, ink outlines, stickers.', quiet: 'Grey paper, Geist, one blue.', 'quiet-serif': 'Newsreader, one page, a blue line.' }

export function Home() {
  const copy = useCopy()
  const dark = useDark()
  const cmd = 'npx shadcn@latest add @style-kit/quiet-serif'
  return (
    <div className="home">
      <section className="home__hero">
        <div className="home__intro">
          <h1 className="home__title">
            Three styles.
            <br />
            One kit.
          </h1>
          <p className="lede soft">For shadcn/ui, in light and dark. Install a style and every component follows.</p>
          <div className="demo-row" style={{ justifyContent: 'flex-start' }}>
            <a className="pill pill--ink" href="/docs/installation" onClick={linkClick}>Get started</a>
            <a className="pill" href="/components/button" onClick={linkClick}>Components</a>
          </div>
          <button type="button" className="install" onClick={() => copy(cmd, 'Command copied')}>
            <span className="soft">$</span> {cmd} <CopyIcon />
          </button>
        </div>
        <div className="home__stage" aria-hidden="true">
          <HomeStage dark={dark} />
        </div>
      </section>

      <section className="home__styles">
        <div className="home__styles-head">
          <h2 className="h2">The styles</h2>
          <a className="link" href="/components/button" onClick={linkClick}>Compare them →</a>
        </div>
        <div className="grid-3">
          {STYLES.map((s) => (
            <div key={s} className="every">
              <Scope style={s} className="home__specimen">
                <span className={`style-title style-title--${s}`}>{STYLE_LABEL[s]}</span>
                <span className="t-small sk-soft">{SHORT[s]}</span>
                <div>
                  <Button
                    onClick={() => {
                      setStyle(s)
                      navigate(`/styles/${s}`)
                    }}
                  >
                    Continue
                  </Button>
                </div>
              </Scope>
              <div className="every__caption every__caption--row">
                <span className="mono small">@style-kit/{s}</span>
                <a className="small soft" href={`/styles/${s}`} onClick={linkClick}>Docs →</a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="home__foot">
        <span className="eyebrow">MIT · <a href="https://github.com/bernardyamoah/style-kit" target="_blank" rel="noreferrer">GitHub</a></span>
        <span className="eyebrow">
          Thanks to <a href="https://github.com/shadcn-ui/ui" target="_blank" rel="noreferrer">shadcn/ui</a> and{' '}
          <a href="https://github.com/emilkowalski/skills" target="_blank" rel="noreferrer">Emil Kowalski</a>
        </span>
      </footer>
    </div>
  )
}
