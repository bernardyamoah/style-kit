import desk from '../../../styles/desk.json'
import quiet from '../../../styles/quiet.json'
import quietSerif from '../../../styles/quiet-serif.json'
import deskMd from '../../../docs/desk/DESIGN.md?raw'
import quietMd from '../../../docs/quiet/DESIGN.md?raw'
import quietSerifMd from '../../../docs/quiet-serif/DESIGN.md?raw'
import deskGlobals from '../../../css/globals/desk.css?raw'
import quietGlobals from '../../../css/globals/quiet.css?raw'
import quietSerifGlobals from '../../../css/globals/quiet-serif.css?raw'
import registryJson from '../../../registry/registry.json'
import deskPencil from '../../../pencil/desk.js?raw'
import quietPencil from '../../../pencil/quiet.js?raw'
import quietSerifPencil from '../../../pencil/quiet-serif.js?raw'
import type { StyleName } from './prefs'

// The kit's own data: tokens, DESIGN.md files and the registry. The docs read
// these directly, so a change to styles/*.json shows up here on the next build.

export type Tokens = typeof quiet & { extras: Record<string, string> }
export const TOKENS: Record<StyleName, Tokens> = { desk: desk as unknown as Tokens, quiet: quiet as unknown as Tokens, 'quiet-serif': quietSerif as unknown as Tokens }
export const DESIGN_MD: Record<StyleName, string> = { desk: deskMd, quiet: quietMd, 'quiet-serif': quietSerifMd }

/** The stylesheet `shadcn add @style-kit/<style>` writes into a project. */
export const GLOBALS_CSS: Record<StyleName, string> = {
  desk: deskGlobals,
  quiet: quietGlobals,
  'quiet-serif': quietSerifGlobals,
}
export const REGISTRY = registryJson.components

/** The Pencil SetVariables call for a style, with how to use it. */
export const pencilPrompt = (s: StyleName) =>
  `Set up this Pencil file for the ${s} style. Check get_app_state first, then pass this to Pencil's execute tool as-is (it merges, light and dark on the mode axis):\n\n${PENCIL[s].trim()}`
export const PENCIL: Record<StyleName, string> = { desk: deskPencil, quiet: quietPencil, 'quiet-serif': quietSerifPencil }

const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

/** WCAG contrast ratio of two #RRGGBB colours. */
export function contrast(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

export const darkColors = (s: StyleName) => ({ ...TOKENS[s].colors, ...TOKENS[s].dark.colors }) as Record<string, string>

// style-kit is a shadcn registry: everything installs with the shadcn CLI.
export const REGISTRY_URL = 'https://styles.bernardyamoah.com/r'
export const itemUrl = (name: string) => `${REGISTRY_URL}/${name}.json`

/** One shadcn command in each package manager, in shadcn's order. */
export const shadcn = (args: string): [string, string][] => [
  ['pnpm', `pnpm dlx shadcn@latest ${args}`],
  ['npm', `npx shadcn@latest ${args}`],
  ['yarn', `yarn dlx shadcn@latest ${args}`],
  ['bun', `bunx --bun shadcn@latest ${args}`],
]

