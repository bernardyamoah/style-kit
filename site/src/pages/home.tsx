import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardEyebrow, CardHeader, CardTitle } from '@/components/ui/card'
import { STYLES, STYLE_LABEL, setStyle } from '@/lib/prefs'
import { useCopy } from '@/lib/copy'
import { linkClick, navigate } from '@/lib/router'
import { CopyIcon, Scope } from '@/ui/bits'

// The front door: what it is, the three styles, what you get.

const STACK = [
  { s: 'quiet-serif' as const, eyebrow: 'My own thing · 2026', title: 'Whisper Studio', body: 'Your Mac types out interviews and voice notes. Nothing leaves it.' },
  { s: 'quiet' as const, eyebrow: 'My own thing · 2025', title: 'Invoice Studio', body: 'Quotes, invoices and receipts with your logo on them, sent in a minute.' },
  { s: 'desk' as const, eyebrow: 'Android · 2026', title: 'subtrack', body: 'Finds every subscription you pay for, from your MoMo and bank texts.' },
]

const SHORT = { desk: 'Cream paper, ink outlines, stickers.', quiet: 'Grey paper, Geist, one blue.', 'quiet-serif': 'Newsreader, one page, a blue line.' }

const GET = [
  ['Tokens', 'Light and dark, contrast-checked.'],
  ['Components', 'Copied in, yours to change.'],
  ['Rules', 'Plain words, for you and Claude.'],
  ['Pencil kit', 'Design before you build.'],
]

export function Home() {
  const copy = useCopy()
  const cmd = 'npx shadcn@latest add @style-kit/quiet-serif'
  return (
    <div className="home">
      <section className="home__hero">
        <div className="home__intro">
          <a className="announce" href="/docs/dark-mode" onClick={linkClick}>
            <span className="dot" style={{ background: 'var(--live)' }} /> Every style now has a dark mode <span className="soft">→</span>
          </a>
          <h1 className="home__title">
            Three styles.
            <br />
            One kit.
          </h1>
          <p className="lede soft">The looks behind subtrack and my portfolio. Pick one; every component follows.</p>
          <div className="demo-row" style={{ justifyContent: 'flex-start' }}>
            <a className="pill pill--ink" href="/docs/introduction" onClick={linkClick}>Read the docs</a>
            <a className="pill" href="/create" onClick={linkClick}>Start a project</a>
          </div>
          <button type="button" className="install" onClick={() => copy(cmd, 'Command copied')}>
            <span className="soft">$</span> {cmd} <CopyIcon />
          </button>
        </div>
        <div className="home__stack" aria-hidden="true">
          {STACK.map((c, i) => (
            <Scope key={c.s} style={c.s} className={`home__stack-item home__stack-item--${i}`}>
              <Card>
                <CardHeader>
                  <CardEyebrow>{c.eyebrow}</CardEyebrow>
                  <CardTitle>{c.title}</CardTitle>
                  <CardDescription>{c.body}</CardDescription>
                </CardHeader>
              </Card>
            </Scope>
          ))}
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
                <span className="mono small">--style {s}</span>
                <a className="small soft" href={`/styles/${s}`} onClick={linkClick}>Docs →</a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="home__get">
        {GET.map(([t, d]) => (
          <div key={t} className="home__get-item">
            <strong>{t}</strong>
            <span className="soft small">{d}</span>
          </div>
        ))}
      </section>

      <footer className="home__foot">
        <span className="eyebrow">Made in Accra</span>
        <span className="eyebrow">
          Thanks to <a href="https://github.com/shadcn-ui/ui" target="_blank" rel="noreferrer">shadcn/ui</a> and{' '}
          <a href="https://github.com/emilkowalski/skills" target="_blank" rel="noreferrer">Emil Kowalski</a>
        </span>
      </footer>
    </div>
  )
}
