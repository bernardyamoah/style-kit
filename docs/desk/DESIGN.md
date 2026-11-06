# Desk

> Cream paper, thick ink outlines, chunky Nunito and six bright stickers.

Tactile and playful. Objects, not rows: every thing is a chunky paper card or sticker with a thick ink outline and a hard shadow straight down, sitting on warm cream paper. Bright sticker colours, a rounded heavy display face, and handwriting scribbled over the top. Things press down onto their shadow and land with a little bounce.

Source: subtrack/design/subtrack.pen ("A · Design System", Mood A, where this style started) and portfolio/design/portfolio.pen (desk-* variables, frames X4Etu and mtbm9). Code: subtrack/app/src/theme/tokens.ts, subtrack/site/public/styles.css, portfolio/site/src/styles/globals.css and src/lib/motion.ts.

## Rules

- Paper first: the page is warm cream (#FFF4E0),               never white.
- Objects,               not rows: every item is a card or sticker with a 2px ink edge and a hard,               unblurred ink shadow straight down.
- Headings,               numbers and buttons in Nunito 900; body in DM Sans 500; asides in Caveat.
- Primary action: a sun pill. Secondary: a solid ink pill. Press drops it onto its shadow.
- One bright colour per object from the six; the rest is ink,               cream and white.
- Corners are generous: 14 / 20 / 26,               pills for buttons and chips.
- Tilt objects a few degrees (±4°) so they look placed by hand.
- Springs and quick ease-outs; respect prefers-reduced-motion (everything placed,               nothing pressed or dropped).

## The accent

Sun yellow is the primary action (a sun pill with an ink edge and ink text). Tomato means due soon or an alert, and circles words in scribbles. Mint means saved, done or live. Grape is for insights, sky for focus. One sticker colour per object, never mixed inside one thing; everything else is ink, cream and white. Secondary buttons are solid ink with cream text.

## Signature

Hard ink shadows under every object (0 4px 0 ink) that things press down onto, and handwritten Caveat scribbles over the top.

## Colour

| Token | Value |
| --- | --- |
| `--paper` | `#FFF4E0` |
| `--surface` | `#FFFFFF` |
| `--wash` | `#FBE7C6` |
| `--ink` | `#1E1712` |
| `--ink-soft` | `#6B5E52` |
| `--ink-faint` | `#8A7B6E` |
| `--line` | `#1E1712` |
| `--accent` | `#FFD23F` |
| `--accent-text` | `#1E1712` |
| `--accent-ink` | `#1E1712` |
| `--accent-wash` | `#FFF1BF` |
| `--mark` | `#1E1712` |
| `--mark-ink` | `#FFF4E0` |
| `--live` | `#3DDC97` |
| `--danger` | `#C2381B` |

Dark mode (`data-mode="dark"`, or `"auto"` to follow the system). From subtrack's dark mode. The portfolio desk stays light on purpose (it is a sheet of paper); use dark for apps.

| Token | Dark |
| --- | --- |
| `--paper` | `#121214` |
| `--surface` | `#1C1C1F` |
| `--wash` | `#26262B` |
| `--ink` | `#F5F5F2` |
| `--ink-soft` | `#C2C2CA` |
| `--ink-faint` | `#8E8E96` |
| `--line` | `#3A3A40` |
| `--accent-wash` | `#2E2A1C` |
| `--accent-text` | `#FFD23F` |
| `--mark` | `#F5F5F2` |
| `--mark-ink` | `#121214` |
| `--danger` | `#FF8A70` |
| `--shadow-ink` | `#000000` |
| `--solid` | `#0B0B0D` |
| `--tomato-soft` | `#3A1F1F` |
| `--mint-soft` | `#15302A` |
| `--sun-1` | `#2E2A1C` |
| `--sun-2` | `#4A3F18` |
| `--sun-3` | `#7A6414` |
| `--pencil-body` | `#2E2E2E` |
| `--pencil-facet` | `#3D3D3D` |
| `--pencil-ferrule` | `#8F8F8F` |
| `--pencil-wood` | `#CDBFA6` |
| `--pencil-eraser` | `#26262B` |
| `--control-line` | `#8E8E96` |
| `--switch-off` | `#1C1C1F` |
| `--skullet-base` | `#F5F5F21F` |
| `--skullet-highlight` | `#F5F5F20F` |

Extras for this style:

| Token | Value |
| --- | --- |
| `--sun` | `#FFD23F` |
| `--tomato` | `#FF5A36` |
| `--mint` | `#3DDC97` |
| `--sky` | `#5BC0EB` |
| `--grape` | `#8B5CF6` |
| `--bubble` | `#FF9EC7` |
| `--shadow-ink` | `#1E1712` |
| `--solid` | `#1E1712` |
| `--solid-ink` | `#FFF4E0` |
| `--tomato-soft` | `#FFE1D9` |
| `--mint-soft` | `#DDF7EA` |
| `--sun-1` | `#FFF1BF` |
| `--sun-2` | `#FFE380` |
| `--sun-3` | `#FFD23F` |
| `--paper-light` | `#FFF9EE` |
| `--pencil-body` | `#1E1712` |
| `--pencil-facet` | `#3A3A3A` |
| `--pencil-ferrule` | `#D4D4D4` |
| `--pencil-wood` | `#EDE4D6` |
| `--pencil-eraser` | `#FBE7C6` |
| `--control-line` | `#1E1712` |
| `--switch-off` | `#FFFFFF` |

## Type

| Role | Family | Weights | Package |
| --- | --- | --- | --- |
| display | Nunito | 800, 900 | `@fontsource/nunito` |
| body | DM Sans | 500, 600, 700, 800 | `@fontsource-variable/dm-sans` |
| ui | Nunito (same as display) | 800, 900 | `@fontsource/nunito` |
| hand | Caveat | 600, 700 | `@fontsource/caveat` |
| mono | JetBrains Mono | 500, 600, 700 | `@fontsource/jetbrains-mono` |

| Class | Font | Size | Weight | Tracking (px) | Leading |
| --- | --- | --- | --- | --- | --- |
| `.t-display` | display | 52px | 900 | -1.5 | 1 |
| `.t-h1` | display | 34px | 900 | -0.6 | 1.05 |
| `.t-h2` | display | 26px | 900 | 0 | 1.15 |
| `.t-title` | display | 17px | 900 | 0 | 1.2 |
| `.t-body` | body | 17px | 500 | 0 | 1.45 |
| `.t-small` | body | 13px | 700 | 0 | 1.35 |
| `.t-ui` | display | 17px | 900 | 0 | 1 |
| `.t-eyebrow` | body | 12px | 800 | 1 | 1, uppercase |
| `.t-hand` | hand | 22px | 700 | 0 | 1.05 |
| `.t-mono` | mono | 13px | 500 | 0 | 1.4 |

Plain HTML can load the fonts from Google instead:
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@800;900&family=DM+Sans:wght@400..800&family=Caveat:wght@600;700&family=JetBrains+Mono:wght@500;600;700&display=swap" />
```

## Shape

- Space: item 12px, gutter 20px, section 24px, measure 560px (`--space-*`).
- Radii: sm 14px, md 20px, lg 26px, pill 999px.
- Edge: `2px solid var(--line)`. Hairline: `1.5px solid var(--line)`.
- Shadow at rest: `0 4px 0 var(--shadow-ink)`. Lifted: `0 12px 0 var(--shadow-ink)`. Sheets and dialogs: `0 18px 40px #1E171230, 0 2px 6px #1E171214`.
- Card: edge border, md radius, rest shadow. Button: onAccent border, pill radius, rest shadow.
- Press: `transform: translateY(4px)` onto `0 0 0 var(--shadow-ink)`, 120 ms down, 160 ms back.
- Focus: `outline: 3px solid #5BC0EB`, offset 3px.

## Motion

- **drop**: stiffness 420, damping 28, mass 0.9. Things landing: a light overshoot, no wobble after.
- **release**: stiffness 600, damping 32. Drag release.
- **pencil**: stiffness 220, damping 30, mass 1. The pencil sliding down the line.
- **Entrance (blur-fade)**: blur 10px → 0, opacity 0 → 1, y +8px → 0, 600 ms, ease `cubic-bezier(0.22, 1, 0.36, 1)`, 70 ms between items.
- **Durations**: press 120 ms, release 160 ms, fast 150 ms, base 200 ms, move 240 ms, surface 360 ms (`--dur-*`, `DUR`).
- **Easings**: out `cubic-bezier(0.23, 1, 0.32, 1)`, inOut `cubic-bezier(0.77, 0, 0.175, 1)`, drawer `cubic-bezier(0.32, 0.72, 0, 1)`, pop `cubic-bezier(0.34, 1.56, 0.64, 1)` (`--ease-*`, `EASE`).
- **Pen ease** (scribbles drawing in): `cubic-bezier(0.55, 0, 0.85, 0.6)`.

- Objects with weight. Things press down onto their shadow,               land with a little bounce,               and get out of the way fast.
- Press: y 0 → 4 and the shadow 4 → 0 in 120 ms; release in 160 ms,               ease out. No scale: the shadow is the travel.
- Lifting grows the hard shadow from 4px to 12px and nudges the object up; dropping snaps back.
- Scribbles draw themselves in (400–700 ms,               pen ease),               then boil at 8 fps.
- Nothing loops forever except what is genuinely live. Animate transform,               opacity and shadow only.

## Using it

Add the style with the shadcn CLI: `npx shadcn@latest add @style-kit/desk`. Components keep shadcn's APIs: `npx shadcn@latest add @style-kit/button`. `.sk-page`, `.sk-eyebrow` and the type classes above come with the style. Without shadcn, use `css/desk.css` from github.com/bernardyamoah/style-kit.

In Pencil (run `npx github:bernardyamoah/style-kit pencil desk` and pass the output to execute; colours are themed on the `mode` axis):

- `$desk-paper`: #FFF4E0 (dark #121214)
- `$desk-white`: #FFFFFF (dark #1C1C1F)
- `$desk-ink`: #1E1712 (dark #F5F5F2)
- `$desk-ink-soft`: #6B5E52 (dark #C2C2CA)
- `$desk-line`: #1E1712 (dark #3A3A40)
- `$desk-shadow`: #1E1712 (dark #000000)
- `$desk-paper-2`: #FBE7C6 (dark #26262B)
- `$desk-solid`: #1E1712 (dark #0B0B0D)
- `$desk-sun`: #FFD23F
- `$desk-tomato`: #FF5A36
- `$desk-mint`: #3DDC97
- `$desk-sky`: #5BC0EB
- `$desk-grape`: #8B5CF6
- `$desk-bubble`: #FF9EC7
- `$desk-display`: Nunito
- `$desk-body`: DM Sans
- `$desk-hand`: Caveat
- `$desk-danger`: #C2381B (dark #FF8A70)

Start a project: `npx shadcn@latest init -t vite --name my-app https://styles.bernardyamoah.com/r/desk.json`.

## Credits

Motion follows Emil Kowalski’s animation principles (github.com/emilkowalski/skills): the frequency test, ease-out for UI, his curves, press feedback, interruptible transitions and the never-ship list. The design system’s shape (components you own, styles that reshape them) follows shadcn/ui.
