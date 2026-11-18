import type { MouseEvent as ReactMouseEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { STYLES, STYLE_LABEL, type StyleName, setStyle, usePrefs } from '@/lib/prefs'
import { useCopy } from '@/lib/copy'
import { linkClick } from '@/lib/router'
import { CopyIcon, Scope } from '@/ui/bits'

// The front door. The argument the kit makes is that the three styles feel
// genuinely different, so the page makes it the only way it can be made: each
// style gets a full-width band in its own paper, its own faces, its own
// components, at the size someone would actually build at. Scroll from one
// into the next and the page changes voice.

const SHORT: Record<StyleName, string> = {
  desk: 'Cream paper, ink outlines, stickers.',
  quiet: 'Grey paper, Geist, one blue.',
  'quiet-serif': 'Newsreader, one page, a blue line.',
}

const SAYS: Record<StyleName, string> = {
  desk: 'Objects, not rows. Every thing is a card or a sticker with a 2px ink edge and a hard shadow straight down.',
  quiet: 'Hairlines, one blue, and nothing shouting. Colour comes from the content.',
  'quiet-serif': 'The quiet rules in Newsreader, on one long page, with a blue line marking how far you have read.',
}

/** The same card, built once, so each band shows the style and not the layout. */
function Specimen({ style }: { style: StyleName }) {
  return (
    <Card className="specimen__card">
      <CardHeader>
        <CardTitle>New invoice</CardTitle>
      </CardHeader>
      <CardContent className="specimen__form">
        <div className="specimen__field">
          <Label htmlFor={`client-${style}`}>Client</Label>
          <Input id={`client-${style}`} defaultValue="Ama Owusu" readOnly />
        </div>
        <div className="specimen__field">
          <Label htmlFor={`amount-${style}`}>Amount</Label>
          <Input id={`amount-${style}`} defaultValue="GH₵ 1,200.00" readOnly />
        </div>
        <Button>Send invoice</Button>
      </CardContent>
    </Card>
  )
}

function Band({ style }: { style: StyleName }) {
  const copy = useCopy()
  const cmd = `npx shadcn@latest add @style-kit/${style}`
  return (
    <Scope style={style} className="band" as="section">
      <div className="band__inner">
        <div className="band__words">
          <h2 className={`band__name band__name--${style}`}>{STYLE_LABEL[style]}</h2>
          <p className="band__short">{SHORT[style]}</p>
          <p className="band__says sk-soft">{SAYS[style]}</p>
          <div className="band__actions">
            <Button
              render={
                <a
                  href={`/styles/${style}`}
                  onClick={(event: ReactMouseEvent<HTMLAnchorElement>) => {
                    setStyle(style)
                    linkClick(event)
                  }}
                />
              }
            >
              Read the rules
            </Button>
            <button type="button" className="band__cmd" onClick={() => copy(cmd, 'Command copied')}>
              <span className="sk-soft">$</span> {cmd} <CopyIcon />
            </button>
          </div>
        </div>
        <div className="band__specimen">
          <Specimen style={style} />
        </div>
      </div>
    </Scope>
  )
}

export function Home() {
  const copy = useCopy()
  const { mode, style } = usePrefs()
  const cmd = 'npx shadcn@latest add @style-kit/quiet'

  return (
    <div className="home">
      {/* the hero wears the picked style's faces; the chrome around it does not */}
      <section className="home__hero container" data-style={style}>
        <h1 className="home__title">Three styles. One kit.</h1>
        <p className="home__lede">
          For shadcn/ui, in light and dark. Install one and every component follows.
        </p>
        <div className="home__actions">
          <a className="pill pill--ink" href="/docs/installation" onClick={linkClick}>
            Get started
          </a>
          <button type="button" className="install" onClick={() => copy(cmd, 'Command copied')}>
            <span className="soft">$</span> {cmd} <CopyIcon />
          </button>
        </div>

        <div className="home__trio">
          {STYLES.map((s) => (
            <div key={s} className="home__trio-item">
              <Scope style={s} mode={mode} className="home__trio-scope">
                <Button>Send invoice</Button>
                <Button variant="outline">Not now</Button>
                <Input defaultValue="GH₵ 1,200.00" readOnly aria-label={`Amount in ${STYLE_LABEL[s]}`} />
              </Scope>
              <span className="home__trio-name">{STYLE_LABEL[s]}</span>
            </div>
          ))}
        </div>
      </section>

      {STYLES.map((s) => (
        <Band key={s} style={s} />
      ))}

      <section className="home__close container">
        <h2 className="home__close-title">One command, then every component.</h2>
        <p className="home__close-lede sk-soft">
          A style sets shadcn&apos;s own variables, so the components you already install arrive wearing it.
        </p>
        <div className="home__actions">
          <a className="pill pill--ink" href="/docs/installation" onClick={linkClick}>
            Install a style
          </a>
          <a className="pill" href="/components/button" onClick={linkClick}>
            Browse the components
          </a>
        </div>

        <div className="home__close-cmds">
          {STYLES.map((s) => {
            const line = `npx shadcn@latest add @style-kit/${s}`
            return (
              <div key={s} className="home__close-cmd">
                <button type="button" className="install" onClick={() => copy(line, 'Command copied')}>
                  <span className="soft">$</span> {line} <CopyIcon />
                </button>
                <span className="home__close-cmd-name">{STYLE_LABEL[s]}</span>
              </div>
            )
          })}
        </div>
      </section>

      <footer className="home__foot container">
        <span className="home__foot-item">
          MIT.{' '}
          <a href="https://github.com/bernardyamoah/style-kit" target="_blank" rel="noreferrer">
            Read the source
          </a>
        </span>
        <span className="home__foot-item">
          Built on{' '}
          <a href="https://github.com/shadcn-ui/ui" target="_blank" rel="noreferrer">
            shadcn/ui
          </a>
          , with motion rules from{' '}
          <a href="https://github.com/emilkowalski/skills" target="_blank" rel="noreferrer">
            Emil Kowalski
          </a>
          .
        </span>
      </footer>
    </div>
  )
}
