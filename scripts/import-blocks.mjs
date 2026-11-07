// Brings shadcn/ui blocks (whole layouts, like the sixteen sidebars) into the
// registry, restyled to style-kit's tokens the same way import-shadcn.mjs does
// components.
//
//   node scripts/import-blocks.mjs sidebar-01 sidebar-02 …
//
// Each block lands in registry/blocks/<name>/ with its page and components.
// Imports between a block's own files become relative, so the files work
// where they're installed (components/<name>/) and in the docs site alike;
// imports of components become @/components/ui/*. Sample avatars are left
// empty, so the initials show and nothing loads from a path that isn't there.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { KIT } from '../lib/tokens.mjs'
import { restyleSource } from './import-shadcn.mjs'

const STYLE = 'base-nova'
const SOURCE = (name) => `https://ui.shadcn.com/r/styles/${STYLE}/${name}.json`

// lucide names the placeholder uses that lucide has since renamed
const RENAMED = { HomeIcon: 'HouseIcon', MoreHorizontalIcon: 'EllipsisIcon', PieChartIcon: 'ChartPieIcon', TerminalSquareIcon: 'SquareTerminalIcon' }


// What the blocks need to pass the site's checks (axe, WCAG AA) and the kit's
// rules, applied after the restyle. General fixes first, then exact ones by
// block and file; an exact fix whose target has gone fails the import.

// icon-only buttons get a name from their icon
const ICON_LABEL = { Star: 'Add to favourites', Plus: 'Add', ChevronRight: 'Show pages', Ellipsis: 'More', PanelLeft: 'Toggle sidebar', Trash2: 'Delete', Trash: 'Delete' }

const FIXES = {
  'sidebar-11': {
    'components/app-sidebar.tsx': [
      // a file in the tree is a list item, like a folder
      [
        `      <SidebarMenuButton
        isActive={name === "button.tsx"}
        className="data-[active=true]:bg-transparent"
      >
        <FileIcon />
        {name}
      </SidebarMenuButton>`,
        `      <SidebarMenuItem>
        <SidebarMenuButton
          isActive={name === "button.tsx"}
          className="data-[active=true]:bg-transparent"
        >
          <FileIcon />
          {name}
        </SidebarMenuButton>
      </SidebarMenuItem>`,
      ],
      // Base UI marks an open collapsible data-open, not data-state=open
      ['[&[data-state=open]>button>svg:first-child]:rotate-90', '[&[data-open]>button>svg:first-child]:rotate-90'],
    ],
  },
}

function fix(name, rel, src) {
  // a Collapsible wrapped round a menu item puts a div in the list: render it as the item
  src = src.replace(/<Collapsible\b((?:(?!<\/Collapsible>)[\s\S])*?)>(\s*)<SidebarMenuItem([^>]*)>([\s\S]*?)<\/SidebarMenuItem>\s*<\/Collapsible>/g, (_, attrs, gap, itemAttrs, body) => `<Collapsible render={<SidebarMenuItem${itemAttrs} />}${attrs}>${body.replace(/\s+$/, '')}\n${gap.split('\n').pop()}</Collapsible>`)
  // icon-only buttons need a name
  src = src.replace(/<(Button|SidebarMenuAction|SidebarGroupAction|PopoverTrigger)\b((?:(?!<\/\1>)[\s\S])*?)>(\s*)<(\w+?)Icon\b([^<]*?)\/>(\s*)<\/\1>/g, (whole, tag, attrs, a, icon, iconAttrs, b) => {
    if (/aria-label/.test(attrs)) return whole
    const label = ICON_LABEL[icon] ?? icon.replace(/([a-z])([A-Z])/g, '$1 $2')
    return `<${tag} aria-label="${label}"${attrs}>${a}<${icon}Icon${iconAttrs}/>${b}</${tag}>`
  })
  // no emojis: they're the pages' icons in the Notion-like blocks
  src = src.replace(/^\s*<span>\{\w+\.emoji\}<\/span>\n/gm, '').replace(/^\s*emoji: ("[^"]*"|string|React\.ReactNode),?\n/gm, '')
  for (const [find, replace] of FIXES[name]?.[rel] ?? []) {
    if (!src.includes(find)) throw new Error(`${name}/${rel}: fix target not found: ${find.slice(0, 80)}`)
    src = src.split(find).join(replace)
  }
  return src
}

const names = process.argv.slice(2)
if (!names.length) {
  console.error('Name the blocks: node scripts/import-blocks.mjs sidebar-01 …')
  process.exit(1)
}

const file = join(KIT, 'registry/registry.json')
const reg = JSON.parse(readFileSync(file, 'utf8'))
reg.blocks ??= []

for (const name of names) {
  const item = await (await fetch(SOURCE(name))).json()
  const root = `registry/${STYLE}/blocks/${name}/`
  const files = []
  const packages = new Set()
  const requires = new Set()

  for (const f of item.files) {
    const rel = f.path.slice(root.length) // page.tsx, components/app-sidebar.tsx
    const here = dirname(rel)
    let src = f.content
    // the block's own files: relative, so they work wherever they're installed
    src = src.replace(new RegExp(`(["'])@/registry/${STYLE}/blocks/${name}/([^"']+)\\1`, 'g'), (_, q, to) => {
      let r = relative(here, to)
      if (!r.startsWith('.')) r = './' + r
      return q + r + q
    })
    src = src.replace(new RegExp(`(["'])@/registry/${STYLE}/ui/([^"']+)\\1`, 'g'), (_, q, to) => {
      requires.add(to)
      return `${q}@/components/ui/${to}${q}`
    })
    src = src.replace(new RegExp(`(["'])@/registry/${STYLE}/hooks/([^"']+)\\1`, 'g'), (_, q, to) => `${q}@/hooks/${to}${q}`)
    src = src.replace(new RegExp(`import \\{ cn \\} from (["'])@/(registry/${STYLE}/)?lib/utils\\1`, 'g'), 'import { cn } from "cn"')
    // shadcn's create tool stands an icon placeholder in for five icon sets;
    // the kit uses lucide, so each becomes its lucide icon
    const icons = new Set()
    src = src.replace(/<IconPlaceholder\s+([\s\S]*?)\/>/g, (_, attrs) => {
      const name = RENAMED[attrs.match(/lucide="(\w+)"/)[1]] ?? attrs.match(/lucide="(\w+)"/)[1]
      icons.add(name)
      const rest = attrs.replace(/\b(lucide|tabler|hugeicons|phosphor|remixicon)="[^"]*"\s*/g, '').trim()
      return `<${name}${rest ? ' ' + rest : ''} />`
    })
    src = src.replace(/^import \{ IconPlaceholder \} from ["'][^"']+["']\n/m, icons.size ? `import { ${[...icons].sort().join(', ')} } from "lucide-react"\n` : '')
    // sample avatars point at files no project has
    src = src.replace(/(avatar:\s*)(["'])\/avatars\/[^"']+\2/g, '$1""')
    src = restyleSource(src)
    src = fix(name, rel, src)
    for (const m of src.matchAll(/from\s+["']([^"'./@][^"']*|@[^/"']+\/[^"']+)["']/g)) {
      const p = m[1]
      if (p.startsWith('@/') || /^react(-dom)?(\/|$)/.test(p)) continue
      packages.add(p.startsWith('@') ? p.split('/').slice(0, 2).join('/') : p.split('/')[0])
    }
    const out = join(KIT, 'registry/blocks', name, rel)
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, `// shadcn/ui's ${name} block (MIT, shadcn), in style-kit's tokens. Imported by scripts/import-blocks.mjs.\n` + src)
    files.push(rel)
  }

  const entry = {
    name,
    title: item.title ?? name,
    description: item.description ?? '',
    files: files.sort((a, b) => (a === 'page.tsx' ? -1 : b === 'page.tsx' ? 1 : a.localeCompare(b))),
    dependencies: [...packages].sort(),
    requires: [...requires].sort(),
    source: 'shadcn',
  }
  const at = reg.blocks.findIndex((b) => b.name === name)
  if (at === -1) reg.blocks.push(entry)
  else reg.blocks[at] = entry
  console.log(`  ${name}: ${files.length} files`)
}

reg.blocks.sort((a, b) => a.name.localeCompare(b.name))
writeFileSync(file, JSON.stringify(reg, null, 2) + '\n')
