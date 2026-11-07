import { useState } from 'react'
import { AlignCenter, AlignLeft, AlignRight, Bold, Calendar as CalendarIcon, ChevronsUpDown, CreditCard, Inbox, Info, Italic, LogOut, Plus, Search, Settings, TriangleAlert, User } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { AspectRatio } from '@/components/ui/aspect-ratio'
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from '@/components/ui/avatar'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { ButtonGroup } from '@/components/ui/button-group'
import { Calendar } from '@/components/ui/calendar'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import type { ChartConfig } from '@/components/ui/chart'
import { Checkbox } from '@/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@/components/ui/combobox'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from '@/components/ui/command'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuShortcut, ContextMenuTrigger } from '@/components/ui/context-menu'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/components/ui/input-otp'
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item'
import { Kbd, KbdGroup } from '@/components/ui/kbd'
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger } from '@/components/ui/menubar'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle } from '@/components/ui/navigation-menu'
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination'
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Segmented } from '@/components/ui/segmented'
import { Separator } from '@/components/ui/separator'
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { Slider } from '@/components/ui/slider'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Toggle } from '@/components/ui/toggle'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import type { ComponentDoc } from './components'

// shadcn/ui's other components, imported by scripts/import-shadcn.mjs and drawn
// in each style's tokens. The usage is shadcn's own, so their docs apply as is.

const SRC = import.meta.glob('../../../registry/ui/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const src = (name: string): [string, string][] => [[`${name}.tsx`, SRC[`../../../registry/ui/${name}.tsx`]]]

const row = (children: React.ReactNode) => <div className="demo-row">{children}</div>

const FRUITS = [
  { label: 'Apple', value: 'apple' },
  { label: 'Mango', value: 'mango' },
  { label: 'Papaya', value: 'papaya' },
]

function SelectDemo() {
  return (
    <Select items={FRUITS} defaultValue="mango">
      <SelectTrigger className="w-56" aria-label="Fruit">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {FRUITS.map((f) => (
            <SelectItem key={f.value} value={f.value}>
              {f.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

function CalendarDemo() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 10, 14))
  return <Calendar mode="single" selected={date} onSelect={setDate} defaultMonth={new Date(2026, 10, 1)} className="rounded-panel border-panel bg-panel-bg" />
}

const chartData = [
  { month: 'Jun', spend: 420 },
  { month: 'Jul', spend: 510 },
  { month: 'Aug', spend: 470 },
  { month: 'Sep', spend: 640 },
  { month: 'Oct', spend: 580 },
  { month: 'Nov', spend: 640 },
]
const chartConfig = { spend: { label: 'Spend', color: 'var(--chart-1)' } } satisfies ChartConfig

const TAGS = Array.from({ length: 30 }, (_, i) => `v1.2.0-beta.${30 - i}`)

type Entry = Omit<ComponentDoc, 'do' | 'dont' | 'motion' | 'a11y'> & { rules: [string, string, string, string] }
// The Sidebar's own looks, one at a time: the trigger (or ⌘B) folds each to
// its icons. Absolute rather than fixed, so it stays inside the preview.
function SidebarDemo() {
  const [look, setLook] = useState('sidebar')
  const variant = look === 'floating' || look === 'inset' ? look : 'sidebar'
  const side = look === 'right' ? 'right' : 'left'
  return (
    <div className="grid w-full max-w-xl justify-items-center gap-4">
      <Segmented
        label="Look"
        value={look}
        onChange={setLook}
        options={[
          { value: 'sidebar', label: 'Sidebar' },
          { value: 'floating', label: 'Floating' },
          { value: 'inset', label: 'Inset' },
          { value: 'right', label: 'Right' },
        ]}
      />
      <SidebarProvider key={look} className="relative h-80 min-h-0 w-full overflow-hidden rounded-panel border border-line bg-paper">
        <Sidebar collapsible="icon" variant={variant} side={side} className="absolute h-full">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Spending</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {[
                    ['Home', Inbox],
                    ['Calendar', CalendarIcon],
                    ['Search', Search],
                    ['Settings', Settings],
                  ].map(([t, Icon]) => {
                    const I = Icon as typeof Inbox
                    return (
                      <SidebarMenuItem key={t as string}>
                        <SidebarMenuButton isActive={t === 'Home'} tooltip={t as string}>
                          <I />
                          <span>{t as string}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <header className="flex items-center gap-2 border-b border-line p-2">
            <SidebarTrigger />
            <span className="t-small text-ink-soft">Your page</span>
          </header>
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}

const entry = ({ rules: [d, dont, motion, a11y], ...e }: Entry): ComponentDoc => ({ ...e, do: d, dont, motion, a11y })

export const MORE: ComponentDoc[] = [
  entry({
    slug: 'accordion',
    title: 'Accordion',
    lede: 'Questions that open one at a time.',
    preview: () => (
      <Accordion defaultValue={['free']} className="w-full max-w-md">
        <AccordionItem value="free">
          <AccordionTrigger>Is it free?</AccordionTrigger>
          <AccordionContent>Yes. Everything runs on your phone, so there’s nothing to pay for.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="export">
          <AccordionTrigger>Can I export my data?</AccordionTrigger>
          <AccordionContent>Yes, as a CSV, any time.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="offline">
          <AccordionTrigger>Does it work offline?</AccordionTrigger>
          <AccordionContent>It never needs the internet.</AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
    files: src('accordion'),
    usage: `<Accordion defaultValue={['free']}>
  <AccordionItem value="free">
    <AccordionTrigger>Is it free?</AccordionTrigger>
    <AccordionContent>Yes.</AccordionContent>
  </AccordionItem>
</Accordion>`,
    variants: [['desk', 'each item is a card'], ['quiet, quiet serif', 'hairline rows']],
    rules: ['Short questions people actually ask.', 'Hide what everyone needs.', 'Opens in 200 ms; the chevron turns.', 'Triggers are buttons; Enter and Space work.'],
  }),
  entry({
    slug: 'alert',
    title: 'Alert',
    lede: 'Something to know, in the page.',
    preview: () => (
      <div className="grid w-full max-w-md gap-3">
        <Alert>
          <Info />
          <AlertTitle>Heads up</AlertTitle>
          <AlertDescription>Netflix renews in two days.</AlertDescription>
        </Alert>
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>That didn’t send</AlertTitle>
          <AlertDescription>Check your connection and try again.</AlertDescription>
        </Alert>
      </div>
    ),
    files: src('alert'),
    usage: `<Alert>
  <Info />
  <AlertTitle>Heads up</AlertTitle>
  <AlertDescription>Netflix renews in two days.</AlertDescription>
</Alert>`,
    variants: [['default', 'information'], ['destructive', 'something went wrong']],
    rules: ['Say what to do next.', 'Use it for a toast’s job.', 'None; it’s part of the page.', 'Has role="alert".'],
  }),
  entry({
    slug: 'alert-dialog',
    title: 'Alert dialog',
    lede: 'Asks before something can’t be undone.',
    floating: true,
    preview: () => (
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="outline" />}>Delete project</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this project?</AlertDialogTitle>
            <AlertDialogDescription>This can’t be undone. The project and its files go for good.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ),
    files: src('alert-dialog'),
    usage: `<AlertDialog>
  <AlertDialogTrigger render={<Button variant="outline" />}>Delete</AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Delete this project?</AlertDialogTitle>
      <AlertDialogDescription>This can’t be undone.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`,
    variants: [['default', 'confirm'], ['destructive action', 'can’t be undone']],
    rules: ['Name the thing in the title.', 'Ask for things that can be undone.', 'Fades and scales from 0.95 in 150 ms.', 'Focus starts on Cancel; Escape cancels.'],
  }),
  entry({
    slug: 'aspect-ratio',
    title: 'Aspect ratio',
    lede: 'Keeps media to a shape.',
    preview: () => (
      <div className="w-72">
        <AspectRatio ratio={16 / 9} className="grid place-items-center rounded-panel border-panel bg-wash">
          <span className="t-small text-ink-soft">16 : 9</span>
        </AspectRatio>
      </div>
    ),
    files: src('aspect-ratio'),
    usage: `<AspectRatio ratio={16 / 9}>
  <img src="/cover.jpg" alt="" className="size-full object-cover" />
</AspectRatio>`,
    variants: [['ratio', 'any number, e.g. 16 / 9']],
    rules: ['Use it for images and video.', 'Crop faces.', 'None.', 'Give images alt text.'],
  }),
  entry({
    slug: 'avatar',
    title: 'Avatar',
    lede: 'A person, as a picture or initials.',
    preview: () =>
      row(
        <AvatarGroup>
          <Avatar>
            <AvatarFallback>AO</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>KM</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>EB</AvatarFallback>
          </Avatar>
          <AvatarGroupCount>+2</AvatarGroupCount>
        </AvatarGroup>,
      ),
    files: src('avatar'),
    usage: `<Avatar>
  <AvatarImage src="/ama.jpg" alt="Ama" />
  <AvatarFallback>AO</AvatarFallback>
</Avatar>`,
    variants: [['image', 'with initials as the fallback'], ['group', 'overlapping, with a count']],
    rules: ['Initials when there’s no photo.', 'Decorative avatars without a name nearby.', 'None.', 'The image needs alt text.'],
  }),
  entry({
    slug: 'breadcrumb',
    title: 'Breadcrumb',
    lede: 'Where this page sits.',
    preview: () => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Components</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ),
    files: src('breadcrumb'),
    usage: `<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`,
    variants: [['default', 'links, then the current page']],
    rules: ['Three or four levels.', 'Use it on a one-level site.', 'None.', 'A nav landmark; the current page is marked.'],
  }),
  entry({
    slug: 'button-group',
    title: 'Button group',
    lede: 'Buttons that belong together.',
    preview: () =>
      row(
        <ButtonGroup>
          <Button variant="outline">Archive</Button>
          <Button variant="outline">Report</Button>
          <Button variant="outline">Snooze</Button>
        </ButtonGroup>,
      ),
    files: src('button-group'),
    usage: `<ButtonGroup>
  <Button variant="outline">Archive</Button>
  <Button variant="outline">Report</Button>
</ButtonGroup>`,
    variants: [['horizontal', 'the default'], ['vertical', 'stacked']],
    rules: ['Related actions only.', 'A primary inside a group.', 'Each button presses on its own.', 'A group role with a label.'],
  }),
  entry({
    slug: 'calendar',
    title: 'Calendar',
    lede: 'Pick a date.',
    preview: () => <CalendarDemo />,
    files: src('calendar'),
    usage: `const [date, setDate] = useState<Date>()

<Calendar mode="single" selected={date} onSelect={setDate} />`,
    variants: [['single', 'one day'], ['range', 'from and to'], ['multiple', 'any days']],
    rules: ['Start on the month that matters.', 'Make people click back a year.', 'None.', 'Arrow keys move between days.'],
  }),
  entry({
    slug: 'carousel',
    title: 'Carousel',
    lede: 'Swipe through a few things.',
    preview: () => (
      <Carousel className="w-60">
        <CarouselContent>
          {['Whisper Studio', 'BuddyVotes', 'FarmSense'].map((t) => (
            <CarouselItem key={t}>
              <div className="grid aspect-square place-items-center rounded-panel border-panel bg-panel-bg shadow-panel">
                <span className="t-title">{t}</span>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    ),
    files: src('carousel'),
    usage: `<Carousel>
  <CarouselContent>
    <CarouselItem>…</CarouselItem>
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>`,
    variants: [['horizontal', 'the default'], ['vertical', 'up and down']],
    rules: ['Three to five slides.', 'Hide anything important on slide four.', 'Swipes follow your finger.', 'Buttons and arrow keys move it.'],
  }),
  entry({
    slug: 'chart',
    title: 'Chart',
    lede: 'Numbers over time, with Recharts.',
    preview: () => (
      <ChartContainer config={chartConfig} className="h-48 w-full max-w-md">
        <BarChart accessibilityLayer data={chartData}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="spend" fill="var(--color-spend)" radius={6} />
        </BarChart>
      </ChartContainer>
    ),
    files: src('chart'),
    usage: `const config = { spend: { label: 'Spend', color: 'var(--chart-1)' } } satisfies ChartConfig

<ChartContainer config={config} className="h-48">
  <BarChart data={data}>
    <XAxis dataKey="month" />
    <ChartTooltip content={<ChartTooltipContent />} />
    <Bar dataKey="spend" fill="var(--color-spend)" />
  </BarChart>
</ChartContainer>`,
    variants: [['bar, line, area, pie', 'any Recharts chart']],
    rules: ['One accent colour per series.', 'Pie charts with many slices.', 'Bars grow in once.', 'accessibilityLayer adds keyboard and labels.'],
  }),
  entry({
    slug: 'checkbox',
    title: 'Checkbox',
    lede: 'Yes or no, for one thing.',
    preview: () => (
      <div className="grid gap-3">
        {[
          ['email', 'Email me', false, false],
          ['remind', 'Remind me', true, false],
          ['digest', 'Weekly digest', true, true],
        ].map(([id, label, on, off]) => (
          <div key={id as string} className="flex items-center gap-2.5">
            <Checkbox id={id as string} defaultChecked={on as boolean} disabled={off as boolean} />
            <Label htmlFor={id as string}>{label}</Label>
          </div>
        ))}
      </div>
    ),
    files: src('checkbox'),
    usage: `<div className="flex items-center gap-2">
  <Checkbox id="remind" />
  <Label htmlFor="remind">Remind me</Label>
</div>`,
    variants: [['checked', 'the style’s “on”'], ['disabled', 'dimmed']],
    rules: ['A label you can click.', 'Use it for a choice of one; that’s a radio.', 'The tick appears at once.', 'Space toggles it.'],
  }),
  entry({
    slug: 'collapsible',
    title: 'Collapsible',
    lede: 'Show more, in place.',
    preview: () => (
      <Collapsible className="grid w-72 gap-2">
        <div className="flex items-center justify-between gap-4">
          <span className="t-title">3 repositories</span>
          <CollapsibleTrigger render={<Button variant="ghost" size="icon-sm" />}>
            <ChevronsUpDown />
            <span className="sr-only">Toggle</span>
          </CollapsibleTrigger>
        </div>
        <div className="rounded-input border-input px-3.5 py-2 font-item">style-kit</div>
        <CollapsibleContent className="grid gap-2">
          <div className="rounded-input border-input px-3.5 py-2 font-item">subtrack</div>
          <div className="rounded-input border-input px-3.5 py-2 font-item">desk-sync</div>
        </CollapsibleContent>
      </Collapsible>
    ),
    files: src('collapsible'),
    usage: `<Collapsible>
  <CollapsibleTrigger>Show more</CollapsibleTrigger>
  <CollapsibleContent>…</CollapsibleContent>
</Collapsible>`,
    variants: [['default', 'open and closed']],
    rules: ['Secondary detail.', 'Hide the main point.', 'Height eases out in 200 ms.', 'The trigger says if it’s open.'],
  }),
  entry({
    slug: 'combobox',
    title: 'Combobox',
    lede: 'A select you can type into.',
    floating: true,
    preview: () => (
      <Combobox items={FRUITS.map((f) => f.label)}>
        <ComboboxInput placeholder="Pick a fruit" className="w-56" />
        <ComboboxContent>
          <ComboboxEmpty>Nothing matches.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    ),
    files: src('combobox'),
    usage: `<Combobox items={fruits}>
  <ComboboxInput placeholder="Pick a fruit" />
  <ComboboxContent>
    <ComboboxEmpty>Nothing matches.</ComboboxEmpty>
    <ComboboxList>
      {(item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}
    </ComboboxList>
  </ComboboxContent>
</Combobox>`,
    variants: [['single', 'one value'], ['multiple', 'chips']],
    rules: ['Long lists people can name.', 'Five options; use a select.', 'Fades in 150 ms.', 'Arrow keys and Enter; announced as a combobox.'],
  }),
  entry({
    slug: 'command',
    title: 'Command',
    lede: 'Search, then act.',
    preview: () => (
      <Command className="w-80 rounded-float border-float shadow-float">
        <CommandInput placeholder="Type a command…" />
        <CommandList>
          <CommandEmpty>Nothing found.</CommandEmpty>
          <CommandGroup heading="Suggestions">
            <CommandItem>
              <CalendarIcon />
              Calendar
            </CommandItem>
            <CommandItem>
              <Search />
              Search subscriptions
            </CommandItem>
          </CommandGroup>
          <CommandGroup heading="Settings">
            <CommandItem>
              <User />
              Profile
              <CommandShortcut>⌘P</CommandShortcut>
            </CommandItem>
            <CommandItem>
              <Settings />
              Settings
              <CommandShortcut>⌘,</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    ),
    files: src('command'),
    usage: `<Command>
  <CommandInput placeholder="Type a command…" />
  <CommandList>
    <CommandEmpty>Nothing found.</CommandEmpty>
    <CommandGroup heading="Suggestions">
      <CommandItem>Calendar</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>`,
    variants: [['inline', 'in the page'], ['CommandDialog', 'over it, with ⌘K']],
    rules: ['Verbs first.', 'Bury actions only here.', 'The dialog fades in 150 ms.', 'Arrow keys and Enter.'],
  }),
  entry({
    slug: 'context-menu',
    title: 'Context menu',
    lede: 'Actions on right-click.',
    floating: true,
    preview: () => (
      <ContextMenu>
        <ContextMenuTrigger className="grid h-36 w-72 place-items-center rounded-panel border-2 border-dashed border-line t-small text-ink-soft">Right-click here</ContextMenuTrigger>
        <ContextMenuContent className="w-52">
          <ContextMenuItem>
            Back
            <ContextMenuShortcut>⌘[</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            Reload
            <ContextMenuShortcut>⌘R</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ),
    files: src('context-menu'),
    usage: `<ContextMenu>
  <ContextMenuTrigger>Right-click here</ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem>Back</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>`,
    variants: [['items', 'with shortcuts, checkboxes, radios, submenus']],
    rules: ['Shortcuts for things also on screen.', 'Hide the only way to do something.', 'Fades and scales in 100 ms.', 'Also opens with Shift+F10.'],
  }),
  entry({
    slug: 'dialog',
    title: 'Dialog',
    lede: 'A short task over the page.',
    floating: true,
    preview: () => (
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Edit profile</DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>Change your details, then save.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="d-name">Name</Label>
              <Input id="d-name" defaultValue="Ama Owusu" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="d-user">Username</Label>
              <Input id="d-user" defaultValue="@ama" />
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ),
    files: src('dialog'),
    usage: `<Dialog>
  <DialogTrigger render={<Button variant="outline" />}>Edit profile</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit profile</DialogTitle>
      <DialogDescription>Change your details, then save.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <Button>Save changes</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
    variants: [['default', 'with a close button'], ['showCloseButton={false}', 'without']],
    rules: ['One task.', 'A dialog on a dialog.', 'Fades and scales from 0.95 in 150 ms.', 'Keeps focus inside; Escape closes.'],
  }),
  entry({
    slug: 'drawer',
    title: 'Drawer',
    lede: 'A panel from the edge you can drag.',
    floating: true,
    preview: () => (
      <Drawer>
        <DrawerTrigger render={<Button variant="outline" />}>Open drawer</DrawerTrigger>
        <DrawerContent>
          <div className="mx-auto w-full max-w-sm">
            <DrawerHeader>
              <DrawerTitle>Move goal</DrawerTitle>
              <DrawerDescription>Set your daily activity goal.</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <Button>Save</Button>
              <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
    ),
    files: src('drawer'),
    usage: `<Drawer>
  <DrawerTrigger render={<Button variant="outline" />}>Open</DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Move goal</DrawerTitle>
    </DrawerHeader>
  </DrawerContent>
</Drawer>`,
    variants: [['bottom', 'the default'], ['top, left, right', 'other edges']],
    rules: ['Phones, for short tasks.', 'Long forms.', 'Follows your finger; flick to close.', 'Keeps focus inside; Escape closes.'],
  }),
  entry({
    slug: 'dropdown-menu',
    title: 'Dropdown menu',
    lede: 'A short list of actions.',
    floating: true,
    preview: () => (
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>Options</DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>My account</DropdownMenuLabel>
            <DropdownMenuItem>
              <User />
              Profile
              <DropdownMenuShortcut>⌘P</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <CreditCard />
              Billing
              <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings />
              Settings
              <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            <LogOut />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
    files: src('dropdown-menu'),
    usage: `<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant="outline" />}>Options</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem>Profile</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive">Log out</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`,
    variants: [['items', 'icons, shortcuts, checkboxes, radios, submenus'], ['destructive', 'for the last, dangerous one']],
    rules: ['Five or six items.', 'Navigation; use links.', 'Fades and scales in 100 ms from the trigger.', 'Arrow keys, typeahead, Escape.'],
  }),
  entry({
    slug: 'empty',
    title: 'Empty',
    lede: 'What to show when there’s nothing yet.',
    preview: () => (
      <Empty className="max-w-sm">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Inbox />
          </EmptyMedia>
          <EmptyTitle>No subscriptions yet</EmptyTitle>
          <EmptyDescription>Add one, or let us find them in your messages.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button>Add one</Button>
        </EmptyContent>
      </Empty>
    ),
    files: src('empty'),
    usage: `<Empty>
  <EmptyHeader>
    <EmptyMedia variant="icon"><Inbox /></EmptyMedia>
    <EmptyTitle>No subscriptions yet</EmptyTitle>
    <EmptyDescription>Add one to start.</EmptyDescription>
  </EmptyHeader>
  <EmptyContent><Button>Add one</Button></EmptyContent>
</Empty>`,
    variants: [['icon', 'a small icon'], ['default', 'any picture']],
    rules: ['Say how to fill it.', 'Blame the person.', 'None.', 'Real text, not an image.'],
  }),
  entry({
    slug: 'hover-card',
    title: 'Hover card',
    lede: 'A preview on hover.',
    floating: true,
    preview: () => (
      <HoverCard>
        <HoverCardTrigger render={<Button variant="link" />}>@bernard</HoverCardTrigger>
        <HoverCardContent className="w-72">
          <div className="grid gap-1">
            <span className="t-title">Bernard</span>
            <span className="t-small text-ink-soft">Makes subtrack and desk-sync.</span>
          </div>
        </HoverCardContent>
      </HoverCard>
    ),
    files: src('hover-card'),
    usage: `<HoverCard>
  <HoverCardTrigger render={<Button variant="link" />}>@bernard</HoverCardTrigger>
  <HoverCardContent>…</HoverCardContent>
</HoverCard>`,
    variants: [['default', 'after a short delay']],
    rules: ['Extra, not essential.', 'Put actions in it.', 'Waits 600 ms, fades in.', 'Also opens on keyboard focus.'],
  }),
  entry({
    slug: 'input-group',
    title: 'Input group',
    lede: 'An input with things around it.',
    preview: () => (
      <InputGroup className="w-72">
        <InputGroupInput placeholder="Search subscriptions" />
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">12 results</InputGroupAddon>
      </InputGroup>
    ),
    files: src('input-group'),
    usage: `<InputGroup>
  <InputGroupInput placeholder="Search" />
  <InputGroupAddon><Search /></InputGroupAddon>
</InputGroup>`,
    variants: [['inline-start, inline-end', 'icons, text, buttons'], ['block-start, block-end', 'above or below a textarea']],
    rules: ['Icons that explain the field.', 'Replace the label.', 'None.', 'Keep a real label.'],
  }),
  entry({
    slug: 'input-otp',
    title: 'Input OTP',
    lede: 'A one-time code, a box per digit.',
    preview: () => (
      <InputOTP maxLength={6} defaultValue="482" aria-label="One-time code">
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
    ),
    files: src('input-otp'),
    usage: `<InputOTP maxLength={6}>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
  </InputOTPGroup>
</InputOTP>`,
    variants: [['groups', 'split with a separator']],
    rules: ['Let it paste.', 'Auto-submit before the last digit.', 'The caret blinks in the active box.', 'One real input underneath.'],
  }),
  entry({
    slug: 'item',
    title: 'Item',
    lede: 'A row with a title, a line and actions.',
    preview: () => (
      <Item variant="outline" className="w-96">
        <ItemContent>
          <ItemTitle>Netflix</ItemTitle>
          <ItemDescription>GH₵ 140 · renews in 2 days</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            Open
          </Button>
        </ItemActions>
      </Item>
    ),
    files: src('item'),
    usage: `<Item variant="outline">
  <ItemContent>
    <ItemTitle>Netflix</ItemTitle>
    <ItemDescription>Renews in 2 days</ItemDescription>
  </ItemContent>
  <ItemActions><Button size="sm">Open</Button></ItemActions>
</Item>`,
    variants: [['default', 'plain'], ['outline', 'with the style’s edge'], ['muted', 'on a wash']],
    rules: ['One thing per row.', 'Three actions on a row.', 'None.', 'Use a list for many.'],
  }),
  entry({
    slug: 'kbd',
    title: 'Kbd',
    lede: 'A key to press.',
    preview: () =>
      row(
        <span className="t-small text-ink-soft">
          Search with{' '}
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </span>,
      ),
    files: src('kbd'),
    usage: `<KbdGroup>
  <Kbd>⌘</Kbd>
  <Kbd>K</Kbd>
</KbdGroup>`,
    variants: [['single', 'one key'], ['group', 'a shortcut']],
    rules: ['Real shortcuts.', 'Decoration.', 'None.', 'A kbd element.'],
  }),
  entry({
    slug: 'menubar',
    title: 'Menubar',
    lede: 'Menus along the top, like a desktop app.',
    floating: true,
    preview: () => (
      <Menubar>
        {['File', 'Edit', 'View'].map((m) => (
          <MenubarMenu key={m}>
            <MenubarTrigger>{m}</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>
                New tab<MenubarShortcut>⌘T</MenubarShortcut>
              </MenubarItem>
              <MenubarItem>
                New window<MenubarShortcut>⌘N</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem>Print…</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        ))}
      </Menubar>
    ),
    files: src('menubar'),
    usage: `<Menubar>
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>New tab</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
</Menubar>`,
    variants: [['items', 'shortcuts, checkboxes, radios, submenus']],
    rules: ['Tools with many commands.', 'Websites.', 'Fades in 100 ms.', 'Arrow keys move across and down.'],
  }),
  entry({
    slug: 'native-select',
    title: 'Native select',
    lede: 'The browser’s own select, styled.',
    preview: () => (
      <NativeSelect aria-label="Fruit" defaultValue="mango" className="w-56">
        <NativeSelectOption value="apple">Apple</NativeSelectOption>
        <NativeSelectOption value="mango">Mango</NativeSelectOption>
        <NativeSelectOption value="papaya">Papaya</NativeSelectOption>
      </NativeSelect>
    ),
    files: src('native-select'),
    usage: `<NativeSelect>
  <NativeSelectOption value="apple">Apple</NativeSelectOption>
</NativeSelect>`,
    variants: [['default', 'the phone’s own picker']],
    rules: ['Phones and long forms.', 'Style the options; browsers won’t.', 'None.', 'Fully native.'],
  }),
  entry({
    slug: 'navigation-menu',
    title: 'Navigation menu',
    lede: 'Site links with panels.',
    floating: true,
    preview: () => (
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Get started</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-72 gap-1 p-1">
                {['Introduction', 'Installation', 'The /style skill'].map((l) => (
                  <li key={l}>
                    <NavigationMenuLink href="#">{l}</NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink className={navigationMenuTriggerStyle()} href="#">
              Components
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    ),
    files: src('navigation-menu'),
    usage: `<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Get started</NavigationMenuTrigger>
      <NavigationMenuContent>…</NavigationMenuContent>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>`,
    variants: [['trigger', 'opens a panel'], ['link', 'goes straight there']],
    rules: ['A few top-level sections.', 'Phones; use a sheet.', 'Panels slide between triggers.', 'A nav landmark; arrow keys move.'],
  }),
  entry({
    slug: 'pagination',
    title: 'Pagination',
    lede: 'Pages of results.',
    preview: () => (
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="#" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#">1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#" isActive>
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#">3</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="#" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    ),
    files: src('pagination'),
    usage: `<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="?page=1" /></PaginationItem>
    <PaginationItem><PaginationLink href="?page=2" isActive>2</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext href="?page=3" /></PaginationItem>
  </PaginationContent>
</Pagination>`,
    variants: [['isActive', 'the current page']],
    rules: ['Real links, so pages can be shared.', 'Infinite scroll and pages together.', 'None.', 'A nav landmark; the current page is marked.'],
  }),
  entry({
    slug: 'popover',
    title: 'Popover',
    lede: 'A small panel by its trigger.',
    floating: true,
    preview: () => (
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>Dimensions</PopoverTrigger>
        <PopoverContent className="w-72">
          <PopoverHeader>
            <PopoverTitle>Dimensions</PopoverTitle>
            <PopoverDescription>Set the size of the layer.</PopoverDescription>
          </PopoverHeader>
          <div className="grid gap-2">
            {[
              ['Width', '100%'],
              ['Height', '25px'],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 items-center gap-4">
                <Label htmlFor={`p-${k}`}>{k}</Label>
                <Input id={`p-${k}`} defaultValue={v} className="col-span-2" />
              </div>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    ),
    files: src('popover'),
    usage: `<Popover>
  <PopoverTrigger render={<Button variant="outline" />}>Open</PopoverTrigger>
  <PopoverContent>
    <PopoverHeader>
      <PopoverTitle>Dimensions</PopoverTitle>
    </PopoverHeader>
  </PopoverContent>
</Popover>`,
    variants: [['side, align', 'where it sits']],
    rules: ['A few controls.', 'A whole form; use a dialog.', 'Fades and scales in 100 ms from the trigger.', 'Focus moves in; Escape returns it.'],
  }),
  entry({
    slug: 'progress',
    title: 'Progress',
    lede: 'How far along.',
    preview: () => (
      <div className="grid w-64 gap-3">
        <div className="flex justify-between">
          <span className="font-field-label">Uploading</span>
          <span className="t-small text-ink-soft">40%</span>
        </div>
        <Progress value={40} aria-label="Uploading" />
      </div>
    ),
    files: src('progress'),
    usage: `<Progress value={40} />`,
    variants: [['value', '0 to 100'], ['indeterminate', 'no value']],
    rules: ['Real progress.', 'A bar that jumps backwards.', 'Moves smoothly to each value.', 'A progressbar with a value.'],
  }),
  entry({
    slug: 'radio-group',
    title: 'Radio group',
    lede: 'One choice from a few.',
    preview: () => (
      <RadioGroup defaultValue="yearly" aria-label="Billing">
        {['Monthly', 'Yearly', 'Lifetime'].map((l) => (
          <div key={l} className="flex items-center gap-2.5">
            <RadioGroupItem value={l.toLowerCase()} id={`r-${l}`} />
            <Label htmlFor={`r-${l}`}>{l}</Label>
          </div>
        ))}
      </RadioGroup>
    ),
    files: src('radio-group'),
    usage: `<RadioGroup defaultValue="yearly">
  <div className="flex items-center gap-2">
    <RadioGroupItem value="yearly" id="yearly" />
    <Label htmlFor="yearly">Yearly</Label>
  </div>
</RadioGroup>`,
    variants: [['default', 'two to five options']],
    rules: ['Show all options.', 'More than five; use a select.', 'The dot appears at once.', 'Arrow keys move between options.'],
  }),
  entry({
    slug: 'resizable',
    title: 'Resizable',
    lede: 'Panels you drag to size.',
    preview: () => (
      <ResizablePanelGroup orientation="horizontal" className="h-40 max-w-md rounded-panel border-panel">
        <ResizablePanel defaultSize="50%">
          <div className="grid h-full place-items-center t-small">One</div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="50%">
          <div className="grid h-full place-items-center t-small">Two</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    ),
    files: src('resizable'),
    usage: `<ResizablePanelGroup orientation="horizontal">
  <ResizablePanel>One</ResizablePanel>
  <ResizableHandle withHandle />
  <ResizablePanel>Two</ResizablePanel>
</ResizablePanelGroup>`,
    variants: [['horizontal, vertical', 'which way it splits']],
    rules: ['Tools people arrange.', 'Content pages.', 'Follows the pointer.', 'The handle takes arrow keys.'],
  }),
  entry({
    slug: 'scroll-area',
    title: 'Scroll area',
    lede: 'A scrolling box with a quiet bar.',
    preview: () => (
      <ScrollArea className="h-48 w-56 rounded-panel border-panel">
        <div className="p-4">
          <div className="mb-3 t-eyebrow text-ink-soft">Tags</div>
          {TAGS.map((t) => (
            <div key={t} className="rule-b py-2 t-small">
              {t}
            </div>
          ))}
        </div>
      </ScrollArea>
    ),
    files: src('scroll-area'),
    usage: `<ScrollArea className="h-48">
  …
</ScrollArea>`,
    variants: [['vertical, horizontal', 'one or both bars']],
    rules: ['Boxes inside a page.', 'The page itself.', 'The bar fades when idle.', 'Scrolls with keys once focused.'],
  }),
  entry({
    slug: 'select',
    title: 'Select',
    lede: 'Pick one from a list.',
    floating: true,
    preview: () => <SelectDemo />,
    files: src('select'),
    usage: `const items = [{ label: 'Apple', value: 'apple' }, { label: 'Mango', value: 'mango' }]

<Select items={items} defaultValue="mango">
  <SelectTrigger><SelectValue /></SelectTrigger>
  <SelectContent>
    {items.map((i) => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}
  </SelectContent>
</Select>`,
    variants: [['groups', 'with labels and separators']],
    rules: ['Five or more options.', 'Two options; use a switch or radios.', 'Fades in 100 ms; the list sits on the value.', 'Arrow keys and typeahead.'],
  }),
  entry({
    slug: 'separator',
    title: 'Separator',
    lede: 'A line between things.',
    preview: () => (
      <div className="grid w-72 gap-3">
        <div className="t-title">style-kit</div>
        <Separator />
        <div className="flex h-5 items-center gap-3 t-small">
          <span>Docs</span>
          <Separator orientation="vertical" />
          <span>Components</span>
          <Separator orientation="vertical" />
          <span>Create</span>
        </div>
      </div>
    ),
    files: src('separator'),
    usage: `<Separator />
<Separator orientation="vertical" />`,
    variants: [['horizontal', 'the default'], ['vertical', 'between inline items']],
    rules: ['Between groups.', 'Under every row; use spacing.', 'None.', 'Decorative unless it splits content.'],
  }),
  entry({
    slug: 'sidebar',
    title: 'Sidebar',
    lede: 'An app’s side navigation.',
    floating: true,
    preview: () => <SidebarDemo />,
    files: src('sidebar'),
    usage: `<SidebarProvider>
  <Sidebar collapsible="icon">
    <SidebarContent>
      <SidebarGroup>
        <SidebarMenu>
          <SidebarMenuItem><SidebarMenuButton>Home</SidebarMenuButton></SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
  <SidebarInset>
    <SidebarTrigger />
  </SidebarInset>
</SidebarProvider>`,
    variants: [['collapsible', 'offcanvas, icon, none'], ['variant', 'sidebar, floating, inset'], ['side', 'left or right']],
    rules: ['Apps with many sections.', 'Marketing pages.', 'Slides 200 ms; a sheet on phones.', 'A nav landmark; ⌘B toggles it.'],
  }),
  entry({
    slug: 'slider',
    title: 'Slider',
    lede: 'A value along a range.',
    preview: () => (
      <div className="grid w-64 gap-4">
        <div className="flex justify-between">
          <span className="font-field-label">Volume</span>
          <span className="t-small text-ink-soft">60</span>
        </div>
        <Slider defaultValue={[60]} max={100} step={1} aria-label="Volume" />
      </div>
    ),
    files: src('slider'),
    usage: `<Slider defaultValue={[60]} max={100} step={1} />`,
    variants: [['single', 'one thumb'], ['range', 'two thumbs']],
    rules: ['Rough values.', 'Exact numbers; use an input.', 'The thumb follows the pointer.', 'Arrow keys step; Page keys jump.'],
  }),
  entry({
    slug: 'spinner',
    title: 'Spinner',
    lede: 'Busy, for a moment.',
    preview: () =>
      row(
        <span className="flex items-center gap-2 t-small text-ink-soft">
          <Spinner /> Loading
        </span>,
      ),
    files: src('spinner'),
    usage: `<Spinner />`,
    variants: [['size', 'with size-* classes']],
    rules: ['Waits under two seconds.', 'A known shape; use a skeleton.', 'Turns steadily; stops with reduced motion.', 'Has role="status".'],
  }),
  entry({
    slug: 'switch',
    title: 'Switch',
    lede: 'On or off, right away.',
    preview: () => (
      <div className="grid gap-3">
        {[
          ['s-dark', 'Dark mode', false],
          ['s-rem', 'Reminders', true],
        ].map(([id, l, on]) => (
          <div key={id as string} className="flex items-center gap-3">
            <Switch id={id as string} defaultChecked={on as boolean} />
            <Label htmlFor={id as string}>{l as string}</Label>
          </div>
        ))}
      </div>
    ),
    files: src('switch'),
    usage: `<div className="flex items-center gap-2">
  <Switch id="reminders" />
  <Label htmlFor="reminders">Reminders</Label>
</div>`,
    variants: [['default', 'on and off'], ['size="sm"', 'smaller']],
    rules: ['Settings that apply at once.', 'Inside a form with a Save button; use a checkbox.', 'The thumb slides in 150 ms.', 'A switch role; Space toggles.'],
  }),
  entry({
    slug: 'table',
    title: 'Table',
    lede: 'Rows and columns.',
    preview: () => (
      <div className="w-full max-w-xl overflow-hidden rounded-panel border-panel bg-panel-bg shadow-panel">
        <Table>
          <TableCaption className="pb-3">Your last three invoices.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Method</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[
              ['INV001', 'Paid', 'Card', 'GH₵ 250.00'],
              ['INV002', 'Pending', 'Mobile money', 'GH₵ 150.00'],
              ['INV003', 'Unpaid', 'Bank', 'GH₵ 350.00'],
            ].map((r) => (
              <TableRow key={r[0]}>
                <TableCell className="font-medium">{r[0]}</TableCell>
                <TableCell className={r[1] === 'Unpaid' ? 'text-danger' : ''}>{r[1]}</TableCell>
                <TableCell>{r[2]}</TableCell>
                <TableCell className="text-right">{r[3]}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    ),
    files: src('table'),
    usage: `<Table>
  <TableHeader>
    <TableRow><TableHead>Invoice</TableHead><TableHead>Amount</TableHead></TableRow>
  </TableHeader>
  <TableBody>
    <TableRow><TableCell>INV001</TableCell><TableCell>GH₵ 250.00</TableCell></TableRow>
  </TableBody>
</Table>`,
    variants: [['caption', 'what the table is'], ['footer', 'totals']],
    rules: ['Numbers right-aligned.', 'Tables for layout.', 'None.', 'Real table markup, with headers.'],
  }),
  entry({
    slug: 'tabs',
    title: 'Tabs',
    lede: 'Views of the same thing.',
    preview: () => (
      <Tabs defaultValue="account" className="w-80">
        <TabsList>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>
        <TabsContent value="account" className="t-small text-ink-soft">
          Change your name and how people see you.
        </TabsContent>
        <TabsContent value="password" className="t-small text-ink-soft">
          Change your password.
        </TabsContent>
        <TabsContent value="billing" className="t-small text-ink-soft">
          Your plan and invoices.
        </TabsContent>
      </Tabs>
    ),
    files: src('tabs'),
    usage: `<Tabs defaultValue="account">
  <TabsList>
    <TabsTrigger value="account">Account</TabsTrigger>
    <TabsTrigger value="password">Password</TabsTrigger>
  </TabsList>
  <TabsContent value="account">…</TabsContent>
</Tabs>`,
    variants: [['default', 'the style’s tabs'], ['line', 'an underline']],
    rules: ['Two to five views.', 'Steps in order; use a stepper.', 'The indicator slides 200 ms.', 'Arrow keys move between tabs.'],
  }),
  entry({
    slug: 'textarea',
    title: 'Textarea',
    lede: 'Longer text.',
    preview: () => (
      <div className="grid w-80 gap-2">
        <Label htmlFor="ta">Note</Label>
        <Textarea id="ta" placeholder="Remind me two days before it renews." />
        <span className="t-small text-ink-soft">Only you see this.</span>
      </div>
    ),
    files: src('textarea'),
    usage: `<Textarea placeholder="Remind me two days before it renews." />`,
    variants: [['default', 'grows with its content']],
    rules: ['A real label.', 'A placeholder as the label.', 'Only the edge colour changes.', '16px or more, so phones don’t zoom.'],
  }),
  entry({
    slug: 'toggle',
    title: 'Toggle',
    lede: 'A button that stays pressed.',
    preview: () =>
      row(
        <>
          <Toggle aria-label="Bold">
            <Bold />
          </Toggle>
          <Toggle aria-label="Italic" defaultPressed>
            <Italic />
          </Toggle>
          <Toggle variant="outline" aria-label="Bold, outlined">
            <Bold />
          </Toggle>
        </>,
      ),
    files: src('toggle'),
    usage: `<Toggle aria-label="Bold">
  <Bold />
</Toggle>`,
    variants: [['default', 'plain'], ['outline', 'with the style’s edge'], ['size', 'sm, default, lg']],
    rules: ['Formatting and view options.', 'Settings; use a switch.', 'Presses like a button.', 'aria-pressed says its state.'],
  }),
  entry({
    slug: 'toggle-group',
    title: 'Toggle group',
    lede: 'A few toggles, one or many on.',
    preview: () =>
      row(
        <ToggleGroup defaultValue={['center']} aria-label="Alignment">
          <ToggleGroupItem value="left" aria-label="Left">
            <AlignLeft />
          </ToggleGroupItem>
          <ToggleGroupItem value="center" aria-label="Centre">
            <AlignCenter />
          </ToggleGroupItem>
          <ToggleGroupItem value="right" aria-label="Right">
            <AlignRight />
          </ToggleGroupItem>
        </ToggleGroup>,
      ),
    files: src('toggle-group'),
    usage: `<ToggleGroup defaultValue={['center']}>
  <ToggleGroupItem value="left"><AlignLeft /></ToggleGroupItem>
  <ToggleGroupItem value="center"><AlignCenter /></ToggleGroupItem>
</ToggleGroup>`,
    variants: [['single', 'one on'], ['multiple', 'any on'], ['outline', 'with the style’s edge']],
    rules: ['Two to five icons.', 'Text-heavy choices; use Segmented.', 'Presses like a button.', 'Arrow keys move between items.'],
  }),
  entry({
    slug: 'tooltip',
    title: 'Tooltip',
    lede: 'A name for an icon.',
    floating: true,
    preview: () => (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger render={<Button variant="outline" size="icon" aria-label="Add to library" />}>
            <Plus />
          </TooltipTrigger>
          <TooltipContent>Add to library</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    ),
    files: src('tooltip'),
    usage: `<Tooltip>
  <TooltipTrigger render={<Button variant="outline" size="icon" />}><Plus /></TooltipTrigger>
  <TooltipContent>Add to library</TooltipContent>
</Tooltip>`,
    variants: [['side', 'top, right, bottom, left']],
    rules: ['Name icon-only buttons.', 'Anything people need on a phone.', 'Waits 600 ms, then instant between tips.', 'Also shows on keyboard focus.'],
  }),
]
