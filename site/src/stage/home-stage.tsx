import type { CSSProperties } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { STYLES, type StyleName } from '@/lib/prefs'
import { Scope } from '@/ui/bits'
import { Stage } from './kit/stage'
import { Caret, Prompt, Window } from './kit/window'
import type { Act } from './kit/act'
import './kit/stageshow.css'
import './home-stage.css'

// The homepage scene. A terminal adds a style; the invoice app beside it,
// built from the real registry components, takes the new look one component
// at a time. Desk, quiet, quiet serif, and back to desk, so the loop closes
// on the frame it opened with.

type Entry = { id: number; style: StyleName; done: boolean }
type S = { style: StyleName; typed: string; typing: boolean; log: Entry[] }

const lines = (log: Entry[]) => log.reduce((n, e) => n + (e.done ? 2 : 1), 1)
const cmd = (s: StyleName) => `npx shadcn add @style-kit/${s}`
const NEXT: StyleName[] = ['quiet', 'quiet-serif', 'desk']

// The terminal opens on the last two runs of the loop before, so the seam
// shows the same lines it ends on.
const initial: S = {
  style: 'desk',
  typed: '',
  typing: false,
  log: [
    { id: -2, style: 'quiet-serif', done: true },
    { id: -1, style: 'desk', done: true },
  ],
}

// The frame that tells it alone: quiet has just landed.
const poster: S = {
  ...initial,
  style: 'quiet',
  log: [
    { id: -1, style: 'desk', done: true },
    { id: 0, style: 'quiet', done: true },
  ],
}

async function script(a: Act<S>) {
  let id = 0
  for (const style of NEXT) {
    await a.wait(700)
    await a.set({ typing: true })
    await a.type('typed', cmd(style))
    await a.set({ typing: false })
    await a.wait(250)
    await a.key('enter')
    const n = id++
    await a.set((s) => ({ typed: '', log: [...s.log, { id: n, style, done: false }] }))
    await a.wait(450)
    await a.set((s) => ({ log: s.log.map((e) => (e.id === n ? { ...e, done: true } : e)) }))
    await a.wait(120)
    await a.mark(style)
    await a.set({ style })
    await a.wait(2000)
  }
  // the terminal now shows the same two runs it opened with: trim the history
  // back to them without a frame of motion
  await a.snap({ log: initial.log })
}

const at = (i: number) => ({ '--i': i }) as CSSProperties

// One style's invoice. It's drawn in three planes, each holding all three
// styles: the page, the card's surface and the card's contents. Contents sit
// above every surface, so as the styles cross over, a piece of the old card is
// never hidden under the new card's blank surface.
function Invoice({ style, on, plane }: { style: StyleName; on: boolean; plane: 'page' | 'shell' | 'content' }) {
  return (
    <div className="hs-layer" data-on={on || undefined}>
      <Scope style={style} className={`hs-page${plane === 'page' ? ' hs-w' : ''}`}>
        {plane !== 'page' && (
          <Card className={`hs-card${plane === 'shell' ? ' hs-w' : ''}`} style={at(0)}>
            <CardHeader className="hs-piece" style={at(1)}>
              <CardTitle>New invoice</CardTitle>
              <CardDescription>Due in 14 days</CardDescription>
              <CardAction>
                <Badge variant="secondary">Draft</Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="hs-fields">
              <div className="hs-field hs-piece" style={at(2)}>
                <Label>Client</Label>
                <Input defaultValue="Ama Owusu" readOnly tabIndex={-1} />
              </div>
              <div className="hs-field hs-piece" style={at(3)}>
                <Label>Amount</Label>
                <Input defaultValue="GH₵ 1,200.00" readOnly tabIndex={-1} />
              </div>
            </CardContent>
            <CardFooter className="hs-actions hs-piece" style={at(4)}>
              <Button tabIndex={-1}>Send invoice</Button>
            </CardFooter>
          </Card>
        )}
      </Scope>
    </div>
  )
}

const PLANES = ['page', 'shell', 'content'] as const

export function HomeStage({ dark }: { dark: boolean }) {
  return (
    <Stage
      width={720}
      height={480}
      compact={{ below: 560, width: 358, height: 432 }}
      initial={initial}
      poster={poster}
      script={script}
      keys={{ wide: 'bottom-right', compact: 'bottom-right' }}
      theme={dark ? 'dark' : 'light'}
      className="hs"
    >
      {(s, _rect, layout) => {
        // five lines show in the terminal, four on the phone
        const rows = layout === 'compact' ? 4 : 5
        return (
        <>
          <Window className="hs-app">
            {/* real components, so they're inert: nothing in a picture takes focus */}
            <div className="hs-stack" inert>
              {PLANES.map((plane) => (
                <div key={plane} className={`hs-plane hs-plane--${plane}`}>
                  {STYLES.map((st) => (
                    <Invoice key={st} style={st} plane={plane} on={s.style === st} />
                  ))}
                </div>
              ))}
            </div>
          </Window>

          <Window chrome="terminal" title="app — zsh" className="hs-term">
            <div className="hs-lines">
              {/* the track slides up a line as each one is added */}
              <div className="hs-track" style={{ '--shift': Math.max(0, lines(s.log) - rows) } as CSSProperties}>
                {s.log.map((e, k) => {
                  // a line above the five showing fades as it slides out
                  const first = s.log.slice(0, k).reduce((n, x) => n + (x.done ? 2 : 1), 0)
                  const off = (n: number) => n < lines(s.log) - rows || undefined
                  return (
                    <div key={e.id} className="hs-run" data-snap>
                      <Prompt path="~/app" data-off={off(first)}>{cmd(e.style)}</Prompt>
                      {e.done && <div className="ok hs-out" data-off={off(first + 1)}>✓ Updated src/index.css</div>}
                    </div>
                  )
                })}
                <Prompt path="~/app" key={`prompt-${lines(s.log) % 6}`} className="hs-new" data-snap>
                  <span data-typing>{s.typed}</span>
                  <Caret still={s.typing} />
                </Prompt>
              </div>
            </div>
          </Window>
        </>
        )
      }}
    </Stage>
  )
}
