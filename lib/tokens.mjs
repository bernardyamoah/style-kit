import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

// Everything the kit makes comes from styles/<name>.json. This module reads
// them and turns one into CSS variables, a DESIGN.md, a Pencil snippet and a
// motion module. bin/style-kit.mjs and scripts/build.mjs both use it.

export const KIT = fileURLToPath(new URL('..', import.meta.url))
const STYLES = join(KIT, 'styles')

export function styleNames() {
  return readdirSync(STYLES)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.slice(0, -5))
    .sort()
}

/** The base layer every project gets with its tokens. */
export const baseCss = () => readFileSync(join(KIT, 'lib/base.css'), 'utf8')

/** The component registry: registry/registry.json plus each component's files. */
export function registry() {
  return JSON.parse(readFileSync(join(KIT, 'registry/registry.json'), 'utf8')).components
}

/** Whole layouts (the sidebars), from registry/blocks. */
export function blocks() {
  return JSON.parse(readFileSync(join(KIT, 'registry/registry.json'), 'utf8')).blocks ?? []
}

/** Every component's CSS, in registry order, for the all-in-one stylesheets. */
export function registryCss() {
  return registry()
    .flatMap((c) => c.files.filter((f) => f.endsWith('.css')).map((f) => `/* ${c.name} */\n` + readFileSync(join(KIT, 'registry/ui', f), 'utf8')))
    .join('\n')
}

export function loadStyle(name) {
  const names = styleNames()
  if (!names.includes(name)) {
    throw new Error(`No style called "${name}". Pick one of: ${names.join(', ')}`)
  }
  const s = JSON.parse(readFileSync(join(STYLES, `${name}.json`), 'utf8'))
  // "same": "display" means the role borrows another font
  for (const [role, f] of Object.entries(s.fonts)) {
    if (f.same) s.fonts[role] = { ...s.fonts[f.same], sameAs: f.same }
  }
  return s
}

const kebab = (k) => k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
const px = (n) => (n === 0 ? '0' : `${n}px`)

export function fontStack(f) {
  const names = [f.family, f.alias].filter(Boolean).map((n) => `'${n}'`)
  return `${names.join(', ')}, ${f.fallback}`
}

/** Every font a style needs, once each (body often shares display's file). */
export function uniqueFonts(s) {
  const seen = new Map()
  for (const f of Object.values(s.fonts)) if (!seen.has(f.package)) seen.set(f.package, f)
  return [...seen.values()]
}

/** The CSS custom properties for one style: the contract every style fills in. */
export function cssVars(s) {
  const v = {}
  for (const [k, c] of Object.entries(s.colors)) v[kebab(k)] = c
  for (const [k, c] of Object.entries(s.extras)) v[k] = c

  for (const role of ['display', 'body', 'hand', 'mono', 'ui']) v[`f-${role}`] = fontStack(s.fonts[role])

  for (const [role, t] of Object.entries(s.type)) {
    v[`t-${role}`] = `${t.weight} ${px(t.size)}/${t.leading} var(--f-${t.font})`
    v[`t-${role}-track`] = t.tracking ? `${t.tracking}px` : 'normal'
    v[`t-${role}-case`] = t.upper ? 'uppercase' : 'none'
  }

  for (const [k, n] of Object.entries(s.space)) v[`space-${k}`] = px(n)
  for (const [k, r] of Object.entries(s.radii)) v[`r-${k}`] = px(r)
  for (const [k, b] of Object.entries(s.borders)) v[k === 'edge' || k === 'hairline' ? k : `border-${kebab(k)}`] = b
  for (const [k, sh] of Object.entries(s.shadows)) v[`shadow-${k}`] = sh

  // components point at the variables above, so a dark scope that changes them carries through
  const { card, button } = s.components
  const border = (b) => (b === 'none' ? '0' : b === 'edge' || b === 'hairline' ? `var(--${b})` : `var(--border-${kebab(b)})`)
  const shadow = (b) => (b === 'none' ? 'none' : `var(--shadow-${b})`)
  v['card-border'] = border(card.border)
  v['card-radius'] = `var(--r-${card.radius})`
  v['card-shadow'] = shadow(card.shadow)
  v['button-border'] = border(button.border)
  v['button-radius'] = `var(--r-${button.radius})`
  v['button-shadow'] = shadow(button.shadow)
  v['button-padding'] = button.padding
  v['button-press'] = button.press
  v['button-shadow-pressed'] = shadow(button.pressShadow)

  for (const [k, val] of Object.entries(s.componentVars ?? {})) v[k] = val

  v['focus-ring'] = s.focus.ring
  v['focus-offset'] = s.focus.offset

  v['skullet-base'] = s.skeleton.base
  v['skullet-highlight'] = s.skeleton.highlight
  v['skullet-radius'] = s.skeleton.radius

  const e = s.motion.entrance
  v['ease-out'] = `cubic-bezier(${e.ease.join(', ')})`
  v['ease-pen'] = `cubic-bezier(${s.motion.penEase.join(', ')})`
  v['dur-enter'] = `${Math.round(e.duration * 1000)}ms`
  for (const [k, ms] of Object.entries(s.motion.durations)) v[`dur-${kebab(k)}`] = `${ms}ms`
  for (const [k, c] of Object.entries(s.motion.easings)) v[`ease-${kebab(k)}`] = `cubic-bezier(${c.join(', ')})`
  // springs as CSS linear() easings, so CSS transitions can use them
  for (const [k, sp] of Object.entries(s.motion.springs)) {
    const { easing, ms } = springLinear(sp)
    v[`spring-${kebab(k)}`] = easing
    v[`spring-${kebab(k)}-dur`] = `${ms}ms`
  }
  return v
}

/** Simulates a spring from 0 to 1 and samples it into a CSS linear() easing. */
export function springLinear({ stiffness, damping, mass = 1 }) {
  const dt = 1 / 1000
  let x = 0, v = 0, t = 0, still = 0
  const xs = []
  while (t < 3) {
    const a = (-stiffness * (x - 1) - damping * v) / mass
    v += a * dt
    x += v * dt
    t += dt
    xs.push(x)
    still = Math.abs(x - 1) < 0.002 && Math.abs(v) < 0.02 ? still + 1 : 0
    if (still > 30) break
  }
  const n = 24
  const pts = Array.from({ length: n + 1 }, (_, i) => xs[Math.min(xs.length - 1, Math.round((i / n) * (xs.length - 1)))])
  pts[0] = 0
  pts[n] = 1
  return { easing: `linear(${pts.map((p) => +p.toFixed(3)).join(', ')})`, ms: Math.round(xs.length) }
}

/** The dark variables, when a style has a dark mode (only the ones that change). */
export function darkVars(s) {
  if (!s.dark) return null
  const v = {}
  for (const [k, c] of Object.entries(s.dark.colors)) v[kebab(k)] = c
  for (const [k, c] of Object.entries(s.dark.extras ?? {})) v[k] = c
  for (const [k, sh] of Object.entries(s.dark.shadows ?? {})) v[`shadow-${k}`] = sh
  // skeleton bars are the ink at low alpha, so they follow the ink
  v['skullet-base'] = `${s.dark.colors.ink}1F`
  v['skullet-highlight'] = `${s.dark.colors.ink}0F`
  return v
}

/** Dark values plus every variable built from other variables, so nested scopes recompute them. */
export function darkBlockVars(s) {
  const all = Object.entries(cssVars(s))
  const changed = new Set(Object.keys(darkVars(s)))
  const derived = {}
  for (let grew = true; grew; ) {
    grew = false
    for (const [k, val] of all) {
      if (changed.has(k) || ![...changed].some((c) => String(val).includes(`var(--${c})`))) continue
      changed.add(k)
      derived[k] = val
      grew = true
    }
  }
  return { ...darkVars(s), ...derived }
}

const declare = (vars) => Object.entries(vars).map(([k, val]) => `  --${k}: ${val};`).join('\n')

/** One style as CSS. `scope` is the selector for the light (default) values. */
export function cssBlock(scope, s) {
  let css = `/* ${s.label}: ${s.tagline} */\n${scope} {\n${declare(cssVars(s))}\n}\n`
  const dark = s.dark && darkBlockVars(s)
  if (dark) {
    // opt in with data-mode="dark", or data-mode="auto" to follow the system
    // the descendant form skips elements that set their own style, so a desk preview
    // inside a quiet page never picks up quiet's dark values
    const sel = `[data-style='${s.name}'][data-mode='dark'], [data-style='${s.name}'] [data-mode='dark']:not([data-style])`
    const auto = `[data-style='${s.name}'][data-mode='auto']`
    css += `\n/* ${s.label}, dark. ${s.dark.note} */\n${sel} {\n${declare(dark)}\n  color-scheme: dark;\n}\n`
    css += `@media (prefers-color-scheme: dark) {\n  ${auto} {\n${declare(dark).replace(/^/gm, '  ')}\n    color-scheme: dark;\n  }\n}\n`
  }
  return css
}

const COMPONENT_COLORS = ['toast-bg', 'toast-fg', 'toast-action', 'segmented-track', 'segmented-indicator', 'segmented-indicator-fg', 'badge-bg', 'badge-fg', 'badge-neutral-bg', 'badge-neutral-fg', 'badge-accent-bg', 'badge-accent-fg', 'badge-live-bg', 'badge-live-fg', 'input-focus', 'scribble', 'scribble-note', 'scribble-underline', 'solid', 'solid-ink', 'control-on', 'control-on-ink', 'control-off', 'float-bg', 'float-item-hover', 'tooltip-bg', 'tooltip-fg', 'panel-bg', 'panel-head', 'alert-danger-bg', 'alert-danger-line', 'tabs-list-bg', 'tabs-active-bg', 'tabs-active-fg', 'toggle-on', 'toggle-group-bg', 'range-track', 'range-fill', 'progress-fill', 'thumb-bg', 'switch-thumb-bg', 'avatar-bg', 'avatar-fg', 'kbd-bg', 'page-active-bg', 'page-active-fg', 'radio-on-bg', 'radio-dot', 'accordion-item-bg', 'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5']
const COMPONENT_RADII = { button: 'button-radius', card: 'card-radius', input: 'input-radius', segmented: 'segmented-radius', toast: 'toast-radius', sheet: 'sheet-radius', sticker: 'sticker-radius', float: 'float-radius', 'float-item': 'float-item-radius', dialog: 'dialog-radius', panel: 'panel-radius', control: 'control-radius', tabs: 'tabs-radius', 'accordion-item': 'accordion-item-radius' }
const COMPONENT_SHADOWS = { card: 'card-shadow', button: 'button-shadow', 'button-pressed': 'button-shadow-pressed', input: 'input-shadow', toast: 'toast-shadow', segmented: 'segmented-shadow', 'sheet-panel': 'sheet-shadow', float: 'float-shadow', panel: 'panel-shadow', thumb: 'thumb-shadow', 'switch-thumb': 'switch-thumb-shadow', kbd: 'kbd-shadow', 'tabs-active': 'tabs-active-shadow', 'page-active': 'page-active-shadow', 'accordion-item': 'accordion-item-shadow' }
const BORDERS = { edge: 'edge', hairline: 'hairline', card: 'card-border', button: 'button-border', input: 'input-border', badge: 'badge-border', segmented: 'segmented-border', toast: 'toast-border', sheet: 'sheet-border', float: 'float-border', panel: 'panel-border', control: 'control-edge', 'tabs-list': 'tabs-list-border', 'tabs-active': 'tabs-active-border', toggle: 'toggle-border', 'toggle-group': 'toggle-group-border', range: 'range-border', thumb: 'thumb-border', switch: 'switch-border', 'switch-thumb': 'switch-thumb-border', avatar: 'avatar-ring', kbd: 'kbd-border', 'page-active': 'page-active-border', 'control-checked': 'control-checked-edge', 'accordion-item': 'accordion-item-border' }
const FONTS = [
  ['badge', 'badge-font', 'badge-track', 'badge-case'],
  ['toast', 'toast-font'],
  ['segmented', 'segmented-font'],
  ['field-label', 'field-label-font', 'field-label-track', 'field-label-case'],
  ['input', 'input-font'],
  ['item', 'item-font'],
  ['float-title', 'float-title-font'],
]

/**
 * Tailwind v4 theme for every style at once. `@theme inline` makes each utility
 * read the live variable (bg-paper is background: var(--paper)), so classes
 * follow data-style and data-mode like the components do.
 */
export function tailwindThemeData(styles) {
  const colors = new Set()
  for (const s of styles) {
    for (const k of Object.keys(s.colors)) colors.add(kebab(k))
    for (const k of Object.keys(s.extras)) colors.add(k)
  }
  const radii = [...new Set(styles.flatMap((s) => Object.keys(s.radii)))]
  const spaces = [...new Set(styles.flatMap((s) => Object.keys(s.space)))].filter((k) => k !== 'measure')
  const easings = [...new Set(styles.flatMap((s) => Object.keys(s.motion.easings)))]
  for (const c of COMPONENT_COLORS) colors.delete(c)
  const theme = Object.fromEntries([
    ...[...colors].sort().map((c) => [`color-${c}`, `var(--${c})`]),
    ...['display', 'body', 'ui', 'hand', 'mono'].map((f) => [`font-${f}`, `var(--f-${f})`]),
    ...radii.map((r) => [`radius-${r}`, `var(--r-${r})`]),
    ...['rest', 'lift', 'pressed', 'sheet'].map((k) => [`shadow-${k}`, `var(--shadow-${k})`]),
    ...spaces.map((k) => [`spacing-${k}`, `var(--space-${k})`]),
    ['container-measure', 'var(--space-measure)'],
    ...easings.map((e) => [`ease-${kebab(e)}`, `var(--ease-${kebab(e)})`]),
    ['ease-pen', 'var(--ease-pen)'],
    // component tokens, so the registry reads as plain utilities
    ...COMPONENT_COLORS.map((c) => [`color-${c}`, `var(--${c})`]),
    ...Object.entries(COMPONENT_RADII).map(([k, v]) => [`radius-${k}`, `var(--${v})`]),
    ...Object.entries(COMPONENT_SHADOWS).map(([k, v]) => [`shadow-${k}`, `var(--${v})`]),
  ])
  const utilities = Object.fromEntries([
    ...Object.entries(BORDERS).map(([k, v]) => [`@utility border-${k}`, { border: `var(--${v})` }]),
    ...FONTS.map(([k, font, track, kase]) => [`@utility font-${k}`, { font: `var(--${font})`, ...(track && { 'letter-spacing': `var(--${track})` }), ...(kase && { 'text-transform': `var(--${kase})` }) }]),
    ['@utility press', { transform: 'var(--button-press)' }],
    ['@utility pad-button', { padding: 'var(--button-padding)' }],
    // one-sided rules the styles set: a hairline under a row, the quiet-serif tab underline, alert edges
    ['@utility rule-b', { 'border-bottom': 'var(--hairline)' }],
    ['@utility rule-t', { 'border-top': 'var(--hairline)' }],
    ['@utility rule-accordion', { 'border-bottom': 'var(--accordion-rule)' }],
    ['@utility rule-tabs-list', { 'border-bottom': 'var(--tabs-list-rule)' }],
    ['@utility rule-tabs-active', { 'border-bottom': 'var(--tabs-active-rule)' }],
    ['@utility border-alert', { 'border-inline': 'var(--alert-rule-x)', 'border-block': 'var(--alert-rule-y)' }],
  ])
  return { theme, utilities }
}

export function tailwindTheme(styles) {
  const { theme, utilities: u } = tailwindThemeData(styles)
  const lines = Object.entries(theme).map(([k, v]) => `  --${k}: ${v};`)
  const utilities = Object.entries(u).map(([sel, decls]) => `${sel} {\n${Object.entries(decls).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`)
  return `/* style-kit for Tailwind v4: every style's tokens as utilities (bg-paper, text-ink,
   font-display, rounded-md, shadow-rest, p-gutter, max-w-measure, ease-drawer).
   They read the live variables, so they follow data-style and data-mode. */

@theme inline {
${lines.join('\n')}
}

${utilities.join('\n\n')}

/* From shadcn/ui's tailwind.css (MIT, shadcn): the state variants and keyframes the
   imported components use. shadcn projects already have these; this is for the rest. */
@theme inline {
  @keyframes accordion-down {
    from { height: 0; }
    to { height: var(--radix-accordion-content-height, var(--accordion-panel-height, auto)); }
  }
  @keyframes accordion-up {
    from { height: var(--radix-accordion-content-height, var(--accordion-panel-height, auto)); }
    to { height: 0; }
  }
}

@custom-variant data-open {
  &:where([data-state="open"]) {
    @slot;
  }
  &:where([data-open]:not([data-open="false"])) {
    @slot;
  }
}
@custom-variant data-closed {
  &:where([data-state="closed"]) {
    @slot;
  }
  &:where([data-closed]:not([data-closed="false"])) {
    @slot;
  }
}
@custom-variant data-checked {
  &:where([data-state="checked"]) {
    @slot;
  }
  &:where([data-checked]:not([data-checked="false"])) {
    @slot;
  }
}
@custom-variant data-unchecked {
  &:where([data-state="unchecked"]) {
    @slot;
  }
  &:where([data-unchecked]:not([data-unchecked="false"])) {
    @slot;
  }
}
@custom-variant data-selected {
  &:where([data-selected="true"]) {
    @slot;
  }
}
@custom-variant data-disabled {
  &:where([data-disabled="true"]) {
    @slot;
  }
  &:where([data-disabled]:not([data-disabled="false"])) {
    @slot;
  }
}
@custom-variant data-active {
  &:where([data-state="active"]) {
    @slot;
  }
  &:where([data-active]:not([data-active="false"])) {
    @slot;
  }
}
@custom-variant data-horizontal {
  &:where([data-orientation="horizontal"]) {
    @slot;
  }
}
@custom-variant data-vertical {
  &:where([data-orientation="vertical"]) {
    @slot;
  }
}

@utility no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
}

/* dark: follows data-mode ("dark", or "auto" with a dark system), not just the system */
@custom-variant dark {
  &:where([data-mode='dark'], [data-mode='dark'] *) {
    @slot;
  }
  @media (prefers-color-scheme: dark) {
    &:where([data-mode='auto'], [data-mode='auto'] *) {
      @slot;
    }
  }
}
`
}

/** Fontsource imports, for bundlers (Vite). */
export function fontImportsCss(s) {
  return uniqueFonts(s)
    .flatMap((f) => f.fontsource)
    .map((p) => `@import '${p}';`)
    .join('\n') + '\n'
}

/** One Google Fonts URL, for plain HTML pages with no bundler. */
export function googleFontsUrl(s) {
  const fams = [...new Set(uniqueFonts(s).map((f) => f.google))]
  return `https://fonts.googleapis.com/css2?${fams.map((f) => `family=${f}`).join('&')}&display=swap`
}

/** Pencil variables, themed light/dark when the style has a dark mode. */
export function pencilVariables(s) {
  const plain = ({ role, ...d }) => d
  if (!s.dark) return Object.fromEntries(Object.entries(s.pencil).map(([k, d]) => [k, plain(d)]))
  // match each Pencil colour to the token with the same light value, then take that token's dark value
  const light = { ...s.colors, ...s.extras }
  const dark = { ...s.dark.colors, ...s.dark.extras }
  const out = {}
  for (const [name, d] of Object.entries(s.pencil)) {
    // a "role" names the token outright (desk-line and desk-ink share a light value)
    const match = d.role ?? (d.type === 'color' && Object.keys(light).find((k) => light[k].toUpperCase() === d.value.toUpperCase()))
    // accents with no dark value (sun, tomato…) stay the same in both modes
    const key = match && dark[match] ? match : null
    out[name] = key
      ? { type: 'color', value: [{ value: d.value, theme: { mode: 'light' } }, { value: dark[key], theme: { mode: 'dark' } }] }
      : plain(d)
  }
  return out
}

/** A snippet for Pencil's execute tool: defines the style's variables, merging. */
export function pencilSnippet(s) {
  return `SetVariables(${JSON.stringify(pencilVariables(s))})\n`
}

/** Motion constants for the starter, in the shape of portfolio/site/src/lib/motion.ts. */
export function motionTs(s) {
  const m = s.motion
  const springs = Object.entries(m.springs)
    .map(([k, sp]) => {
      const { use, ...rest } = sp
      const fields = Object.entries(rest).map(([f, n]) => `${f}: ${n}`).join(', ')
      return `/** ${use} */\nexport const ${k.toUpperCase()}: Transition = { type: 'spring', ${fields} }`
    })
    .join('\n')
  const e = m.entrance
  return `import { useReducedMotion } from 'motion/react'
import type { Transition, Variants } from 'motion/react'

// Generated from style-kit/styles/${s.name}.json. ${m.notes[0]}
${springs}

// The default entrance: blur ${e.blur} → 0, opacity 0 → 1, y +${e.y} → 0, ~${Math.round(e.duration * 1000)} ms
export const BLUR_FADE: Variants = {
  hidden: { opacity: 0, filter: 'blur(${e.blur}px)', y: ${e.y} },
  shown: (delay: number = 0) => ({
    opacity: 1,
    filter: 'blur(0px)',
    y: 0,
    transition: { duration: ${e.duration}, ease: [${e.ease.join(', ')}] as [number, number, number, number], delay },
  }),
}

export const STAGGER = ${e.stagger}

/** milliseconds */
export const DUR = ${JSON.stringify(m.durations).replace(/"(\w+)":/g, '$1: ').replace(/,/g, ', ').replace(/^\{/, '{ ').replace(/\}$/, ' }')} as const

export const EASE = {
${Object.entries(m.easings).map(([k, c]) => `  ${k}: [${c.join(', ')}] as [number, number, number, number],`).join('\n')}
}

/** a hand speeding up: slow start, quick finish */
export const PEN_EASE = [${m.penEase.join(', ')}] as const

export function useCalm() {
  return useReducedMotion() ?? false
}
`
}

/** The style written out for people (and agents) designing with it. */
export function designMd(s) {
  const varName = (k) => `--${kebab(k)}`
  const colorRows = Object.entries(s.colors)
    .map(([k, c]) => `| \`${varName(k)}\` | \`${c}\` |`)
    .join('\n')
  const extraRows = Object.entries(s.extras)
    .map(([k, c]) => `| \`--${k}\` | \`${c}\` |`)
    .join('\n')
  const fontRows = ['display', 'body', 'ui', 'hand', 'mono']
    .map((r) => {
      const f = s.fonts[r]
      return `| ${r} | ${f.alias ?? f.family}${f.sameAs ? ` (same as ${f.sameAs})` : ''} | ${f.weights.join(', ')} | \`${f.package}\` |`
    })
    .join('\n')
  const typeRows = Object.entries(s.type)
    .map(([k, t]) => `| \`.t-${k}\` | ${t.font} | ${t.size}px | ${t.weight} | ${t.tracking || 0} | ${t.leading}${t.upper ? ', uppercase' : ''} |`)
    .join('\n')
  const springs = Object.entries(s.motion.springs)
    .map(([k, sp]) => `- **${k}**: stiffness ${sp.stiffness}, damping ${sp.damping}${sp.mass ? `, mass ${sp.mass}` : ''}. ${sp.use[0].toUpperCase() + sp.use.slice(1)}.`)
    .join('\n')
  const e = s.motion.entrance
  const line = s.line
    ? `\n## The blue line\n\n- Inked part: ${s.line.inked.width}px ${s.line.inked.style}, \`--accent\`, round caps. Still to go: ${s.line.toGo.width}px ${s.line.toGo.style} (${s.line.toGo.dash.join(' on, ')} off).\n- Stops: ${s.line.stop.size}px circles, ${s.line.stop.stroke}px ring, ${s.line.stop.font}. Passed: ${s.line.stop.passed}. Ahead: ${s.line.stop.ahead}.\n- Pencil: ${s.line.pencil.length} × ${s.line.pencil.thickness}px, pointing down the line, with "${s.line.pencil.label}" in ${s.line.pencil.labelFont} beside it. Colours: body \`--pencil-body\`, facets \`--pencil-facet\`, ferrule \`--pencil-ferrule\`, wood \`--pencil-wood\`, eraser \`--pencil-eraser\`.\n- In code: \`.sk-line\` with \`--progress\` (0–1) and \`.sk-stop\` / \`.sk-stop[data-passed]\`.\n`
    : ''

  return `# ${s.label}

> ${s.tagline}

${s.mood}

Source: ${s.source.pencil}. Code: ${s.source.code}.

## Rules

${s.rules.map((r) => `- ${r}`).join('\n')}

## The accent

${s.accent.rule}

## Signature

${s.signature}
${line}
## Colour

| Token | Value |
| --- | --- |
${colorRows}

${s.dark ? `Dark mode (\`data-mode="dark"\`, or \`"auto"\` to follow the system). ${s.dark.note}\n\n| Token | Dark |\n| --- | --- |\n${Object.entries(darkVars(s)).map(([k, c]) => `| \`--${k}\` | \`${c}\` |`).join('\n')}\n\n` : 'Light only.\n\n'}Extras for this style:

| Token | Value |
| --- | --- |
${extraRows}

## Type

| Role | Family | Weights | Package |
| --- | --- | --- | --- |
${fontRows}

| Class | Font | Size | Weight | Tracking (px) | Leading |
| --- | --- | --- | --- | --- | --- |
${typeRows}

Plain HTML can load the fonts from Google instead:
\`\`\`html
<link rel="stylesheet" href="${googleFontsUrl(s)}" />
\`\`\`

## Shape

- Space: ${Object.entries(s.space).map(([k, n]) => `${k} ${n}px`).join(', ')} (\`--space-*\`).
- Radii: ${Object.entries(s.radii).map(([k, r]) => `${k} ${r}px`).join(', ')}.
- Edge: \`${s.borders.edge}\`. Hairline: \`${s.borders.hairline}\`.
- Shadow at rest: \`${s.shadows.rest}\`. Lifted: \`${s.shadows.lift}\`. Sheets and dialogs: \`${s.shadows.sheet}\`.
- Card: ${s.components.card.border} border, ${s.components.card.radius} radius, ${s.components.card.shadow} shadow. Button: ${s.components.button.border} border, ${s.components.button.radius} radius, ${s.components.button.shadow} shadow.
- Press: \`transform: ${s.components.button.press}\` onto \`${s.shadows[s.components.button.pressShadow]}\`, 120 ms down, 160 ms back.
- Focus: \`outline: ${s.focus.ring}\`, offset ${s.focus.offset}.

## Motion

${springs}
- **Entrance (${e.name})**: blur ${e.blur}px → 0, opacity 0 → 1, y +${e.y}px → 0, ${Math.round(e.duration * 1000)} ms, ease \`cubic-bezier(${e.ease.join(', ')})\`, ${Math.round(e.stagger * 1000)} ms between items.
- **Durations**: ${Object.entries(s.motion.durations).map(([k, n]) => `${k} ${n} ms`).join(', ')} (\`--dur-*\`, \`DUR\`).
- **Easings**: ${Object.entries(s.motion.easings).map(([k, c]) => `${k} \`cubic-bezier(${c.join(', ')})\``).join(', ')} (\`--ease-*\`, \`EASE\`).
- **Pen ease** (scribbles drawing in): \`cubic-bezier(${s.motion.penEase.join(', ')})\`.

${s.motion.notes.map((n) => `- ${n}`).join('\n')}

## Using it

Add the style with the shadcn CLI: \`npx shadcn@latest add @style-kit/${s.name}\`. Components keep shadcn's APIs: \`npx shadcn@latest add @style-kit/button\`. \`.sk-page\`, \`.sk-eyebrow\` and the type classes above come with the style. Without shadcn, use \`css/${s.name}.css\` from github.com/bernardyamoah/style-kit.

In Pencil (run \`npx github:bernardyamoah/style-kit pencil ${s.name}\` and pass the output to execute; colours are themed on the \`mode\` axis):

${Object.entries(pencilVariables(s)).map(([k, d]) => `- \`$${k}\`: ${Array.isArray(d.value) ? `${d.value[0].value} (dark ${d.value[1].value})` : d.value}`).join('\n')}

Start a project: \`npx shadcn@latest init -t vite --name my-app https://styles.bernardyamoah.com/r/${s.name}.json\`.

## Credits

Motion follows Emil Kowalski’s animation principles (github.com/emilkowalski/skills): the frequency test, ease-out for UI, his curves, press feedback, interruptible transitions and the never-ship list. The design system’s shape (components you own, styles that reshape them) follows shadcn/ui.
`
}
