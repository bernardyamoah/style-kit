import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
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

const CREDITS: [string, string, string][] = [
  ['skullet', 'Lochie Axon · MIT', 'skeleton states'],
  ['web-haptics', 'Lochie Axon · MIT', 'taps on phones'],
  ['Motion', 'Matt Perry · MIT', 'springs and entrances'],
  ['Preact', 'Jason Miller · MIT', 'the UI runtime'],
  ['Vite', 'Evan You · MIT', 'builds'],
  ['shadcn/ui', 'shadcn · MIT', 'the CLI, the APIs, and 46 components restyled'],
  ['Base UI', 'MUI · MIT', 'the primitives under them'],
  ['Lucide', 'ISC', 'icons'],
  ['cmdk, react-day-picker, Embla, Recharts, input-otp, react-resizable-panels', 'their authors · MIT', 'command, calendar, carousel, chart, OTP, resizable'],
  ['Sonner, Vaul', 'Emil Kowalski', 'how the toast and sheet move'],
  ['Fonts', 'SIL Open Font License', 'Nunito, DM Sans, Caveat, JetBrains Mono, Geist, Newsreader'],
]

const Thanks = () => (
  <p className="p">
    The model comes from <a className="link" href="https://github.com/shadcn-ui/ui" target="_blank" rel="noreferrer">shadcn/ui</a>. The motion comes from{' '}
    <a className="link" href="https://github.com/emilkowalski/skills" target="_blank" rel="noreferrer">Emil Kowalski</a>.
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

function DarkSamples() {
  return (
    <div className="grid-3">
      {STYLES.map((s) => (
        <Scope key={s} style={s} mode="dark" className="tile">
          <span className="sk-eyebrow">{STYLE_LABEL[s]} · {s === 'desk' ? 'from subtrack' : 'new for the kit'}</span>
          <span className="t-h2">{s === 'desk' ? 'Hi, Ama.' : s === 'quiet' ? 'Coming up' : 'Whisper Studio'}</span>
          <span className="t-small sk-soft">Text and links stay above 4.5:1.</span>
          <div>
            <Button>Continue</Button>
          </div>
        </Scope>
      ))}
    </div>
  )
}

function FocusSamples() {
  return (
    <div className="grid-3">
      {STYLES.map((s) => (
        <Scope key={s} style={s} className="tile">
          <span className="sk-eyebrow">{STYLE_LABEL[s]}</span>
          <div>
            <Button className="force-focus">Continue</Button>
          </div>
          <span className="t-small sk-soft">{TOKENS[s].focus.ring.replace('var(--accent)', 'biro')}, {TOKENS[s].focus.offset} out</span>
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
        { title: 'Run init', text: <>Skip this if the project has a <code className="mono">components.json</code>.</>, body: <Code tabs={shadcn('init')} /> },
        addRegistry,
        { title: 'Add a style', text: 'Its colours, fonts, motion and DESIGN.md.', body: <Code tabs={shadcn(`add @style-kit/${style}`)} /> },
        addComponents,
        { title: 'Use them', body: <Code tabs={[['App.tsx', "import { Button } from '@/components/ui/button'\n\nexport default function App() {\n  return <Button>Save</Button>\n}"]]} /> },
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
    lede: 'Three styles from subtrack and my portfolio, and one set of components that works in all of them.',
    sections: [
      { title: 'The styles', body: <Table head={['Style', 'Looks like']} rows={[['desk', 'Cream paper, ink outlines, stickers'], ['quiet', 'Grey paper, Geist, one blue'], ['quiet-serif', 'Newsreader, one page, a blue line']]} /> },
      { title: 'How it works', body: <List items={['Pick a style.', 'Design it in Pencil.', 'Start the project with one command.']} /> },
      { title: 'Thanks', body: <Thanks /> },
      { title: 'Built with', body: <Table head={['What', 'By · licence', 'For']} rows={CREDITS} /> },
    ],
  },
  {
    slug: 'installation',
    group: 'Get started',
    title: 'Installation',
    lede: 'style-kit is a shadcn registry. Install it with the shadcn CLI.',
    sections: [
      { title: 'New project', body: <NewProject /> },
      { title: 'Existing project', lede: 'Vite or Next.js, with Tailwind v4.', body: <ExistingProject /> },
      { title: 'Dark mode', lede: 'The dark class on <html>, as in shadcn.', body: <Code tabs={[['index.html', '<html lang="en" class="dark">']]} /> },
      { title: 'shadcn components', lede: 'Each style sets shadcn’s variables, so shadcn’s own components take the style too.', body: <Code tabs={shadcn('add dialog')} /> },
    ],
  },
  {
    slug: 'style-skill',
    group: 'Get started',
    title: 'The /style skill',
    lede: 'Sets up Pencil and the code in one go, from Claude Code.',
    sections: [
      { title: 'Run it', body: <Code tabs={[['Claude Code', '/style quiet-serif']]} /> },
      { title: 'What it does', body: <List items={['Reads the style’s DESIGN.md.', 'Adds the style’s variables to your Pencil file.', 'Starts the project, or restyles the one you’re in.']} /> },
      { title: 'Install', body: <Code tabs={[['Terminal', 'ln -s "$HOME/Documents/New project 2/style-kit/skill/style" ~/.claude/skills/style']]} /> },
    ],
  },
  {
    slug: 'cli',
    group: 'Get started',
    title: 'CLI',
    lede: 'The shadcn CLI installs everything. style-kit’s own command does the rest.',
    sections: [
      { title: 'shadcn', body: <Table head={['Command', 'Does']} rows={[['init <style URL>', 'Starts a project with a style'], ['add @style-kit/<style>', 'Adds a style'], ['add @style-kit/<component>', 'Adds a component'], ['add @style-kit/<item> --diff', 'Shows what would change'], ['view @style-kit/<item>', 'Shows an item’s files'], ['search @style-kit', 'Lists everything']]} /> },
      { title: 'style-kit', body: <Table head={['Command', 'Does']} rows={[['new <dir> --style <name>', 'A Vite + Preact starter for Cloudflare'], ['pencil <style>', 'Prints the Pencil variables'], ['design <style>', 'Prints the DESIGN.md'], ['list', 'Shows styles and components']]} /> },
    ],
  },
  {
    slug: 'design-md',
    group: 'Get started',
    title: 'DESIGN.md',
    lede: 'Each style’s rules in plain words, for Claude and other agents.',
    sections: [
      { title: 'Example', body: <Code tabs={[['DESIGN.md', '## Rules\n- One reading column.\n- Newsreader, never bold.\n- Blue only for the line, links and one button.']]} /> },
      { title: 'Copy as prompt', lede: 'On every page: the page plus the style’s DESIGN.md, ready to paste.' },
    ],
  },
  {
    slug: 'colour',
    group: 'Foundations',
    title: 'Colour',
    lede: 'The same tokens in every style, in light and dark.',
    sections: [
      { title: 'Tokens', body: <PerStyle render={(s) => <ColourTable style={s} />} /> },
      { title: 'Contrast', lede: 'Every text pair is checked on each build.', body: <PerStyle render={(s) => <Pairs style={s} />} /> },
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
  {
    slug: 'dark-mode',
    group: 'Foundations',
    title: 'Dark mode',
    lede: 'Every style has one.',
    sections: [
      { title: 'Turn it on', body: <Code tabs={[['index.html', '<html data-style="desk" data-mode="auto">']]} /> },
      { title: 'In each style', lede: 'Only colours change. Quiet lifts its blues so they stay readable.', body: <DarkSamples /> },
    ],
  },
  {
    slug: 'accessibility',
    group: 'Foundations',
    title: 'Accessibility',
    lede: 'What every style promises.',
    sections: [
      { title: 'Contrast', lede: 'Text passes AA in light and dark. One exception from the design: quiet’s grey is 4.43:1.' },
      { title: 'Focus', body: <FocusSamples /> },
      { title: 'Keyboard and touch', body: <List items={['Everything works from the keyboard.', 'Touch targets are at least 44px.', 'Hover effects only on devices that hover.']} /> },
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
