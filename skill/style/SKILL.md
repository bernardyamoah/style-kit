---
name: style
description: Start or restyle a project in one of Bernard's three portfolio styles (desk, quiet, quiet-serif). Sets up the style's Pencil variables in the project's .pen file and its code tokens (CSS variables, fonts, motion, DESIGN.md). Use when Bernard types /style <name>, or asks to start a new project "in the desk / quiet / quiet-serif style".
argument-hint: "<desk | quiet | quiet-serif> [project folder]"
---

# /style

`$KIT` is the style-kit folder this skill sits in (two levels up from this file). If it isn't there, clone https://github.com/bernardyamoah/style-kit. Everything comes from `$KIT/styles/<name>.json`; never invent values that aren't in it.

| Style | Feel |
| --- | --- |
| `desk` | Cream paper, thick ink outlines, hard shadows, Nunito 900, six sticker colours. Started in subtrack's Mood A. |
| `quiet` | Grey paper, Geist, hairlines, soft card shadows, one biro blue. Colour comes from content. |
| `quiet-serif` | The quiet rules in Newsreader on one long page, with a blue line and a pencil marking "you are here". |

Every style has a light and a dark mode (`data-mode="light" | "dark" | "auto"`).

## Steps

1. **Pick the style.** If no name was given, or it isn't one of the three, run `node "$KIT/bin/style-kit.mjs" list` and ask which one. Then read `$KIT/docs/<name>/DESIGN.md` in full: its rules are the brief for everything that follows.

2. **Design first.** Bernard's standing rule: design every screen in Pencil, show it, and write code only after his OK. So set up Pencil before code.

3. **Pencil variables.**
   - Call `get_app_state` first: `execute` writes to whichever .pen file is active. Make sure the active file is this project's file, not `portfolio.pen` or `subtrack.pen`. If it isn't, stop and ask Bernard to open the right one.
   - Read what is there: `Print(GetVariables())`. If any of the style's variable names already exist with different values, list them and ask before overwriting.
   - Run `node "$KIT/bin/style-kit.mjs" pencil <name>` and pass its output (a single `SetVariables(...)` call, merging, colours themed on the `mode` axis) to `execute` as-is.
   - Confirm with `Print(GetVariables())`. Design with `$`-references to these variables, never raw hex.
   - Pencil quirks: new frames render blank while `placeholder: true` is set; freshly inserted trees sometimes don't paint until you Copy them and delete the original; screenshots can lie, so check structure with `Get` and `ctx.bounds`.

4. **Code tokens.** Install through the shadcn CLI: style-kit is a shadcn registry. Until styles.bernardyamoah.com is live, use the built files at `$KIT/site/public/r/<item>.json` (run `npm run build` in `$KIT` first); afterwards, `https://styles.bernardyamoah.com/r/<item>.json` or `@style-kit/<item>` with the registry in `components.json`.
   - New project: `npx shadcn@latest init --base base --preset nova -t vite --name <folder> --no-monorepo -y "$KIT/site/public/r/<name>.json"` (`-t next` for Next.js).
   - Existing shadcn project: `npx shadcn@latest add "$KIT/site/public/r/<name>.json" -y`. No components.json yet: run `npx shadcn@latest init` first.
   - Components: `npx shadcn@latest add "$KIT/site/public/r/<component>.json" -y`. Use `--dry-run` or `--diff` before overwriting a file that exists (shadcn's own button, card, badge, sheet and skeleton share names with ours).
   - Dark mode is the `.dark` class. Each style also sets shadcn's variables, so official shadcn components follow it.
   - Without shadcn (the Vite + Preact starter), the older route still works:
   - New project: `node "$KIT/bin/style-kit.mjs" new <folder> --style <name> [--mode auto] [--from blank|app|portfolio] [--no-tailwind]`. Tailwind v4 is on by default and the components are written in it: every token is a class (`bg-paper`, `text-ink`, `font-display`, `rounded-card`, `shadow-card`). Keep resets in `@layer base`. It makes a Vite + Preact app (Motion, skullet, the haptics helper, Cloudflare `wrangler.jsonc`) with the tokens, fonts, `src/lib/motion.ts`, `DESIGN.md` and the template's components already in place, and installs the packages. Then `npm run build` to check it.
   - More components: `node "$KIT/bin/style-kit.mjs" add <component…> --to <folder>` copies them into `src/components/ui` and installs what they need. `list` shows what there is. The docs at `$KIT/site` (run `npm run dev` there) show each one in every style.
   - Next.js instead: add `--next` to `new` (runs create-next-app with the App Router and `src/`, then the steps below, and makes the starter screen the home page).
   - Existing project (Vite or Next.js): `node "$KIT/bin/style-kit.mjs" init --style <name> --to <folder>`. In Next.js it patches the root layout instead of `index.html`, keeps the project's Tailwind wiring, and `add` marks stateful components `'use client'`. Details: It writes `src/styles/tokens.css`, `src/styles/fonts.css`, `src/lib/motion.ts` and `DESIGN.md`; adds Tailwind (or joins the project's existing Tailwind file); adds `tailwindcss()` to `vite.config`; imports the styles in the entry before the app's own CSS; sets `data-style`, `data-mode` and `class="sk-page"` in `index.html`; and installs. If the project still has Vite's demo `index.css`, it asks before clearing it (`--yes` clears it; ask Bernard first if the file looks edited). Re-running it is safe.
   - Always pass `--style` (and `--mode`): your shell isn't a terminal, so the CLI can't ask.
   - Use the components and the variables (`--paper`, `--ink`, `--accent`, `--accent-text`, `--edge`, `--shadow-rest`, `--t-*`, `--r-*`, `--space-*`, `--dur-*`, `--ease-*`, `--spring-*`). Don't hard-code colours or fonts.
   - Toasts are Sileo, always: add the kit's `toast` component (`toast('Saved')`, `toast.error`, `toast.promise`, with `<Toaster>` once at the root). Don't use Sonner (the kit doesn't ship it) or a hand-rolled toast.
   - Motion follows Emil Kowalski's principles (the Motion section of DESIGN.md): how often something is seen decides whether it moves; ease-out for UI; transitions over keyframes; nothing animates from the keyboard; respect reduced motion.

5. **Report** which style was applied, where the files went, and anything skipped (for example Pencil variables that already existed).

## Don'ts

- Don't edit `portfolio/site`, `portfolio/desk-sync` or `subtrack` with this skill.
- Don't create or push a GitHub repo, and don't deploy, without Bernard's OK.
- Don't change a style's values in a project. Change `$KIT/styles/<name>.json`, run `npm run build` in `$KIT`, then re-run `init`.
