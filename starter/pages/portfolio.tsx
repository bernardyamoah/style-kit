import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { BLUR_FADE } from '@/lib/motion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Line } from '@/components/ui/line'
import { Scribble } from '@/components/ui/scribble'

// A one-page portfolio in the __STYLE__ style: an intro, then the things you
// made, newest first, along the line. The line inks as you scroll.

const THINGS = [
  { when: 'My own thing · 2026', title: 'The thing I’m making', body: 'One sentence on what it does and who it’s for.', live: true },
  { when: 'Work · 2025 – now', title: 'The last thing I shipped', body: 'What it is, and the one detail I’m proud of.' },
  { when: 'Work · 2024', title: 'Where it started', body: 'Where the idea came from.' },
]

export default function App() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      setProgress(max > 0 ? Math.min(1, scrollY / max + 0.15) : 0.4)
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  const passed = Math.floor(progress * THINGS.length)

  return (
    <main className="page" style={{ maxWidth: 760 }}>
      <motion.header className="stack" variants={BLUR_FADE} initial="hidden" animate="shown" custom={0}>
        <h1 className="t-display">
          Hi, I’m <Scribble note="hey, it’s me →">__NAME__</Scribble>.
        </h1>
        <p className="t-body sk-soft">I make things for the web and for phones. Below is everything I’m proud of. Follow the line.</p>
        <div className="row">
          <Button render={<a href="mailto:hello@example.com" />}>Say hi</Button>
        </div>
      </motion.header>

      <section className="stack">
        <span className="sk-eyebrow">Things I’ve built · newest first</span>
        <Line progress={progress} label="you are here →">
          {THINGS.map((t, i) => (
            <Line.Item key={t.title} n={i + 1} passed={i < passed} current={i === passed}>
              <div className="stack" style={{ gap: 8 }}>
                <div className="row" style={{ gap: 10 }}>
                  <span className="sk-eyebrow">{t.when}</span>
                  {t.live && <Badge variant="live">Live</Badge>}
                </div>
                <h2 className="t-h1" style={{ margin: 0 }}>{t.title}</h2>
                <p className="t-body sk-soft" style={{ margin: 0 }}>{t.body}</p>
                <Button variant="link" render={<a href="#" />}>Have a look ↗</Button>
              </div>
            </Line.Item>
          ))}
        </Line>
      </section>
    </main>
  )
}
