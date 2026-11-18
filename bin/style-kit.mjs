#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { KIT, baseCss, cssBlock, designMd, fontImportsCss, loadStyle, motionTs, pencilSnippet, registry, styleNames, tailwindTheme, uniqueFonts } from '../lib/tokens.mjs'

// Like shadcn's CLI: it asks what it needs, patches the files and installs the
// packages. Flags skip the questions.

const FROM = {
  blank: ['button'],
  app: ['button', 'card', 'field', 'input', 'badge', 'segmented', 'sheet', 'toast', 'skeleton'],
  portfolio: ['button', 'badge', 'line', 'scribble'],
}

const HELP = `style-kit: start from one of Bernard's styles

  style-kit init              add a style to the Vite or Next.js app you're in
  style-kit new [dir]         start a new project (Vite + Preact, or Next.js with --next)
  style-kit add [component…]  copy components in and install what they need
  style-kit list              the styles and components
  style-kit pencil <style>    the Pencil SetVariables call
  style-kit design <style>    the style's DESIGN.md
  style-kit globals <style>   the style's globals.css, as shadcn would write it

Options
  --style ${styleNames().join('|')}   --mode light|dark|auto
  --from blank|app|portfolio, --next (new)   --to <dir> (init, add)   --overwrite (add)
  --no-tailwind   --no-install   --yes (init: clear the starter CSS without asking)

Without --style it asks. Tailwind is on by default, like shadcn/ui.`

const FONT_VERSION = '^5.3.0'
const DEP_VERSIONS = { skullet: '^0.0.3', cn: '^0.5.2', 'class-variance-authority': '^0.7.1' }
const MOTION = { motion: '^14.9.0' } // src/lib/motion.ts imports it
const TAILWIND = { tailwindcss: '^4.3.4', '@tailwindcss/vite': '^4.3.4', 'tw-animate-css': '^1.4.0' }
const TAILWIND_NEXT = { tailwindcss: '^4.3.4', '@tailwindcss/postcss': '^4.3.4', 'tw-animate-css': '^1.4.0' }

const ok = (msg) => console.log(`  ✓ ${msg}`)
const note = (msg) => console.log(`  · ${msg}`)

/* ---------- arguments and questions ---------- */

function flag(args, name) {
  const i = args.indexOf(`--${name}`)
  if (i === -1) return undefined
  const v = args[i + 1]
  args.splice(i, 2)
  return v
}

/** A bare --name switch: true if present (and removed from args). */
function sw(args, name) {
  const i = args.indexOf(`--${name}`)
  if (i === -1) return false
  args.splice(i, 1)
  return true
}

const interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY)

async function prompt(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const answer = await rl.question(question)
  rl.close()
  return answer.trim()
}

/** Takes the flag's value, or asks to pick one (by number; Enter takes the default). */
async function choose(question, options, given, fallback) {
  const values = options.map((o) => o.value)
  if (given !== undefined) {
    if (!values.includes(given)) throw new Error(`${given} isn't one of: ${values.join(', ')}`)
    return given
  }
  if (!interactive) {
    if (fallback !== undefined) return fallback
    throw new Error(`${question} Pass it as a flag: ${values.join(', ')}`)
  }
  const def = Math.max(0, values.indexOf(fallback))
  console.log(`\n${question}`)
  options.forEach((o, i) => console.log(`  ${i + 1}. ${o.label.padEnd(12)}${o.hint ?? ''}`))
  const answer = await prompt(`  › (${def + 1}) `)
  return options[answer === '' ? def : Number(answer) - 1]?.value ?? options[def].value
}

const styleOptions = () => styleNames().map((n) => ({ value: n, label: loadStyle(n).label, hint: loadStyle(n).tagline }))
const MODE_OPTIONS = [
  { value: 'auto', label: 'Auto', hint: 'follows the system' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]
const FRAMEWORK_OPTIONS = [
  { value: 'vite', label: 'Vite', hint: 'Preact, static, deploys to Cloudflare' },
  { value: 'next', label: 'Next.js', hint: 'App Router, from create-next-app' },
]
const FROM_OPTIONS = [
  { value: 'app', label: 'App', hint: 'a screen with a sheet and a toast' },
  { value: 'blank', label: 'Blank', hint: 'one page and a button' },
  { value: 'portfolio', label: 'Portfolio', hint: 'one page with the line' },
]

/* ---------- files ---------- */

function tokensCss(s) {
  return `/* ${s.label}, from style-kit/styles/${s.name}.json. Regenerate with: style-kit init --style ${s.name} */\n\n` + cssBlock(`:root,\n[data-style='${s.name}']`, s) + '\n' + baseCss()
}

/** Every style's tokens as Tailwind utilities (no import), and the full entry file. */
const themeOnly = () => tailwindTheme(styleNames().map(loadStyle))
const tailwindEntry = () => `@import 'tailwindcss';\n@import 'tw-animate-css';\n\n` + themeOnly()

/** Swap __NAME__-style placeholders in every text file under dir. */
function fill(dir, vars) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry)
    if (statSync(p).isDirectory()) {
      fill(p, vars)
      continue
    }
    const text = readFileSync(p, 'utf8')
    const out = text.replace(/__([A-Z]+)__/g, (m, k) => (k in vars ? vars[k] : m))
    if (out !== text) writeFileSync(p, out)
  }
}

/** Tokens, fonts and motion under src (src/, or the root of a Next app without one); DESIGN.md at the root. */
function writeStyleFiles(s, root, src = join(root, 'src')) {
  mkdirSync(join(src, 'lib'), { recursive: true })
  mkdirSync(join(src, 'styles'), { recursive: true })
  writeFileSync(join(src, 'styles/tokens.css'), tokensCss(s))
  writeFileSync(join(src, 'styles/fonts.css'), `/* ${s.label} fonts, from Fontsource */\n` + fontImportsCss(s))
  writeFileSync(join(src, 'lib/motion.ts'), motionTs(s))
  writeFileSync(join(root, 'DESIGN.md'), designMd(s))
}

/** Vite or Next.js, and where the source lives. */
function detect(root) {
  const pkgPath = join(root, 'package.json')
  const pkg = existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, 'utf8')) : {}
  const next = Boolean(pkg.dependencies?.next || pkg.devDependencies?.next)
  return { next, src: !next || existsSync(join(root, 'src')) ? join(root, 'src') : root }
}

/** Adds packages the project doesn't have yet; returns the ones it added. */
function addDeps(root, deps) {
  const pkgPath = join(root, 'package.json')
  if (!existsSync(pkgPath)) return []
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  pkg.dependencies ??= {}
  const added = Object.keys(deps).filter((d) => !pkg.dependencies[d] && !pkg.devDependencies?.[d])
  for (const d of added) pkg.dependencies[d] = deps[d]
  pkg.dependencies = Object.fromEntries(Object.entries(pkg.dependencies).sort(([a], [b]) => a.localeCompare(b)))
  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n')
  return added
}

const fontDeps = (s) => Object.fromEntries(uniqueFonts(s).map((f) => [f.package, FONT_VERSION]))

/** npm, pnpm, yarn or bun: from the lockfile, else from how the CLI was run. */
function packageManager(root) {
  if (existsSync(join(root, 'pnpm-lock.yaml'))) return 'pnpm'
  if (existsSync(join(root, 'yarn.lock'))) return 'yarn'
  if (existsSync(join(root, 'bun.lockb')) || existsSync(join(root, 'bun.lock'))) return 'bun'
  const agent = process.env.npm_config_user_agent ?? ''
  return ['pnpm', 'yarn', 'bun'].find((m) => agent.startsWith(m)) ?? 'npm'
}

function install(root, skip) {
  const pm = packageManager(root)
  if (skip) return note(`skipped the install; run ${pm} install`)
  console.log(`\n  Installing with ${pm}…\n`)
  const r = spawnSync(pm, ['install'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' })
  if (r.status !== 0) throw new Error(`${pm} install failed. Fix that, then run ${pm} install.`)
  ok('installed')
}

/** Adds an import line after the file's last import, unless it's there. */
function addImport(file, line) {
  const src = readFileSync(file, 'utf8')
  if (src.includes(line)) return false
  const lines = src.split('\n')
  let last = -1
  lines.forEach((l, i) => /^import\s/.test(l) && (last = i))
  lines.splice(last + 1, 0, line)
  writeFileSync(file, lines.join('\n'))
  return true
}

/** Adds style imports before the app's own (relative) imports, so the
    project's CSS still comes after the kit's. Returns true if it added any. */
function addStyleImports(file, lines) {
  const src = readFileSync(file, 'utf8')
  const missing = lines.filter((l) => !src.includes(l))
  if (!missing.length) return false
  const all = src.split('\n')
  let at = all.findIndex((l) => /^import\s+(.+\s+from\s+)?["']\.{1,2}\//.test(l))
  if (at === -1) all.forEach((l, i) => /^import\s/.test(l) && (at = i + 1))
  all.splice(Math.max(at, 0), 0, ...missing)
  writeFileSync(file, all.join('\n'))
  return true
}

/** The CSS files the entry imports. */
const entryCss = (entry) => [...readFileSync(entry, 'utf8').matchAll(/^import\s+["'](\.{1,2}\/[^"']+\.css)["']/gm)].map((m) => resolve(dirname(entry), m[1]))

/** The starter styles Vite and create-next-app ship: they set :root colours and style <body>, which fights the kit. */
function demoCss(file) {
  const css = readFileSync(file, 'utf8')
  if (/--social-bg|Inter, system-ui|system-ui, Avenir/.test(css)) return 'Vite'
  if (/--font-geist-sans/.test(css) && /--background:/.test(css)) return 'Next.js'
  return null
}

const relImport = (fromFile, target) => {
  const r = relative(dirname(fromFile), target).split('\\').join('/')
  return r.startsWith('.') ? r : `./${r}`
}

/* ---------- finding and patching an existing project ---------- */

/** The module index.html loads, else the usual suspects. */
function findEntry(root) {
  const html = join(root, 'index.html')
  if (existsSync(html)) {
    const m = readFileSync(html, 'utf8').match(/<script[^>]*type=["']module["'][^>]*src=["']\/?([^"']+)["']/)
    if (m && existsSync(join(root, m[1]))) return join(root, m[1])
  }
  return ['src/main.tsx', 'src/main.ts', 'src/main.jsx', 'src/main.js', 'src/index.tsx', 'src/index.jsx'].map((c) => join(root, c)).find(existsSync) ?? null
}

const findViteConfig = (root) => ['vite.config.ts', 'vite.config.mts', 'vite.config.js', 'vite.config.mjs'].map((c) => join(root, c)).find(existsSync) ?? null

/** A CSS file in src/, app/ or styles/ that already runs Tailwind (@import "tailwindcss"). */
function findTailwindCss(root) {
  const walk = (d) =>
    readdirSync(d).flatMap((f) => {
      const p = join(d, f)
      if (statSync(p).isDirectory()) return f === 'node_modules' ? [] : walk(p)
      return f.endsWith('.css') ? [p] : []
    })
  return ['src', 'app', 'styles']
    .map((d) => join(root, d))
    .filter(existsSync)
    .flatMap(walk)
    .find((p) => /@import\s+["']tailwindcss["']/.test(readFileSync(p, 'utf8')))
}

/** Next.js: the root layout (App Router), else _app and _document (Pages Router). */
function findNext(root) {
  const first = (names) => names.flatMap((n) => ['src/', ''].flatMap((d) => ['tsx', 'jsx', 'js'].map((x) => join(root, `${d}${n}.${x}`)))).find(existsSync) ?? null
  const layout = first(['app/layout'])
  return layout ? { entry: layout, root: layout } : { entry: first(['pages/_app']), root: first(['pages/_document']) }
}

/** Next.js runs Tailwind through PostCSS. Returns what it did, or what's left to do. */
function ensurePostcss(root) {
  const existing = ['postcss.config.mjs', 'postcss.config.js', 'postcss.config.cjs'].map((c) => join(root, c)).find(existsSync)
  if (!existing) {
    writeFileSync(join(root, 'postcss.config.mjs'), `export default {\n  plugins: { '@tailwindcss/postcss': {} },\n}\n`)
    return { done: 'postcss.config.mjs with @tailwindcss/postcss' }
  }
  if (readFileSync(existing, 'utf8').includes('@tailwindcss/postcss')) return {}
  return { todo: `add '@tailwindcss/postcss' to the plugins in ${basename(existing)}` }
}

/** data-style and data-mode on <html>, sk-page on <body>, in JSX (layout.tsx or _document.tsx). */
function patchJsxRoot(file, style, mode) {
  let src = readFileSync(file, 'utf8')
  src = src.replace(/<(html|Html)\b([^>]*)>/, (_, tag, attrs) => {
    const rest = attrs.replace(/\s+data-(style|mode)=(["'])[^"']*\2/g, '')
    const indent = rest.match(/\n([ \t]*)\S/)?.[1]
    // one attribute per line if the tag already spans lines
    if (indent === undefined) return `<${tag}${rest.trimEnd()} data-style="${style}" data-mode="${mode}">`
    return `<${tag}${rest.trimEnd()}\n${indent}data-style="${style}"\n${indent}data-mode="${mode}"${rest.match(/\s*$/)[0]}>`
  })
  src = src.replace(/<body\b([^>]*)>/, (whole, attrs) => {
    if (/\bsk-page\b/.test(attrs)) return whole
    if (/className=\{`/.test(attrs)) return `<body${attrs.replace(/className=\{`/, 'className={`sk-page ')}>`
    if (/className=["']/.test(attrs)) return `<body${attrs.replace(/className=(["'])/, 'className=$1sk-page ')}>`
    if (/className=\{/.test(attrs)) return `<body${attrs.replace(/className=\{([^}]*)\}/, 'className={`sk-page ${$1}`}')}>`
    return `<body${attrs.replace(/\s*$/, '')} className="sk-page">`
  })
  writeFileSync(file, src)
}

/** Adds resolve.alias '@' -> ./src to a Vite config. true, false (already there) or what to do by hand. */
function patchViteAlias(file) {
  const src = readFileSync(file, 'utf8')
  if (/['"]@['"]\s*:|find:\s*['"]@['"]/.test(src)) return false
  if (/\bresolve\s*:/.test(src)) return `${basename(file)} has its own resolve: add alias { '@': './src' } to it`
  if (!/defineConfig\(\{/.test(src)) return `add alias { '@': './src' } to ${basename(file)}`
  writeFileSync(file, src.replace(/defineConfig\(\{/, "defineConfig({\n  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },"))
  addImport(file, "import { fileURLToPath, URL } from 'node:url'")
  return true
}

/** Adds "paths": { "@/*": ["./src/*"] } to a tsconfig (JSON with comments, so as text). */
function patchTsPaths(file) {
  const src = readFileSync(file, 'utf8')
  if (/"@\/\*"/.test(src)) return false
  const paths = '"paths": { "@/*": ["./src/*"] }'
  const out = /"compilerOptions"\s*:\s*\{/.test(src) ? src.replace(/("compilerOptions"\s*:\s*\{)/, `$1\n    ${paths},`) : src.replace(/^(\s*\{)/, `$1\n  "compilerOptions": { ${paths} },`)
  writeFileSync(file, out)
  return true
}

/** Puts tailwindcss() first in the Vite plugins; false if it's already there. */
function patchVite(file) {
  const src = readFileSync(file, 'utf8')
  if (src.includes('@tailwindcss/vite')) return false
  if (!/plugins:\s*\[/.test(src)) throw new Error(`couldn't find plugins: [ ] in ${basename(file)}. Add tailwindcss() from '@tailwindcss/vite' to it, then run init again.`)
  writeFileSync(file, src.replace(/plugins:\s*\[/, 'plugins: [tailwindcss(), '))
  addImport(file, "import tailwindcss from '@tailwindcss/vite'")
  return true
}

/** data-style and data-mode on <html>, sk-page on <body>. */
function patchHtml(file, style, mode) {
  let html = readFileSync(file, 'utf8')
  html = html.replace(/<html([^>]*)>/, (_, attrs) => `<html${attrs.replace(/\s+data-(style|mode)=["'][^"']*["']/g, '')} data-style="${style}" data-mode="${mode}">`)
  html = html.replace(/<body([^>]*)>/, (whole, attrs) => {
    if (/class=["'][^"']*\bsk-page\b/.test(attrs)) return whole
    if (/class=["']/.test(attrs)) return `<body${attrs.replace(/class=(["'])/, 'class=$1sk-page ')}>`
    return `<body${attrs} class="sk-page">`
  })
  writeFileSync(file, html)
}

/* ---------- components ---------- */

const CLIENT = /\buse(State|Effect|LayoutEffect|Ref|Context|Id|Callback)\b|createContext|skullet\/react/

/** Copies components (and their CSS) into src/components/ui (components/ui in a Next app without src/). */
function addComponents(asked, root, overwrite = true) {
  const all = registry()
  const unknown = asked.filter((n) => !all.some((c) => c.name === n))
  if (unknown.length) throw new Error(`No component called ${unknown.join(', ')}. Pick from: ${all.map((c) => c.name).join(', ')}`)
  // and the components they use (a dialog uses the button), like shadcn's registryDependencies
  const names = []
  const visit = (n) => {
    if (names.includes(n)) return
    names.push(n)
    for (const r of all.find((c) => c.name === n).requires ?? []) visit(r)
  }
  asked.forEach(visit)
  const { next, src } = detect(root)
  const dest = join(src, 'components/ui')
  mkdirSync(dest, { recursive: true })
  const deps = {}
  const copied = []
  const kept = []
  for (const name of names) {
    const c = all.find((x) => x.name === name)
    for (const f of c.files) {
      if (!overwrite && existsSync(join(dest, f))) {
        kept.push(f)
        continue
      }
      const code = readFileSync(join(KIT, 'registry/ui', f), 'utf8')
      // Next.js renders on the server first: components with state or effects are client components
      const body = code.replace(/^["']use client["'];?\n+/, '')
      writeFileSync(join(dest, f), next && f.endsWith('.tsx') && CLIENT.test(body) ? `'use client'\n\n${body}` : body)
      copied.push(f)
    }
    for (const h of c.hooks ?? []) {
      mkdirSync(join(src, 'hooks'), { recursive: true })
      cpSync(join(KIT, 'registry/hooks', h), join(src, 'hooks', h))
      copied.push(h)
    }
    for (const d of c.dependencies) {
      // "name" or "name@^1.2.3" (scoped names keep their leading @)
      const at = d.lastIndexOf('@')
      const [n, v] = at > 0 ? [d.slice(0, at), d.slice(at + 1)] : [d, undefined]
      deps[n] = v ?? DEP_VERSIONS[n] ?? 'latest'
    }
  }
  return { copied, kept, added: addDeps(root, deps), dest }
}

/* ---------- commands ---------- */

async function cmdNew(args) {
  sw(args, 'tailwind') // the default; still accepted
  const tailwind = !sw(args, 'no-tailwind')
  const skipInstall = sw(args, 'no-install')
  const port = flag(args, 'port') ?? '5173'
  const style = flag(args, 'style')
  const modeFlag = flag(args, 'mode')
  const fromFlag = flag(args, 'from')
  const nextFlag = sw(args, 'next')
  const frameworkFlag = flag(args, 'framework')
  let dir = args[0]
  if (!dir) {
    if (!interactive) throw new Error('Usage: style-kit new <dir> --style <name>')
    dir = (await prompt('\nProject name? › (my-app) ')) || 'my-app'
  }
  const framework = await choose('Framework?', FRAMEWORK_OPTIONS, nextFlag ? 'next' : frameworkFlag, 'vite')
  const s = loadStyle(await choose('Which style?', styleOptions(), style))
  const mode = await choose('Light or dark?', MODE_OPTIONS, modeFlag, 'auto')
  const from = await choose('Start from?', FROM_OPTIONS, fromFlag, 'app')
  const root = resolve(dir)
  if (existsSync(root) && readdirSync(root).length) throw new Error(`${root} already has files in it. Pick an empty folder, or run style-kit init inside it.`)
  const rel = relative(process.cwd(), root) || '.'

  console.log('')
  if (framework === 'next') {
    await newNext(root, { s, mode, from, tailwind, skipInstall })
    install(root, skipInstall)
    console.log(`\n  Done.\n\n    cd ${rel}\n    ${packageManager(root)} run dev\n\n  The rules are in DESIGN.md.\n`)
    return
  }
  cpSync(join(KIT, 'starter/template'), root, { recursive: true })
  renameSync(join(root, 'gitignore'), join(root, '.gitignore'))
  cpSync(join(KIT, 'starter/pages', `${from}.tsx`), join(root, 'src/app.tsx'))
  writeStyleFiles(s, root)
  const { copied } = addComponents(FROM[from], root)
  addDeps(root, fontDeps(s))
  const main = join(root, 'src/main.tsx')
  const sheet = tailwind ? 'tailwind.css' : 'components.css'
  if (tailwind) {
    writeFileSync(join(root, 'src/styles/tailwind.css'), tailwindEntry())
    patchVite(join(root, 'vite.config.ts'))
    addDeps(root, TAILWIND)
  } else {
    writeFileSync(join(root, 'src/styles/components.css'), readFileSync(join(KIT, 'css/components.css'), 'utf8'))
  }
  // tokens, then the components' classes, then the project's own globals
  writeFileSync(main, readFileSync(main, 'utf8').replace("import './styles/tokens.css'\n", `import './styles/tokens.css'\nimport './styles/${sheet}'\n`))
  const project = basename(root).toLowerCase().replace(/[^a-z0-9-]+/g, '-')
  fill(root, { NAME: project, STYLE: s.name, MODE: mode, PAPER: s.colors.paper, DARKPAPER: s.dark?.colors.paper ?? s.colors.paper, ACCENT: s.colors.accent, PORT: port })
  ok(`${rel}: ${s.label}, ${mode}, ${from}${tailwind ? ', Tailwind' : ''}`)
  ok(`components: ${copied.filter((f) => f.endsWith('.tsx')).map((f) => f.slice(0, -4)).join(', ')}`)
  install(root, skipInstall)

  console.log(`\n  Done.\n\n    cd ${rel}\n    ${packageManager(root)} run dev\n\n  The rules are in DESIGN.md.\n`)
}

async function cmdInit(args) {
  sw(args, 'tailwind')
  const tailwind = !sw(args, 'no-tailwind')
  const skipInstall = sw(args, 'no-install')
  const yes = sw(args, 'yes') || sw(args, 'y')
  const root = resolve(flag(args, 'to') ?? '.')
  const style = flag(args, 'style') ?? args[0]
  const modeFlag = flag(args, 'mode')
  if (!existsSync(join(root, 'package.json'))) throw new Error(`No package.json in ${root}. Run this inside your project, or start one with style-kit new.`)
  const s = loadStyle(await choose('Which style?', styleOptions(), style))
  const mode = await choose('Light or dark?', MODE_OPTIONS, modeFlag, 'auto')
  console.log('')
  await initProject(root, { s, mode, tailwind, yes })
  install(root, skipInstall)
  console.log(`\n  Done. Add a component:\n\n    style-kit add button\n\n  Keep your own resets in @layer base so the components' classes win.\n`)
}

/** Writes the style into a Vite or Next.js project and wires it up. Doesn't install. */
async function initProject(root, { s, mode, tailwind, yes }) {
  const { next, src } = detect(root)
  const nextFiles = next ? findNext(root) : null
  const entry = next ? nextFiles.entry : findEntry(root)
  const rel = (p) => relative(root, p)
  const styles = join(src, 'styles')
  if (next) note(`Next.js (${nextFiles.root?.includes('layout') ? 'App Router' : 'Pages Router'})`)

  writeStyleFiles(s, root, src)
  ok(`${rel(styles)}/tokens.css, fonts.css, ${rel(join(src, 'lib/motion.ts'))}, DESIGN.md`)

  const sheets = [join(styles, 'fonts.css'), join(styles, 'tokens.css')]
  if (tailwind) {
    const own = join(styles, 'tailwind.css')
    const existing = existsSync(own) ? null : findTailwindCss(root)
    if (existing) {
      // Tailwind is already set up: add the kit's theme next to its import
      const theme = join(styles, 'style-kit.css')
      writeFileSync(theme, themeOnly())
      const line = `@import '${relImport(existing, theme)}';`
      const css = readFileSync(existing, 'utf8')
      const animate = /tw-animate-css/.test(css) ? '' : `\n@import 'tw-animate-css';`
      if (!css.includes(line)) writeFileSync(existing, css.replace(/(@import\s+["']tailwindcss["'][^;]*;)/, `$1${animate}\n${line}`))
      ok(`added the theme to ${rel(existing)}`)
    } else {
      writeFileSync(own, tailwindEntry())
      sheets.push(own)
      ok(rel(own))
    }
    if (next) {
      // Next 16 wires Tailwind through @tailwindcss/turbopack in next.config; older apps use PostCSS. Leave either alone.
      const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
      const wired = ['@tailwindcss/postcss', '@tailwindcss/turbopack', '@tailwindcss/webpack'].find((d) => pkg.dependencies?.[d] || pkg.devDependencies?.[d])
      if (wired) note(`Tailwind already runs through ${wired}`)
      else {
        const { done, todo } = ensurePostcss(root)
        if (done) ok(done)
        if (todo) note(todo)
        addDeps(root, TAILWIND_NEXT)
      }
    } else {
      const vite = findViteConfig(root)
      if (!vite) note('no Vite config: add the Tailwind plugin for your bundler')
      else if (patchVite(vite)) ok(`tailwindcss() in ${basename(vite)}`)
      addDeps(root, TAILWIND)
    }
    // the components' enter and exit animations, whichever way Tailwind is wired
    addDeps(root, { 'tw-animate-css': TAILWIND['tw-animate-css'] })
  } else {
    writeFileSync(join(styles, 'components.css'), readFileSync(join(KIT, 'css/components.css'), 'utf8'))
    sheets.push(join(styles, 'components.css'))
    ok(`${rel(styles)}/components.css (precompiled)`)
  }

  if (entry) {
    if (addStyleImports(entry, sheets.map((t) => `import '${relImport(entry, t)}'`))) ok(`imports in ${rel(entry)}`)
    for (const css of entryCss(entry).filter(existsSync)) {
      const kind = demoCss(css)
      if (!kind) continue
      const clear = yes || (interactive && /^(y|yes|)$/i.test(await prompt(`\n  ${rel(css)} is ${kind}'s starter styling. It sets :root colours and styles <body>, which fights the kit.\n  Clear it? › (Y/n) `)))
      if (clear) {
        const keep = readFileSync(css, 'utf8').match(/^@import[^;]*;$/gm) ?? []
        writeFileSync(css, [...keep, '', `/* Your styles. Keep element resets in @layer base so the components' classes win. */`, ''].join('\n').replace(/^\n/, ''))
        ok(`cleared ${rel(css)}${keep.length ? ' (kept its imports)' : ''}`)
      } else note(`left ${rel(css)} as it is: its :root colours and body styles will override the kit`)
    }
  } else note(`no entry file found: import ${sheets.map(rel).join(', ')} yourself`)

  // the components import each other as @/components/ui/…, as shadcn's do
  if (!next) {
    const vite = findViteConfig(root)
    if (vite) {
      const done = patchViteAlias(vite)
      if (done === true) ok(`the @ alias in ${basename(vite)}`)
      else if (done) note(done)
    }
    for (const t of ['tsconfig.json', 'tsconfig.app.json'].map((f) => join(root, f)).filter(existsSync)) if (patchTsPaths(t)) ok(`@/* paths in ${basename(t)}`)
  }

  if (next && nextFiles.root) {
    patchJsxRoot(nextFiles.root, s.name, mode)
    ok(`${rel(nextFiles.root)}: data-style="${s.name}" data-mode="${mode}", sk-page on <body>`)
  } else if (next) note(`no layout found: put data-style="${s.name}" data-mode="${mode}" on <html> and sk-page on <body>`)
  else if (existsSync(join(root, 'index.html'))) {
    patchHtml(join(root, 'index.html'), s.name, mode)
    ok(`index.html: data-style="${s.name}" data-mode="${mode}", class="sk-page"`)
  }
  addDeps(root, { ...fontDeps(s), ...MOTION })
}

/** A Next.js app from create-next-app, then the style, the components and the first screen. */
async function newNext(root, { s, mode, from, tailwind, skipInstall }) {
  const pm = packageManager(process.cwd())
  const flags = ['--ts', tailwind ? '--tailwind' : '--no-tailwind', '--app', '--src-dir', '--eslint', '--import-alias', '@/*', `--use-${pm}`, '--yes', ...(skipInstall ? ['--skip-install'] : [])]
  console.log(`  Running create-next-app…\n`)
  const r = spawnSync('npx', ['--yes', 'create-next-app@latest', root, ...flags], { stdio: 'inherit', shell: process.platform === 'win32' })
  if (r.status !== 0) throw new Error('create-next-app failed')
  console.log('')
  await initProject(root, { s, mode, tailwind, yes: true })
  const { copied } = addComponents(FROM[from], root)
  // the starter screen becomes the home page
  const project = basename(root).toLowerCase().replace(/[^a-z0-9-]+/g, '-')
  const page = readFileSync(join(KIT, 'starter/pages', `${from}.tsx`), 'utf8').replace(/__STYLE__/g, s.name).replace(/__NAME__/g, project).replace(/__MODE__/g, mode)
  writeFileSync(join(root, 'src/app/page.tsx'), `'use client'\n\n${page}`)
  cpSync(join(KIT, 'starter/template/src/lib/haptics.ts'), join(root, 'src/lib/haptics.ts'))
  // the starter's resets (in @layer base) and layout helpers, after the kit's styles
  cpSync(join(KIT, 'starter/template/src/styles/globals.css'), join(root, 'src/styles/globals.css'))
  const layout = join(root, 'src/app/layout.tsx')
  writeFileSync(layout, readFileSync(layout, 'utf8').replace("import '../styles/tokens.css'\n", "import '../styles/tokens.css'\nimport '../styles/globals.css'\n").replace(/(title:\s*)["']Create Next App["']/, `$1'${project}'`).replace(/(description:\s*)["']Generated by create next app["']/, `$1'${project}'`))
  addDeps(root, { 'web-haptics': '^0.0.6' }) // haptics.ts imports it
  ok(`src/app/page.tsx (${from}); components: ${copied.filter((f) => f.endsWith('.tsx')).map((f) => f.slice(0, -4)).join(', ')}`)
}

async function cmdAdd(args) {
  const root = resolve(flag(args, 'to') ?? '.')
  const skipInstall = sw(args, 'no-install')
  const overwrite = sw(args, 'overwrite')
  let names = args
  if (!names.length) {
    if (!interactive) throw new Error('Usage: style-kit add <component…>')
    const all = registry()
    console.log('\nWhich components? Numbers or names, or "all".')
    all.forEach((c, i) => console.log(`  ${String(i + 1).padStart(2)}. ${c.name.padEnd(10)} ${c.description}`))
    const answer = await prompt('  › ')
    names = answer === 'all' ? all.map((c) => c.name) : answer.split(/[,\s]+/).filter(Boolean).map((n) => all[Number(n) - 1]?.name ?? n)
  }
  const { copied, kept, added, dest } = addComponents(names, root, overwrite)
  console.log('')
  if (copied.length) ok(`${relative(root, dest)}: ${copied.join(', ')}`)
  if (kept.length) note(`kept your ${kept.join(', ')} (--overwrite replaces them)`)
  if (added.length) install(root, skipInstall)
}

const [cmd, ...args] = process.argv.slice(2)
try {
  switch (cmd) {
    case 'list':
      for (const n of styleNames()) console.log(`${n.padEnd(12)} ${loadStyle(n).tagline}`)
      console.log('')
      for (const c of registry()) console.log(`${c.name.padEnd(12)} ${c.description}`)
      break
    case 'new':
      await cmdNew(args)
      break
    case 'init':
    case 'apply': // the old name
      await cmdInit(args)
      break
    case 'add':
      await cmdAdd(args)
      break
    case 'pencil':
      process.stdout.write(pencilSnippet(loadStyle(args[0])))
      break
    case 'design':
      process.stdout.write(designMd(loadStyle(args[0])))
      break
    case 'globals': {
      const { globalsCss } = await import('../lib/globals.mjs')
      process.stdout.write(globalsCss(loadStyle(args[0]).name))
      break
    }
    default:
      console.log(HELP)
      if (cmd && cmd !== 'help' && cmd !== '--help') process.exitCode = 1
  }
} catch (e) {
  console.error(`\n  style-kit: ${e.message}\n`)
  process.exitCode = 1
}
