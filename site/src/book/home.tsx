import { A, BOOK, ModeButton, Shot, useMode, usePageStyle } from './kit'
import './book.css'

// The front of the book: a short note, then the three styles, each drawn in
// its own style. The book's own voice is quiet serif.

export function BookHome() {
  const mode = useMode()
  usePageStyle('quiet-serif')
  return (
    <div className="bk bk-home" data-style="quiet-serif" data-mode={mode}>
      <header className="bk-bar">
        <A href="/" className="bk-wordmark">
          Bernard’s style book
        </A>
        <nav className="bk-nav" aria-label="Styles">
          {BOOK.map((b) => (
            <A key={b.s} href={b.href}>
              {b.label}
            </A>
          ))}
          <ModeButton />
        </nav>
      </header>

      <main>
        <section className="bkh-intro">
          <p className="bk-eyebrow">A style book · three styles · 2025 to 2026</p>
          <h1>Three looks I keep coming back to.</h1>
          <p className="bkh-lede">From my own apps. I keep them here so I stop rebuilding them from memory.</p>
        </section>

        <ol className="bkh-entries">
          <li className="bkh-desk" data-style="desk" data-mode={mode}>
            <p className="bk-eyebrow">No. 01 · since 2025</p>
            <h2>Desk</h2>
            <p className="bkh-line">Cream paper, ink outlines, bright stickers.</p>
            <figure className="bkh-moment">
              <span className="bkh-hand" aria-hidden>
                where it started →
              </span>
              <Shot name="home-desk" alt="subtrack’s home screen in desk: this month’s total on a sun card" className="bkh-phone only-light" />
              <Shot name="home-desk-dark" alt="subtrack’s home screen in desk, dark" className="bkh-phone only-dark" />
              <span className="bkh-sticker">subtrack, Mood A</span>
            </figure>
            <A href="/desk" className="bkh-pill">
              Open the desk page
            </A>
          </li>

          <li className="bkh-quiet" data-style="quiet" data-mode={mode}>
            <p className="bk-eyebrow">No. 02 · since 2026</p>
            <h2>Quiet</h2>
            <p className="bkh-line">Grey paper, hairlines, one blue pen.</p>
            <figure className="bkh-moment">
              <Shot name="home-quiet" alt="Quiet desk v2: coming-up payments and an invoice on grey paper" className="bkh-frame" />
              <span className="bkh-pen" aria-hidden>
                one pen, nothing else
              </span>
            </figure>
            <A href="/quiet" className="bkh-pill">
              Open the quiet page
            </A>
          </li>

          <li className="bkh-serif" data-style="quiet-serif" data-mode={mode}>
            <span className="bkh-rail" aria-hidden>
              <span className="bk-stop" data-passed>
                3
              </span>
            </span>
            <div className="bkh-serif-body">
              <p className="bk-eyebrow">No. 03 · since 2026</p>
              <h2>Quiet serif</h2>
              <p className="bkh-line">One long page, a serif, a blue line.</p>
              <figure className="bkh-moment">
                <Shot name="home-serif" alt="Portfolio v3: the blue line and the pencil beside Whisper Studio" className="bkh-frame" />
              </figure>
              <A href="/quiet-serif" className="bkh-link">
                Open the quiet serif page →
              </A>
            </div>
          </li>
        </ol>
      </main>

      <footer className="bk-colophon">
        <span>Set in Newsreader, Nunito, Geist and Caveat</span>
        <span>Bernard Yamoah · 2026</span>
      </footer>
    </div>
  )
}
