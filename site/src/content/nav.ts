import { COMPONENTS } from './components'

// The sidebar. Components are alphabetical, like shadcn's; tags mark ones that belong to one style.

export type NavItem = { title: string; href: string; tag?: string }
export type NavGroup = { title: string; items: NavItem[] }

export const NAV: NavGroup[] = [
  {
    title: 'Get started',
    items: [
      { title: 'Introduction', href: '/docs/introduction' },
      { title: 'Installation', href: '/docs/installation' },
    ],
  },
  {
    title: 'Foundations',
    items: [
      { title: 'Colour', href: '/docs/colour' },
      { title: 'Type', href: '/docs/type' },
      { title: 'Space & shape', href: '/docs/space' },
      { title: 'Motion', href: '/docs/motion' },
    ],
  },
  {
    title: 'Components',
    items: COMPONENTS.map((c) => ({ title: c.title, href: `/components/${c.slug}`, tag: c.home === 'desk' ? 'desk' : c.home === 'quiet-serif' ? 'serif' : c.slug === 'scribble' ? 'all' : undefined })),
  },
  {
    title: 'Blocks',
    items: [{ title: 'Sidebars', href: '/blocks/sidebar' }],
  },
  {
    title: 'Styles',
    items: [
      { title: 'Desk', href: '/styles/desk' },
      { title: 'Quiet', href: '/styles/quiet' },
      { title: 'Quiet serif', href: '/styles/quiet-serif' },
    ],
  },
]

export const FLAT = NAV.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })))

export function neighbours(href: string) {
  const i = FLAT.findIndex((x) => x.href === href)
  return { prev: i > 0 ? FLAT[i - 1] : undefined, next: i >= 0 && i < FLAT.length - 1 ? FLAT[i + 1] : undefined }
}
