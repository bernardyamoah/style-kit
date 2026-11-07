import { useState } from 'react'
import type { ReactNode } from 'react'
import { Briefcase, Calendar, House, Inbox, Mail, PenLine, Search, Send, Settings, Star, Users } from 'lucide-react'
import { Dock, DockItem } from '@/components/ui/dock'
import { ExpandingSidebar, ExpandingSidebarItem, ExpandingSidebarPin } from '@/components/ui/expanding-sidebar'
import { NavRail, NavRailBar, NavRailItem, NavRailItems, NavRailLabel, NavRailLink, NavRailPanel } from '@/components/ui/nav-rail'
import { Segmented } from '@/components/ui/segmented'
import navRailSrc from '@/components/ui/nav-rail.tsx?raw'
import navRailCss from '@/components/ui/nav-rail.css?raw'
import expandSrc from '@/components/ui/expanding-sidebar.tsx?raw'
import expandCss from '@/components/ui/expanding-sidebar.css?raw'
import dockSrc from '@/components/ui/dock.tsx?raw'
import dockCss from '@/components/ui/dock.css?raw'
import type { ComponentDoc } from './components'

// style-kit's own navigation: the rail with a panel, the strip that widens,
// and the dock. Each demo is a small app window, so the page beside the
// navigation is part of the picture.

const Frame = ({ children }: { children: ReactNode }) => (
  <div className="relative flex h-80 w-full max-w-xl overflow-hidden rounded-panel border border-line bg-paper">{children}</div>
)
const Page = () => <div className="grid flex-1 place-items-center t-small text-ink-soft">Your page</div>
const hold = (e: { preventDefault: () => void }) => e.preventDefault()

const SECTIONS = [
  { value: 'mail', label: 'Mail', icon: <Inbox />, pages: [['Inbox', Inbox], ['Starred', Star], ['Sent', Send]] },
  { value: 'calendar', label: 'Calendar', icon: <Calendar />, pages: [['Today', Calendar], ['This week', Calendar]] },
  { value: 'people', label: 'People', icon: <Users />, pages: [['Everyone', Users], ['Favourites', Star]] },
  { value: 'settings', label: 'Settings', icon: <Settings />, pages: [['Account', Settings], ['Notifications', Mail]] },
] as const

function NavRailDemo() {
  const [panel, setPanel] = useState<'pinned' | 'hover'>('pinned')
  return (
    <div className="grid w-full max-w-xl justify-items-center gap-4">
      <Segmented
        label="Panel"
        value={panel}
        onChange={(v) => setPanel(v as 'pinned' | 'hover')}
        options={[
          { value: 'pinned', label: 'Pinned' },
          { value: 'hover', label: 'On hover' },
        ]}
      />
      <Frame>
        <NavRail key={panel} panel={panel} defaultValue="mail">
          <NavRailBar>
            <NavRailItems>
              {SECTIONS.map((s) => (
                <NavRailItem key={s.value} value={s.value} label={s.label} icon={s.icon} />
              ))}
            </NavRailItems>
          </NavRailBar>
          {SECTIONS.map((s) => (
            <NavRailPanel key={s.value} value={s.value} title={s.label}>
              {s.pages.map(([title, Icon], i) => (
                <NavRailLink key={title} href="#" active={i === 0} onClick={hold}>
                  <Icon />
                  {title}
                </NavRailLink>
              ))}
              {s.value === 'mail' && (
                <>
                  <NavRailLabel>Folders</NavRailLabel>
                  <NavRailLink href="#" onClick={hold}>Receipts</NavRailLink>
                  <NavRailLink href="#" onClick={hold}>Travel</NavRailLink>
                </>
              )}
            </NavRailPanel>
          ))}
        </NavRail>
        <Page />
      </Frame>
    </div>
  )
}

function ExpandingDemo() {
  return (
    <Frame>
      <ExpandingSidebar>
        {[
          ['Home', House],
          ['Inbox', Inbox],
          ['Calendar', Calendar],
          ['Search', Search],
          ['Settings', Settings],
        ].map(([label, Icon], i) => {
          const I = Icon as typeof House
          return <ExpandingSidebarItem key={label as string} href="#" onClick={hold} icon={<I />} label={label as string} active={i === 0} />
        })}
        <ExpandingSidebarPin />
      </ExpandingSidebar>
      <Page />
    </Frame>
  )
}

function DockDemo() {
  return (
    <div className="grid h-56 w-full place-items-end justify-center pb-6">
      <Dock>
        <DockItem href="#" onClick={hold} icon={<House />} label="Home" active />
        <DockItem href="#" onClick={hold} icon={<Briefcase />} label="Work" />
        <DockItem href="#" onClick={hold} icon={<PenLine />} label="Writing" />
        <DockItem href="#" onClick={hold} icon={<Mail />} label="Contact" />
      </Dock>
    </div>
  )
}

export const NAVS: ComponentDoc[] = [
  {
    slug: 'nav-rail',
    title: 'Nav rail',
    lede: 'Icons pick a section; a panel lists its pages.',
    preview: () => <NavRailDemo />,
    also: ['tooltip'],
    files: [
      ['nav-rail.tsx', navRailSrc],
      ['nav-rail.css', navRailCss],
    ],
    usage: `<NavRail defaultValue="mail" panel="pinned">
  <NavRailBar>
    <NavRailItems>
      <NavRailItem value="mail" label="Mail" icon={<Inbox />} />
      <NavRailItem value="people" label="People" icon={<Users />} />
    </NavRailItems>
  </NavRailBar>
  <NavRailPanel value="mail" title="Mail">
    <NavRailLink href="/inbox" active>Inbox</NavRailLink>
  </NavRailPanel>
  <NavRailPanel value="people" title="People">…</NavRailPanel>
</NavRail>`,
    variants: [
      ['panel="pinned"', 'the panel stays beside the rail'],
      ['panel="hover"', 'only the rail; the panel opens over the page'],
    ],
    do: 'Apps with four to eight sections, each with its own pages.',
    dont: 'Two sections: use tabs. One list: use Sidebar.',
    motion: 'The hover panel waits 120 ms, slides 8 px in 200 ms and leaves in 120 ms. Arrow keys switch at once.',
    a11y: 'Tabs: arrow keys move, the panel is the tab panel. Focus opens it; Escape closes it.',
  },
  {
    slug: 'expanding-sidebar',
    title: 'Expanding sidebar',
    lede: 'Icons that widen into labels while you’re on them.',
    preview: () => <ExpandingDemo />,
    files: [
      ['expanding-sidebar.tsx', expandSrc],
      ['expanding-sidebar.css', expandCss],
    ],
    usage: `<ExpandingSidebar>
  <ExpandingSidebarItem href="/" icon={<House />} label="Home" active />
  <ExpandingSidebarItem href="/inbox" icon={<Inbox />} label="Inbox" />
  <ExpandingSidebarPin />
</ExpandingSidebar>`,
    variants: [
      ['delay', 'how long the pointer rests before it opens (150 ms)'],
      ['defaultPinned', 'start open, taking its full width'],
    ],
    do: 'Small apps with five to eight places; pin it for long sessions.',
    dont: 'Opening it with no pause: it flashes as the pointer passes.',
    motion: 'Waits 150 ms, widens in 200 ms over the page; labels fade in once it’s mostly open.',
    a11y: 'Focus opens it, so the keyboard gets the labels. The pin is a toggle button.',
  },
  {
    slug: 'dock',
    title: 'Dock',
    lede: 'Icons that swell under the pointer.',
    preview: () => <DockDemo />,
    files: [
      ['dock.tsx', dockSrc],
      ['dock.css', dockCss],
    ],
    usage: `<Dock>
  <DockItem href="/" icon={<House />} label="Home" active />
  <DockItem href="/work" icon={<Briefcase />} label="Work" />
</Dock>`,
    variants: [
      ['magnification', 'how big the icon under the pointer gets (1.6)'],
      ['distance', 'how far the swell reaches, in px (120)'],
    ],
    do: 'A portfolio or a landing page: a few places, visited once.',
    dont: 'An app people use all day: targets move as you aim.',
    motion: 'Transforms only; neighbours slide aside. None on touch or with reduced motion.',
    a11y: 'Links with labels; the label shows on focus too.',
  },
]
