import type { ReactNode } from 'react'
import { A, ModeButton, Shot, TAKES, useMode, usePageStyle, useTake } from './kit'
import './book.css'
import './desk.css'

// Desk, in desk: cream paper, ink edges, hard shadows straight down.

function Section({ id, eyebrow, title, aside, children }: { id: string; eyebrow: string; title: string; aside?: string; children: ReactNode }) {
  return (
    <section className="bkd-sec" aria-labelledby={id}>
      <header className="bkd-head">
        <p className="bkd-eyebrow">{eyebrow}</p>
        <div className="bkd-title-row">
          <h2 id={id}>{title}</h2>
          {aside && (
            <span className="bkd-aside" aria-hidden>
              {aside}
            </span>
          )}
        </div>
      </header>
      {children}
    </section>
  )
}

const TYPE: [string, string, string, string][] = [
  ['Display', 'Nunito 900 · 52 / 1 · −1.5', 'bkd-t-display', 'GH₵ 1,863 this month'],
  ['Heading', 'Nunito 900 · 34 / 1.05', 'bkd-t-h1', 'Fourteen subscriptions'],
  ['Title', 'Nunito 900 · 17', 'bkd-t-title', 'Netflix, in 2 days'],
  ['Body', 'DM Sans 500 · 17 / 1.45', 'bkd-t-body', 'Finds every subscription nibbling at your cedis.'],
  ['Eyebrow', 'DM Sans 800 · 12 · +1, caps', 'bkd-t-eyebrow', 'Coming up'],
  ['Hand', 'Caveat 700 · 22', 'bkd-t-hand', 'retired since, RIP'],
  ['Mono', 'JetBrains Mono 500 · 13', 'bkd-t-mono', 'INV-0042 · paid'],
]
const STICKERS: [string, string, string][] = [
  ['Sun', 'sun', 'the main action'],
  ['Tomato', 'tomato', 'due soon, alerts'],
  ['Mint', 'mint', 'saved, done, live'],
  ['Sky', 'sky', 'focus'],
  ['Grape', 'grape', 'insights'],
  ['Bubble', 'bubble', 'play'],
]
const HEX: Record<string, string> = { sun: '#FFD23F', tomato: '#FF5A36', mint: '#3DDC97', sky: '#5BC0EB', grape: '#8B5CF6', bubble: '#FF9EC7' }
const MODES: [string, string, [string, string][]][] = [
  ['Light', 'light', [['paper', '#FFF4E0'], ['white', '#FFFFFF'], ['wash', '#FBE7C6'], ['ink', '#1E1712'], ['ink soft', '#6B5E52'], ['danger', '#C2381B']]],
  ['Dark', 'dark', [['paper', '#121214'], ['surface', '#1C1C1F'], ['wash', '#26262B'], ['ink', '#F5F5F2'], ['ink soft', '#C2C2CA'], ['danger', '#FF8A70']]],
]
const RULES = [
  'Cream paper, never white.',
  'Every object: a 2px ink edge, a hard shadow down.',
  'Nunito 900 for headings, DM Sans for text, Caveat for notes.',
  'The main action is a sun pill.',
  'One bright colour per object.',
  'Corners 14, 20, 26, and pills.',
  'Tilt objects up to 4°.',
  'Springs. Reduced motion places everything.',
]
const SHEET = ['sun', 'mint', 'sky', 'bubble']
const PEEK = [':root { --paper: #FFF4E0;', '--ink: #1E1712; --sun: …', 'npx shadcn@latest add …/desk.json', '“Set this project up in desk…”']

/** Peel a sticker: each one copies; the ink stamp says so the moment it works. */
function TakeDesk() {
  const { taken, take, live } = useTake('desk', 'Desk')
  return (
    <Section id="bkd-take" eyebrow="Take it with you" title="Peel a sticker" aside="it sticks to your clipboard">
      <div className="bkd-sheet">
        {TAKES.map((t, i) => (
          <button key={t.t} type="button" className="bkd-take" data-c={SHEET[i]} data-taken={taken === t.t || undefined} onClick={() => take(t.t, t.name)}>
            <span className="bkd-take-face">
              <span className="bkd-take-name">{t.name}</span>
              <span className="bkd-take-what">{t.what}</span>
              <span className="bkd-take-peek">{PEEK[i]}</span>
            </span>
            <span className="bkd-corner" aria-hidden />
            <span className="bkd-stamp" aria-hidden>
              <b>Copied</b>
              <small>{t.name}</small>
            </span>
          </button>
        ))}
      </div>
      {live}
    </Section>
  )
}

export function BookDesk() {
  const mode = useMode()
  usePageStyle('desk')
  return (
    <div className="bk bkd" data-style="desk" data-mode={mode}>
      <header className="bkd-bar">
        <A href="/" className="bkd-pill bkd-pill--white">
          ← Style book
        </A>
        <div className="bkd-bar-right">
          <span className="bkd-eyebrow">No. 01 of 03</span>
          <A href="/quiet" className="bkd-pill bkd-pill--white">
            Quiet →
          </A>
          <ModeButton />
        </div>
      </header>

      <main>
        <section className="bkd-hero">
          <div className="bkd-hero-words">
            <p className="bkd-eyebrow">No. 01 · since 2025</p>
            <h1>Desk</h1>
            <p className="bkd-tagline">Cream paper, ink outlines and six bright stickers. Everything is an object you could pick up.</p>
            <p className="bkd-hand bkd-hand--tomato">for things that should feel like toys</p>
          </div>
          <figure className="bkd-hero-stage">
            <Shot name="desk-hero" alt="My portfolio desk: a hello card, Penut, coming-up payments, a record player and a ballot, all in desk" className="bkd-hero-shot" eager />
            <span className="bkd-tag">my portfolio desk, 2026</span>
          </figure>
        </section>

        <Section id="bkd-from" eyebrow="Where it came from" title="Two apps, one desk" aside="↓ in order">
          <p className="bkd-story">It started as Mood A for subtrack. A year later it became my portfolio desk.</p>
          <div className="bkd-sources">
            <article className="bkd-card">
              <header className="bkd-card-head">
                <h3>subtrack · Mood A</h3>
                <span className="bkd-eyebrow">2025</span>
              </header>
              <div className="bkd-phones">
                <Shot name="subtrack-home" alt="subtrack’s home screen, light" className="bkd-phone" />
                <Shot name="subtrack-home-dark" alt="subtrack’s home screen, dark" className="bkd-phone" />
                <Shot name="subtrack-receipt" alt="A spending receipt from subtrack, as a sticker" className="bkd-receipt" />
              </div>
              <p className="bkd-note">Where it started.</p>
            </article>
            <article className="bkd-card">
              <header className="bkd-card-head">
                <h3>The portfolio desk</h3>
                <span className="bkd-eyebrow">2026</span>
              </header>
              <Shot name="desk-closeup" alt="The portfolio desk up close: the record player and a ballot card" className="bkd-closeup" />
              <p className="bkd-note">Projects as objects on a desk.</p>
            </article>
          </div>
        </Section>

        <Section id="bkd-type" eyebrow="Type" title="Heavy and rounded" aside="Nunito does the shouting">
          <div className="bkd-card bkd-rows">
            {TYPE.map(([role, spec, cls, sample]) => (
              <div key={role} className="bkd-row">
                <div className="bkd-row-label">
                  <b>{role}</b>
                  <span>{spec}</span>
                </div>
                <p className={cls}>{sample}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="bkd-colour" eyebrow="Colour" title="Six stickers on cream" aside="one per object, never mixed">
          <ul className="bkd-stickers">
            {STICKERS.map(([name, key, job]) => (
              <li key={key}>
                <span className="bkd-swatch" style={{ background: `var(--${key})` }} />
                <b>{name}</b>
                <span className="bkd-mono">
                  {HEX[key]} · {job}
                </span>
              </li>
            ))}
          </ul>
          <div className="bkd-modes">
            {MODES.map(([label, m, list]) => (
              <div key={m} className="bkd-mode" data-m={m}>
                <b>{label}</b>
                <ul>
                  {list.map(([n, hex]) => (
                    <li key={n}>
                      <span className="bkd-chip" style={{ background: hex }} />
                      <span>{n}</span>
                      <span className="bkd-mono">{hex}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section id="bkd-surface" eyebrow="Surfaces, shadows, corners" title="Hard shadows, straight down" aside="no blur, ever">
          <div className="bkd-shadows">
            <div className="bkd-card bkd-shadow-card">
              <b>At rest</b>
              <span>0 4px 0 ink. Everything sits on this.</span>
            </div>
            <div className="bkd-card bkd-shadow-card bkd-lifted">
              <b>Lifted</b>
              <span>0 12px 0 ink, while held.</span>
            </div>
            <div className="bkd-shadow-card bkd-sheet-card">
              <b>Sheets</b>
              <span>The one soft shadow, for sheets.</span>
            </div>
          </div>
          <ul className="bkd-corners">
            {[['sm · 14', 14, 120], ['md · 20', 20, 160], ['lg · 26', 26, 200], ['pill', 999, 220]].map(([n, r, w]) => (
              <li key={n as string}>
                <span style={{ width: w as number, height: r === 999 ? 64 : Math.round((w as number) * 0.62), borderRadius: r as number }} />
                <span className="bkd-mono">{n}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="bkd-motion" eyebrow="Motion, as stills" title="Things with weight" aside="press, land, get out of the way">
          <div className="bkd-card bkd-strip">
            <header>
              <h3>Press drops onto its shadow</h3>
              <span className="bkd-mono">120 ms down · 160 ms back · ease-out</span>
            </header>
            <ol className="bkd-stills">
              <li><span className="bkd-stage"><span className="bkd-btn">Add receipt</span></span><span className="bkd-mono">1 · at rest, shadow 4px</span></li>
              <li><span className="bkd-stage"><span className="bkd-btn bkd-btn--down">Add receipt</span></span><span className="bkd-mono">2 · pressed, y +4, shadow 0</span></li>
              <li><span className="bkd-stage"><span className="bkd-btn">Add receipt</span></span><span className="bkd-mono">3 · released, back in 160 ms</span></li>
            </ol>
          </div>
          <div className="bkd-card bkd-strip">
            <header>
              <h3>Things land with a little bounce</h3>
              <span className="bkd-mono">spring 420 / 28, mass 0.9</span>
            </header>
            <ol className="bkd-stills">
              <li><span className="bkd-stage"><span className="bkd-tile bkd-tile--up" /></span><span className="bkd-mono">1 · picked up, shadow 12px</span></li>
              <li><span className="bkd-stage"><span className="bkd-tile bkd-tile--over" /></span><span className="bkd-mono">2 · overshoot, 3px past</span></li>
              <li><span className="bkd-stage"><span className="bkd-tile" /></span><span className="bkd-mono">3 · settled</span></li>
            </ol>
          </div>
          <div className="bkd-card bkd-strip">
            <header>
              <h3>Blur-fade in, one after another</h3>
              <span className="bkd-mono">blur 10 → 0 · y +8 → 0 · 600 ms · 70 ms apart</span>
            </header>
            <ol className="bkd-stills">
              <li><span className="bkd-stage"><span className="bkd-chipcard bkd-fade-1" data-label="Netflix · GH₵ 140" aria-hidden /></span><span className="bkd-mono">1 · 0 ms, blurred, 8px low</span></li>
              <li><span className="bkd-stage"><span className="bkd-chipcard bkd-fade-2">Netflix · GH₵ 140</span></span><span className="bkd-mono">2 · 300 ms</span></li>
              <li><span className="bkd-stage"><span className="bkd-chipcard">Netflix · GH₵ 140</span></span><span className="bkd-mono">3 · 600 ms, sharp and placed</span></li>
            </ol>
          </div>
          <p className="bkd-note">Scribbles draw in, then boil. Reduced motion: everything just appears.</p>
        </Section>

        <TakeDesk />

        <Section id="bkd-rules" eyebrow="The rules" title="Eight things I hold to" aside="from docs/desk/DESIGN.md">
          <ol className="bkd-card bkd-rules">
            {RULES.map((r, i) => (
              <li key={r}>
                <span className="bkd-num" aria-hidden>
                  {i + 1}
                </span>
                {r}
              </li>
            ))}
          </ol>
        </Section>

        <nav className="bkd-next" aria-label="Next in the book">
          <div>
            <p className="bkd-eyebrow">Next in the book</p>
            <p className="bkd-next-line">Quiet: the same desk, tidied and turned down.</p>
          </div>
          <A href="/quiet" className="bkd-pill bkd-pill--sun">
            Turn the page →
          </A>
        </nav>
      </main>
    </div>
  )
}
