# Homepage scene: rehearsal

**Gold copied:** `hero-demo` (a hero beside copy, with a terminal satellite), laid out as panel over product: the app sits a gutter in from the top and left and runs off the bottom, and the terminal straddles its right edge.

**What changed from the gold:**
- No cursor. It's a keyboard story: the terminal types, and the keycaps show Enter.
- The app is the real registry components, inside `Scope`s. There are three planes (page, card surface, card contents), each holding all three styles, so the contents always sit above both surfaces.
- The kit's host-reset guard skips `.sk-page` scopes (`kit/stage.css`).
- Brand artwork and BrandMark were left out of the kit.

**Filmed** with stageshow's `film.mjs`:
- 1280 wide, one full loop at 1s.
- 390 wide, the loop at 2.5s and the desk beat and seam at 200ms.
- Dark mode (`?mode=dark`).
- The reduced-motion poster.

**Lines left on purpose:**
- `handoff shift`: each piece crosses over between two styles' sizes, blurred.
- `touching`: a terminal's block caret sits in the next character cell.
- The phone's `framing` lines: the terminal is the satellite. It covers the app's title bar, so the app's top gutter reads as 106px.

**Not checked:** Safari and Firefox (the line entrances use `@starting-style`), a real phone, and the loop running for longer than two passes.
