import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { KIT, blocks, cssVars, darkVars, loadStyle, registry, styleNames } from '../lib/tokens.mjs'

// Checks the kit without installing anything: every style fills the same
// variables, text passes contrast in light and dark, and `new` leaves no
// placeholders behind. Starters are built for real in the README's steps.

let failures = 0
const fail = (msg) => {
  failures++
  console.log(`  ✗ ${msg}`)
}
const warn = (msg) => console.log(`  ! ${msg}`)


const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

// text pairs that must reach 4.5:1 (inkSoft is body-size secondary text)
const PAIRS = [
  ['ink', 'paper'],
  ['ink', 'surface'],
  ['inkSoft', 'paper'],
  // the soft grey also sits on the wash: code, tab bars, segmented tracks
  ['inkSoft', 'wash'],
  ['inkSoft', 'surface'],
  ['accentText', 'paper'],
  ['accentInk', 'accent'],
  ['markInk', 'mark'],
  ['mark', 'paper'],
  ['danger', 'paper'],
  ['danger', 'surface'],
]

const names = styleNames()
const contract = Object.keys(cssVars(loadStyle(names[0])))
  .filter((k) => !/^(sun|tomato|mint|sky|grape|bubble|pencil|biro|solid|shadow-ink|paper-light|border-|ease-pop|spring-pencil|scribble-boil|segmented-motion|card-lift-y|sticker-radius|.*-soft$|sun-\d)/.test(k))

for (const name of names) {
  console.log(name)
  const s = loadStyle(name)
  const vars = cssVars(s)
  for (const k of contract) if (!(k in vars)) fail(`missing --${k}`)

  const modes = { light: s.colors }
  if (s.dark) modes.dark = { ...s.colors, ...s.dark.colors }
  else fail('no dark mode')
  for (const [mode, c] of Object.entries(modes)) {
    for (const [fg, bg] of PAIRS) {
      const r = contrast(c[fg], c[bg])
      if (r >= 4.5) continue
      const msg = `${mode}: ${fg} ${c[fg]} on ${bg} ${c[bg]} is ${r.toFixed(2)}:1`
      fail(msg)
    }
  }
  if (s.dark && !darkVars(s)['skullet-base']) fail('dark skeleton colours missing')

  const css = readFileSync(join(KIT, `css/${name}.css`), 'utf8')
  if (!css.includes(`[data-style='${name}']`)) fail('css block missing')
  // a style's dark values must not reach into a nested element that sets its own style
  for (const m of css.matchAll(/\[data-style='[^']+'\] \[data-mode='dark'\]([^,{]*)/g)) if (!m[1].includes(':not([data-style])')) fail('dark selector leaks into nested styles')
}

// every variable the components read must be set by every style, or a style
// nested inside another inherits the outer one's value
console.log('variables the components read')
const LOCAL = new Set(['pad', 'rail-x', 'progress', 'line-h', 'sticker-bg', 'tilt', 'card-spacing'])
// Tailwind's own internals and theme namespaces aren't ours to set
const TW = /^(tw$|tw-|spacing$|font-weight-|default-|color-|shadow-|radius-|ease-|container-|text-|tracking-|leading-|blur-|animate-|aspect-)/
// set at runtime by Base UI and the drawer (positions, sizes, swipe state), or the
// accordion height fallbacks shadcn keeps for other libraries
const RUNTIME = /^(transform-origin|(anchor|available|popup|positioner|drawer|stack)-[a-z-]+|nested-drawers|peek|bleed|closed-transform|translate-[xy]|accordion-panel-height|(radix|bits|reka|kb|ngp)-accordion-content-height)$/
const read = new Set()
const sources = [join(KIT, 'lib/base.css'), join(KIT, 'css/components.css'), ...registry().flatMap((c) => [...c.files.map((x) => join(KIT, 'registry/ui', x)), ...(c.hooks ?? []).map((x) => join(KIT, 'registry/hooks', x))]), ...blocks().flatMap((b) => b.files.map((x) => join(KIT, 'registry/blocks', b.name, x)))]
// and variables a component sets on itself ([--cell-size:…] or style={{ '--sidebar-width': … }})
for (const f of sources) for (const m of readFileSync(f, 'utf8').matchAll(/\[--([a-z0-9-]+):|["']--([a-z0-9-]+)["']\s*:/g)) LOCAL.add(m[1] ?? m[2])
for (const f of sources)
  for (const m of readFileSync(f, 'utf8').matchAll(/(?:var\(|\()--([a-z0-9-]+)/g)) if (!LOCAL.has(m[1]) && !TW.test(m[1]) && !RUNTIME.test(m[1])) read.add(m[1])
for (const name of names) {
  const vars = cssVars(loadStyle(name))
  const missing = [...read].filter((v) => !(v in vars))
  if (missing.length) fail(`${name} doesn’t set ${missing.map((m) => '--' + m).join(', ')}`)
}

console.log('motion (Emil Kowalski’s never-ship list)')
const cssFiles = [join(KIT, 'lib/base.css'), join(KIT, 'css/components.css'), ...registry().flatMap((c) => c.files.filter((f) => f.endsWith('.css')).map((f) => join(KIT, 'registry/ui', f)))]
// the same rules for the Tailwind classes in the components
for (const c of registry()) {
  for (const f of c.files.filter((x) => x.endsWith('.tsx'))) {
    const src = readFileSync(join(KIT, 'registry/ui', f), 'utf8')
    if (/\btransition-all\b/.test(src)) fail(`registry/${c.name}/${f}: transition-all`)
    if (/\bease-in\b(?!-out)/.test(src)) fail(`registry/${c.name}/${f}: ease-in on UI`)
    if (/\bscale-0\b/.test(src)) fail(`registry/${c.name}/${f}: scale-0 entrance`)
  }
}
for (const file of cssFiles) {
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const at = file.slice(KIT.length)
  if (/transition:\s*all\b/.test(css)) fail(`${at}: transition: all`)
  // a use of ease-in, not Tailwind defining its --ease-in token
  if (/(?<![-\w])ease-in\b(?!-out)/.test(css.replace(/--ease-in:[^;]+;/g, ''))) fail(`${at}: ease-in on UI`)
  if (/scale\(0(\)|,)/.test(css)) fail(`${at}: scale(0) entrance`)
  for (const m of css.matchAll(/transition:([^;]+);/g)) {
    if (/\b(width|height|top|left|right|bottom|margin|padding)\b/.test(m[1])) fail(`${at}: transitions a layout property (${m[1].trim()})`)
  }
  // colour-only transitions are fine for reduced motion; movement needs a rule
  const moves = [...css.matchAll(/transition:([^;]+);/g)].some((m) => /transform|clip-path/.test(m[1])) || /animation:/.test(css)
  if (moves && !css.includes('prefers-reduced-motion')) fail(`${at}: moves, but has no prefers-reduced-motion rule`)
  // :hover rules that move things must sit inside @media (hover: hover)
  let depth = 0, gate = -1
  const re = /\s*@media[^{]*\{|[^{}]+\{|\}/g
  let tok
  while ((tok = re.exec(css))) {
    const t = tok[0]
    const head = t.trim()
    if (t === '}') { depth--; if (depth < gate) gate = -1; continue }
    if (head.startsWith('@media') && /hover:\s*hover|prefers-reduced-motion/.test(head)) gate = depth + 1
    if (!head.startsWith('@') && head.includes(':hover')) {
      const body = css.slice(re.lastIndex, css.indexOf('}', re.lastIndex))
      if (/transform/.test(body) && gate === -1) fail(`${at}: ungated :hover motion (${t.replace('{', '').trim()})`)
    }
    depth++
  }
}

// Tailwind v4 puts utilities in a cascade layer; any unlayered element reset
// (button { background: none }) would beat every utility, so resets stay in @layer base
{
  const g = readFileSync(join(KIT, 'starter/template/src/styles/globals.css'), 'utf8')
  const outside = g.replace(/@layer base \{[\s\S]*?\n\}/, '')
  if (/(^|\n)\s*(a|button|img|h1|html|body|\*)[\s,{]/.test(outside)) fail('starter globals.css has element resets outside @layer base')
}

console.log('shadcn registry')
try {
  execFileSync(join(KIT, 'node_modules/.bin/shadcn'), ['registry', 'validate', './registry.json'], { cwd: KIT, stdio: 'pipe' })
} catch (e) {
  fail(`registry: shadcn's validator says ${String(e.stdout ?? e.message).trim().split('\n').pop()}`)
}
{
  const reg = JSON.parse(readFileSync(join(KIT, 'registry.json'), 'utf8'))
  const SHADCN = ['background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground', 'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'muted', 'muted-foreground', 'accent', 'accent-foreground', 'destructive', 'border', 'input', 'ring', 'radius']
  for (const item of reg.items) {
    const built = join(KIT, 'site/public/r', `${item.name}.json`)
    if (!existsSync(built)) {
      fail(`registry: ${item.name} not built (run npm run build)`)
      continue
    }
    // the built item carries each file's content: it must match the source, or the registry is stale
    const out = JSON.parse(readFileSync(built, 'utf8'))
    for (const f of item.files) {
      if (!existsSync(join(KIT, f.path))) fail(`registry: ${item.name} lists ${f.path}, which doesn't exist`)
      else if (out.files.find((o) => o.path === f.path)?.content !== readFileSync(join(KIT, f.path), 'utf8')) fail(`registry: ${item.name}'s built ${f.path} is stale (run npm run build)`)
    }
    if (item.type !== 'registry:style') continue
    for (const mode of ['light', 'dark']) {
      const vars = item.cssVars[mode]
      if (!vars) fail(`registry: ${item.name} has no ${mode} variables`)
      for (const k of SHADCN) if (!vars?.[k]) fail(`registry: ${item.name} ${mode} doesn't set shadcn's --${k}`)
      for (const [k, v] of Object.entries(vars ?? {})) if (v == null || /undefined|NaN/.test(String(v))) fail(`registry: ${item.name} ${mode} --${k} is ${v}`)
    }
    if (JSON.stringify(out.cssVars) !== JSON.stringify(item.cssVars)) fail(`registry: ${item.name}'s built variables are stale (run npm run build)`)
  }
}

console.log('starter')
const tmp = mkdtempSync(join(tmpdir(), 'style-kit-'))
try {
  for (const [name, from] of names.flatMap((n) => ['blank', 'app', 'portfolio'].map((f) => [n, f]))) {
    const dir = join(tmp, `t-${name}-${from}`)
    execFileSync('node', [join(KIT, 'bin/style-kit.mjs'), 'new', dir, '--style', name, '--from', from, '--mode', 'dark', '--no-install'], { stdio: 'pipe' })
    if (!readFileSync(join(dir, 'index.html'), 'utf8').includes('data-mode="dark"')) fail(`${name}/${from}: --mode not applied`)
    const imports = [...readFileSync(join(dir, 'src/app.tsx'), 'utf8').matchAll(/@\/components\/ui\/([a-z]+)/g)].map((m) => m[1])
    for (const c of imports) if (!existsSync(join(dir, 'src/components/ui', `${c}.tsx`))) fail(`${name}/${from}: app.tsx imports ${c} but it wasn't copied`)
    const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]))
    for (const f of walk(dir)) {
      const left = readFileSync(f, 'utf8').match(/__[A-Z]+__/)
      if (left) fail(`${name}: ${f.slice(dir.length)} still has ${left[0]}`)
    }
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
    for (const f of Object.values(loadStyle(name).fonts)) if (!pkg.dependencies[f.package]) fail(`${name}: ${f.package} not in package.json`)
  }
  // Tailwind is the default: the plugin, the import and the theme are wired
  const tw = join(tmp, 't-tailwind')
  execFileSync('node', [join(KIT, 'bin/style-kit.mjs'), 'new', tw, '--style', 'quiet', '--no-install'], { stdio: 'pipe' })
  const twPkg = JSON.parse(readFileSync(join(tw, 'package.json'), 'utf8'))
  if (!twPkg.dependencies.tailwindcss || !twPkg.dependencies['@tailwindcss/vite']) fail('--tailwind: packages not added')
  if (!readFileSync(join(tw, 'vite.config.ts'), 'utf8').includes('plugins: [tailwindcss(), react()]')) fail('--tailwind: vite plugin not added')
  if (!readFileSync(join(tw, 'src/main.tsx'), 'utf8').includes("import './styles/tailwind.css'")) fail('--tailwind: stylesheet not imported')
  if (!readFileSync(join(tw, 'src/styles/tailwind.css'), 'utf8').includes('--color-paper: var(--paper);')) fail('--tailwind: theme missing')
  // --no-tailwind ships the classes precompiled instead
  const plain = join(tmp, 't-plain')
  execFileSync('node', [join(KIT, 'bin/style-kit.mjs'), 'new', plain, '--style', 'desk', '--no-tailwind', '--no-install'], { stdio: 'pipe' })
  if (JSON.parse(readFileSync(join(plain, 'package.json'), 'utf8')).dependencies.tailwindcss) fail('--no-tailwind: still added tailwindcss')
  if (!readFileSync(join(plain, 'src/styles/components.css'), 'utf8').includes('.bg-accent')) fail('--no-tailwind: precompiled classes missing')
  if (!readFileSync(join(plain, 'src/main.tsx'), 'utf8').includes("import './styles/components.css'")) fail('--no-tailwind: precompiled classes not imported')

  // init on a plain Vite + React app: files, imports, plugin, <html> attributes
  const vite = join(tmp, 't-init')
  mkdirSync(join(vite, 'src'), { recursive: true })
  writeFileSync(join(vite, 'package.json'), JSON.stringify({ name: 'v', dependencies: { react: '^19.0.0' } }))
  writeFileSync(join(vite, 'index.html'), '<!doctype html>\n<html lang="en">\n<body>\n<div id="root"></div>\n<script type="module" src="/src/main.tsx"></script>\n</body>\n</html>\n')
  writeFileSync(join(vite, 'vite.config.ts'), "import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\n\nexport default defineConfig({\n  plugins: [react()],\n})\n")
  writeFileSync(join(vite, 'src/index.css'), ':root {\n  --accent: #aa3bff;\n  --social-bg: rgba(244, 243, 236, 0.5);\n}\n')
  // Vite's tsconfigs: JSON with comments, references at the root
  writeFileSync(join(vite, 'tsconfig.json'), '{\n  "files": [],\n  "references": [{ "path": "./tsconfig.app.json" }]\n}\n')
  writeFileSync(join(vite, 'tsconfig.app.json'), '{\n  "compilerOptions": {\n    /* Bundler mode */\n    "moduleResolution": "bundler"\n  },\n  "include": ["src"]\n}\n')
  writeFileSync(join(vite, 'src/main.tsx'), "import { createRoot } from 'react-dom/client'\nimport './index.css'\nimport App from './App'\n\ncreateRoot(document.getElementById('root')!).render(<App />)\n")
  const init = () => execFileSync('node', [join(KIT, 'bin/style-kit.mjs'), 'init', '--style', 'desk', '--mode', 'dark', '--no-install', '--yes', '--to', vite], { stdio: 'pipe' })
  init()
  init() // twice: nothing doubles up
  if (existsSync(join(vite, 'src/styles/style-kit.css'))) fail('init: a second run took its own tailwind.css for the project\'s')
  const html = readFileSync(join(vite, 'index.html'), 'utf8')
  if (!html.includes('<html lang="en" data-style="desk" data-mode="dark">') || !html.includes('<body class="sk-page">')) fail('init: index.html not patched')
  const main = readFileSync(join(vite, 'src/main.tsx'), 'utf8')
  if (main.indexOf("import './styles/tokens.css'") > main.indexOf("import './index.css'")) fail("init: the kit's CSS comes after the app's")
  if (readFileSync(join(vite, 'src/index.css'), 'utf8').includes('--social-bg')) fail("init --yes: Vite's demo CSS not cleared")
  for (const f of ['fonts', 'tokens', 'tailwind']) if (main.split(`import './styles/${f}.css'`).length !== 2) fail(`init: ${f}.css imported ${main.split(`import './styles/${f}.css'`).length - 1} times`)
  const viteCfg = readFileSync(join(vite, 'vite.config.ts'), 'utf8')
  if (!viteCfg.includes('plugins: [tailwindcss(), react()]') || viteCfg.split('@tailwindcss/vite').length !== 2) fail('init: vite plugin not added once')
  // the @ alias the components import through, in Vite and both tsconfigs, once
  if (viteCfg.split("'@': fileURLToPath(new URL('./src', import.meta.url))").length !== 2 || !viteCfg.includes("import { fileURLToPath, URL } from 'node:url'")) fail('init: @ alias not added to vite.config once')
  for (const t of ['tsconfig.json', 'tsconfig.app.json']) if (readFileSync(join(vite, t), 'utf8').split('"@/*": ["./src/*"]').length !== 2) fail(`init: @/* paths not added to ${t} once`)
  const initPkg = JSON.parse(readFileSync(join(vite, 'package.json'), 'utf8'))
  if (!initPkg.dependencies.tailwindcss || !initPkg.dependencies['@fontsource/nunito'] || !initPkg.dependencies.motion || !initPkg.dependencies['tw-animate-css']) fail('init: packages not added')
  // init where Tailwind already runs: the theme joins that file
  const twApp = join(tmp, 't-init-tw')
  mkdirSync(join(twApp, 'src'), { recursive: true })
  writeFileSync(join(twApp, 'package.json'), '{"name":"t"}')
  writeFileSync(join(twApp, 'src/index.css'), '@import "tailwindcss";\n')
  writeFileSync(join(twApp, 'src/main.tsx'), "import './index.css'\n")
  execFileSync('node', [join(KIT, 'bin/style-kit.mjs'), 'init', '--style', 'quiet', '--no-install', '--to', twApp], { stdio: 'pipe' })
  if (!readFileSync(join(twApp, 'src/index.css'), 'utf8').includes("@import './styles/style-kit.css';")) fail('init: theme not added to the existing Tailwind file')
  if (existsSync(join(twApp, 'src/styles/tailwind.css'))) fail('init: wrote a second Tailwind entry')
  // Next.js 16 (create-next-app): Tailwind through @tailwindcss/turbopack, layout.tsx, demo globals.css
  const nx = join(tmp, 't-next')
  mkdirSync(join(nx, 'src/app'), { recursive: true })
  writeFileSync(join(nx, 'package.json'), JSON.stringify({ name: 'n', dependencies: { next: '16.4.4', react: '19.3.0' }, devDependencies: { '@tailwindcss/turbopack': '^4', tailwindcss: '^4' } }))
  writeFileSync(join(nx, 'src/app/globals.css'), '@import "tailwindcss";\n\n:root {\n  --background: #ffffff;\n}\n\n@theme inline {\n  --font-sans: var(--font-geist-sans);\n}\n\nbody {\n  background: var(--background);\n}\n')
  writeFileSync(join(nx, 'src/app/layout.tsx'), 'import type { Metadata } from "next";\nimport "./globals.css";\n\nexport default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (\n    <html\n      lang="en"\n      className={`${a.variable} antialiased`}\n    >\n      <body className="min-h-full flex flex-col">{children}</body>\n    </html>\n  );\n}\n')
  const nxInit = () => execFileSync('node', [join(KIT, 'bin/style-kit.mjs'), 'init', '--style', 'quiet', '--no-install', '--yes', '--to', nx], { stdio: 'pipe' })
  nxInit()
  nxInit()
  const layout = readFileSync(join(nx, 'src/app/layout.tsx'), 'utf8')
  if (layout.indexOf("import '../styles/tokens.css'") === -1 || layout.indexOf("import '../styles/tokens.css'") > layout.indexOf('import "./globals.css"')) fail('next: tokens not imported before globals.css')
  if (layout.split('data-style="quiet"').length !== 2 || layout.split('sk-page').length !== 2) fail('next: <html>/<body> not patched exactly once')
  if (!layout.includes('<body className="sk-page min-h-full')) fail('next: sk-page not added to the body className')
  const globals = readFileSync(join(nx, 'src/app/globals.css'), 'utf8')
  if (globals.includes('--background') || !globals.includes('@import "tailwindcss";') || !globals.includes("@import '../styles/style-kit.css';")) fail('next: globals.css not cleared to its imports plus the theme')
  if (existsSync(join(nx, 'postcss.config.mjs'))) fail('next: added PostCSS though Tailwind runs through turbopack')
  execFileSync('node', [join(KIT, 'bin/style-kit.mjs'), 'add', 'button', 'segmented', '--no-install', '--to', nx], { stdio: 'pipe' })
  if (!readFileSync(join(nx, 'src/components/ui/segmented.tsx'), 'utf8').startsWith("'use client'")) fail('next: segmented is not a client component')
  if (readFileSync(join(nx, 'src/components/ui/button.tsx'), 'utf8').includes("'use client'")) fail('next: button marked client for no reason')
  // Next.js without src/ or Tailwind: files at the root, PostCSS added
  const nr = join(tmp, 't-next-root')
  mkdirSync(join(nr, 'app'), { recursive: true })
  writeFileSync(join(nr, 'package.json'), JSON.stringify({ name: 'r', dependencies: { next: '15.0.0' } }))
  writeFileSync(join(nr, 'app/layout.tsx'), 'export default function RootLayout({ children }) {\n  return (\n    <html lang="en">\n      <body>{children}</body>\n    </html>\n  )\n}\n')
  execFileSync('node', [join(KIT, 'bin/style-kit.mjs'), 'init', '--style', 'desk', '--no-install', '--to', nr], { stdio: 'pipe' })
  if (!existsSync(join(nr, 'styles/tokens.css')) || !existsSync(join(nr, 'lib/motion.ts'))) fail('next without src/: files not at the root')
  if (!readFileSync(join(nr, 'postcss.config.mjs'), 'utf8').includes('@tailwindcss/postcss')) fail('next without Tailwind: no PostCSS config')
  if (!JSON.parse(readFileSync(join(nr, 'package.json'), 'utf8')).dependencies['@tailwindcss/postcss']) fail('next without Tailwind: @tailwindcss/postcss not added')
  if (!readFileSync(join(nr, 'app/layout.tsx'), 'utf8').includes('<html lang="en" data-style="desk" data-mode="auto">') || !readFileSync(join(nr, 'app/layout.tsx'), 'utf8').includes('<body className="sk-page">')) fail('next without src/: layout not patched')
  if (!readFileSync(join(nr, 'app/layout.tsx'), 'utf8').includes("import '../styles/tailwind.css'")) fail('next without src/: tailwind.css not imported')
  execFileSync('node', [join(KIT, 'bin/style-kit.mjs'), 'add', 'card', '--no-install', '--to', nr], { stdio: 'pipe' })
  if (!existsSync(join(nr, 'components/ui/card.tsx'))) fail('next without src/: components not in components/ui')

  // non-interactive without --style: a clear error, nothing written
  const bare = join(tmp, 't-bare')
  mkdirSync(bare)
  writeFileSync(join(bare, 'package.json'), '{"name":"b"}')
  try {
    execFileSync('node', [join(KIT, 'bin/style-kit.mjs'), 'init', '--to', bare], { stdio: 'pipe' })
    fail('init: ran without a style')
  } catch {}
  if (existsSync(join(bare, 'DESIGN.md'))) fail('init: wrote files before asking for a style')

  try {
    execFileSync('node', [join(KIT, 'bin/style-kit.mjs'), 'add', 'nope', '--to', tmp], { stdio: 'pipe' })
    fail('add accepted an unknown component')
  } catch {}
} finally {
  rmSync(tmp, { recursive: true, force: true })
}

console.log(failures ? `\n${failures} problem(s)` : '\nall good')
process.exitCode = failures ? 1 : 0
