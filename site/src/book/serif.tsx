import { useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { A, ModeButton, Shot, TAKES, useMode, usePageStyle, useTake } from './kit'
import './book.css'
import './serif.css'

// Quiet serif, in quiet serif: one long page, hairlines, and a blue line down
// the margin that follows the reader. Stops fill as you pass them; the pencil
// rests above the section you're reading.

const SECTIONS = ['The feel', 'Where it came from', 'Type', 'Colour', 'Surfaces', 'Motion, as stills', 'Take it with you', 'The rules']

function useLine(count: number) {
  const col = useRef<HTMLDivElement>(null)
  const [tops, setTops] = useState<number[]>([])
  const [height, setHeight] = useState(1)
  const [active, setActive] = useState(0)
  useLayoutEffect(() => {
    const el = col.current
    if (!el) return
    const measure = () => {
      // each stop sits on its section's eyebrow line (offsets are from .bks-body)
      setTops([...el.querySelectorAll<HTMLElement>(':scope > .bks-sec > .bks-head > .bks-eyebrow')].map((e) => Math.round(e.offsetTop + e.offsetHeight / 2 - 13)))
      setHeight(el.parentElement?.offsetHeight || 1)
    }
    const onScroll = () => {
      const secs = [...el.querySelectorAll<HTMLElement>(':scope > .bks-sec')]
      const line = innerHeight * 0.4
      let i = 0
      secs.forEach((s, j) => {
        if (s.getBoundingClientRect().top <= line) i = j
      })
      setActive(i)
    }
    measure()
    onScroll()
    const ro = new ResizeObserver(() => {
      measure()
      onScroll()
    })
    ro.observe(el)
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      ro.disconnect()
      removeEventListener('scroll', onScroll)
    }
  }, [count])
  return { col, tops, height, active }
}

function Section({ n, title, children }: { n: number; title?: string; children: ReactNode }) {
  const id = `bks-s${n}`
  return (
    <section className="bks-sec" aria-labelledby={title ? id : undefined} aria-label={title ? undefined : SECTIONS[n - 1]}>
      <header className="bks-head">
        <p className="bks-eyebrow">
          {String(n).padStart(2, '0')} · {SECTIONS[n - 1]}
        </p>
        {title && <h2 id={id}>{title}</h2>}
      </header>
      {children}
    </section>
  )
}

const TYPE: [string, string, string][] = [
  ['Display · 44 / 1.05 · −1', 'bks-t-display', 'Things I’ve made'],
  ['Heading · 34 / 1.05', 'bks-t-h1', 'Whisper Studio'],
  ['Title · 22 / 1.25', 'bks-t-title', 'Making my own things'],
  ['Body · 18 / 1.55', 'bks-t-body', 'Drop in an interview and your Mac types it out, subtitles and all.'],
  ['Eyebrow · mono 11 · +1.2', 'bks-t-eyebrow', 'My own thing · 2026'],
  ['Hand · Caveat 18', 'bks-t-hand', 'you are here →'],
  ['Button · Geist 500 · 16', 'bks-t-button', 'The one sans: the blue button'],
]
const COLOURS: [string, string, string][] = [
  ['Biro', '#2A2AF5', '#5555FF · links #8585FF · line #7878FF'],
  ['Paper', '#F7F7F7', '#121212'],
  ['Ink', '#1F1F1F', '#EDEDED'],
  ['Ink soft', '#6C6C6C', '#A3A3A3'],
  ['Line', '#E5E5E5', '#2A2A2A'],
]
const RULES = ['One page, one column.', 'Newsreader 400. Never bold.', 'Labels and dates in mono caps.', 'Hairlines. No cards, no shadows.', 'Blue only for the line, stops, links and the button.', 'The button is the one sans.', 'Handwriting only by the pencil.', 'Newest first.']
const NAMES = ['The whole globals.css', 'Just the tokens', 'The shadcn command', 'A note for Claude']
const LINES = ['Every variable, the type, the line and the stops.', 'The colours, light and dark, and nothing else.', 'For an app you have; init for a new one.', 'Sets a project up in this style, start to finish.']
const CODE = [':root { --paper: #F7F7F7; … }', '--biro: #2A2AF5; --line: #E5E5E5;', 'npx shadcn@latest add …/quiet-serif.json', '“Set this project up in quiet serif…”']

/** Take a page: the biro line is under what you took the moment it's copied. */
function TakeSerif() {
  const { taken, take, live } = useTake('quiet-serif', 'Quiet serif', 2200)
  return (
    <Section n={7} title="Take a page">
      <p className="bks-text">The pencil underlines what you took.</p>
      <ol className="bks-rows bks-take">
        {TAKES.map((t, i) => (
          <li key={t.t}>
            <button type="button" className="bks-take-row" data-taken={taken === t.t || undefined} onClick={() => take(t.t, NAMES[i])}>
              <span className="bks-num" aria-hidden>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="bks-take-words">
                <span className="bks-take-name">
                  {NAMES[i]}
                  <svg className="bks-underline" viewBox="0 0 260 8" preserveAspectRatio="none" aria-hidden>
                    <path d="M2 5 C 40 2, 80 7, 120 4 S 200 3, 258 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <span className="bks-tip" aria-hidden />
                </span>
                <span className="bks-take-line">{LINES[i]}</span>
                <span className="bks-take-code">{CODE[i]}</span>
              </span>
              <span className="bks-take-act">
                <span className="bks-copy">Copy →</span>
                <span className="bks-copied" aria-hidden>
                  <b>Copied</b>
                  <i>on your clipboard</i>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      {live}
    </Section>
  )
}

export function BookSerif() {
  const mode = useMode()
  usePageStyle('quiet-serif')
  const { col, tops, height, active } = useLine(SECTIONS.length)
  const at = tops[active] ?? 0
  return (
    <div className="bk bks" data-style="quiet-serif" data-mode={mode}>
      <header className="bks-bar">
        <A href="/" className="bks-back">
          ← Style book
        </A>
        <div className="bks-bar-right">
          <span className="bks-eyebrow">No. 03 of 03</span>
          <A href="/" className="bks-link">
            Back to the start →
          </A>
          <ModeButton />
        </div>
      </header>

      <div className="bks-body">
        <div className="bks-rail" aria-hidden>
          <span className="bks-dashes" />
          <span className="bks-ink" style={{ transform: `scaleY(${at / height})` }} />
          {tops.map((y, i) => (
            <span key={i} className="bk-stop bks-stop" data-passed={i <= active || undefined} style={{ top: y }}>
              {i + 1}
            </span>
          ))}
          <span className="bks-pencil" data-hidden={active === 0 || undefined} style={{ transform: `translateY(${at - 168}px)` }}>
            <i className="bks-eraser" />
            <i className="bks-ferrule" />
            <i className="bks-body-p" />
            <i className="bks-wood" />
            <span className="bks-here">you are here →</span>
          </span>
        </div>

        <main className="bks-col" ref={col}>
          <Section n={1}>
            <h1>Quiet serif</h1>
            <p className="bks-text">A letter, not a desk. One long page, hairlines, no cards. A blue line shows how far you’ve read.</p>
            <Shot name="serif-hero" alt="Portfolio v3: the blue line with its stops and the pencil, beside Whisper Studio and Invoice Studio" className="bks-media" eager />
          </Section>

          <Section n={2} title="Version three of my portfolio">
            <p className="bks-text">Newest first, one column, a pencil showing where you are.</p>
            <div className="bks-two">
              <figure>
                <Shot name="serif-worked" alt="Portfolio v3: where I’ve worked, newest first, in hairline rows" className="bks-media" />
                <figcaption className="bks-eyebrow">Portfolio v3 · desktop · where I’ve worked</figcaption>
              </figure>
              <figure className="bks-phone">
                <Shot name="serif-phone" alt="Portfolio v3 on a phone: the blue line and the pencil between two projects" className="bks-media" />
                <figcaption className="bks-eyebrow">v3 · phone</figcaption>
              </figure>
            </div>
          </Section>

          <Section n={3} title="Regular weight, always">
            <ol className="bks-rows">
              {TYPE.map(([spec, cls, sample]) => (
                <li key={spec} className="bks-row">
                  <span className="bks-eyebrow bks-spec">{spec}</span>
                  <span className={cls}>{sample}</span>
                </li>
              ))}
            </ol>
            <p className="bks-text">Never bold. Size and tracking carry the hierarchy.</p>
          </Section>

          <Section n={4} title="Quiet’s colours, stricter">
            <p className="bks-text">Blue only for the line, stops, links and one button.</p>
            <ol className="bks-rows">
              {COLOURS.map(([n, l, d]) => (
                <li key={n} className="bks-row bks-colour">
                  <span className="bks-dots">
                    <span style={{ background: l }} data-on="light" />
                    <span style={{ background: d.slice(0, 7) }} data-on="dark" />
                  </span>
                  <span className="bks-colour-name">{n}</span>
                  <span className="bks-eyebrow">
                    Light {l} · dark {d}
                  </span>
                </li>
              ))}
            </ol>
          </Section>

          <Section n={5} title="Lines, not cards">
            <p className="bks-text">No shadows. The only sans is the blue button.</p>
            <div className="bks-demo">
              <div className="bks-demo-row">
                <span className="bks-eyebrow">May 2026 · now</span>
                <span className="bks-t-title">BuddyVotes</span>
                <span className="bks-t-body">I build the election software: voter lists, ballots and results night.</span>
              </div>
              <div className="bks-demo-side">
                <span className="bks-demo-media bks-eyebrow">Media · 14px corner · hairline</span>
                <span className="bks-button">Say hi</span>
                <span className="bks-eyebrow">Radii · 4 · 14 · 18 · pill</span>
              </div>
            </div>
          </Section>

          <Section n={6} title="The line follows the reader">
            <p className="bks-text">Scrolling inks the line. The pencil follows; stops fill as you pass.</p>
            <ol className="bks-stills">
              {[1, 2, 3].map((passed) => (
                <li key={passed}>
                  <span className="bks-still">
                    {[1, 2, 3, 4].map((i) => (
                      <span key={i} className="bks-still-row">
                        <span className="bk-stop bks-stop-sm" data-passed={i <= passed || undefined}>
                          {i}
                        </span>
                        <span className="bks-bar-line" data-on={i <= passed || undefined} style={{ width: i === passed ? 120 : 90 }} />
                        {i === passed && <span className="bks-hand">you are here</span>}
                      </span>
                    ))}
                  </span>
                  <span className="bks-eyebrow">{['1 · top of the page', '2 · halfway', '3 · near the end'][passed - 1]}</span>
                </li>
              ))}
            </ol>
            <p className="bks-eyebrow">Pencil · spring 220 / 30 · blur-fade 6 → 0, 500 ms · no stagger inside a paragraph</p>
          </Section>

          <TakeSerif />

          <Section n={8} title="Eight things I hold to">
            <ol className="bks-rows">
              {RULES.map((r, i) => (
                <li key={r} className="bks-row bks-rule">
                  <span className="bks-num" aria-hidden>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {r}
                </li>
              ))}
            </ol>
          </Section>

          <nav className="bks-end" aria-label="End of the book">
            <p>That’s the book. Thanks for reading.</p>
            <A href="/" className="bks-link">
              Back to the start →
            </A>
          </nav>
        </main>
      </div>
    </div>
  )
}
