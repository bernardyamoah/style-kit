import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardEyebrow, CardHeader, CardTitle } from '@/components/ui/card'
import { Line } from '@/components/ui/line'
import { Scribble } from '@/components/ui/scribble'
import { Sticker } from '@/components/ui/sticker'
import { DESIGN_MD, GLOBALS_CSS, TOKENS, itemUrl, pencilPrompt, shadcn } from '@/lib/kit'
import { useEffect } from 'react'
import { STYLE_LABEL, setStyle, usePrefs } from '@/lib/prefs'
import type { StyleName } from '@/lib/prefs'
import { useCopy } from '@/lib/copy'
import { Code, List, Scope, Section } from '@/ui/bits'
import { PageHead, PrevNext, Rail } from './doc-page'

// One page per style: its own face in the title, a hero made of its components,
// the install command, its rules, colours and motion.

const COPY: Record<StyleName, { lede: string; rules: string[]; motion: string }> = {
  desk: {
    lede: 'Cream paper, ink outlines, bright stickers.',
    rules: ['Cream paper, never white.', 'A 2px ink edge and a hard shadow on everything.', 'Sun is the action.'],
    motion: 'Things drop, press onto their shadow, and get picked up.',
  },
  quiet: {
    lede: 'Grey paper, Geist, one blue.',
    rules: ['Hairlines and soft shadows.', 'Geist, never bold.', 'One blue. Photos bring the colour.'],
    motion: 'Calm. Short fades, a small press, no bounce.',
  },
  'quiet-serif': {
    lede: 'Newsreader on one page, with a blue line.',
    rules: ['One reading column.', 'Newsreader, never bold.', 'Blue only for the line, links and one button.'],
    motion: 'Slow ink. The line follows your scroll.',
  },
}

function Hero({ s }: { s: StyleName }) {
  return (
    <Scope style={s} className="style-hero">
      <div className="style-hero__card">
        <Card render={<a href="#" />}>
          <CardHeader>
            <CardEyebrow>My own thing, 2026</CardEyebrow>
            <CardTitle>Whisper Studio</CardTitle>
            <CardDescription>Your Mac types out interviews and voice notes. Nothing leaves it.</CardDescription>
          </CardHeader>
        </Card>
      </div>
      <div className="style-hero__side">
        <div className="demo-row" style={{ justifyContent: 'flex-start' }}>
          <Button>Continue</Button>
          <Badge variant="live">Online</Badge>
        </div>
        {s === 'desk' && <Sticker eyebrow="Fun fact #1">I’ve eaten jollof in every region of Ghana.</Sticker>}
        {s === 'quiet' && (
          <span className="t-h2">
            <Scribble note="hey, it’s me">Bernard.</Scribble>
          </span>
        )}
        {s === 'quiet-serif' && (
          <Line progress={0.45}>
            <Line.Item n={1} passed>
              <span className="t-title">Whisper Studio</span>
            </Line.Item>
            <Line.Item n={2} current>
              <span className="t-title">BuddyVotes</span>
            </Line.Item>
          </Line>
        )}
      </div>
    </Scope>
  )
}

export function StylePage({ s }: { s: StyleName }) {
  const t = TOKENS[s]
  const copy = useCopy()
  // a style's page shows that style in every preview
  useEffect(() => setStyle(s), [s])
  const { mode } = usePrefs()
  const colours = { ...t.colors, ...t.extras } as Record<string, string>
  const keys = Object.keys(colours).filter((k) => !/Ink$|Wash$|Text$|Faint$|^mark|^line$|^danger|^live$|shadow|solid|paper-light|soft$|sun-\d|^biro$/.test(k)).slice(0, 10)
  return (
    <>
      <article className="main">
        <PageHead
          crumb={`Styles / ${STYLE_LABEL[s]}`}
          title={STYLE_LABEL[s]}
          titleClass={`h1 style-title style-title--${s}`}
          titleStyle={s}
          lede={COPY[s].lede}
          actions={
            <div className="page-actions">
              <button type="button" className="chip" onClick={() => copy(DESIGN_MD[s], 'DESIGN.md copied')}>DESIGN.md</button>
              <button type="button" className="chip" onClick={() => copy(JSON.stringify(t, null, 2), 'tokens.json copied')}>tokens.json</button>
              <button type="button" className="chip" onClick={() => copy(pencilPrompt(s), 'Pencil variables copied')}>Pencil variables</button>
            </div>
          }
        />
        <Hero s={s} />
        <Section id="installation" title="Installation">
          <Code tabs={shadcn(`add ${itemUrl(s)}`)} />
        </Section>
        <Section id="rules" title="Rules">
          <List items={COPY[s].rules} />
        </Section>
        <Section id="colour" title="Colour">
          <div className="swatches">
            {keys.map((k) => (
              <span key={k} className="swatches__item">
                <span className="swatches__chip" style={{ background: colours[k] }} />
                <span className="mono small">{k}</span>
                <span className="mono small soft">{colours[k]}</span>
              </span>
            ))}
          </div>
        </Section>
        <Section id="motion" title="Motion" lede={COPY[s].motion} />
        <Section
          id="globals-css"
          title="globals.css"
          lede={`Every variable, the theme and the base rules, exactly as the shadcn CLI writes them into your own stylesheet. ${GLOBALS_CSS[s].trimEnd().split('\n').length} lines.`}
        >
          <div className="globals">
            <Code tabs={[['globals.css', GLOBALS_CSS[s]]]} copyLabel="globals.css copied" />
          </div>
        </Section>
        <PrevNext href={`/styles/${s}`} />
      </article>
      <Rail items={['Installation', 'Rules', 'Colour', 'Motion', 'globals.css']} />
    </>
  )
}
