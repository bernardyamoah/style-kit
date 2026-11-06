import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardEyebrow, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Segmented } from '@/components/ui/segmented'
import { Sticker } from '@/components/ui/sticker'
import { Line } from '@/components/ui/line'
import { DESIGN_MD, REGISTRY, TOKENS, command, pencilPrompt } from '@/lib/kit'
import { STYLES, STYLE_LABEL, setStyle, usePrefs } from '@/lib/prefs'
import type { Mode, StyleName } from '@/lib/prefs'
import { useCopy } from '@/lib/copy'
import { CopyIcon, ICONS, Icon, Scope } from '@/ui/bits'

// Pick a style, a mode, a starting point and the components; the preview
// updates, and the bar at the bottom is the one command to run.

const FRAMEWORKS = [
  { value: 'vite', label: 'Vite', note: 'React, static' },
  { value: 'next', label: 'Next.js', note: 'App Router' },
]
const TABS = ['App', 'Components', 'Type', 'Colour'] as const
const SUB: Record<StyleName, string> = { desk: 'playful', quiet: 'calm', 'quiet-serif': 'editorial' }

function AppPreview({ s }: { s: StyleName }) {
  return (
    <div className="create-app">
      <div className="create-app__head">
        <div>
          <h2 className="t-display" style={{ margin: 0 }}>Hi, Ama.</h2>
          <p className="t-body sk-soft" style={{ margin: '6px 0 0' }}>3 things renew this week. Nothing you didn’t know about.</p>
        </div>
        <Badge variant="secondary">New</Badge>
      </div>
      <div className="create-app__grid">
        <Card render={<a href="#" />}>
          <CardHeader>
            <CardEyebrow>My own thing · 2026</CardEyebrow>
            <CardTitle>Whisper Studio</CardTitle>
            <CardDescription>Your Mac types out interviews and voice notes.</CardDescription>
          </CardHeader>
        </Card>
        {s === 'desk' ? (
          <Sticker eyebrow="This month" tilt={2}>GH₵ 640 · 7 subscriptions</Sticker>
        ) : (
          <Card>
            <CardHeader>
              <CardEyebrow>This month</CardEyebrow>
              <CardTitle>GH₵ 640</CardTitle>
              <CardDescription>7 subscriptions</CardDescription>
            </CardHeader>
          </Card>
        )}
        <Card>
          <CardHeader>
            <CardTitle>Remind me</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Field>
              <FieldLabel htmlFor="create-email">Email</FieldLabel>
              <Input id="create-email" type="email" placeholder="you@example.com" />
              <FieldDescription>We only send reminders.</FieldDescription>
            </Field>
            <div className="demo-row" style={{ justifyContent: 'flex-start' }}>
              <Button>Continue</Button>
              <Button variant="link" render={<a href="#" />}>Read the rules</Button>
            </div>
          </CardContent>
        </Card>
      </div>
      {s === 'quiet-serif' && (
        <Line progress={0.5}>
          <Line.Item n={1} passed><span className="t-title">Netflix · in 2 days</span></Line.Item>
          <Line.Item n={2} current><span className="t-title">Spotify · Thursday</span></Line.Item>
        </Line>
      )}
    </div>
  )
}

function ComponentsPreview() {
  const [v, setV] = useState('auto')
  return (
    <div className="create-components">
      <div className="demo-row">
        <Button>Continue</Button>
        <Button variant="secondary">Not now</Button>
        <Button variant="outline">Cancel</Button>
        <Button variant="link" render={<a href="#" />}>Read the rules</Button>
      </div>
      <div className="demo-row">
        <div style={{ width: 240 }}>
          <Field>
            <FieldLabel htmlFor="create-email-2">Email</FieldLabel>
            <Input id="create-email-2" placeholder="you@example.com" />
            <FieldDescription>We only send reminders.</FieldDescription>
          </Field>
        </div>
        <Segmented label="Mode" value={v} onChange={setV} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'auto', label: 'Auto' }]} />
        <Badge variant="secondary">New</Badge>
        <Badge variant="live">Online</Badge>
        <Badge>Picked</Badge>
      </div>
    </div>
  )
}

function TypePreview({ s }: { s: StyleName }) {
  const t = TOKENS[s].type
  return (
    <div className="create-type">
      {(['display', 'h2', 'body', 'eyebrow', 'hand', 'mono'] as const).map((r) => (
        <div key={r} className="create-type__row">
          <span className="ramp__label">{r} · {t[r].size}</span>
          <span className={`t-${r}`}>{r === 'display' ? 'Hi, Ama.' : r === 'h2' ? 'Three things renew this week' : r === 'body' ? 'Nothing you didn’t know about. Tap one to see where the money goes.' : r === 'eyebrow' ? 'Coming up' : r === 'hand' ? 'press the sun one ↑' : 'GH₵ 1,863'}</span>
        </div>
      ))}
    </div>
  )
}

function ColourPreview({ s }: { s: StyleName }) {
  const t = TOKENS[s]
  const named = s === 'desk' ? ['sun', 'tomato', 'mint', 'sky', 'grape', 'bubble'] : ['biro']
  const all = { ...t.colors, ...t.extras } as Record<string, string>
  return (
    <div className="create-colour">
      <div className="create-colour__row">
        {named.map((n) => (
          <span key={n} className="create-colour__big" style={{ background: all[n] }}>
            <span>{n}</span>
          </span>
        ))}
      </div>
      <div className="create-colour__row">
        {['paper', 'surface', 'wash', 'inkSoft', 'ink'].map((n) => (
          <span key={n} className="create-colour__small">
            <span className="create-colour__chip" style={{ background: `var(--${n.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())})` }} />
            <span className="small">{n}</span>
          </span>
        ))}
      </div>
      <p className="t-hand sk-soft">{t.accent.rule.split('.')[0]}.</p>
    </div>
  )
}

export function Create() {
  const { style, mode } = usePrefs()
  const [framework, setFramework] = useState('vite')
  const [m, setM] = useState<Mode>(mode)
  const [name, setName] = useState('my-app')
  const [tab, setTab] = useState<(typeof TABS)[number]>('App')
  const [picked, setPicked] = useState<string[]>(['button', 'card', 'field', 'badge', 'segmented', 'sheet', 'toast', 'skeleton'])
  const copy = useCopy()
  const cmd = command({ style, framework, name, components: picked })
  const prompt = `Start a new project with style-kit.\n\n${cmd}\n\nThen design every screen in Pencil before building. Follow this DESIGN.md:\n\n${DESIGN_MD[style]}`

  return (
    <div className="create">
      <aside className="create__panel">
        <div className="create__group">
          <span className="eyebrow">Style</span>
          {STYLES.map((s) => (
            <button key={s} type="button" className="create__style" aria-pressed={style === s} onClick={() => setStyle(s)}>
              <Scope style={s} mode="light" className="create__thumb">
                <span className={`style-title style-title--${s}`}>Aa</span>
              </Scope>
              <span className="create__style-text">
                <strong>{STYLE_LABEL[s]}</strong>
                <span className="small soft">{SUB[s]}</span>
              </span>
              {style === s && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
        <div className="create__group">
          <span className="eyebrow">Mode</span>
          <Segmented label="Mode" value={m} onChange={(v) => setM(v as Mode)} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'auto', label: 'Auto' }]} />
        </div>
        <div className="create__group">
          <span className="eyebrow">Framework</span>
          {FRAMEWORKS.map((f) => (
            <label key={f.value} className="create__radio">
              <input type="radio" name="framework" checked={framework === f.value} onChange={() => setFramework(f.value)} />
              <strong>{f.label}</strong>
              <span className="small soft">{f.note}</span>
            </label>
          ))}
        </div>
        <div className="create__group">
          <span className="eyebrow">Components</span>
          <div className="create__chips">
            {REGISTRY.filter((c) => !('source' in c)).map((c) => (
              <button
                key={c.name}
                type="button"
                className="create__chip"
                aria-pressed={picked.includes(c.name)}
                onClick={() => setPicked((p) => (p.includes(c.name) ? p.filter((x) => x !== c.name) : [...p, c.name]))}
              >
                {c.title}
              </button>
            ))}
          </div>
        </div>
        <div className="create__group">
          <label className="eyebrow" htmlFor="create-name">Name</label>
          <input id="create-name" className="create__name" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value.replace(/[^a-z0-9-]/gi, '-').toLowerCase())} />
        </div>
      </aside>

      <section className="create__preview">
        <div className="create__bar">
          <div className="tabs tabs--pill" role="tablist">
            {TABS.map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} className="tab" onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
          <span className="eyebrow">{STYLE_LABEL[style]} · {m}</span>
        </div>
        <Scope style={style} mode={m} className="create__window">
          {tab === 'App' && <AppPreview s={style} />}
          {tab === 'Components' && <ComponentsPreview />}
          {tab === 'Type' && <TypePreview s={style} />}
          {tab === 'Colour' && <ColourPreview s={style} />}
        </Scope>
      </section>

      <div className="create__command">
        <code className="create__cmd" tabIndex={0} aria-label="Command">
          <span className="soft">$</span> {cmd}
        </code>
        <div className="create__actions">
          <button type="button" className="chip" onClick={() => copy(prompt, 'Prompt copied, with DESIGN.md')}>
            <Icon d={ICONS.sparkles} size={13} /> Copy prompt
          </button>
          <button type="button" className="chip" onClick={() => copy(pencilPrompt(style), 'Pencil setup copied: paste it into Claude with Pencil open')}>
            <Icon d={ICONS.pen} size={13} /> Open in Pencil
          </button>
          <button type="button" className="pill pill--accent" onClick={() => copy(cmd, 'Command copied')}>
            <CopyIcon /> Copy command
          </button>
        </div>
      </div>
    </div>
  )
}
