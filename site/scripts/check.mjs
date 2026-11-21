import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import puppeteer from 'puppeteer-core'
import { behaviours } from './behaviour.mjs'

// Drives the built site in Chrome: the style book's pages in both modes and
// every component preview in every style and mode, an axe accessibility scan
// (WCAG 2 A and AA), no sideways scroll on phones, and the interactions that
// matter (old addresses, the blue line, the copy moments, dark nesting, sheet,
// toast, segmented). Run with: npm run check

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PORT = Number(process.env.PORT ?? 4329)
const BASE = `http://localhost:${PORT}`
const STYLES = ['desk', 'quiet', 'quiet-serif']
// the style book's pages carry their own style, so only the mode varies
const BOOK = ['/', '/desk', '/quiet', '/quiet-serif']
// every component with a preview (input and label are shown on field's), on
// the unlinked /lab pages, in every style
const LAB = JSON.parse(readFileSync(new URL('../../registry/registry.json', import.meta.url), 'utf8'))
  .components.map((c) => c.name)
  .filter((n) => n !== 'input' && n !== 'label')
  .map((s) => `/lab/${s}`)
const RUNS = [
  ...BOOK.flatMap((r) => ['light', 'dark'].map((mode) => ({ route: r, style: 'book', mode, url: `${r}?mode=${mode}` }))),
  ...LAB.flatMap((r) => STYLES.flatMap((style) => ['light', 'dark'].map((mode) => ({ route: r, style, mode, url: `${r}?style=${style}&mode=${mode}` })))),
]
// Nothing is exempt: every contrast issue fails.
const KNOWN = []

const require = createRequire(import.meta.url)
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')

let failures = 0
const results = []
const fail = (what) => { failures++; results.push(`  ✗ ${what}`) }
const pass = (what) => results.push(`  ✓ ${what}`)
const warn = (what) => results.push(`  ! ${what}`)
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

const server = await preview({ preview: { port: PORT, strictPort: true }, logLevel: 'silent' })
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })

async function open(path, { width = 1440, height = 900 } = {}) {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.setViewport({ width, height, hasTouch: width < 600, isMobile: width < 600 })
  await page.goto(BASE + path, { waitUntil: 'networkidle0' })
  return { page, errors }
}

try {
  // 1. every route, every style, light and dark: errors and accessibility
  console.log('routes × styles × modes (axe WCAG 2 A/AA)')
  const seen = new Map()
  {
    {
      for (const { route, style, mode, url } of RUNS) {
        const { page, errors } = await open(url)
        await wait(150)
        if (errors.length) fail(`${route} ${style}/${mode}: ${errors[0]}`)
        await page.addScriptTag({ content: axeSource })
        const v = await page.evaluate(async () => {
          // @ts-ignore axe is injected above
          const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'], resultTypes: ['violations'] })
          return r.violations.map((x) => ({ id: x.id, help: x.help, nodes: x.nodes.map((n) => ({ target: n.target.join(' '), summary: n.failureSummary ?? '' })) }))
        })
        for (const x of v) {
          for (const n of x.nodes) {
            const known = KNOWN.some((k) => k.id === x.id && n.summary.toLowerCase().includes(k.color.toLowerCase()))
            const key = `${known ? 'known' : 'new'}|${x.id}|${style}/${mode}|${n.target}`
            if (!seen.has(key)) seen.set(key, { known, text: `${x.id} · ${style}/${mode} · ${route} · ${n.target} · ${n.summary.split('\n').slice(1).join(' ').trim().slice(0, 140)}` })
          }
        }
        await page.close()
      }
    }
  }
  const fresh = [...seen.values()].filter((x) => !x.known)
  const known = [...seen.values()].filter((x) => x.known)
  if (fresh.length) for (const x of fresh.slice(0, 40)) fail(x.text)
  else pass(`axe: no violations across ${BOOK.length} book pages × 2 modes and ${LAB.length} components × 3 styles × 2 modes`)
  if (known.length) warn(`axe: ${known.length} nodes with quiet’s known 4.43:1 grey (from the design)`)

  // 2. phones: no sideways scroll
  console.log('phone width')
  for (const { route, style, mode, url } of RUNS) {
    if (mode !== 'light' && style !== 'book') continue
    const { page } = await open(url, { width: 375, height: 812 })
    const w = await page.evaluate(() => document.documentElement.scrollWidth)
    if (w > 375) fail(`375px: ${route} (${style}/${mode}) is ${w}px wide`)
    await page.close()
  }
  pass('375px: checked every book page and every component for sideways scroll')

  // 3. the book: old addresses land on the right page
  {
    const r = []
    for (const [from, to] of [['/styles/desk', '/desk'], ['/styles/quiet-serif', '/quiet-serif'], ['/docs/colour', '/'], ['/components/button', '/'], ['/nope', '/']]) {
      const { page } = await open(from)
      await wait(150)
      const at = await page.evaluate(() => location.pathname)
      if (at !== to) r.push(`${from} → ${at}`)
      await page.close()
    }
    r.length ? fail(`old addresses: ${r.join(', ')}`) : pass('old addresses: /styles/<name> goes to /<name>; docs and components go home')
  }

  // 3a. the quiet serif page: the blue line follows the reader
  {
    const { page } = await open('/quiet-serif?mode=light')
    const at = () => page.evaluate(() => ({ passed: document.querySelectorAll('.bks-stop[data-passed]').length, pencil: getComputedStyle(document.querySelector('.bks-pencil')).opacity }))
    const top = await at()
    await page.evaluate(() => scrollTo(0, document.querySelectorAll('.bks-sec')[4].getBoundingClientRect().top + scrollY - 200))
    await wait(500)
    const mid = await at()
    top.passed === 1 && top.pencil === '0' && mid.passed === 5 && mid.pencil === '1' ? pass('blue line: stops fill as you scroll and the pencil follows') : fail(`blue line: ${JSON.stringify({ top, mid })}`)
    await page.close()
  }

  // 3b. the copy moments: each page's copy works, shows at once and is read out
  {
    await browser.defaultBrowserContext().overridePermissions(BASE, ['clipboard-read', 'clipboard-write', 'clipboard-sanitized-write'])
    const r = []
    for (const [route, sel, name] of [['/desk', '.bkd-take', 'desk'], ['/quiet', '.bkq-take', 'quiet'], ['/quiet-serif', '.bks-take-row', 'quiet-serif']]) {
      const { page, errors } = await open(`${route}?mode=light`)
      const buttons = await page.$$(sel)
      await buttons[2].click()
      await wait(100)
      const got = await page.evaluate(async (sel) => ({ clip: await navigator.clipboard.readText(), taken: document.querySelectorAll(`${sel}[data-taken]`).length, live: [...document.querySelectorAll('.bk-live')].map((e) => e.textContent).join('') }), sel)
      const ok = got.clip === `npx shadcn@latest add https://styles.bernardyamoah.com/r/${name}.json` && got.taken === 1 && /copied/i.test(got.live) && !errors.length
      if (!ok) r.push(`${route}: ${JSON.stringify({ ...got, errors })}`)
      await page.close()
    }
    r.length ? fail(`copy moments: ${r.join(' · ')}`) : pass('copy moments: desk, quiet and quiet serif copy the shadcn command, mark it at once and read it out')
  }

  // 3c. utilities beat the resets: a desk button really has its fill, edge and padding
  {
    const { page } = await open('/lab/button?style=desk&mode=light')
    const r = await page.evaluate(() => { const c = getComputedStyle(document.querySelector('.preview__stage [data-slot=button]')); return { bg: c.backgroundColor, border: c.borderTopWidth, pad: c.paddingLeft } })
    r.bg === 'rgb(255, 210, 63)' && r.border === '2px' && r.pad === '34px' ? pass('button: Tailwind utilities win over the resets (sun fill, 2px edge, 34px padding)') : fail(`button styles: ${JSON.stringify(r)}`)
    await page.close()
  }

  // 4. dark mode never leaks between nested styles
  {
    const { page } = await open('/lab/button?style=quiet&mode=dark')
    const papers = await page.evaluate(() => [...document.querySelectorAll('.every .scope')].map((s) => [s.getAttribute('data-style'), getComputedStyle(s).getPropertyValue('--paper').trim()]))
    const desk = papers.find(([s]) => s === 'desk')
    desk?.[1] === '#121214' ? pass('dark nesting: a desk preview in a quiet page keeps desk’s dark') : fail(`dark nesting: ${JSON.stringify(papers)}`)
    await page.close()
  }

  // 5. sheet: opens, holds focus, Escape closes it and focus returns
  {
    const { page } = await open('/lab/sheet?style=quiet&mode=light')
    const trigger = await page.$('.preview__stage button')
    await trigger.click()
    await wait(700)
    const opened = await page.evaluate(() => ({ state: document.querySelector('.sk-sheet')?.dataset.state, inside: !!document.activeElement?.closest('.sk-sheet__panel') }))
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    const trapped = await page.evaluate(() => !!document.activeElement?.closest('.sk-sheet__panel'))
    await page.keyboard.press('Escape')
    await wait(400)
    const closed = await page.evaluate(() => ({ gone: !document.querySelector('.sk-sheet'), back: document.activeElement?.textContent }))
    opened.state === 'open' && opened.inside && trapped && closed.gone && closed.back === 'Open the sheet'
      ? pass('sheet: opens, keeps focus inside, Escape closes it, focus returns to the trigger')
      : fail(`sheet: ${JSON.stringify({ opened, trapped, closed })}`)
    await page.close()
  }

  // 6. toast: appears, pauses while hovered, then leaves on its own
  {
    const { page } = await open('/lab/toast?style=desk&mode=light')
    const save = (await page.$$('.preview__stage button'))[0]
    await save.click()
    await wait(600)
    const T = '[data-sileo-toast]'
    const shown = await page.evaluate((t) => ({ n: document.querySelectorAll(t).length, live: document.querySelector('[data-sileo-viewport]')?.getAttribute('aria-live') }), T)
    await page.hover(T)
    await wait(4800)
    const held = await page.evaluate((t) => document.querySelectorAll(t).length, T)
    await page.mouse.move(5, 5)
    await wait(4600)
    const gone = await page.evaluate((t) => document.querySelectorAll(t).length, T)
    shown.n === 1 && shown.live === 'polite' && held === 1 && gone === 0 ? pass('toast: Sileo appears politely, waits while hovered, then leaves') : fail(`toast: ${JSON.stringify({ shown, held, gone })}`)
    await page.close()
  }

  // 7. segmented: click and arrow keys move the choice; the clip lands on it
  {
    const { page } = await open('/lab/segmented?style=desk&mode=light')
    await page.click('.preview__stage [data-value="light"]')
    await page.keyboard.press('ArrowRight')
    await wait(500)
    const r = await page.evaluate(() => {
      const seg = document.querySelector('.preview__stage .sk-segmented')
      const list = seg.querySelector('.sk-segmented__list').getBoundingClientRect()
      const on = seg.querySelector('[aria-checked="true"]')
      const box = on.getBoundingClientRect()
      const clip = seg.querySelector('.sk-segmented__active').style.clipPath
      const left = parseFloat(clip.split(' ')[4])
      return { value: on.dataset.value, off: Math.abs(left - (box.left - list.left)), instant: seg.querySelector('.sk-segmented__active').hasAttribute('data-instant') }
    })
    r.value === 'dark' && r.off < 1 && r.instant ? pass('segmented: click and arrow keys choose; the clip lands exactly; arrow keys don’t animate') : fail(`segmented: ${JSON.stringify(r)}`)
    await page.close()
  }

  // 8. every interactive component, used with the mouse and keyboard
  await behaviours({ open, pass, fail })
} finally {
  await browser.close()
  server.httpServer.close()
}

console.log(results.join('\n'))
console.log(failures ? `\n${failures} problem(s)` : '\nall good')
process.exitCode = failures ? 1 : 0
