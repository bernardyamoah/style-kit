// What the components do, not just how they look: each test opens a component's
// page, uses it the way a person would (mouse and keyboard) and checks the result.
// Run by check.mjs; `open` returns { page, errors } for a path.

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const stage = '.preview__stage'

const TESTS = {
  async 'dropdown-menu'(page) {
    await page.click(`${stage} [data-slot=dropdown-menu-trigger]`)
    await wait(300)
    const items = await page.$$eval('[role=menuitem]', (els) => els.map((e) => e.textContent.trim()))
    await page.keyboard.press('ArrowDown')
    const highlighted = await page.$eval('[role=menuitem][data-highlighted]', (e) => e.textContent.trim()).catch(() => null)
    await page.keyboard.press('Escape')
    await wait(300)
    const back = await page.evaluate(() => document.activeElement?.getAttribute('data-slot'))
    return items.length >= 4 && highlighted && back === 'dropdown-menu-trigger' ? true : { items, highlighted, back }
  },
  async 'context-menu'(page) {
    const t = await page.$(`${stage} [data-slot=context-menu-trigger]`)
    const b = await t.boundingBox()
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2, { button: 'right' })
    await wait(300)
    const items = await page.$$eval('[role=menuitem]', (els) => els.length)
    await page.keyboard.press('Escape')
    await wait(300)
    const gone = await page.$$eval('[role=menuitem]', (els) => els.length === 0)
    return items >= 3 && gone ? true : { items, gone }
  },
  async menubar(page) {
    await page.click(`${stage} [data-slot=menubar-trigger]`)
    await wait(300)
    const items = await page.$$eval('[role=menuitem]', (els) => els.length)
    await page.keyboard.press('ArrowRight')
    await wait(300)
    const open = await page.$$eval('[data-slot=menubar-trigger][data-popup-open], [data-slot=menubar-trigger][aria-expanded=true]', (els) => els.map((e) => e.textContent))
    return items >= 3 && open[0] === 'Edit' ? true : { items, open }
  },
  async select(page) {
    await page.click(`${stage} [data-slot=select-trigger]`)
    await wait(300)
    const options = await page.$$eval('[role=option]', (els) => els.map((e) => e.textContent.trim()))
    await page.evaluate(() => [...document.querySelectorAll('[role=option]')].find((o) => o.textContent.includes('Papaya')).click())
    await wait(300)
    const value = await page.$eval(`${stage} [data-slot=select-trigger]`, (e) => e.textContent.trim())
    return options.length === 3 && value.startsWith('Papaya') ? true : { options, value }
  },
  async combobox(page) {
    await page.click(`${stage} input`)
    await page.keyboard.type('pa')
    await wait(300)
    const options = await page.$$eval('[role=option]', (els) => els.map((e) => e.textContent.trim()))
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await wait(300)
    const value = await page.$eval(`${stage} input`, (e) => e.value)
    return options.length === 1 && options[0] === 'Papaya' && value === 'Papaya' ? true : { options, value }
  },
  async command(page) {
    await page.click(`${stage} [data-slot=command-input]`)
    await page.keyboard.type('cal')
    await wait(200)
    const items = await page.$$eval(`${stage} [data-slot=command-item]`, (els) => els.map((e) => e.textContent.trim()))
    const selected = await page.$eval(`${stage} [data-slot=command-item][data-selected=true]`, (e) => e.textContent.trim()).catch(() => null)
    return items.length === 1 && items[0] === 'Calendar' && selected === 'Calendar' ? true : { items, selected }
  },
  async popover(page) {
    await page.click(`${stage} [data-slot=popover-trigger]`)
    await wait(300)
    const open = await page.$('[data-slot=popover-content]')
    await page.keyboard.press('Escape')
    await wait(300)
    const gone = !(await page.$('[data-slot=popover-content]'))
    const back = await page.evaluate(() => document.activeElement?.getAttribute('data-slot'))
    return open && gone && back === 'popover-trigger' ? true : { open: !!open, gone, back }
  },
  async 'hover-card'(page) {
    await page.hover(`${stage} [data-slot=hover-card-trigger]`)
    await wait(1200)
    return (await page.$('[data-slot=hover-card-content]')) ? true : 'no card after hovering'
  },
  async tooltip(page) {
    await page.focus(`${stage} [data-slot=tooltip-trigger]`)
    await wait(1200)
    const tip = await page.$eval('[data-slot=tooltip-content]', (e) => e.textContent.trim()).catch(() => null)
    return tip === 'Add to library' ? true : { tip }
  },
  async dialog(page) {
    await page.click(`${stage} [data-slot=dialog-trigger]`)
    await wait(400)
    const inside = await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))
    // the focus guards hand focus back on the next tick, so tab like a person does
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab')
      await wait(100)
    }
    const trapped = await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))
    await page.keyboard.press('Escape')
    await wait(400)
    const gone = !(await page.$('[role=dialog]'))
    const back = await page.evaluate(() => document.activeElement?.getAttribute('data-slot'))
    return inside && trapped && gone && back === 'dialog-trigger' ? true : { inside, trapped, gone, back }
  },
  async 'alert-dialog'(page) {
    await page.click(`${stage} [data-slot=alert-dialog-trigger]`)
    await wait(400)
    const role = await page.$eval('[role=alertdialog]', (e) => e.getAttribute('role')).catch(() => null)
    await page.click('[data-slot=alert-dialog-cancel]')
    await wait(400)
    const gone = !(await page.$('[role=alertdialog]'))
    return role && gone ? true : { role, gone }
  },
  async drawer(page) {
    await page.click(`${stage} [data-slot=drawer-trigger]`)
    await wait(600)
    const open = await page.$('[data-slot=drawer-content]')
    await page.keyboard.press('Escape')
    await wait(600)
    const gone = !(await page.$('[data-slot=drawer-content]'))
    return open && gone ? true : { open: !!open, gone }
  },
  async tabs(page) {
    const tabs = await page.$$(`${stage} [role=tab]`)
    await tabs[0].focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Enter')
    await wait(200)
    const panel = await page.$eval(`${stage} [role=tabpanel]:not([hidden])`, (e) => e.textContent.trim())
    return panel === 'Change your password.' ? true : { panel }
  },
  async accordion(page) {
    const triggers = await page.$$(`${stage} [data-slot=accordion-trigger]`)
    await triggers[1].click()
    await wait(400)
    const expanded = await page.$$eval(`${stage} [data-slot=accordion-trigger]`, (els) => els.map((e) => e.getAttribute('aria-expanded')))
    return expanded[1] === 'true' ? true : { expanded }
  },
  async collapsible(page) {
    const before = await page.$$eval(`${stage} .font-item`, (els) => els.length)
    await page.click(`${stage} [data-slot=collapsible-trigger]`)
    await wait(400)
    const after = await page.$$eval(`${stage} .font-item`, (els) => els.length)
    return after > before ? true : { before, after }
  },
  async checkbox(page) {
    // Base UI keeps the id on a hidden input; the state is on the visible checkbox
    const boxes = await page.$$(`${stage} [data-slot=checkbox]`)
    await boxes[0].click()
    const checked = await page.$$eval(`${stage} [data-slot=checkbox]`, (els) => els[0].getAttribute('aria-checked'))
    const disabled = await page.$$eval(`${stage} [data-slot=checkbox]`, (els) => els[2].hasAttribute('data-disabled') || els[2].getAttribute('aria-disabled'))
    return checked === 'true' && disabled ? true : { checked, disabled }
  },
  async switch(page) {
    await page.click(`${stage} [data-slot=switch]`)
    const on = await page.$eval(`${stage} [data-slot=switch]`, (e) => e.getAttribute('aria-checked'))
    await page.keyboard.press('Space')
    const off = await page.$eval(`${stage} [data-slot=switch]`, (e) => e.getAttribute('aria-checked'))
    return on === 'true' && off === 'false' ? true : { on, off }
  },
  async 'radio-group'(page) {
    await page.click(`${stage} #r-Monthly`)
    await page.keyboard.press('ArrowDown')
    const checked = await page.$$eval(`${stage} [role=radio]`, (els) => els.map((e) => e.getAttribute('aria-checked')))
    return checked.join() === 'false,true,false' ? true : { checked }
  },
  async slider(page) {
    await page.focus(`${stage} input[type=range]`)
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    const value = await page.$eval(`${stage} input[type=range]`, (e) => e.value)
    return value === '62' ? true : { value }
  },
  async toggle(page) {
    const t = await page.$(`${stage} [aria-label=Bold]`)
    await t.click()
    const pressed = await page.$eval(`${stage} [aria-label=Bold]`, (e) => e.getAttribute('aria-pressed'))
    return pressed === 'true' ? true : { pressed }
  },
  async 'toggle-group'(page) {
    await page.click(`${stage} [aria-label=Left]`)
    const pressed = await page.$$eval(`${stage} [data-slot=toggle-group-item]`, (els) => els.map((e) => e.getAttribute('aria-pressed')))
    return pressed[0] === 'true' && pressed[1] === 'false' ? true : { pressed }
  },
  async 'input-otp'(page) {
    await page.click(`${stage} input`)
    await page.keyboard.press('End')
    await page.keyboard.type('915')
    const value = await page.$eval(`${stage} input`, (e) => e.value)
    return value === '482915' ? true : { value }
  },
  async calendar(page) {
    await page.evaluate(() => [...document.querySelectorAll('.preview__stage button')].find((b) => b.textContent.trim() === '20').click())
    await wait(200)
    const selected = await page.$eval(`${stage} [aria-selected=true], ${stage} [data-selected=true] button, ${stage} [data-selected-single=true]`, (e) => e.textContent.trim()).catch(() => null)
    return selected === '20' ? true : { selected }
  },
  async carousel(page) {
    const before = await page.$eval(`${stage} [data-slot=carousel-previous]`, (e) => e.disabled)
    await page.click(`${stage} [data-slot=carousel-next]`)
    await wait(600)
    const after = await page.$eval(`${stage} [data-slot=carousel-previous]`, (e) => e.disabled)
    return before === true && after === false ? true : { before, after }
  },
  async pagination(page) {
    const links = await page.$$eval(`${stage} a`, (els) => els.map((e) => [e.textContent.trim(), e.getAttribute('aria-current')]))
    const current = links.find(([, c]) => c === 'page')
    return links.length === 5 && current?.[0] === '2' ? true : { links }
  },
  async 'navigation-menu'(page) {
    await page.click(`${stage} [data-slot=navigation-menu-trigger]`)
    await wait(500)
    const links = await page.$$eval('[data-slot=navigation-menu-content] a', (els) => els.length)
    return links === 3 ? true : { links }
  },
  async sidebar(page) {
    const items = await page.$$eval(`${stage} [data-slot=sidebar-menu-button]`, (els) => els.map((e) => [e.textContent.trim(), e.hasAttribute('data-active')]))
    // the trigger folds it to its icons and back
    const state = () => page.$eval(`${stage} [data-slot=sidebar][data-state]`, (e) => [e.dataset.state, Math.round(e.querySelector('[data-slot=sidebar-container]').getBoundingClientRect().width)])
    await page.click(`${stage} [data-slot=sidebar-trigger]`)
    await wait(400)
    const folded = await state()
    await page.click(`${stage} [data-slot=sidebar-trigger]`)
    await wait(400)
    const open = await state()
    return items.length === 4 && items[0][1] && !items[1][1] && folded[0] === 'collapsed' && folded[1] < 60 && open[0] === 'expanded' && open[1] > 200 ? true : { items, folded, open }
  },
  async 'nav-rail'(page) {
    // pinned: arrow keys move between sections and the panel follows
    await page.focus(`${stage} [data-slot=nav-rail-item][aria-selected=true]`)
    await page.keyboard.press('ArrowDown')
    await wait(100)
    const pinned = await page.evaluate((s) => ({ tab: document.activeElement?.dataset.value, title: document.querySelector(`${s} [data-slot=nav-rail-panel]`)?.textContent.slice(0, 8) }), stage)
    // hover: the panel opens under the pointer and closes when it leaves
    await page.evaluate((s) => [...document.querySelectorAll(`${s} [role=radio]`)].find((b) => b.textContent === 'On hover').click(), stage)
    await wait(200)
    const visible = () => page.$eval(`${stage} [data-slot=nav-rail-panel]`, (e) => getComputedStyle(e).visibility)
    const before = await visible()
    await page.hover(`${stage} [data-slot=nav-rail-item]`)
    await wait(500)
    const over = await visible()
    await page.mouse.move(5, 5)
    await wait(600)
    const after = await visible()
    return pinned.tab === 'calendar' && pinned.title.startsWith('Calendar') && before === 'hidden' && over === 'visible' && after === 'hidden' ? true : { pinned, before, over, after }
  },
  async 'expanding-sidebar'(page) {
    // the panel is full width under a clip, so read whether it's open from the labels
    const width = () => page.$eval(`${stage} [data-slot=expanding-sidebar]`, (e) => (getComputedStyle(e.querySelector('.sk-expand__label')).opacity === '1' ? 240 : 56))
    const closed = await width()
    // over the icon: closed, the rest of the link is clipped away
    const icon = await (await page.$(`${stage} [data-slot=expanding-sidebar-item] svg`)).boundingBox()
    await page.mouse.move(icon.x + icon.width / 2, icon.y + icon.height / 2)
    await wait(600)
    const hovered = await width()
    await page.mouse.move(5, 5)
    await wait(500)
    // focus opens it too, so the keyboard gets the labels
    await page.focus(`${stage} [data-slot=expanding-sidebar-item]`)
    await wait(400)
    const focused = await width()
    await page.click(`${stage} [data-slot=expanding-sidebar-pin]`)
    await page.mouse.move(5, 5)
    await wait(500)
    const pinned = await page.$eval(`${stage} [data-slot=expanding-sidebar-slot]`, (e) => Math.round(e.getBoundingClientRect().width))
    return closed < 70 && hovered > 200 && focused > 200 && pinned > 200 ? true : { closed, hovered, focused, pinned }
  },
  async dock(page) {
    const scale = () => page.$$eval(`${stage} [data-slot=dock-item]`, (els) => els.map((e) => +(/scale\(([\d.]+)\)/.exec(e.style.transform)?.[1] ?? 1)))
    const box = await (await page.$(`${stage} [data-slot=dock-item]:nth-of-type(2)`)).boundingBox()
    await page.mouse.move(box.x + box.width / 2 - 20, box.y + box.height / 2)
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await wait(300)
    const over = await scale()
    await page.mouse.move(5, 5)
    await wait(400)
    const after = await scale()
    return over[1] > 1.5 && over[1] > over[0] && over[1] > over[3] && after.every((x) => x === 1) ? true : { over, after }
  },
  async resizable(page) {
    await page.focus(`${stage} [data-slot=resizable-handle]`)
    const before = await page.$eval(`${stage} [data-slot=resizable-panel]`, (e) => e.getBoundingClientRect().width)
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowLeft')
    await wait(200)
    const after = await page.$eval(`${stage} [data-slot=resizable-panel]`, (e) => e.getBoundingClientRect().width)
    return after < before ? true : { before, after }
  },
  async 'native-select'(page) {
    await page.select(`${stage} select`, 'papaya')
    const value = await page.$eval(`${stage} select`, (e) => e.value)
    return value === 'papaya' ? true : { value }
  },
}

export async function behaviours({ open, pass, fail }) {
  for (const [slug, test] of Object.entries(TESTS)) {
    const { page, errors } = await open(`/components/${slug}?style=quiet&mode=light`)
    await wait(300)
    let result
    try {
      result = await test(page)
    } catch (e) {
      result = e.message.split('\n')[0]
    }
    if (errors.length) result = result === true ? { errors } : { result, errors }
    result === true ? pass(`${slug}: works`) : fail(`${slug}: ${JSON.stringify(result).slice(0, 300)}`)
    await page.close()
  }
}
