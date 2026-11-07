import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardEyebrow, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Line } from '@/components/ui/line'
import { Scribble } from '@/components/ui/scribble'
import { Segmented } from '@/components/ui/segmented'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Sticker } from '@/components/ui/sticker'
import { useToast } from '@/components/ui/toast'
import buttonSrc from '@/components/ui/button.tsx?raw'
import cardSrc from '@/components/ui/card.tsx?raw'
import fieldSrc from '@/components/ui/field.tsx?raw'
import inputSrc from '@/components/ui/input.tsx?raw'
import labelSrc from '@/components/ui/label.tsx?raw'
import badgeSrc from '@/components/ui/badge.tsx?raw'
import badgeCss from '@/components/ui/badge.css?raw'
import segmentedSrc from '@/components/ui/segmented.tsx?raw'
import segmentedCss from '@/components/ui/segmented.css?raw'
import sheetSrc from '@/components/ui/sheet.tsx?raw'
import sheetCss from '@/components/ui/sheet.css?raw'
import toastSrc from '@/components/ui/toast.tsx?raw'
import toastCss from '@/components/ui/toast.css?raw'
import skeletonSrc from '@/components/ui/skeleton.tsx?raw'
import lineSrc from '@/components/ui/line.tsx?raw'
import lineCss from '@/components/ui/line.css?raw'
import stickerSrc from '@/components/ui/sticker.tsx?raw'
import stickerCss from '@/components/ui/sticker.css?raw'
import scribbleSrc from '@/components/ui/scribble.tsx?raw'
import scribbleCss from '@/components/ui/scribble.css?raw'
import type { StyleName } from '@/lib/prefs'
import { MORE } from './components-more'
import { NAVS } from './components-nav'

// One entry per component page. The text is from the approved designs; the
// previews render the real registry components inside a data-style wrapper.

export type ComponentDoc = {
  slug: string
  title: string
  lede: string
  /** where it belongs, if it isn't for every style */
  home?: StyleName
  preview: () => ReactNode
  /** opens in a portal, so its layer takes the page's style: no three-across grid */
  floating?: boolean
  /** more registry items installed with this one */
  also?: string[]
  files: [string, string][]
  usage: string
  variants: [string, string][]
  do: string
  dont: string
  motion: string
  a11y: string
}

const row = (children: ReactNode) => <div className="demo-row">{children}</div>

function SegmentedDemo() {
  const [v, setV] = useState('auto')
  return (
    <Segmented
      label="Colour mode"
      value={v}
      onChange={setV}
      options={[
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
        { value: 'auto', label: 'Auto' },
      ]}
    />
  )
}

function SheetDemo() {
  return (
    <Sheet>
      <SheetTrigger render={<Button />}>Open the sheet</SheetTrigger>
      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>Cancel Netflix?</SheetTitle>
          <SheetDescription>You’ll keep it until 14 Nov. We’ll stop reminding you after that.</SheetDescription>
        </SheetHeader>
        <SheetFooter className="flex-row items-center">
          <SheetClose render={<Button />}>Continue</SheetClose>
          <SheetClose render={<Button variant="link" />}>Read the rules</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function ToastDemo() {
  const toast = useToast()
  return row(
    <>
      <Button onClick={() => toast('Saved', { description: 'We’ll remind you 2 days before.', action: { label: 'Undo', onClick: () => {} } })}>Save</Button>
      <Button variant="outline" onClick={() => toast('Didn’t send', { description: 'Try again in a minute.', error: true })}>Show an error</Button>
    </>,
  )
}

function SkeletonDemo() {
  const [data, setData] = useState<{ title: string; body: string } | null>(null)
  useEffect(() => {
    if (data) return
    const t = setTimeout(() => setData({ title: 'Whisper Studio', body: 'Your Mac types it out. Nothing leaves it.' }), 1600)
    return () => clearTimeout(t)
  }, [data])
  return (
    <div style={{ display: 'grid', gap: 14, justifyItems: 'center' }}>
      <div style={{ width: 300 }}>
        <Card>
          <Skeleton data={data} sample={{ title: 'A title here', body: 'A line of text about this long, give or take.' }} label="Loading the card">
            {(d) => (
              <CardHeader>
                <CardEyebrow>My own thing · 2026</CardEyebrow>
                <CardTitle>{d.title}</CardTitle>
                <CardDescription>{d.body}</CardDescription>
              </CardHeader>
            )}
          </Skeleton>
        </Card>
      </div>
      <Button variant="outline" onClick={() => setData(null)}>Load again</Button>
    </div>
  )
}

function SkeletonBlocks() {
  return (
    <div className="flex items-center gap-4" style={{ width: 300 }}>
      <Skeleton className="size-12 rounded-full" />
      <div className="grid flex-1 gap-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  )
}

function LineDemo() {
  const [p, setP] = useState(0.3)
  return (
    <div style={{ display: 'grid', gap: 16, width: 'min(420px, 100%)' }}>
      <Line progress={p} label="you are here →">
        <Line.Item n={1} passed={p > 0.2} current={p <= 0.2}>
          <span className="sk-eyebrow">My own thing · 2026</span>
          <div className="t-title">Whisper Studio</div>
        </Line.Item>
        <Line.Item n={2} passed={p > 0.6} current={p > 0.2 && p <= 0.6}>
          <span className="sk-eyebrow">Work · 2024 – now</span>
          <div className="t-title">BuddyVotes</div>
        </Line.Item>
        <Line.Item n={3} current={p > 0.6}>
          <span className="sk-eyebrow">Work · 2023</span>
          <div className="t-title">FarmSense</div>
        </Line.Item>
      </Line>
      <input aria-label="Progress" type="range" min={0} max={1} step={0.01} value={p} onInput={(e) => setP(+(e.target as HTMLInputElement).value)} />
    </div>
  )
}

function FieldDemo({ error }: { error?: boolean }) {
  const id = error ? 'email-error-demo' : 'email-demo'
  return (
    <div style={{ width: 280 }}>
      <Field data-invalid={error || undefined}>
        <FieldLabel htmlFor={id}>Email</FieldLabel>
        <Input id={id} type="email" placeholder="you@example.com" defaultValue={error ? 'ama@' : undefined} aria-invalid={error || undefined} aria-describedby={`${id}-hint`} />
        {error ? <FieldError id={`${id}-hint`}>That doesn’t look like an email.</FieldError> : <FieldDescription id={`${id}-hint`}>We only send reminders.</FieldDescription>}
      </Field>
    </div>
  )
}

const OWN: ComponentDoc[] = [
  {
    slug: 'button',
    title: 'Button',
    lede: 'The one thing to do on a screen.',
    preview: () =>
      row(
        <>
          <Button>Continue</Button>
          <Button variant="secondary">Not now</Button>
          <Button variant="outline">Cancel</Button>
          <Button variant="ghost">Skip</Button>
          <Button variant="link" render={<a href="#rules" />}>Read the rules</Button>
        </>,
      ),
    files: [['button.tsx', buttonSrc]],
    usage: `import { Button } from '@/components/ui/button'

<Button>Continue</Button>
<Button variant="outline" size="sm">Cancel</Button>
<Button variant="link" render={<a href="/rules" />}>Read the rules</Button>`,
    variants: [['default', 'the main action'], ['secondary', 'a real alternative'], ['outline', 'low-stakes'], ['ghost', 'quieter still'], ['destructive', 'can’t be undone'], ['link', 'goes somewhere'], ['size', 'default, xs, sm, lg, icon, icon-xs, icon-sm, icon-lg'], ['render / asChild', 'another element, like a link'], ['loading', 'busy; ignores presses']],
    do: 'One primary per screen. Start with a verb.',
    dont: 'Two primaries side by side.',
    motion: 'Press 120 ms, release 160 ms. Desk drops onto its shadow; quiet shrinks to 0.97.',
    a11y: 'AA contrast in both modes. Always a visible focus ring.',
  },
  {
    slug: 'card',
    title: 'Card',
    lede: 'Something you can pick up.',
    preview: () => (
      <div style={{ width: 320 }}>
        <Card render={<a href="#" />}>
          <CardHeader>
            <CardEyebrow>My own thing · 2026</CardEyebrow>
            <CardTitle>Whisper Studio</CardTitle>
            <CardDescription>Your Mac types out interviews and voice notes. Nothing leaves it.</CardDescription>
          </CardHeader>
          <CardContent>
            <span className="sk-link">Open it ↗</span>
          </CardContent>
        </Card>
      </div>
    ),
    files: [['card.tsx', cardSrc]],
    usage: `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

<Card>
  <CardHeader>
    <CardTitle>Whisper Studio</CardTitle>
    <CardDescription>Your Mac types it out.</CardDescription>
  </CardHeader>
  <CardContent>…</CardContent>
</Card>`,
    variants: [['default', 'content'], ['size="sm"', 'tighter'], ['render={<a />}', 'the whole card links, and lifts'], ['CardEyebrow', 'not in shadcn: a label above the title']],
    do: 'One idea per card.',
    dont: 'Cards inside cards.',
    motion: 'Lifts on hover, on devices that hover.',
    a11y: 'A linked card is one link.',
  },
  {
    slug: 'field',
    title: 'Field',
    lede: 'A labelled field. Errors say what to fix.',
    preview: () => row(<><FieldDemo /><FieldDemo error /></>),
    also: ['input'],
    files: [['field.tsx', fieldSrc], ['input.tsx', inputSrc], ['label.tsx', labelSrc]],
    usage: `import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

<Field data-invalid={!!error}>
  <FieldLabel htmlFor="email">Email</FieldLabel>
  <Input id="email" type="email" aria-invalid={!!error} />
  <FieldDescription>We only send reminders.</FieldDescription>
  <FieldError>{error}</FieldError>
</Field>`,
    variants: [['orientation', 'vertical, horizontal, responsive'], ['FieldError', 'says what to fix; hides the description'], ['FieldSet, FieldLegend, FieldGroup', 'groups of fields']],
    do: 'Always show the label.',
    dont: 'Use the placeholder as the label.',
    motion: 'Only the edge colour changes.',
    a11y: 'A real label; errors are announced.',
  },
  {
    slug: 'badge',
    title: 'Badge',
    lede: 'A word of status.',
    preview: () => row(<><Badge>Picked</Badge><Badge variant="secondary">New</Badge><Badge variant="outline">Draft</Badge><Badge variant="live">Online</Badge></>),
    files: [['badge.tsx', badgeSrc], ['badge.css', badgeCss]],
    usage: `import { Badge } from '@/components/ui/badge'

<Badge>Picked</Badge>
<Badge variant="live">Online</Badge>`,
    variants: [['default', 'picked'], ['secondary', 'new'], ['outline', 'draft, paused'], ['destructive', 'failed'], ['live', 'not in shadcn: with a dot']],
    do: 'One or two words.',
    dont: 'Make it clickable.',
    motion: 'The live dot pulses once.',
    a11y: 'The word carries the meaning, not the colour.',
  },
  {
    slug: 'segmented',
    title: 'Segmented',
    lede: 'Two to four choices, one on.',
    preview: () => <SegmentedDemo />,
    files: [['segmented.tsx', segmentedSrc], ['segmented.css', segmentedCss]],
    usage: `<Segmented label="Mode" value={mode} onChange={setMode}
  options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />`,
    variants: [['default', 'two to four labels']],
    do: 'One-word labels.',
    dont: 'More than four options.',
    motion: 'Slides in 200 ms. Arrow keys switch instantly.',
    a11y: 'A radio group; arrow keys work.',
  },
  {
    slug: 'sheet',
    title: 'Sheet',
    lede: 'A short task, over the page.',
    preview: () => <SheetDemo />,
    files: [['sheet.tsx', sheetSrc], ['sheet.css', sheetCss]],
    usage: `import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

<Sheet>
  <SheetTrigger render={<Button />}>Open</SheetTrigger>
  <SheetContent side="bottom">
    <SheetHeader>
      <SheetTitle>Cancel Netflix?</SheetTitle>
    </SheetHeader>
  </SheetContent>
</Sheet>`,
    variants: [['side="right"', 'the default; also left and top'], ['side="bottom"', 'phones: slides up, flick to close. 640px up: a centred dialog'], ['open / onOpenChange', 'controlled']],
    do: 'One task per sheet.',
    dont: 'A sheet on a sheet.',
    motion: 'In 500 ms, out 200 ms.',
    a11y: 'Keeps focus inside. Escape closes it.',
  },
  {
    slug: 'toast',
    title: 'Toast',
    lede: 'Says it worked, then leaves.',
    preview: () => <ToastDemo />,
    files: [['toast.tsx', toastSrc], ['toast.css', toastCss]],
    usage: `import { toast } from '@/components/ui/toast'

toast('Saved', { action: { label: 'Undo', onClick: undo } })
toast.promise(save(), { loading: { title: 'Saving' }, success: { title: 'Saved' }, error: { title: 'Didn’t save' } })`,
    variants: [['default', 'it worked'], ['error', 'it didn’t'], ['description', 'grows to show more'], ['toast.success / warning / info / promise', 'Sileo’s own calls']],
    do: 'Past tense: Saved, Sent.',
    dont: 'Anything people must read.',
    motion: 'Sileo’s spring. Waits while you hover.',
    a11y: 'Announced politely.',
  },
  {
    slug: 'skeleton',
    title: 'Skeleton',
    lede: 'The shape of what’s loading.',
    preview: () => (
      <div className="grid justify-items-center gap-8">
        <SkeletonBlocks />
        <SkeletonDemo />
      </div>
    ),
    files: [['skeleton.tsx', skeletonSrc]],
    usage: `import { Skeleton } from '@/components/ui/skeleton'

<Skeleton className="h-4 w-48" />

<Skeleton data={user} sample={SAMPLE_USER}>
  {(user) => <Profile user={user} />}
</Skeleton>`,
    variants: [['className', 'a block you size, as in shadcn'], ['data', 'skullet: drawn from the real layout until data arrives'], ['loading', 'skullet: while refetching']],
    do: 'Wrap the real component.',
    dont: 'A spinner for a known shape.',
    motion: 'A shimmer while it waits.',
    a11y: 'The region is marked busy.',
  },
  {
    slug: 'line',
    title: 'Line & stops',
    home: 'quiet-serif',
    lede: 'Shows where you are on a long page.',
    preview: () => <LineDemo />,
    files: [['line.tsx', lineSrc], ['line.css', lineCss]],
    usage: `<Line progress={0.4} label="you are here →">
  <Line.Item n={1} passed>Whisper Studio</Line.Item>
  <Line.Item n={2} current>BuddyVotes</Line.Item>
</Line>`,
    variants: [['scroll', 'follows the page'], ['steps', '2 of 5']],
    do: 'Newest at the top.',
    dont: 'Use it as decoration.',
    motion: 'Inks as you scroll; the pencil follows.',
    a11y: 'The steps are a real list.',
  },
  {
    slug: 'sticker',
    title: 'Sticker',
    home: 'desk',
    lede: 'A sticky note for asides.',
    preview: () => row(<><Sticker eyebrow="Fun fact #1">I’ve eaten jollof in every region of Ghana.</Sticker><Sticker colour="bubble" tilt={2} eyebrow="Fun fact #2">Strong opinion: waakye beats everything.</Sticker></>),
    files: [['sticker.tsx', stickerSrc], ['sticker.css', stickerCss]],
    usage: `<Sticker colour="sun" eyebrow="Fun fact #1">
  I’ve eaten jollof in every region of Ghana.
</Sticker>`,
    variants: [['sun', 'default'], ['mint, sky, grape, bubble, tomato', 'one each']],
    do: 'Two lines at most.',
    dont: 'Anything people need to act on.',
    motion: 'Drops in with a small bounce.',
    a11y: 'Real text, not an image.',
  },
  {
    slug: 'scribble',
    title: 'Scribble',
    lede: 'A hand-drawn circle or underline.',
    preview: () => (
      <div className="demo-row" style={{ gap: 64, paddingBottom: 24 }}>
        <span className="t-display">
          <Scribble note="hey, it’s me →">Bernard.</Scribble>
        </span>
        <span className="t-h2">
          <Scribble kind="underline">things I’ve built</Scribble>
        </span>
      </div>
    ),
    files: [['scribble.tsx', scribbleSrc], ['scribble.css', scribbleCss]],
    usage: `<Scribble note="hey, it’s me →">Bernard.</Scribble>
<Scribble kind="underline">things I’ve built</Scribble>`,
    variants: [['circle', 'one word'], ['underline', 'a short phrase'], ['note', 'a few words']],
    do: 'Point at something real.',
    dont: 'More than three on a screen.',
    motion: 'Draws itself in once. On the desk it wobbles.',
    a11y: 'Decoration; screen readers skip it.',
  },
]

// ours and shadcn's, alphabetical like shadcn's sidebar
export const COMPONENTS: ComponentDoc[] = [...OWN, ...MORE, ...NAVS].sort((a, b) => a.title.localeCompare(b.title))

export const componentBySlug = (slug: string) => COMPONENTS.find((c) => c.slug === slug)
