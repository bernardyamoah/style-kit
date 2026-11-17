// Brings shadcn/ui components into the registry, restyled to style-kit's tokens.
//
//   node scripts/import-shadcn.mjs <dir with shadcn's components/ui> [name…]
//
// Get the sources with the shadcn CLI in a scratch project (base preset):
//   npx shadcn@latest init --base base --preset nova -t vite --name src --no-monorepo -y
//   npx shadcn@latest add <names…> -y
//
// The APIs stay shadcn's. Only class names change: shadcn's colour names map to
// ours, floating layers take the float tokens, inputs the input tokens, focus
// rings the style's focus outline. Our own components (button, card, badge,
// field, input, label, sheet, skeleton) are never overwritten. Hand-tuned
// classes live in TUNE below, so a re-import keeps them.
//
// It only refreshes components the kit already ships. A shadcn component the
// kit does not change is not copied in: the style's variables restyle it where
// it is, so `npx shadcn add tooltip` is the whole story. Name one explicitly to
// bring it in on purpose.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { KIT } from '../lib/tokens.mjs'
import { TUNE } from './shadcn-tune.mjs'

const OURS = new Set(['button', 'card', 'badge', 'field', 'input', 'label', 'sheet', 'skeleton', 'toast'])
// shadcn components the kit leaves out: the toast is Sileo (toast.tsx), not Sonner
const SKIP = new Set(['sonner'])
// what the kit ships today: a re-import refreshes these and nothing else
const SHIPPED = new Set(JSON.parse(readFileSync(join(KIT, 'registry/registry.json'), 'utf8')).components.map((c) => c.name))

// shadcn colour -> style-kit colour (both are CSS variables, so opacity suffixes still work)
const COLOUR = {
  popover: 'float-bg',
  'popover-foreground': 'ink',
  background: 'paper',
  foreground: 'ink',
  card: 'surface',
  'card-foreground': 'ink',
  muted: 'wash',
  'muted-foreground': 'ink-soft',
  accent: 'float-item-hover',
  'accent-foreground': 'ink',
  primary: 'control-on',
  'primary-foreground': 'control-on-ink',
  secondary: 'wash',
  'secondary-foreground': 'ink',
  destructive: 'danger',
  border: 'line',
  input: 'line',
  ring: 'accent-text',
  sidebar: 'surface',
  'sidebar-foreground': 'ink',
  'sidebar-accent': 'float-item-hover',
  'sidebar-accent-foreground': 'ink',
  'sidebar-border': 'line',
  'sidebar-ring': 'accent-text',
  'sidebar-primary': 'control-on',
  'sidebar-primary-foreground': 'control-on-ink',
}
const PROP = /^(bg|text|border|border-[trblxyse]|ring|ring-offset|fill|stroke|outline|from|to|via|divide|caret|decoration|shadow)-/
const FOCUS = ['focus-visible:[outline:var(--focus-ring)]', 'focus-visible:outline-offset-(--focus-offset)']

/** Splits "data-open:hover:bg-x/50" into ["data-open:hover:", "bg-x/50"], ignoring colons inside brackets. */
function split(token) {
  let depth = 0
  let cut = 0
  for (let i = 0; i < token.length; i++) {
    const c = token[i]
    if (c === '[' || c === '(') depth++
    else if (c === ']' || c === ')') depth--
    else if (c === ':' && depth === 0) cut = i + 1
  }
  return [token.slice(0, cut), token.slice(cut)]
}

function mapColour(token) {
  const bang = token.endsWith('!') ? '!' : ''
  const base = bang ? token.slice(0, -1) : token
  const m = base.match(PROP)
  if (!m) return token
  const rest = base.slice(m[0].length)
  const [name, alpha] = rest.split('/')
  if (base === 'text-primary') return 'text-accent-text' + bang
  // shadcn's input colour: our border-input and shadow-input are utilities of their own
  if (name === 'input') return m[0] === 'border-' || m[0] === 'shadow-' ? token : m[0] === 'bg-' ? `bg-wash${alpha ? `/${alpha}` : ''}${bang}` : `${m[0]}line${alpha ? `/${alpha}` : ''}${bang}`
  if (!(name in COLOUR)) return token
  return m[0] + COLOUR[name] + (alpha ? `/${alpha}` : '') + bang
}

/** Restyles one class string. */
export function restyle(str) {
  let t = str.split(/\s+/).filter(Boolean)
  const has = (re) => t.some((x) => re.test(x))
  const bases = () => t.map((x) => split(x)[1])

  // inputs: shadcn's border + border-input + rounded + transparent -> ours
  if (bases().includes('border-input')) {
    t = t.filter((x) => x !== 'border' && !/(^|:)bg-input\/\d+$/.test(x) && !/^dark:bg-input/.test(x))
    t = t.map((x) => (x === 'rounded-lg' || x === 'rounded-md' ? 'rounded-input' : x === 'bg-transparent' ? 'bg-surface' : x === 'text-base' || x === 'md:text-sm' ? 'font-input' : x))
    t = t.filter((x, i, a) => x !== 'font-input' || a.indexOf(x) === i)
    if (!t.includes('shadow-input')) t.push('shadow-input')
  }

  t = t.map((x) => {
    const [v, b] = split(x)
    return v + mapColour(b)
  })

  // focus rings -> the style's focus outline
  const hadFocus = has(/focus-visible:.*(ring|border-accent-text)/)
  t = t.filter((x) => !/focus-visible:(.*:)?(ring-|border-accent-text)/.test(x) && !/aria-invalid:(.*:)?ring-/.test(x))
  if (hadFocus) for (const f of FOCUS) if (!t.includes(f)) t.push(f)

  // bare borders lean on shadcn's base layer for their colour; give them ours
  const SIDE = /^border(-[trblxyse])?$/
  const coloured = bases().some((b) => /^border(-[trblxyse])?-/.test(b) && !/^border(-[trblxyse])?-(\d|\[length|0)/.test(b) && !SIDE.test(b))
  if (!coloured && bases().some((b) => SIDE.test(b))) t.push('border-line')

  // floating layers: the float tokens
  if (t.includes('bg-float-bg')) {
    t = t.filter((x) => !['ring-1', 'ring-ink/10', 'border', 'shadow-md', 'shadow-lg', 'shadow-sm', 'shadow-xl'].includes(x))
    t = t.map((x) => (/^rounded-(md|lg|xl)$/.test(x) ? 'rounded-float' : x))
    t.push('border-float', 'shadow-float')
  } else if (t.includes('ring-1') && t.includes('ring-ink/10')) {
    // card-like surfaces (alert, item, card-ish groups): the panel tokens
    t = t.filter((x) => x !== 'ring-1' && x !== 'ring-ink/10')
    t.push('border-panel', 'shadow-panel')
  }

  // menu, select and command items
  if (has(/^(focus|data-highlighted|data-\[highlighted\]):bg-float-item-hover/)) {
    t = t.map((x) => (/^rounded-(sm|md|lg)$/.test(x) ? 'rounded-float-item' : x))
  }

  // type: titles, descriptions, everything else in the item font
  if (t.includes('font-heading')) {
    t = t.filter((x) => !['font-heading', 'font-medium', 'text-base', 'text-lg', 'text-sm'].includes(x) && !/^group-data-\[size=sm\].*:text-/.test(x))
    t.push('font-float-title')
  } else if (t.includes('text-sm') && t.includes('text-ink-soft')) {
    t = t.map((x) => (x === 'text-sm' ? 't-small' : x)).filter((x) => x !== 'font-normal')
  } else if (t.includes('text-sm')) {
    t = t.map((x) => (x === 'text-sm' ? 'font-item' : x)).filter((x) => x !== 'font-medium' && x !== 'font-normal')
  }

  // Emil Kowalski's never-ship list: no transition-all, no ease-in
  t = t.map((x) => x.replace(/transition-all$/, 'transition-[color,background-color,border-color,opacity,transform,box-shadow]').replace(/(^|:)ease-in$/, '$1ease-out'))
  return [...new Set(t)].join(' ')
}

const UTILITY = /^(-?(bg|text|border|ring|shadow|rounded|flex|grid|gap|space|p[xytrblse]?|m[xytrblse]?|w|h|min|max|size|items|justify|self|place|font|leading|tracking|transition|duration|ease|delay|animate|z|opacity|outline|cursor|select|pointer|inset|top|left|right|bottom|translate|scale|rotate|origin|overflow|truncate|whitespace|shrink|grow|basis|order|col|row|aspect|object|fill|stroke|underline|sr|not|in|has|group|peer)\b|absolute|relative|fixed|sticky|inline|block|hidden|contents|isolate)/
/** A string of Tailwind classes: every token is class-shaped and some are utilities. */
function looksLikeClasses(s) {
  const tokens = s.split(/\s+/).filter(Boolean)
  return tokens.length > 0 && tokens.every((x) => /^[\w!@\[\]()\-:\/.%*&>=,~+#'"^$|]+$/.test(x)) && tokens.some((x) => UTILITY.test(split(x)[1]))
}

/** shadcn's variables in inline styles and arbitrary values -> ours */
const VARS = { popover: 'float-bg', 'popover-foreground': 'ink', border: 'line', radius: 'r-md', background: 'paper', foreground: 'ink', muted: 'wash', 'muted-foreground': 'ink-soft', primary: 'control-on', 'primary-foreground': 'control-on-ink', destructive: 'danger', card: 'surface', accent: 'float-item-hover', 'accent-foreground': 'ink', ring: 'accent-text', sidebar: 'surface', 'sidebar-foreground': 'ink', 'sidebar-border': 'line', 'sidebar-accent': 'float-item-hover', 'sidebar-accent-foreground': 'ink', 'sidebar-primary': 'control-on', 'sidebar-primary-foreground': 'control-on-ink', 'sidebar-ring': 'accent-text' }

/** Restyles every class-looking string literal in a source file. */
export function restyleSource(src) {
  src = src.replace(/var\(--([a-z-]+)\)/g, (m, v) => (v in VARS ? `var(--${VARS[v]})` : m))
  return src.replace(/(["'`])((?:(?!\1)[^\\\n$]|\\.)*?)\1/g, (whole, q, body) => {
    if (!looksLikeClasses(body)) return whole
    return q + restyle(body) + q
  })
}

/** Records each imported component in registry/registry.json: its files, packages and the components it needs. */
function writeRegistry(from, names) {
  const pkgPath = join(from, '../../../package.json')
  const versions = existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, 'utf8')).dependencies : {}
  const file = join(KIT, 'registry/registry.json')
  const reg = JSON.parse(readFileSync(file, 'utf8'))
  for (const name of names) {
    const src = readFileSync(join(KIT, 'registry/ui', `${name}.tsx`), 'utf8')
    const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1])
    const packages = [...new Set(imports.filter((i) => !i.startsWith('.') && !i.startsWith('@/') && !/^react(-dom)?(\/|$)/.test(i)).map((i) => (i.startsWith('@') ? i.split('/').slice(0, 2).join('/') : i.split('/')[0])))]
    const entry = {
      name,
      title: name.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()),
      description: DESCRIBE[name] ?? '',
      files: [`${name}.tsx`],
      dependencies: packages.sort().map((p) => (versions[p] ? `${p}@${versions[p]}` : p)),
      requires: [...new Set(imports.filter((i) => i.startsWith('@/components/ui/')).map((i) => i.split('/').pop()))].filter((n) => n !== name),
      hooks: imports.filter((i) => i.startsWith('@/hooks/')).map((i) => `${i.split('/').pop()}.ts`),
      source: 'shadcn',
    }
    if (!entry.hooks.length) delete entry.hooks
    if (!entry.requires.length) delete entry.requires
    const at = reg.components.findIndex((c) => c.name === name)
    if (at === -1) reg.components.push(entry)
    else reg.components[at] = entry
  }
  writeFileSync(file, JSON.stringify(reg, null, 2) + '\n')
}

// one line each, for `style-kit list` and the registry
const DESCRIBE = {
  accordion: 'Questions that open one at a time.',
  alert: 'Something to know, in the page.',
  'alert-dialog': 'Asks before something can’t be undone.',
  'aspect-ratio': 'Keeps media to a shape.',
  avatar: 'A person, as a picture or initials.',
  breadcrumb: 'Where this page sits.',
  'button-group': 'Buttons that belong together.',
  calendar: 'Pick a date.',
  carousel: 'Swipe through a few things.',
  chart: 'Numbers over time, with Recharts.',
  checkbox: 'Yes or no, for one thing.',
  collapsible: 'Show more, in place.',
  combobox: 'A select you can type into.',
  command: 'Search, then act.',
  'context-menu': 'Actions on right-click.',
  dialog: 'A short task over the page.',
  drawer: 'A panel from the edge you can drag.',
  'dropdown-menu': 'A short list of actions.',
  empty: 'What to show when there’s nothing yet.',
  'hover-card': 'A preview on hover.',
  'input-group': 'An input with things around it.',
  'input-otp': 'A one-time code, a box per digit.',
  item: 'A row with a title, a line and actions.',
  kbd: 'A key to press.',
  menubar: 'Menus along the top, like a desktop app.',
  'native-select': 'The browser’s own select, styled.',
  'navigation-menu': 'Site links with panels.',
  pagination: 'Pages of results.',
  popover: 'A small panel by its trigger.',
  progress: 'How far along.',
  'radio-group': 'One choice from a few.',
  resizable: 'Panels you drag to size.',
  'scroll-area': 'A scrolling box with a quiet bar.',
  select: 'Pick one from a list.',
  separator: 'A line between things.',
  sidebar: 'An app’s side navigation.',
  slider: 'A value along a range.',
  spinner: 'Busy, for a moment.',
  switch: 'On or off, right away.',
  table: 'Rows and columns.',
  tabs: 'Views of the same thing.',
  textarea: 'Longer text.',
  toggle: 'A button that stays pressed.',
  'toggle-group': 'A few toggles, one or many on.',
  tooltip: 'A name for an icon.',
}

// run only as a command, not when import-blocks.mjs borrows restyleSource
const [from, ...only] = import.meta.url === pathToFileURL(process.argv[1] ?? '').href ? process.argv.slice(2) : []
if (from) {
  const dest = join(KIT, 'registry/ui')
  mkdirSync(dest, { recursive: true })
  const done = []
  for (const f of readdirSync(from).filter((f) => f.endsWith('.tsx'))) {
    const name = basename(f, '.tsx')
    if (OURS.has(name) || SKIP.has(name)) continue
    if (only.length ? !only.includes(name) : !SHIPPED.has(name)) continue
    let src = restyleSource(readFileSync(join(from, f), 'utf8'))
    const tune = TUNE[name] ?? {}
    // whole class lists, by data-slot: everything in the cn(...) after data-slot="x" (or its first string)
    for (const [slot, classes] of Object.entries(tune.slots ?? {})) {
      const at = src.indexOf(`data-slot="${slot}"`)
      if (at === -1) throw new Error(`${name}: no data-slot="${slot}"`)
      const cnAt = src.indexOf('className={cn(', at)
      const strAt = src.slice(at).search(/className="/) + at
      if (cnAt !== -1 && (strAt < at || cnAt < strAt) && cnAt - at < 400) {
        const close = src.indexOf(')}', cnAt)
        // keep the caller's className as the last argument, as shadcn does
        const tail = /\bclassName\s*$/.test(src.slice(cnAt + 14, close)) ? `,\n        className\n      )}` : ')}'
        src = src.slice(0, cnAt) + `className={cn(\n        ${JSON.stringify(classes)}` + tail + src.slice(close + 2)
      } else {
        const open = strAt + 'className='.length
        const close = src.indexOf('"', open + 1)
        src = src.slice(0, strAt) + `className=${JSON.stringify(classes)}` + src.slice(close + 1)
      }
    }
    for (const [find, replace] of tune.replace ?? []) {
      if (!src.includes(find)) throw new Error(`${name}: tune target not found: ${find.slice(0, 80)}`)
      src = src.split(find).join(replace)
    }
    // an unused React namespace import fails noUnusedLocals (Vite's default tsconfig)
    if (/^import \* as React from ["']react["']\n/m.test(src) && !/\bReact\./.test(src)) src = src.replace(/^import \* as React from ["']react["']\n/m, '')
    const header = `// shadcn/ui's ${name} (MIT, shadcn), in style-kit's tokens. Imported by scripts/import-shadcn.mjs.\n`
    writeFileSync(join(dest, f), src.startsWith('"use client"') ? src.replace('"use client"\n', `"use client"\n\n${header}`) : header + src)
    done.push(name)
  }
  // hooks the components import (sidebar uses use-mobile)
  const hooks = join(from, '../../hooks')
  if (existsSync(hooks)) {
    mkdirSync(join(KIT, 'registry/hooks'), { recursive: true })
    for (const f of readdirSync(hooks)) writeFileSync(join(KIT, 'registry/hooks', f), readFileSync(join(hooks, f), 'utf8'))
  }
  writeRegistry(from, done)
  console.log(`imported ${done.length}: ${done.join(' ')}`)
}
