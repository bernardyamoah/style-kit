# Quiet

> Grey paper, near-black Geist, hairlines and one biro blue.

The same desk, tidied and turned down. Grey paper, white cards on hairlines with a soft lift, Geist for everything, and a single biro-blue pen for the things that matter. Colour comes only from content: photos, app icons, album art.

Source: portfolio/design/portfolio.pen: quiet-* variables, frames Z3QHj (v1) and BzD7i (v2). Code: none yet; motion follows portfolio/site/src/lib/motion.ts.

## Rules

- Grey paper (#F7F7F7); white cards with a 1px #E5E5E5 hairline and a soft two-layer shadow.
- Geist for everything: 500 for headings and labels,           400 for running text. No bold.
- One blue (#2A2AF5). If something is blue,           it is clickable or it is the pen.
- Colour comes only from content. The UI itself is ink,           grey and white.
- Tight tracking on big type (-1.5 at 52px),           none on body.
- Pills for actions and chips; 16px corners for cards.
- Handwritten notes in Caveat,           in grey (pencil) or blue (pen),           never both on one note.
- No tilts beyond 2°. Quiet means things sit straight.

## The accent

One accent, biro blue #2A2AF5, used like a pen: the primary action, links, the scribbles and one live highlight. Everything else is ink, grey and white. Any other colour comes from content (photos, app icons, album art), never from the UI.

## Signature

Biro-blue handwriting (Caveat) and circles over a grey, very calm page: the only ink that isn't black.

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
| `--pencil` | `#737373` |
| `--biro` | `#5555FF` |
| `--solid` | `#EDEDED` |
| `--solid-ink` | `#121212` |
| `--pencil-body` | `#2E2E2E` |
| `--pencil-facet` | `#3D3D3D` |
| `--pencil-ferrule` | `#8F8F8F` |
| `--pencil-wood` | `#CDBFA6` |
| `--pencil-eraser` | `#242424` |
| `--control-line` | `#A3A3A3` |
| `--switch-off` | `#3F3F3F` |
| `--shadow-rest` | `0 1px 2px #00000080, 0 10px 24px -6px #00000066` |
| `--shadow-lift` | `0 2px 4px #00000080, 0 18px 36px -8px #00000099` |
| `--shadow-pressed` | `0 1px 2px #00000080, 0 10px 24px -6px #00000066` |
| `--shadow-sheet` | `0 18px 40px #00000099, 0 2px 6px #00000066` |
| `--skullet-base` | `#EDEDED1F` |
| `--skullet-highlight` | `#EDEDED0F` |

Extras for this style:

| Token | Value |
| --- | --- |
| `--pencil` | `#8F8F8F` |
| `--biro` | `#2A2AF5` |
| `--solid` | `#1F1F1F` |
| `--solid-ink` | `#F7F7F7` |
| `--pencil-body` | `#1F1F1F` |
| `--pencil-facet` | `#3A3A3A` |
| `--pencil-ferrule` | `#D4D4D4` |
| `--pencil-wood` | `#EDE4D6` |
| `--pencil-eraser` | `#EFEFEF` |
| `--control-line` | `#6C6C6C` |
| `--switch-off` | `#D4D4D4` |

## Type

| Role | Family | Weights | Package |
| --- | --- | --- | --- |
| display | Geist | 400, 500 | `@fontsource-variable/geist` |
| body | Geist (same as display) | 400, 500 | `@fontsource-variable/geist` |
| ui | Geist (same as display) | 400, 500 | `@fontsource-variable/geist` |
| hand | Caveat | 500 | `@fontsource/caveat` |
| mono | JetBrains Mono | 400 | `@fontsource/jetbrains-mono` |

| Class | Font | Size | Weight | Tracking (px) | Leading |
| --- | --- | --- | --- | --- | --- |
| `.t-display` | display | 52px | 500 | -1.5 | 1 |
| `.t-h1` | display | 34px | 500 | -0.8 | 1.1 |
| `.t-h2` | display | 26px | 500 | -0.3 | 1.15 |
| `.t-title` | display | 17px | 500 | 0 | 1.3 |
| `.t-body` | body | 17px | 400 | 0 | 1.45 |
| `.t-small` | body | 13px | 500 | 0 | 1.35 |
| `.t-ui` | display | 15px | 500 | 0 | 1 |
| `.t-eyebrow` | body | 12px | 500 | 1 | 1, uppercase |
| `.t-hand` | hand | 22px | 500 | 0 | 1.05 |
| `.t-mono` | mono | 13px | 400 | 0 | 1.4 |

Plain HTML can load the fonts from Google instead:
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500&family=Caveat:wght@500&family=JetBrains+Mono:wght@400&display=swap" />
```

## Shape

- Space: item 12px, gutter 24px, section 56px, measure 640px (`--space-*`).
- Radii: sm 6px, md 10px, lg 16px, pill 999px.
- Edge: `1px solid var(--line)`. Hairline: `1px solid var(--line)`.
- Shadow at rest: `0 1px 2px #0000000D, 0 10px 24px -6px #0000000A`. Lifted: `0 2px 4px #00000010, 0 18px 36px -8px #00000014`. Sheets and dialogs: `0 18px 40px #0000001A, 0 2px 6px #0000000D`.
- Card: hairline border, lg radius, rest shadow. Button: none border, pill radius, none shadow.
- Press: `transform: scale(0.97)` onto `0 1px 2px #0000000D, 0 10px 24px -6px #0000000A`, 120 ms down, 160 ms back.
- Focus: `outline: 2px solid var(--accent)`, offset 3px.

## Motion

- **drop**: stiffness 380, damping 34, mass 0.9. Things settling: almost no overshoot.
- **release**: stiffness 600, damping 40. Drag release.
- **pencil**: stiffness 220, damping 30, mass 1. The pencil sliding down the line.
- **Entrance (blur-fade)**: blur 6px → 0, opacity 0 → 1, y +6px → 0, 500 ms, ease `cubic-bezier(0.22, 1, 0.36, 1)`, 60 ms between items.
- **Durations**: press 120 ms, release 160 ms, fast 150 ms, base 200 ms, move 240 ms, surface 360 ms (`--dur-*`, `DUR`).
- **Easings**: out `cubic-bezier(0.23, 1, 0.32, 1)`, inOut `cubic-bezier(0.77, 0, 0.175, 1)`, drawer `cubic-bezier(0.32, 0.72, 0, 1)` (`--ease-*`, `EASE`).
- **Pen ease** (scribbles drawing in): `cubic-bezier(0.55, 0, 0.85, 0.6)`.

- The desk's motion,           turned down: same blur-fade entrance,           softer blur,           springs that settle without bouncing.
- Press: scale 0.97 in 120 ms,       back in 160 ms,       ease-out (Emil Kowalski’s press).
- Lifting deepens the soft shadow; nothing grows a hard shadow.
- The biro scribbles still draw themselves in,           but there is no boil.
- Animate transform,           opacity and shadow only.

## Using it

Add the style with the shadcn CLI: `npx shadcn@latest add @style-kit/quiet`. Components keep shadcn's APIs: `npx shadcn@latest add @style-kit/button`. `.sk-page`, `.sk-eyebrow` and the type classes above come with the style. Without shadcn, use `css/quiet.css` from github.com/bernardyamoah/style-kit.

In Pencil (run `npx github:bernardyamoah/style-kit pencil quiet` and pass the output to execute; colours are themed on the `mode` axis):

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
- `$quiet-danger`: #C81E1E (dark #F87171)

Start a project: `npx shadcn@latest init -t vite --name my-app https://styles.bernardyamoah.com/r/quiet.json`.

## Credits

Motion follows Emil Kowalski’s animation principles (github.com/emilkowalski/skills): the frequency test, ease-out for UI, his curves, press feedback, interruptible transitions and the never-ship list. The design system’s shape (components you own, styles that reshape them) follows shadcn/ui.
