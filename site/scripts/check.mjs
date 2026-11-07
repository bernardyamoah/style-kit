import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import puppeteer from 'puppeteer-core'
import { behaviours } from './behaviour.mjs'

// Drives the built site in Chrome: every route in every style and mode, an axe
// accessibility scan (WCAG 2 A and AA), no sideways scroll on phones, and the
// interactions that matter (style tabs, dark nesting, sheet, toast, segmented,
// search, phone menu). Run with: npm run check

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PORT = Number(process.env.PORT ?? 4329)
const BASE = `http://localhost:${PORT}`
const STYLES = ['desk', 'quiet', 'quiet-serif']
const ROUTES = [
  '/',
  ...['introduction', 'installation', 'colour', 'type', 'space', 'motion'].map((s) => `/docs/${s}`),
  // every component with a page (input and label are documented on field's)
  ...JSON.parse(readFileSync(new URL('../../registry/registry.json', import.meta.url), 'utf8'))
    .components.map((c) => c.name)
    .filter((n) => n !== 'input' && n !== 'label')
    .map((s) => `/components/${s}`),
  ...STYLES.map((s) => `/styles/${s}`),
  // the blocks gallery, and each block on its own
  '/blocks/sidebar',
  ...JSON.parse(readFileSync(new URL('../../registry/registry.json', import.meta.url), 'utf8')).blocks.map((b) => `/view/${b.name}`),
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
  for (const style of STYLES) {
    for (const mode of ['light', 'dark']) {
      for (const route of ROUTES) {
        const { page, errors } = await open(`${route}?style=${style}&mode=${mode}`)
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
  else pass(`axe: no violations across ${ROUTES.length} routes × 3 styles × 2 modes`)
  if (known.length) warn(`axe: ${known.length} nodes with quiet’s known 4.43:1 grey (from the design)`)

  // 2. phones: no sideways scroll
  console.log('phone width')
  for (const style of STYLES) {
    for (const route of ROUTES) {
      const { page } = await open(`${route}?style=${style}&mode=light`, { width: 375, height: 812 })
      const w = await page.evaluate(() => document.documentElement.scrollWidth)
      if (w > 375) fail(`375px: ${route} (${style}) is ${w}px wide`)
      await page.close()
    }
  }
  pass('375px: checked every route in every style for sideways scroll')

  // 3. the style tabs dress the whole site
  {
    const { page } = await open('/docs/motion?style=quiet&mode=light')
    const tabs = await page.$$('.topbar .switcher__opt')
    await tabs[0].click()
    const r = await page.evaluate(() => ({ s: document.documentElement.dataset.style, font: getComputedStyle(document.querySelector('.h1')).fontFamily, paper: getComputedStyle(document.body).backgroundColor }))
    r.s === 'desk' && r.font.includes('Nunito') && r.paper === 'rgb(255, 244, 224)' ? pass('style tabs: Desk restyles the whole page (Nunito titles, cream paper)') : fail(`style tabs: ${JSON.stringify(r)}`)
    await page.close()
  }

  // 3b. utilities beat the resets: a desk button really has its fill, edge and padding
  {
    const { page } = await open('/components/button?style=desk&mode=light')
    const r = await page.evaluate(() => { const c = getComputedStyle(document.querySelector('.preview__stage [data-slot=button]')); return { bg: c.backgroundColor, border: c.borderTopWidth, pad: c.paddingLeft } })
    r.bg === 'rgb(255, 210, 63)' && r.border === '2px' && r.pad === '34px' ? pass('button: Tailwind utilities win over the resets (sun fill, 2px edge, 34px padding)') : fail(`button styles: ${JSON.stringify(r)}`)
    await page.close()
  }

  // 4. dark mode never leaks between nested styles
  {
    const { page } = await open('/components/button?style=quiet&mode=dark')
    const papers = await page.evaluate(() => [...document.querySelectorAll('.every .scope')].map((s) => [s.getAttribute('data-style'), getComputedStyle(s).getPropertyValue('--paper').trim()]))
    const desk = papers.find(([s]) => s === 'desk')
    desk?.[1] === '#121214' ? pass('dark nesting: a desk preview in a quiet page keeps desk’s dark') : fail(`dark nesting: ${JSON.stringify(papers)}`)
    await page.close()
  }

  // 5. sheet: opens, holds focus, Escape closes it and focus returns
  {
    const { page } = await open('/components/sheet?style=quiet&mode=light')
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
    const { page } = await open('/components/toast?style=desk&mode=light')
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
    const { page } = await open('/components/segmented?style=desk&mode=light')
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

  // 8. search: ⌘K opens it, typing filters, Enter goes there
  {
    const { page } = await open('/?style=quiet&mode=light')
    await page.keyboard.down('Meta')
    await page.keyboard.press('k')
    await page.keyboard.up('Meta')
    await page.keyboard.type('sheet')
    await page.keyboard.press('Enter')
    await wait(300)
    const path = await page.evaluate(() => location.pathname)
    path === '/components/sheet' ? pass('search: ⌘K, type, Enter opens the page') : fail(`search ended on ${path}`)
    await page.close()
  }

  // 9. phone menu: the kit's own sheet, and it closes after you pick a page
  {
    const { page } = await open('/docs/colour?style=quiet-serif&mode=light', { width: 375, height: 812 })
    await page.click('[aria-label="Menu"]')
    await wait(700)
    const bottom = await page.evaluate(() => Math.round(document.querySelector('.sk-sheet__panel').getBoundingClientRect().bottom))
    await page.evaluate(() => [...document.querySelectorAll('.sk-sheet .sidebar__item')].find((a) => a.textContent.startsWith('Toast')).click())
    await wait(400)
    const r = await page.evaluate(() => ({ path: location.pathname, closed: !document.querySelector('.sk-sheet') }))
    bottom === 812 && r.path === '/components/toast' && r.closed ? pass('phone menu: a bottom sheet; picking a page navigates and closes it') : fail(`phone menu: ${JSON.stringify({ bottom, ...r })}`)
    await page.close()
  }

  // 10. the docs navigation hides and shows, and the choice survives a reload
  {
    const { page } = await open('/docs/colour?style=quiet&mode=light')
    await page.click('.nav-toggle')
    await wait(400)
    const state = () => page.evaluate(() => ({ nav: document.querySelector('.layout').dataset.nav, inert: document.querySelector('#docs-nav').inert, width: Math.round(document.querySelector('#docs-nav').getBoundingClientRect().width), label: document.querySelector('.nav-toggle').getAttribute('aria-label') }))
    const closed = await state()
    await page.reload({ waitUntil: 'networkidle0' })
    const kept = await state()
    await page.click('.nav-toggle')
    await wait(400)
    const opened = await state()
    await page.evaluate(() => localStorage.removeItem('sk:nav'))
    const ok = closed.nav === 'closed' && closed.inert && closed.width === 0 && closed.label === 'Show navigation' && kept.nav === 'closed' && opened.nav === 'open' && !opened.inert && opened.width > 150
    ok ? pass('navigation: hides to nothing, out of the tab order, remembered; shows again') : fail(`navigation: ${JSON.stringify({ closed, kept, opened })}`)
    await page.close()
  }

  // 11. the navigation's groups fold, and the filter narrows it
  {
    const { page } = await open('/components/button?style=quiet&mode=light')
    const heads = await page.$$('.layout__nav .sidebar__head')
    await heads[0].click() // Get started
    await wait(400)
    const folded = await page.$eval('.layout__nav .sidebar__group', (g) => ({ open: g.hasAttribute('data-open'), h: Math.round(g.querySelector('.sidebar__fold').getBoundingClientRect().height) }))
    // the group with the current page can't fold away
    const comps = await page.$$eval('.layout__nav .sidebar__group', (gs) => gs.find((g) => g.textContent.includes('Accordion')).hasAttribute('data-open'))
    await page.click('.layout__nav .sidebar__filter')
    await page.keyboard.type('dock')
    await wait(100)
    const hits = await page.$$eval('.layout__nav .sidebar__item', (els) => els.map((e) => e.textContent))
    await page.keyboard.press('Escape')
    const all = await page.$$eval('.layout__nav .sidebar__item', (els) => els.length)
    await page.evaluate(() => localStorage.clear())
    !folded.open && folded.h === 0 && comps && hits.length === 1 && hits[0] === 'Dock' && all > 60 ? pass('navigation: groups fold, the current one stays open, the filter narrows it') : fail(`navigation groups: ${JSON.stringify({ folded, comps, hits, all })}`)
    await page.close()
  }

  // 12. every interactive component, used with the mouse and keyboard
  await behaviours({ open, pass, fail })
} finally {
  await browser.close()
  server.httpServer.close()
}

console.log(results.join('\n'))
console.log(failures ? `\n${failures} problem(s)` : '\nall good')
process.exitCode = failures ? 1 : 0
