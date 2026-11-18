import { styleItem } from './shadcn.mjs'
import { loadStyle } from './tokens.mjs'

// The file a project actually ends up with. `shadcn add @style-kit/<style>`
// writes the style's variables, theme and rules into the project's own
// stylesheet (app/globals.css, src/index.css); this builds the same thing so
// it can be read, copied and diffed without installing anything first.

const KEY_ORDER = ['@import', '@custom-variant', '@plugin', '@source', '@utility', '@layer']

/** A registry item's `css` object, which nests, as CSS text. */
function rules(css, indent = '') {
  return Object.entries(css)
    .sort((a, b) => KEY_ORDER.findIndex((k) => a[0].startsWith(k)) - KEY_ORDER.findIndex((k) => b[0].startsWith(k)))
    .map(([selector, body]) => {
      if (body == null || (typeof body === 'object' && !Object.keys(body).length)) return `${indent}${selector};`
      if (typeof body === 'string') return `${indent}${selector}: ${body};`
      return `${indent}${selector} {\n${rules(body, indent + '  ')}\n${indent}}`
    })
    .join('\n')
}

const block = (selector, vars) =>
  `${selector} {\n${Object.entries(vars)
    .map(([k, v]) => `  --${k}: ${v};`)
    .join('\n')}\n}`

/** One style's globals.css, in the order Tailwind needs it. */
export function globalsCss(name) {
  const s = loadStyle(name)
  const item = styleItem(s)
  const css = { ...item.css }

  // the imports come first, in their own group, and Tailwind itself before them all
  const imports = Object.keys(css).filter((k) => k.startsWith('@import'))
  for (const k of imports) delete css[k]

  const head = [
    `/* ${s.label} — ${s.tagline}`,
    ` *`,
    ` * What \`npx shadcn@latest add @style-kit/${name}\` writes into your project's`,
    ` * stylesheet. Paste it into app/globals.css or src/index.css if you would`,
    ` * rather not run the CLI. Dark mode is the .dark class, as in shadcn.`,
    ` *`,
    ` * Generated from styles/${name}.json by scripts/build.mjs. Edit the JSON.`,
    ` */`,
    ``,
    `@import "tailwindcss";`,
    ...imports.map((k) => `${k};`),
    ``,
    `@custom-variant dark (&:is(.dark *));`,
    ``,
  ].join('\n')

  const parts = [
    head,
    block(':root', item.cssVars.light),
    item.cssVars.dark ? block('.dark', item.cssVars.dark) : '/* This style is light only. */',
    `@theme inline {\n${Object.entries(item.cssVars.theme)
      .map(([k, v]) => `  --${k}: ${v};`)
      .join('\n')}\n}`,
    rules(css),
  ]

  return parts.join('\n\n').replace(/\n{3,}/g, '\n\n') + '\n'
}
