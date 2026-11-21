import type { ReactNode } from 'react'
import { A, ModeButton, Shot, TAKES, useMode, usePageStyle, useTake } from './kit'
import './book.css'
import './quiet.css'

// Quiet, in quiet: grey paper, white cards on hairlines, Geist, one biro blue.

function Section({ id, eyebrow, title, note, children }: { id: string; eyebrow: string; title: string; note?: string; children: ReactNode }) {
  return (
    <section className="bkq-sec" aria-labelledby={id}>
      <header className="bkq-head">
        <p className="bkq-eyebrow">{eyebrow}</p>
        <div className="bkq-title-row">
          <h2 id={id}>{title}</h2>
          {note && (
            <span className="bkq-pen" aria-hidden>
              {note}
            </span>
          )}
        </div>
      </header>
      {children}
    </section>
  )
}

const TYPE: [string, string, string, string][] = [
  ['Display', 'Geist 500 · 52 / 1 · −1.5', 'bkq-t-display', 'Hi, I’m Bernard.'],
  ['Heading', 'Geist 500 · 34 / 1.1 · −0.8', 'bkq-t-h1', 'Things I’ve built'],
  ['Title', 'Geist 500 · 17', 'bkq-t-title', 'Whisper Studio'],
  ['Body', 'Geist 400 · 17 / 1.45', 'bkq-t-body', 'Your Mac types it out. Nobody listening in.'],
  ['Eyebrow', 'Geist 500 · 12 · +1, caps', 'bkq-t-eyebrow', 'Coming up'],
  ['Hand', 'Caveat 500 · 22, pen or pencil', 'bkq-t-hand', 'retired since, RIP'],
  ['Mono', 'JetBrains Mono 400 · 13', 'bkq-t-mono', 'last thing I shipped · 2 h ago'],
]
const MODES: [string, string, [string, string][]][] = [
  ['Light', 'light', [['paper', '#F7F7F7'], ['card', '#FFFFFF'], ['wash', '#EFEFEF'], ['line', '#E5E5E5'], ['ink soft', '#6C6C6C'], ['ink', '#1F1F1F']]],
  ['Dark', 'dark', [['paper', '#121212'], ['card', '#1B1B1B'], ['wash', '#242424'], ['line', '#2A2A2A'], ['ink soft', '#A3A3A3'], ['ink', '#EDEDED']]],
]
const RULES = [
  'White cards, a hairline, a soft lift.',
  'Geist only. No bold.',
  'If it’s blue, you can press it.',
  'Colour comes from content.',
  'Tight tracking on big type, none on body.',
  'Pills for actions, 16px corners for cards.',
  'Notes in pen or pencil, never both.',
  'Things sit straight.',
]
const PEEK = [':root { --paper: #F7F7F7;', '--biro: #2A2AF5; …', 'npx shadcn@latest add …/quiet.json', '“Set this project up in quiet…”']

/** Take a card: the biro tick is in the circle the moment the copy works. */
function TakeQuiet() {
  const { taken, take, live } = useTake('quiet', 'Quiet', 2000)
  return (
    <Section id="bkq-take" eyebrow="Take it with you" title="Take a card" note="I’ll tick the one you took">
      <div className="bkq-cards">
        {TAKES.map((t, i) => (
          <button key={t.t} type="button" className="bkq-take" data-taken={taken === t.t || undefined} onClick={() => take(t.t, t.name)}>
            <span className="bkq-take-top">
              <span className="bkq-take-name">{t.name}</span>
              <span className="bkq-tick" aria-hidden>
                <svg viewBox="0 0 24 24" width="14" height="14">
                  <path d="M20 6 9 17l-5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </span>
            <span className="bkq-take-line">{t.what}</span>
            <span className="bkq-take-line bkq-take-code">{PEEK[i]}</span>
            <span className="bkq-take-done" aria-hidden>
              taken, it’s on your clipboard
            </span>
          </button>
        ))}
      </div>
      {live}
    </Section>
  )
}

export function BookQuiet() {
  const mode = useMode()
  usePageStyle('quiet')
  return (
    <div className="bk bkq" data-style="quiet" data-mode={mode}>
      <header className="bkq-bar">
        <A href="/" className="bkq-pill">
          ← Style book
        </A>
        <div className="bkq-bar-right">
          <span className="bkq-eyebrow">No. 02 of 03</span>
          <A href="/quiet-serif" className="bkq-pill">
            Quiet serif →
          </A>
          <ModeButton />
        </div>
      </header>

      <main>
        <section className="bkq-hero">
          <div className="bkq-hero-words">
            <p className="bkq-eyebrow">No. 02 · since 2026</p>
            <h1>Quiet</h1>
            <p className="bkq-tagline">Grey paper, hairlines and one blue pen. The desk, turned down.</p>
            <p className="bkq-pen bkq-pen--big">if it’s blue, you can press it</p>
          </div>
          <Shot name="quiet-hero" alt="Quiet desk v2: the hello card, Penut and coming-up payments on grey paper, with one blue pen" className="bkq-hero-shot" eager />
        </section>

        <Section id="bkq-from" eyebrow="Where it came from" title="The desk, turned down" note="v1, then v2">
          <p className="bkq-story">A desk I could leave open all day. v1 swapped colour for one blue pen; v2 dropped the outlines.</p>
          <div className="bkq-sources">
            <article className="bkq-card">
              <header className="bkq-card-head">
                <h3>Quiet desk · v1</h3>
                <span className="bkq-mono">2026</span>
              </header>
              <Shot name="quiet-v1" alt="Quiet desk v1: the hello card and Penut on grey paper" className="bkq-frame" />
              <p className="bkq-note">Grey paper and one biro blue.</p>
            </article>
            <article className="bkq-card">
              <header className="bkq-card-head">
                <h3>Quiet desk · v2</h3>
                <span className="bkq-mono">2026</span>
              </header>
              <Shot name="quiet-v2" alt="Quiet desk v2: coming-up payments and an invoice, no outlines" className="bkq-frame" />
              <p className="bkq-note">No outlines, softer lifts.</p>
            </article>
            <article className="bkq-card bkq-card--phone">
              <header className="bkq-card-head">
                <h3>v2 · phone</h3>
              </header>
              <Shot name="quiet-phone" alt="Quiet desk v2 on a phone" className="bkq-frame" />
              <p className="bkq-note">One column, same calm.</p>
            </article>
          </div>
        </Section>

        <Section id="bkq-type" eyebrow="Type" title="Geist for everything" note="no bold, ever">
          <div className="bkq-card bkq-rows">
            {TYPE.map(([role, spec, cls, sample]) => (
              <div key={role} className="bkq-row">
                <div className="bkq-row-label">
                  <b>{role}</b>
                  <span>{spec}</span>
                </div>
                <p className={cls}>{sample}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="bkq-colour" eyebrow="Colour" title="Ink, grey, white and one pen" note="the only ink that isn’t black">
          <div className="bkq-colours">
            <div className="bkq-biro">
              <b>Biro</b>
              <span>#2A2AF5 · actions, links, the pen. Dark: #5555FF, links #8585FF</span>
            </div>
            <div className="bkq-modes">
              {MODES.map(([label, m, list]) => (
                <div key={m} className="bkq-mode" data-m={m}>
                  <b>{label}</b>
                  <ul>
                    {list.map(([n, hex]) => (
                      <li key={n}>
                        <span className="bkq-dot" style={{ background: hex }} />
                        <span>
                          {n}
                          <small>{hex}</small>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <p className="bkq-note">Other colour comes from content, never the interface.</p>
        </Section>

        <Section id="bkq-surface" eyebrow="Surfaces, shadows, corners" title="White cards that barely lift" note="hairline first">
          <div className="bkq-shadows">
            <div className="bkq-card bkq-shadow">
              <b>At rest</b>
              <span>1px hairline and a soft two-layer lift.</span>
            </div>
            <div className="bkq-card bkq-shadow bkq-lifted">
              <b>Lifted</b>
              <span>A deeper lift.</span>
            </div>
            <div className="bkq-card bkq-shadow bkq-sheetshadow">
              <b>Sheets</b>
              <span>For sheets and dialogs over the page.</span>
            </div>
          </div>
          <ul className="bkq-corners">
            {[['sm · 6', 6, 110], ['md · 10', 10, 150], ['lg · 16', 16, 190], ['pill', 999, 200]].map(([n, r, w]) => (
              <li key={n as string}>
                <span style={{ width: w as number, height: r === 999 ? 56 : Math.round((w as number) * 0.6), borderRadius: r as number }} />
                <span className="bkq-mono">{n}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="bkq-motion" eyebrow="Motion, as stills" title="The desk’s motion, turned down" note="settles, never bounces">
          <div className="bkq-card bkq-strip">
            <header>
              <h3>Press scales to 0.97</h3>
              <span className="bkq-mono">120 ms in · 160 ms out · ease-out</span>
            </header>
            <ol className="bkq-stills">
              <li><span className="bkq-stage"><span className="bkq-btn">Say hi</span></span><span className="bkq-mono">1 · at rest</span></li>
              <li><span className="bkq-stage"><span className="bkq-btn bkq-btn--pressed">Say hi</span></span><span className="bkq-mono">2 · pressed, scale 0.97</span></li>
              <li><span className="bkq-stage"><span className="bkq-btn">Say hi</span></span><span className="bkq-mono">3 · released, 160 ms</span></li>
            </ol>
          </div>
          <div className="bkq-card bkq-strip">
            <header>
              <h3>Blur-fade in, softer than the desk</h3>
              <span className="bkq-mono">blur 6 → 0 · y +6 → 0 · 500 ms · 60 ms apart</span>
            </header>
            <ol className="bkq-stills">
              <li><span className="bkq-stage"><span className="bkq-chip bkq-fade-1" data-label="Spotify · GH₵ 39" aria-hidden /></span><span className="bkq-mono">1 · 0 ms</span></li>
              <li><span className="bkq-stage"><span className="bkq-chip bkq-fade-2">Spotify · GH₵ 39</span></span><span className="bkq-mono">2 · 250 ms</span></li>
              <li><span className="bkq-stage"><span className="bkq-chip">Spotify · GH₵ 39</span></span><span className="bkq-mono">3 · 500 ms, settled</span></li>
            </ol>
          </div>
          <div className="bkq-card bkq-strip">
            <header>
              <h3>Lifting deepens the shadow</h3>
              <span className="bkq-mono">spring 380 / 34, almost no overshoot</span>
            </header>
            <ol className="bkq-stills">
              <li><span className="bkq-stage"><span className="bkq-tile" /></span><span className="bkq-mono">1 · at rest</span></li>
              <li><span className="bkq-stage"><span className="bkq-tile bkq-tile--held" /></span><span className="bkq-mono">2 · held, lifted 4px</span></li>
              <li><span className="bkq-stage"><span className="bkq-tile" /></span><span className="bkq-mono">3 · set down, no bounce</span></li>
            </ol>
          </div>
          <p className="bkq-note">Scribbles draw in, no boil. Reduced motion: things just appear.</p>
        </Section>

        <TakeQuiet />

        <Section id="bkq-rules" eyebrow="The rules" title="Eight things I hold to" note="from docs/quiet/DESIGN.md">
          <ol className="bkq-card bkq-rules">
            {RULES.map((r, i) => (
              <li key={r}>
                <span className="bkq-num" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {r}
              </li>
            ))}
          </ol>
        </Section>

        <nav className="bkq-next" aria-label="Next in the book">
          <div>
            <p className="bkq-eyebrow">Next in the book</p>
            <p className="bkq-next-line">Quiet serif: one long page and a blue line.</p>
          </div>
          <A href="/quiet-serif" className="bkq-pill bkq-pill--biro">
            Turn the page →
          </A>
        </nav>
      </main>
    </div>
  )
}
