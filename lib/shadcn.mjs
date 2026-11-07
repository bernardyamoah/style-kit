import { blocks, cssVars, darkBlockVars, loadStyle, registry, styleNames, tailwindThemeData, uniqueFonts } from './tokens.mjs'

// style-kit as a shadcn registry, so the install is the one agents already know:
//   npx shadcn@latest add @style-kit/desk
//   npx shadcn@latest add @style-kit/button
// Each style item carries its variables (light in :root, dark in .dark), the
// Tailwind theme and utilities, the base classes, fonts, motion.ts and DESIGN.md.
// It also sets shadcn's own variables, so official shadcn components take the style.

export const HOMEPAGE = 'https://styles.bernardyamoah.com'
// where items find each other; STYLE_KIT_REGISTRY points it elsewhere for a local test
const BASE = process.env.STYLE_KIT_REGISTRY ?? `${HOMEPAGE}/r`

const MOTION_VERSION = '^14.9.0'

/** shadcn's variables, from a style's colours (light or dark). */
function shadcnVars(c, s) {
  return {
    background: c.paper,
    foreground: c.ink,
    card: c.surface,
    'card-foreground': c.ink,
    popover: c.surface,
    'popover-foreground': c.ink,
    primary: c.accent,
    'primary-foreground': c.accentInk,
    secondary: c.wash,
    'secondary-foreground': c.ink,
    muted: c.wash,
    'muted-foreground': c.inkSoft,
    // style-kit's --accent is the primary colour; shadcn's hover surfaces use it too
    accent: c.accent,
    'accent-foreground': c.accentInk,
    destructive: c.danger,
    border: c.line,
    input: c.line,
    ring: c.accentText,
    radius: `${s.radii.md}px`,
    sidebar: c.surface,
    'sidebar-foreground': c.ink,
    'sidebar-primary': c.accent,
    'sidebar-primary-foreground': c.accentInk,
    'sidebar-accent': c.wash,
    'sidebar-accent-foreground': c.ink,
    'sidebar-border': c.line,
    'sidebar-ring': c.accentText,
  }
}

/** lib/base.css as shadcn `css` rules: type roles as utilities, the page and helpers in @layer base. */
function baseRules() {
  const roles = ['display', 'h1', 'h2', 'title', 'body', 'small', 'ui', 'eyebrow', 'hand', 'mono']
  const rules = {}
  for (const r of roles) rules[`@utility t-${r}`] = { font: `var(--t-${r})`, 'letter-spacing': `var(--t-${r}-track)`, 'text-transform': `var(--t-${r}-case)` }
  rules['@layer base'] = {
    '.sk-page': { background: 'var(--paper)', color: 'var(--ink)', font: 'var(--t-body)', '-webkit-font-smoothing': 'antialiased', '-moz-osx-font-smoothing': 'grayscale' },
    '.sk-eyebrow': { font: 'var(--t-eyebrow)', 'letter-spacing': 'var(--t-eyebrow-track)', 'text-transform': 'var(--t-eyebrow-case)', color: 'var(--ink-soft)' },
    '.sk-soft': { color: 'var(--ink-soft)' },
    '.sk-link': { color: 'var(--accent-text)', 'text-decoration': 'none' },
    '.sk-rule': { border: '0', 'border-top': 'var(--hairline)', margin: '0' },
    '.sk-page :focus-visible': { outline: 'var(--focus-ring)', 'outline-offset': 'var(--focus-offset)' },
    '@media (hover: hover) and (pointer: fine)': { '.sk-link:hover': { 'text-decoration': 'underline', 'text-underline-offset': '3px' } },
  }
  return rules
}

/** The registry item for one style. */
export function styleItem(s) {
  const t = tailwindThemeData([loadStyle(s.name)])
  const fonts = uniqueFonts(s)
  const css = {}
  for (const f of fonts) for (const file of f.fontsource) css[`@import "${file}"`] = {}
  // the enter and exit animations shadcn's components use
  css['@import "tw-animate-css"'] = {}
  Object.assign(css, t.utilities, baseRules())
  return {
    name: s.name,
    type: 'registry:style',
    title: s.label,
    description: s.tagline,
    dependencies: [...new Set(fonts.map((f) => f.package)), `motion@${MOTION_VERSION}`, 'tw-animate-css@^1.4.0'],
    files: [
      { path: `motion/${s.name}.ts`, type: 'registry:lib', target: '@lib/motion.ts' },
      { path: `docs/${s.name}/DESIGN.md`, type: 'registry:file', target: '~/DESIGN.md' },
    ],
    cssVars: {
      theme: { ...t.theme, 'font-sans': 'var(--f-body)', 'font-heading': 'var(--f-display)' },
      light: { ...cssVars(s), ...shadcnVars(s.colors, s) },
      dark: s.dark ? { ...darkBlockVars(s), ...shadcnVars({ ...s.colors, ...s.dark.colors }, s) } : undefined,
    },
    css,
    docs: `${s.label} is in. Read DESIGN.md before building.\nFor components, add "@style-kit": "${HOMEPAGE}/r/{name}.json" to "registries" in components.json, then: npx shadcn@latest add @style-kit/button`,
  }
}

/** A component as a registry:ui item. Its CSS file (motion and state) travels with it. */
export function componentItem(c) {
  return {
    name: c.name,
    type: 'registry:ui',
    title: c.title,
    description: c.description,
    dependencies: c.dependencies,
    // other style-kit components, by URL so they resolve without the @style-kit namespace set up
    ...(c.requires?.length && { registryDependencies: c.requires.map((n) => `${BASE}/${n}.json`) }),
    files: [
      ...c.files.map((f) => ({ path: `registry/ui/${f}`, type: 'registry:ui', target: `@ui/${f}` })),
      ...(c.hooks ?? []).map((f) => ({ path: `registry/hooks/${f}`, type: 'registry:hook', target: `@hooks/${f}` })),
    ],
  }
}

/** A block (a whole layout, like a sidebar) as a registry:block item. Its files
 *  keep their folder under components/<name>/, so the page's relative imports
 *  of its own components still work once installed. */
export function blockItem(b) {
  return {
    name: b.name,
    type: 'registry:block',
    title: b.title,
    description: b.description,
    categories: ['sidebar'],
    dependencies: b.dependencies,
    ...(b.requires?.length && { registryDependencies: b.requires.map((n) => `${BASE}/${n}.json`) }),
    files: b.files.map((f) => ({ path: `registry/blocks/${b.name}/${f}`, type: f === 'page.tsx' ? 'registry:page' : 'registry:component', target: `@components/${b.name}/${f}` })),
  }
}

/** The source registry.json that `shadcn build` turns into public/r/*.json. */
export function shadcnRegistry() {
  return {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'style-kit',
    homepage: HOMEPAGE,
    items: [...styleNames().map((n) => styleItem(loadStyle(n))), ...registry().map(componentItem), ...blocks().map(blockItem)],
  }
}
