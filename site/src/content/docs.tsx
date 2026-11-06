import type { ReactNode } from 'react'
import { Code, List, Scope, Steps, Table } from '@/ui/bits'
import { REGISTRY_URL, TOKENS, contrast, darkColors, itemUrl, shadcn } from '@/lib/kit'
import { STYLES, STYLE_LABEL, usePrefs } from '@/lib/prefs'
import type { StyleName } from '@/lib/prefs'

// Get started and Foundations pages, from the approved designs. Tables that
// show token values read them from styles/*.json, so they never go stale.

export type DocSection = { title: string; lede?: ReactNode; body?: ReactNode }
export type Doc = { slug: string; group: 'Get started' | 'Foundations'; title: string; lede: string; credit?: boolean; sections: DocSection[] }

const Credit = () => (
  <p className="credit">
    After Emil Kowalski’s animation principles.{' '}
    <a className="link" href="https://github.com/emilkowalski/skills" target="_blank" rel="noreferrer">github.com/emilkowalski/skills ↗</a>
  </p>
)

const ROLES: [string, string][] = [['paper', 'The page'], ['surface', 'Cards, sheets, inputs'], ['wash', 'Code, wells, hover'], ['ink', 'Text'], ['inkSoft', 'Secondary text'], ['line', 'Hairlines, borders'], ['accent', 'The primary button'], ['accentText', 'Links'], ['mark', 'The line, stops, scribbles'], ['live', 'Online, saved, done'], ['danger', 'Errors']]
const kebab = (k: string) => k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())

function Swatch({ hex }: { hex: string }) {
  return (
    <span className="swatch-cell">
      <span className="swatch" style={{ background: hex }} />
      <span className="mono">{hex}</span>
    </span>
  )
}

function ColourTable({ style }: { style: StyleName }) {
  const t = TOKENS[style]
  const dark = darkColors(style)
  const light = t.colors as Record<string, string>
  return <Table head={['Token', 'Light', 'Dark', 'Used for']} rows={ROLES.map(([k, use]) => [`--${kebab(k)}`, <Swatch hex={light[k]} />, <Swatch hex={dark[k]} />, use])} />
}

function Pairs({ style }: { style: StyleName }) {
  const light = TOKENS[style].colors as Record<string, string>
  const dark = darkColors(style)
  const pairs: [string, string][] = [['ink', 'paper'], ['inkSoft', 'paper'], ['accentText', 'paper'], ['accentInk', 'accent']]
  return (
    <div className="grid-2">
      {pairs.map(([f, b]) => (
        <div key={f} className="pair">
          <div className="pair__samples">
            {[light, dark].map((c, i) => {
              const r = contrast(c[f], c[b])
              const ok = r >= 4.5
              return (
                <div key={i} className="pair__sample" style={{ background: c[b], color: c[f] }}>
                  <span className="pair__aa">Aa Say hi</span>
                  <span className="pair__ratio">
                    <span className="dot" style={{ background: ok ? '#22C55E' : '#F59E0B' }} />
                    {r.toFixed(2)}:1 · {ok ? 'AA' : 'just under AA'}
                  </span>
                </div>
              )
            })}
          </div>
          <span className="pair__name mono">
            {kebab(f)} on {kebab(b)}
          </span>
        </div>
      ))}
    </div>
  )
}

function Ramps() {
  return (
    <div className="grid-3">
      {STYLES.map((s) => (
        <Scope key={s} style={s} className="tile ramp">
          <span className="sk-eyebrow">Eyebrow · {STYLE_LABEL[s]}</span>
          {(['display', 'h1', 'h2', 'title', 'body', 'small'] as const).map((r) => (
            <div key={r} className="ramp__row">
              <span className="ramp__label">{r} · {TOKENS[s].type[r].size}</span>
              <span className={`t-${r}`}>{r === 'body' || r === 'small' ? 'Your Mac types it out.' : 'Whisper'}</span>
            </div>
          ))}
          <span className="t-mono">mono · GH₵ 1,863</span>
          <span className="t-hand" style={{ color: 'var(--scribble-note, var(--accent-text))' }}>hand · hey, it’s me →</span>
        </Scope>
      ))}
    </div>
  )
}

function Radii() {
  return (
    <div className="grid-3">
      {STYLES.map((s) => (
        <Scope key={s} style={s} className="tile">
          <span className="sk-eyebrow">{STYLE_LABEL[s]}</span>
          <div className="demo-row" style={{ justifyContent: 'flex-start', alignItems: 'flex-end' }}>
            {(['sm', 'md', 'lg', 'pill'] as const).map((r) => (
              <span key={r} className="shape-cell">
                <span className="shape" style={{ borderRadius: `var(--r-${r})`, width: r === 'pill' ? 56 : 44 }} />
                <span className="ramp__label">{r} {r === 'pill' ? '' : TOKENS[s].radii[r]}</span>
              </span>
            ))}
          </div>
        </Scope>
      ))}
    </div>
  )
}

function Shadows() {
  return (
    <div className="grid-3">
      {STYLES.map((s) => (
        <Scope key={s} style={s} className="tile">
          <span className="sk-eyebrow">{STYLE_LABEL[s]}</span>
          <div className="demo-row" style={{ justifyContent: 'flex-start', paddingBottom: 14 }}>
            {(['rest', 'lift', 'pressed'] as const).map((k) => (
              <span key={k} className="shape-cell">
                <span className="shape" style={{ boxShadow: `var(--shadow-${k})`, width: 60, transform: k === 'pressed' ? 'var(--button-press)' : undefined }} />
                <span className="ramp__label">{k === 'lift' ? 'lifted' : k}</span>
              </span>
            ))}
          </div>
        </Scope>
      ))}
    </div>
  )
}

const REGISTRY_JSON = `{\n  "registries": {\n    "@style-kit": "${REGISTRY_URL}/{name}.json"\n  }\n}`
const addRegistry = { title: 'Add the registry', text: <>In <code className="mono">components.json</code>, so <code className="mono">@style-kit/…</code> resolves.</>, body: <Code tabs={[['components.json', REGISTRY_JSON]]} /> }
const addComponents = { title: 'Add components', body: <Code tabs={shadcn('add @style-kit/button @style-kit/card')} /> }

/** shadcn's "Use the CLI" path, with the style picked at the top of the site. */
function NewProject() {
  const { style } = usePrefs()
  return (
    <Steps
      items={[
        { title: 'Create the project', text: <>The style comes with it. For Next.js, use <code className="mono">-t next</code>.</>, body: <Code tabs={shadcn(`init -t vite --name my-app ${itemUrl(style)}`)} /> },
        addRegistry,
        addComponents,
      ]}
    />
  )
}

/** shadcn's "Existing project" path. */
function ExistingProject() {
  const { style } = usePrefs()
  return (
    <Steps
      items={[
        addRegistry,
        { title: 'Add a style and components', body: <Code tabs={shadcn(`add @style-kit/${style} @style-kit/button`)} /> },
      ]}
    />
  )
}

const RULE: Record<StyleName, string> = {
  desk: 'Sun is the action. One sticker colour per thing.',
  quiet: 'One blue, for links and the main button.',
  'quiet-serif': 'Blue only for the line, links and one button.',
}

export const DOCS: Doc[] = [
  {
    slug: 'introduction',
    group: 'Get started',
    title: 'Introduction',
    lede: 'Three styles for shadcn/ui. Pick one, and every component takes its look.',
    sections: [
      { title: 'The styles', body: <Table head={['Style', 'Looks like']} rows={[['desk', 'Cream paper, ink outlines, stickers'], ['quiet', 'Grey paper, Geist, one blue'], ['quiet-serif', 'Newsreader, one page, a blue line']]} /> },
      { title: 'Try it', body: <Code tabs={shadcn(`add ${itemUrl('quiet')}`)} /> },
      { title: 'Credits', lede: <>Built on <a className="link" href="https://github.com/shadcn-ui/ui" target="_blank" rel="noreferrer">shadcn/ui</a> and Base UI, with motion after <a className="link" href="https://github.com/emilkowalski/skills" target="_blank" rel="noreferrer">Emil Kowalski</a>. Every licence is in the <a className="link" href="https://github.com/bernardyamoah/style-kit#credits" target="_blank" rel="noreferrer">README</a>.</> },
    ],
  },
  {
    slug: 'installation',
    group: 'Get started',
    title: 'Installation',
    lede: 'Use the shadcn CLI.',
    sections: [
      { title: 'New project', body: <NewProject /> },
      { title: 'Existing project', lede: <>Vite or Next.js with Tailwind v4 and a <code className="mono">components.json</code> (run <code className="mono">shadcn init</code> first).</>, body: <ExistingProject /> },
      { title: 'Dark mode', lede: 'Add the dark class, as in shadcn.', body: <Code tabs={[['index.html', '<html lang="en" class="dark">']]} /> },
    ],
  },
  {
    slug: 'colour',
    group: 'Foundations',
    title: 'Colour',
    lede: 'The same tokens in every style, in light and dark.',
    sections: [
      { title: 'Tokens', body: <PerStyle render={(s) => <ColourTable style={s} />} /> },
      { title: 'Contrast', lede: 'Text passes AA in light and dark. Every build checks it.', body: <PerStyle render={(s) => <Pairs style={s} />} /> },
      { title: 'Using colour', body: <Table head={['Style', 'Rule']} rows={STYLES.map((s) => [s, RULE[s]])} /> },
    ],
  },
  {
    slug: 'type',
    group: 'Foundations',
    title: 'Type',
    lede: 'Each style has its own faces. The quiet styles never use bold.',
    sections: [
      { title: 'Faces', body: <Table head={['Style', 'Display', 'Body', 'UI', 'Hand', 'Mono']} rows={STYLES.map((s) => { const f = TOKENS[s].fonts as Record<string, { family?: string; alias?: string; same?: string; weights?: number[] }>; const name = (r: string) => { const x = f[r].same ? f[f[r].same!] : f[r]; return `${x.alias ?? x.family} ${x.weights?.join('/')}` }; return [s, name('display'), name('body'), name('ui'), name('hand'), name('mono')] })} /> },
      { title: 'Scale', body: <Ramps /> },
    ],
  },
  {
    slug: 'space',
    group: 'Foundations',
    title: 'Space & shape',
    lede: 'Where the styles differ most.',
    sections: [
      { title: 'Space', body: <Table head={['Token', 'Desk', 'Quiet', 'Quiet serif']} rows={(['item', 'gutter', 'section', 'measure'] as const).map((k) => [`--space-${k}`, ...STYLES.map((s) => String(TOKENS[s].space[k]))])} /> },
      { title: 'Corners', body: <Radii /> },
      { title: 'Shadows', body: <Shadows /> },
    ],
  },
  {
    slug: 'motion',
    group: 'Foundations',
    title: 'Motion',
    credit: true,
    lede: 'How often you see something decides how it moves.',
    sections: [
      { title: 'Should it move?', body: <Table head={['Seen', 'Moves?', 'For example']} rows={[['100+ times a day', 'Never', '⌘K, arrow keys'], ['Often', 'Colour only', 'hover, focus'], ['Sometimes', 'Yes', 'sheets, toasts'], ['Rarely', 'Room to play', 'first visit']]} /> },
      { title: 'Easing', body: <Table head={['Name', 'Curve', 'For']} rows={[['out', '(0.23, 1, 0.32, 1)', 'enter, leave, press'], ['in-out', '(0.77, 0, 0.175, 1)', 'moving across'], ['drawer', '(0.32, 0.72, 0, 1)', 'sheets'], ['ease', 'ease', 'hover, toasts'], ['pen', '(0.55, 0, 0.85, 0.6)', 'scribbles'], ['pop', '(0.34, 1.56, 0.64, 1)', 'desk celebrations']]} /> },
      { title: 'Duration', lede: 'Under 300 ms, unless there’s a reason.', body: <Table head={['What', 'Time']} rows={[['press / release', '120 / 160 ms'], ['hover, focus', '150 ms'], ['dialog', '200 ms'], ['toast', '400 ms'], ['sheet', '500 ms in, 200 ms out']]} /> },
      { title: 'Springs', body: <Table head={['Style', 'Spring', 'Feel']} rows={[['desk', '420 / 28', 'a small bounce'], ['quiet', '380 / 34', 'no bounce'], ['quiet-serif', '220 / 30', 'slow, for the pencil']]} /> },
      { title: 'Never ship', lede: 'npm test checks these.', body: <List items={['transition: all', 'ease-in', 'scale(0)', 'animated width or height', 'keyframes on toasts', 'motion from the keyboard', 'hover motion on touch screens']} /> },
      { title: 'Reduced motion', lede: 'Keep colour and fades. Drop movement.' },
    ],
  },
]

/** A block rendered for the style picked in the top bar. */
function PerStyle({ render }: { render: (s: StyleName) => ReactNode }) {
  const { style } = usePrefs()
  return (
    <>
      <span className="eyebrow showing">{STYLE_LABEL[style]}</span>
      {render(style)}
    </>
  )
}

export { Credit }
export const docBySlug = (slug: string) => DOCS.find((d) => d.slug === slug)
