# style-kit

Bernard's three portfolio styles, ready to start new projects from.

| Style | Feel | From |
| --- | --- | --- |
| `desk` | Cream paper, thick ink outlines, hard shadows, Nunito 900, six sticker colours | subtrack Mood A, then the portfolio desk |
| `quiet` | Grey paper, Geist, hairlines, soft shadows, one biro blue | portfolio "Quiet desk" v1/v2 |
| `quiet-serif` | The quiet rules in Newsreader on one long page, with a blue line and a pencil | portfolio v3 |

Every style has a light and a dark mode. Desk's dark comes from subtrack; the quiet darks are new for the kit (approved 3 Nov 2026).

## Install

style-kit is a [shadcn](https://ui.shadcn.com) registry, so it installs with the shadcn CLI, the same way agents already know.

```bash
npx shadcn@latest init -t vite --name my-app https://styles.bernardyamoah.com/r/desk.json   # new project with a style (-t next for Next.js)
npx shadcn@latest add @style-kit/desk                                                      # a style, in an existing shadcn project
npx shadcn@latest add @style-kit/button @style-kit/card                                    # components
```

`@style-kit/…` needs the registry in `components.json`:

```json
{
  "registries": {
    "@style-kit": "https://styles.bernardyamoah.com/r/{name}.json"
  }
}
```

A style item brings its variables (light in `:root`, dark in `.dark`), the Tailwind theme and `@utility` classes, the base layer (`.sk-page`, `t-*`), its fonts, `lib/motion.ts` and `DESIGN.md`. It also sets shadcn's own variables (`--background`, `--primary`, `--border`, `--radius`, the sidebar…), so official shadcn components take the style too. Dark mode is the `.dark` class, as in shadcn.

The registry is built from `styles/*.json` and `registry/` by `npm run build`: `registry.json` (source) and `site/public/r/*.json`, which the docs site serves at `/r/`. Until the site is deployed, install from the built files on disk: `npx shadcn@latest add ./style-kit/site/public/r/desk.json`.

`npm test` runs shadcn's own `registry validate` and checks the built files aren't stale.

## Components

39 of them, and the kit only ships a component it actually changes.

- **8 of its own**, which shadcn has no answer for: `segmented`, `toast`, `line`, `sticker`, `scribble`, `dock`, `expanding-sidebar`, `nav-rail`.
- **8 written here** against shadcn's API: `button`, `card`, `badge`, `field`, `input`, `label`, `sheet`, `skeleton`.
- **23 of shadcn's**, restyled, where tokens alone could not carry the design: the controls (`checkbox`, `radio-group`, `switch`, `slider`, `progress`, `toggle`), the floating layers (`dialog`, `alert-dialog`, `popover`, `select`), and the rest in `registry/registry.json`.

Everything else comes from shadcn directly. A style item sets shadcn's own variables, so `npx shadcn@latest add tooltip` arrives in your style with no copy in this repo and nothing to keep in sync. When one of the kit's components needs a shadcn one, it asks for it by bare name and the shadcn CLI fetches it: `nav-rail` depends on `tooltip` that way.

To refresh the 23 restyled ones against a newer shadcn, get its sources with the shadcn CLI in a scratch project and run the importer:

```bash
npx shadcn@latest init --base base --preset nova -t vite --name shadcn-src --no-monorepo -y
cd shadcn-src && npx shadcn@latest add --all -y && cd ..
node style-kit/scripts/import-shadcn.mjs shadcn-src/src/components/ui
```

It maps shadcn's colours, borders, shadows, radii and focus rings to the style tokens, applies the hand-tuning in `scripts/shadcn-tune.mjs` (from the Kit+ boards in `design/style-kit.pen`), records dependencies in `registry/registry.json`, and never touches our own components. It refreshes only what the kit already ships; name a component explicitly to bring a new one in on purpose. A tune target that disappeared upstream fails loudly. Then `npm run build && npm test`.

## The style-kit command

For the rest: a Vite + Preact starter for Cloudflare, the Pencil variables and DESIGN.md. Run it from GitHub with `npx github:bernardyamoah/style-kit <command>`, or `npm link` in a clone.

```bash
style-kit new my-app --style quiet-serif   # Vite + Preact starter (asks for what you leave out; --next for Next.js)
style-kit pencil quiet                     # SetVariables(...) for Pencil
style-kit design desk                      # the DESIGN.md
style-kit globals desk                     # the globals.css, as shadcn would write it
style-kit list                             # styles and components
```

`style-kit init` and `add` still work for projects without shadcn.

In Claude Code, `/style <name>` does both halves: it sets up the Pencil variables in the project's .pen file, then the code tokens (see `skill/style/SKILL.md`).

## Tailwind

On by default, like shadcn/ui. The components are written in Tailwind classes built on the kit's tokens: `bg-paper`, `text-ink`, `bg-accent`, `text-accent-text`, `font-display`, `rounded-button`, `shadow-card`, `border-edge`, `p-gutter`, `max-w-measure`, `ease-drawer`. They read the live variables, so they follow `data-style` and `data-mode`, and `dark:` follows `data-mode`. A few components keep a small CSS file for motion and state (sheet, toast, sticker, scribble, segmented, line).

```tsx
<div className="bg-accent-wash text-ink font-display rounded-card p-gutter shadow-card">Hi</div>
```

Without Tailwind: `style-kit new my-app --no-tailwind` (or `init --no-tailwind`) ships the components' classes precompiled (`css/components.css`), so nothing changes visually. `css/styles.css` has everything, compiled, for plain HTML.

Keep your own resets in `@layer base`. Tailwind v4 puts utilities in a layer, so an unlayered `button { background: none }` would beat them.

## The docs site

`site/` is the design system's website (Vite + Preact, Cloudflare Worker static assets): home, Get started, Foundations, every component, the three style pages, Create, and ⌘K search. It renders the real components from `registry/` and reads `styles/*.json`, so it can't drift from the kit. `?style=desk&mode=dark` on any URL shares a preview.

```bash
cd style-kit/site && npm install && npm run dev   # http://localhost:4321
```

Not deployed. `wrangler.jsonc` has the route for styles.bernardyamoah.com commented out until Bernard says go.

## What's here

- `styles/<name>.json`: the source of truth. Colours (light and dark), fonts and weights, type scale, space, radii, borders, shadows, component variables, focus, motion (springs, durations, easings, entrance), the accent rule, plain-word rules, and the Pencil variable names.
- `registry/ui/`: the components, as React-API TSX in Tailwind classes (plus a small CSS file where motion or state needs one). The classes read only the kit's variables, so one component looks right in every style, and nesting one style inside another works (the docs site does it everywhere). `registry/registry.json` lists them.
- `lib/base.css`: the page, type roles and focus ring every project gets.
- `css/tailwind.css`: the Tailwind theme (tokens as utilities). `css/components.css`: the components' classes, compiled. `css/styles.css`: every style, base and every component, compiled, for apps without Tailwind; `css/kit.css` is the same minus the compiled classes. `css/<name>.css` is one style with everything; `css/tokens/<name>.css` is tokens and base only. `css/fonts/` has Fontsource and Google Fonts imports.
- `docs/<name>/DESIGN.md`, `pencil/<name>.js`, `motion/<name>.ts`, `css/globals/<name>.css`: generated per style. The last is the stylesheet `shadcn add` writes into a project, readable without installing anything; each style page shows it under globals.css.
- `starter/`: the app `new` copies (`template/`) and its three pages (`pages/blank|app|portfolio.tsx`).
- `skill/style/SKILL.md`: the `/style` skill.
- `design/style-kit.pen`: the approved design, with a Pencil kit per style. Exports in `design/preview/`, the built site in `design/preview/built/`.

## The variables

Every style fills the same names, so components don't care which style is on:

- colour: `--paper --surface --wash --ink --ink-soft --ink-faint --line --accent --accent-text --accent-ink --accent-wash --mark --mark-ink --live`
- type: `--f-display --f-body --f-ui --f-hand --f-mono`, and `--t-<role>` (a `font` shorthand) with `--t-<role>-track` and `--t-<role>-case` for display, h1, h2, title, body, small, ui, eyebrow, hand, mono
- shape: `--space-*`, `--r-sm --r-md --r-lg --r-pill`, `--edge --hairline`, `--shadow-rest --shadow-lift --shadow-pressed --shadow-sheet`, `--card-*`, `--button-*`, `--focus-ring --focus-offset`
- motion: `--dur-*`, `--ease-*`, `--dur-enter`, `--ease-pen`
- skullet: `--skullet-base --skullet-highlight --skullet-radius`

Plus component variables (`--toast-*`, `--segmented-*`, `--badge-*`, `--input-*`, `--scribble*` and so on), springs as CSS `linear()` easings (`--spring-drop`, `--spring-drop-dur`), and extras per style (desk's `--sun --tomato --mint --sky --grape --bubble`, quiet-serif's `--pencil-*`). Base classes: `.sk-page .sk-eyebrow .sk-soft .sk-link .sk-rule` and `.t-<role>`.

## Change a style

Edit `styles/<name>.json`, then:

```bash
npm run build   # regenerates css/, docs/, pencil/, motion/
npm test        # the variable contract, AA contrast in light and dark, Emil's never-ship list over the component CSS,
                # no dark-mode leaks between nested styles, and every style x template that `new` makes
```

Known: quiet's soft grey text (`#737373` on `#F7F7F7`) is 4.43:1, just under AA. It is the value from the design, so the test reports it rather than failing; `#707070` would reach 4.6.

## Credits

Ideas:
- **Emil Kowalski** (github.com/emilkowalski/skills): the motion rules: the frequency test, ease-out for UI, the curves (`0.23, 1, 0.32, 1`, `0.77, 0, 0.175, 1`, `0.32, 0.72, 0, 1`), press feedback, transitions over keyframes, the never-ship list. The sheet's curve and flick follow his Vaul.
- **shadcn/ui** (github.com/shadcn-ui/ui, MIT, © 2023 shadcn): the model, the CLI and registry format the kit installs through, the APIs of every component, and the source of the 23 the kit restyles. Those files (`registry/ui/*`, marked at the top) are shadcn's code restyled by `scripts/import-shadcn.mjs`; shadcn's licence is in `registry/ui/LICENSE-shadcn.md`. The state variants in our Tailwind theme come from shadcn's `tailwind.css`. Everything the kit does not change you install from shadcn itself.

Code the kit and its projects use (all permissive licences; their notices ship in each package):

| Package | By | Licence | Used for |
| --- | --- | --- | --- |
| skullet | Lochie Axon | MIT | skeleton states |
| web-haptics | Lochie Axon | MIT | taps on phones (starter) |
| motion | Matt Perry | MIT | springs and entrances (starter) |
| preact | Jason Miller and contributors | MIT | the UI runtime |
| vite, @vitejs/plugin-react | Evan You and contributors | MIT | builds |
| Base UI (@base-ui/react) | MUI and contributors | MIT | the primitives under shadcn's components |
| lucide-react | Lucide contributors | ISC | icons in the components and docs |
| sileo | hiaaryan | MIT | toast, the default |
| input-otp | Guilherme Rodz | MIT | input-otp |
| tw-animate-css | Luca Bockmann | MIT | enter and exit animations |
| cn, class-variance-authority | shadcn; Joe Bell | MIT; Apache-2.0 | class merging and variants |
| axe-core | Deque Systems | MPL-2.0 | accessibility checks (dev only) |
| puppeteer-core | Google | Apache-2.0 | browser checks (dev only) |

Fonts, through Fontsource, all under the SIL Open Font License 1.1: Nunito (Vernon Adams), DM Sans (Colophon Foundry), Caveat (Impallari Type), JetBrains Mono (JetBrains), Geist (Vercel), Newsreader (Production Type).

## Licence

MIT, © 2026 Bernard Yaw Amoah Yamoah (`LICENSE`). The files from shadcn/ui keep their own MIT notice (`registry/ui/LICENSE-shadcn.md`).
