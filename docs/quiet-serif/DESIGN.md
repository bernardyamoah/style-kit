# Quiet serif

> The quiet rules in Newsreader, on one long page, held together by a blue line and a pencil.

A letter more than a desk. One long page of regular-weight Newsreader on grey paper, rows divided by hairlines, no cards and no shadows. A biro-blue line runs down the margin: inked solid up to where you are, dashed for what is still to read, with a pencil marking 'you are here'.

Source: portfolio/design/portfolio.pen: quiet-* variables plus quiet-serif, frames uNpmP (desktop) and cQVwi (phone). Code: none yet; motion follows portfolio/site/src/lib/motion.ts.

## Rules

- One page,           one column of reading width (~470px text,           980px content),           grey paper.
- Newsreader at regular weight (400) for everything you read. Never bold; size and tracking carry the hierarchy.
- Eyebrows,           dates and counts in JetBrains Mono 11px,           uppercase,           tracked 1.2.
- Rows divided by 1px hairlines. No cards,           no shadows; media gets a 14px corner and a hairline.
- Blue (#2A2AF5) only for the line,           stops,           links and the single primary button.
- The primary button is the one Geist element: a blue pill,           Geist 500.
- Handwriting (Caveat) only beside the pencil,           a few words at most.
- Newest first. The line reads top to bottom,           the pencil marks where you are.

## The accent

The quiet rule, stricter: biro blue is the line, the stops, links and the one 'Say hi' button. No blue fills anywhere else, no second colour. Screenshots and photos bring the colour.

## Signature

The blue line: a 2px biro line down the left margin, solid up to where you are, dashed after, with numbered 26px stops and a drawn pencil marking 'you are here'.

## The blue line

- Inked part: 2px solid, `--accent`, round caps. Still to go: 1.6px dashed (6 on, 6 off).
- Stops: 26px circles, 1.5px ring, mono 11. Passed: filled biro, white number. Ahead: paper fill, biro ring and number.
- Pencil: 170 × 22px, pointing down the line, with "you are here →" in hand 15 beside it. Colours: body `--pencil-body`, facets `--pencil-facet`, ferrule `--pencil-ferrule`, wood `--pencil-wood`, eraser `--pencil-eraser`.
- In code: `.sk-line` with `--progress` (0–1) and `.sk-stop` / `.sk-stop[data-passed]`.

## Colour

| Token | Value |
| --- | --- |
| `--paper` | `#F7F7F7` |
| `--surface` | `#FFFFFF` |
| `--wash` | `#EFEFEF` |
| `--ink` | `#1F1F1F` |
| `--ink-soft` | `#6C6C6C` |
| `--ink-faint` | `#8F8F8F` |
| `--line` | `#E5E5E5` |
| `--accent` | `#2A2AF5` |
| `--accent-text` | `#2A2AF5` |
| `--accent-ink` | `#FFFFFF` |
| `--accent-wash` | `#ECEBFF` |
| `--mark` | `#2A2AF5` |
| `--mark-ink` | `#FFFFFF` |
| `--live` | `#22C55E` |
| `--danger` | `#C81E1E` |

Dark mode (`data-mode="dark"`, or `"auto"` to follow the system). New for the style kit, approved by Bernard on 3 Nov 2026: neutral near-black paper; the biro lifted to #5555FF for the button (white label 5.1:1), #8585FF for links and #7878FF for the line and stops, so text on dark still passes AA.

| Token | Dark |
| --- | --- |
| `--paper` | `#121212` |
| `--surface` | `#1B1B1B` |
| `--wash` | `#242424` |
| `--ink` | `#EDEDED` |
| `--ink-soft` | `#A3A3A3` |
| `--ink-faint` | `#737373` |
| `--line` | `#2A2A2A` |
| `--accent` | `#5555FF` |
| `--accent-text` | `#8585FF` |
| `--accent-wash` | `#1D1D3D` |
| `--live` | `#4ADE80` |
| `--mark` | `#7878FF` |
| `--mark-ink` | `#0E0E2A` |
| `--danger` | `#F87171` |
| `--biro` | `#5555FF` |
| `--pencil-body` | `#2E2E2E` |
| `--pencil-facet` | `#3D3D3D` |
| `--pencil-ferrule` | `#8F8F8F` |
| `--pencil-wood` | `#CDBFA6` |
| `--pencil-eraser` | `#2A2A2A` |
| `--solid` | `#EDEDED` |
| `--solid-ink` | `#121212` |
| `--control-line` | `#A3A3A3` |
| `--switch-off` | `#6B6B6B` |
| `--shadow-sheet` | `0 18px 40px #00000099, 0 2px 6px #00000066` |
| `--skullet-base` | `#EDEDED1F` |
| `--skullet-highlight` | `#EDEDED0F` |

Extras for this style:

| Token | Value |
| --- | --- |
| `--biro` | `#2A2AF5` |
| `--pencil-body` | `#1F1F1F` |
| `--pencil-facet` | `#3A3A3A` |
| `--pencil-ferrule` | `#D4D4D4` |
| `--pencil-wood` | `#EDE4D6` |
| `--pencil-eraser` | `#EFEFEF` |
| `--solid` | `#1F1F1F` |
| `--solid-ink` | `#F7F7F7` |
| `--control-line` | `#6C6C6C` |
| `--switch-off` | `#D4D4D4` |

## Type

| Role | Family | Weights | Package |
| --- | --- | --- | --- |
| display | Newsreader | 400 | `@fontsource-variable/newsreader` |
| body | Newsreader (same as display) | 400 | `@fontsource-variable/newsreader` |
| ui | Geist | 500 | `@fontsource-variable/geist` |
| hand | Caveat | 500 | `@fontsource/caveat` |
| mono | JetBrains Mono | 400 | `@fontsource/jetbrains-mono` |

| Class | Font | Size | Weight | Tracking (px) | Leading |
| --- | --- | --- | --- | --- | --- |
| `.t-display` | display | 44px | 400 | -1 | 1.05 |
| `.t-h1` | display | 34px | 400 | -0.6 | 1.05 |
| `.t-h2` | display | 24px | 400 | -0.3 | 1.35 |
| `.t-title` | display | 22px | 400 | -0.3 | 1.25 |
| `.t-body` | body | 18px | 400 | 0 | 1.55 |
| `.t-small` | body | 16px | 400 | 0 | 1.5 |
| `.t-ui` | ui | 16px | 500 | 0 | 1 |
| `.t-eyebrow` | mono | 11px | 400 | 1.2 | 1, uppercase |
| `.t-hand` | hand | 18px | 500 | 0 | 1 |
| `.t-mono` | mono | 12px | 400 | 0.2 | 1.4 |

Plain HTML can load the fonts from Google instead:
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400&family=Caveat:wght@500&family=JetBrains+Mono:wght@400&family=Geist:wght@500&display=swap" />
```

## Shape

- Space: item 14px, gutter 24px, section 44px, measure 470px (`--space-*`).
- Radii: sm 4px, md 14px, lg 18px, pill 999px.
- Edge: `1px solid var(--line)`. Hairline: `1px solid var(--line)`.
- Shadow at rest: `none`. Lifted: `none`. Sheets and dialogs: `0 18px 40px #0000001A, 0 2px 6px #0000000D`.
- Card: hairline border, md radius, rest shadow. Button: none border, pill radius, none shadow.
- Press: `transform: scale(0.97)` onto `none`, 120 ms down, 160 ms back.
- Focus: `outline: 2px solid var(--accent)`, offset 3px.

## Motion

- **drop**: stiffness 380, damping 34, mass 0.9. Things settling: almost no overshoot.
- **release**: stiffness 600, damping 40. Drag release.
- **pencil**: stiffness 220, damping 30, mass 1. The pencil sliding down the line to the section in view.
- **Entrance (blur-fade)**: blur 6px → 0, opacity 0 → 1, y +6px → 0, 500 ms, ease `cubic-bezier(0.22, 1, 0.36, 1)`, 60 ms between items.
- **Durations**: press 120 ms, release 160 ms, fast 150 ms, base 200 ms, move 240 ms, surface 360 ms (`--dur-*`, `DUR`).
- **Easings**: out `cubic-bezier(0.23, 1, 0.32, 1)`, inOut `cubic-bezier(0.77, 0, 0.175, 1)`, drawer `cubic-bezier(0.32, 0.72, 0, 1)` (`--ease-*`, `EASE`).
- **Pen ease** (scribbles drawing in): `cubic-bezier(0.55, 0, 0.85, 0.6)`.

- Scrolling inks the line: the solid part follows the reader,           the dashes ahead stay faint.
- The pencil slides to the stop in view on a slow spring; stops fill blue as they are passed.
- Sections blur-fade in once,           no stagger inside a paragraph.
- Reduced motion: the line is drawn to the current stop,           the pencil sits there,           nothing slides.

## Using it

Add the style with the shadcn CLI: `npx shadcn@latest add @style-kit/quiet-serif`. Components keep shadcn's APIs: `npx shadcn@latest add @style-kit/button`. `.sk-page`, `.sk-eyebrow` and the type classes above come with the style. Without shadcn, use `css/quiet-serif.css` from github.com/bernardyamoah/style-kit.

In Pencil (run `npx github:bernardyamoah/style-kit pencil quiet-serif` and pass the output to execute; colours are themed on the `mode` axis):

- `$quiet-paper`: #F7F7F7 (dark #121212)
- `$quiet-card`: #FFFFFF (dark #1B1B1B)
- `$quiet-ink`: #1F1F1F (dark #EDEDED)
- `$quiet-ink-soft`: #6C6C6C (dark #A3A3A3)
- `$quiet-line`: #E5E5E5 (dark #2A2A2A)
- `$quiet-wash`: #EFEFEF (dark #242424)
- `$quiet-biro`: #2A2AF5 (dark #5555FF)
- `$quiet-biro-wash`: #ECEBFF (dark #1D1D3D)
- `$quiet-biro-text`: #2A2AF5 (dark #8585FF)
- `$quiet-mark`: #2A2AF5 (dark #7878FF)
- `$quiet-mark-ink`: #FFFFFF (dark #0E0E2A)
- `$quiet-live`: #22C55E (dark #4ADE80)
- `$quiet-pencil`: #8F8F8F (dark #737373)
- `$quiet-sans`: Geist
- `$quiet-hand`: Caveat
- `$quiet-serif`: Newsreader
- `$quiet-danger`: #C81E1E (dark #F87171)

Start a project: `npx shadcn@latest init -t vite --name my-app https://styles.bernardyamoah.com/r/quiet-serif.json`.

## Credits

Motion follows Emil Kowalski’s animation principles (github.com/emilkowalski/skills): the frequency test, ease-out for UI, his curves, press feedback, interruptible transitions and the never-ship list. The design system’s shape (components you own, styles that reshape them) follows shadcn/ui.
