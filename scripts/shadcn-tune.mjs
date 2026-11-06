// Hand-tuning on top of scripts/import-shadcn.mjs, from the Kit+ boards in
// design/style-kit.pen. Per component:
//   slots:   { 'data-slot name': 'the whole class list' } (keeps the caller's className last)
//   replace: [[find, replace], …] on the restyled source
// A target that disappears upstream fails the import loudly.

const FOCUS = 'focus-visible:[outline:var(--focus-ring)] focus-visible:outline-offset-(--focus-offset)'

// checkbox and radio share the control tokens: size, edge, the style's "on"
const CONTROL = `peer relative flex size-(--control-size) shrink-0 items-center justify-center border-control bg-surface transition-colors outline-none after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-45 aria-invalid:border-danger data-checked:border-control-checked group-has-disabled/field:opacity-45 ${FOCUS}`

export const TUNE = {
  checkbox: {
    slots: {
      checkbox: `${CONTROL} rounded-control text-control-on-ink data-checked:bg-control-on`,
      'checkbox-indicator': 'grid place-content-center text-current transition-none [&>svg]:size-[calc(var(--control-size)-6px)]',
    },
  },
  'radio-group': {
    slots: {
      'radio-group': 'grid w-full gap-3',
      'radio-group-item': `group/radio-group-item ${CONTROL} aspect-square rounded-full data-checked:bg-radio-on-bg`,
      'radio-group-indicator': 'flex size-full items-center justify-center',
    },
    replace: [['size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-control-on-ink', 'size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-radio-dot']],
  },
  switch: {
    slots: {
      switch: `peer group/switch relative inline-flex h-(--switch-h) w-(--switch-w) shrink-0 items-center rounded-full border-switch p-(--switch-pad) transition-[background-color] duration-(--dur-fast) ease-out outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-checked:bg-control-on data-unchecked:bg-control-off aria-invalid:border-danger data-disabled:cursor-not-allowed data-disabled:opacity-45 ${FOCUS}`,
      'switch-thumb': 'pointer-events-none block size-(--switch-thumb) rounded-full bg-switch-thumb-bg border-switch-thumb shadow-switch-thumb transition-transform duration-(--dur-fast) ease-out data-checked:translate-x-(--switch-travel) data-unchecked:translate-x-0 motion-reduce:transition-none',
    },
  },
  slider: {
    slots: {
      'slider-track': 'relative grow overflow-hidden rounded-full bg-range-track border-range select-none data-horizontal:h-(--range-h) data-horizontal:w-full data-vertical:h-full data-vertical:w-(--range-h)',
      'slider-range': 'bg-range-fill select-none data-horizontal:h-full data-vertical:w-full',
      'slider-thumb': `relative block size-(--thumb-size) shrink-0 rounded-full bg-thumb-bg border-thumb shadow-thumb transition-[box-shadow] select-none after:absolute after:-inset-2 disabled:pointer-events-none disabled:opacity-45 ${FOCUS}`,
    },
    // a label on the slider reaches the thumb, where screen readers look for it
    replace: [
      ['  max = 100,\n  ...props\n}: SliderPrimitive.Root.Props) {', '  max = 100,\n  "aria-label": ariaLabel,\n  ...props\n}: SliderPrimitive.Root.Props) {'],
      ['data-slot="slider-thumb"\n            key={index}', 'data-slot="slider-thumb"\n            key={index}\n            aria-label={ariaLabel}'],
    ],
  },
  progress: {
    replace: [
      ['"relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-wash"', '"relative flex h-(--progress-h) w-full items-center overflow-x-hidden rounded-full bg-range-track border-range"'],
      ['"h-full bg-control-on transition-[color,background-color,border-color,opacity,transform,box-shadow]"', '"h-full bg-progress-fill transition-[width] duration-(--dur-move) ease-out motion-reduce:transition-none"'],
    ],
  },
  toggle: {
    replace: [
      ['gap-1 rounded-lg font-item', 'gap-1 rounded-input font-item'],
      ['hover:bg-wash hover:text-ink disabled:pointer-events-none', 'hover:bg-wash hover:text-ink active:not-disabled:press disabled:pointer-events-none'],
      ['aria-pressed:bg-wash data-[state=on]:bg-wash', 'aria-pressed:bg-toggle-on data-[state=on]:bg-toggle-on'],
      ['outline: "border-input bg-surface hover:bg-wash shadow-input"', 'outline: "border-toggle bg-surface shadow-button aria-pressed:shadow-none"'],
      ['"h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2', '"h-10 min-w-10 px-2.5 has-data-[icon=inline-end]:pr-2'],
    ],
  },
  'toggle-group': {
    slots: {
      'toggle-group': 'group/toggle-group flex w-fit flex-row items-center gap-(--gap) rounded-[calc(var(--input-radius)+4px)] bg-toggle-group-bg border-toggle-group p-1 [--gap:--spacing(1)] data-vertical:flex-col data-vertical:items-stretch',
    },
  },
  tabs: {
    replace: [
      ['"group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-ink-soft', '"group/tabs-list inline-flex w-fit items-center justify-center gap-1 rounded-tabs bg-tabs-list-bg border-tabs-list rule-tabs-list p-1 text-ink-soft'],
      ['group-data-horizontal/tabs:h-8 group-data-vertical/tabs:h-fit', 'group-data-horizontal/tabs:h-auto group-data-vertical/tabs:h-fit'],
      ['default: "bg-wash",', 'default: "",'],
      ['"relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 font-item', '"relative inline-flex flex-1 items-center justify-center gap-1.5 rounded-tabs border border-transparent px-4 py-1.5 font-segmented'],
      ['"data-active:bg-paper data-active:text-ink dark:data-active:border-input dark:data-active:text-ink shadow-input"', '"data-active:bg-tabs-active-bg data-active:text-tabs-active-fg data-active:border-tabs-active data-active:shadow-tabs-active data-active:rule-tabs-active"'],
      ['group-data-[variant=default]/tabs-list:data-active:shadow-sm ', ''],
      // inactive tabs at 4.5:1 or better on every style's tab bar
      ['whitespace-nowrap text-ink/60', 'whitespace-nowrap text-ink/75'],
      ['dark:text-ink-soft dark:hover:text-ink ', ''],
    ],
  },
  alert: {
    replace: [
      ['"group/alert relative grid w-full gap-0.5 rounded-lg border px-2.5 py-2 text-left font-item', '"group/alert relative grid w-full gap-1 rounded-panel border-alert bg-panel-bg shadow-panel px-(--panel-pad) py-3.5 text-left font-item'],
      ['default: "bg-surface text-ink",', 'default: "text-ink",'],
      ['"bg-surface text-danger *:data-[slot=alert-description]:text-danger/90 *:[svg]:text-current"', '"bg-alert-danger-bg border-alert-danger-line text-danger *:data-[slot=alert-description]:text-ink-soft *:[svg]:text-current"'],
    ],
    slots: { 'alert-title': 't-title group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3' },
  },
  accordion: {
    slots: {
      accordion: 'flex w-full flex-col gap-(--accordion-gap)',
      // desk: each item a card; quiet styles: hairline rows (the rule repeats desk's edge, so it stays whole)
      'accordion-item': 'rounded-accordion-item bg-accordion-item-bg border-accordion-item rule-accordion shadow-accordion-item px-(--accordion-pad)',
    },
  },
  avatar: {
    replace: [
      ['after:border after:border-line after:mix-blend-darken', 'after:border-avatar after:mix-blend-normal'],
      ['"flex size-full items-center justify-center rounded-full bg-wash t-small text-ink-soft', '"flex size-full items-center justify-center rounded-full bg-avatar-bg font-segmented text-avatar-fg'],
      ['"group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-paper"', '"group/avatar-group flex -space-x-1.5"'],
      ['rounded-full bg-wash t-small text-ink-soft ring-2 ring-paper', 'rounded-full bg-wash t-small text-ink-soft'],
      ['"group/avatar relative flex size-8 shrink-0', '"group/avatar relative flex size-10 shrink-0'],
      ['"relative flex size-8 shrink-0 items-center justify-center', '"relative flex size-10 shrink-0 items-center justify-center'],
    ],
  },
  kbd: {
    slots: {
      kbd: 'pointer-events-none inline-flex h-6 w-fit min-w-6 items-center justify-center gap-1 rounded-[6px] bg-kbd-bg border-kbd shadow-kbd px-1.5 font-mono text-xs text-ink-soft select-none in-data-[slot=tooltip-content]:bg-paper/20 in-data-[slot=tooltip-content]:text-paper [&_svg:not([class*=size-])]:size-3',
    },
  },
  'input-otp': {
    slots: {
      'input-otp-group': 'flex items-center gap-2 has-aria-invalid:border-danger',
      'input-otp-slot': 'relative flex h-13 w-11 items-center justify-center rounded-input border-input bg-surface shadow-input font-float-title transition-[border-color] outline-none aria-invalid:border-danger data-[active=true]:z-10 data-[active=true]:border-control-checked',
    },
  },
  'input-group': {
    replace: [
      ['"group/input-group relative flex h-8 w-full min-w-0 items-center rounded-input border-input', '"group/input-group relative flex h-11 w-full min-w-0 items-center rounded-input border-input bg-surface shadow-input'],
      ['has-[[data-slot=input-group-control]:focus-visible]:border-accent-text has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot=input-group-control]:focus-visible]:ring-accent-text/50', 'has-[[data-slot=input-group-control]:focus-visible]:[outline:var(--focus-ring)] has-[[data-slot=input-group-control]:focus-visible]:outline-offset-(--focus-offset)'],
      // the group draws the edge and the focus; the input inside draws neither
      ['"flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 disabled:bg-transparent dark:bg-transparent dark:disabled:bg-transparent focus-visible:[outline:var(--focus-ring)] focus-visible:outline-offset-(--focus-offset)"', '"flex-1 rounded-none border-0! bg-transparent shadow-none! ring-0 outline-none! disabled:bg-transparent"'],
      ['"flex-1 resize-none rounded-none border-0 bg-transparent py-2 shadow-none ring-0 disabled:bg-transparent dark:bg-transparent dark:disabled:bg-transparent focus-visible:[outline:var(--focus-ring)] focus-visible:outline-offset-(--focus-offset)"', '"flex-1 resize-none rounded-none border-0! bg-transparent py-2 shadow-none! ring-0 outline-none! disabled:bg-transparent"'],
    ],
  },
  pagination: {
    // the current page takes the style's page-active look (desk: a sun circle)
    replace: [['className={cn(className)}', 'className={cn(isActive && "bg-page-active-bg text-page-active-fg border-page-active shadow-page-active", className)}']],
  },
  dialog: {
    replace: [
      ['gap-4 rounded-float bg-float-bg p-4 font-item text-ink duration-100 outline-none sm:max-w-sm', 'gap-5 rounded-dialog bg-float-bg p-6 font-item text-ink duration-100 outline-none sm:max-w-md'],
    ],
    slots: { 'dialog-footer': 'flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end' },
  },
  'alert-dialog': {
    replace: [
      ['gap-4 rounded-float bg-float-bg p-4 text-ink', 'gap-5 rounded-dialog bg-float-bg p-6 text-ink'],
    ],
    slots: { 'alert-dialog-footer': 'flex flex-col-reverse gap-2.5 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end' },
  },
  popover: { slots: { 'popover-title': 't-title', 'popover-description': 't-small text-ink-soft' } },
  table: {
    replace: [['data-slot="table-container"\n      className="relative w-full overflow-x-auto"', 'data-slot="table-container"\n      tabIndex={0}\n      className="relative w-full overflow-x-auto focus-visible:[outline:var(--focus-ring)] focus-visible:outline-offset-(--focus-offset)"']],
    slots: {
      'table-header': '[&_tr]:rule-b bg-panel-head',
      'table-row': 'rule-b transition-colors hover:bg-wash/50 has-aria-expanded:bg-wash/50 data-[state=selected]:bg-wash [tbody>&:last-child]:border-0',
      'table-head': 'h-11 px-3 first:pl-(--panel-pad) last:pr-(--panel-pad) text-left align-middle t-eyebrow whitespace-nowrap text-ink-soft [&:has([role=checkbox])]:pr-0',
      'table-cell': 'px-3 py-3 first:pl-(--panel-pad) last:pr-(--panel-pad) align-middle font-item whitespace-nowrap [&:has([role=checkbox])]:pr-0',
    },
  },
  combobox: {
    // icon-only buttons need names
    replace: [
      ['data-slot="combobox-trigger"', 'data-slot="combobox-trigger"\n      aria-label="Show options"'],
      ['data-slot="combobox-clear"', 'data-slot="combobox-clear"\n      aria-label="Clear"'],
    ],
  },
  'native-select': { replace: [['"h-8 w-full min-w-0 appearance-none', '"h-11 w-full min-w-0 appearance-none shadow-input']] },
  select: { replace: [['data-[size=default]:h-8 data-[size=sm]:h-7', 'data-[size=default]:h-11 data-[size=sm]:h-9 shadow-input']] },
  textarea: { replace: [['min-h-16 w-full rounded-input', 'min-h-24 w-full rounded-input shadow-input'], ['px-2.5 py-2 font-input', 'px-3.5 py-[11px] font-input']] },
}
