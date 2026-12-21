# Homepage motion parity

## What the live recording changed

Two dark-scheme captures of the public Framer homepage (Chromium, 1280×800 and 390×844) recorded first paint and at least one complete word cycle. Video is review evidence, not a frame-rate benchmark. Public Framer module settings corroborated the measured behavior.

| Surface | Framer evidence | Review candidate | Intent |
| --- | --- | --- | --- |
| Headline | `software. → apps. → websites.`; glyph-by-glyph typing/erasing and an upright caret. Median typing step near 150 ms, complete words typically held around 2.3–2.4 s in capture, with faster deletion. | Same order, cadence and finish punctuation. First word already legible on first paint; retain a two-line title on desktop. Pause/resume, suspended updates when offscreen or hidden, stable accessible heading and reduced-motion fallback. | Preserve the recognizable idea, not its cold-start delay or missing terms in the accessibility tree. |
| Hero previews | Three linked cards; left, top and right directional arrival. Public module specifies large initial travel and ~1.4 s tween. | Original three destinations and directions. Shorter offsets, quick stagger and lighter mobile arrival. Focus cancels decorative entry. | Make the preview artwork feel connected to the portfolio without delaying access to work. |
| Project card hover | Entire card dims to 80%. | Thumbnail-only 1.015× scale, 180 ms; label contrast is unchanged. Apply consistently to Home, legacy Projects and canonical Work. Fine pointer only; no reduced-motion movement. | Feedback shouldn't make project names harder to read. |
| Menu, case reading and footer | Live menu uses an overlay with Search. Escape did not close the sampled Framer overlay. Sampled case/footer remained opaque before and after scroll. | Preserve the existing accessible disclosure, instant keyboard feedback, focus recovery and static document content. | Not a pixel-identical menu. Do not add blanket scroll reveals or recreate the keyboard regression. Search parity is a separate functional decision. |

## What informed the changes

- [Emil Kowalski, Great Animations](https://emilkowal.ski/ui/great-animations) and the pinned repository review, choreography, interruption and performance skills: keep frequent interaction quick, use transform/opacity for display motion and shorten the decorative entrance without flattening it.
- [Rauno, Novelty](https://rauno.me/craft/novelty): the documented Paco first-visit entrance is a precedent for concentrating motion in a distinct moment, not replaying a flourish on every navigation.
- [Jonnie Hallman's portfolio](https://destroytoday.com/): expose project work and individual contribution without making visitors wait for an effect.
- [Mobbin: animation websites](https://mobbin.com/explore/sites/styles/animation-websites) and [Mobbin's animation feature](https://mobbin.com/changelog/2025-11-12-introducing-animations): useful pattern inventory. Public access exposed examples including Linear and the (Not Boring) Weather flow but not playable reference clips. No timing values are attributed to Mobbin.
- [W3C, Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html): visual auto-updates can be paused. The meaningful heading is available immediately and never announced character by character.

## QA gate

Verify first paint with/without scripting, all three words, contact and project routes, mid-delete pause and resume, offscreen/hidden suspension, keyboard focus/recovery, desktop pointer reversal, touch and both schemes. Verify no moving or clipped headings at 320 px. Test preference changes during playback.

Track parity, hierarchy/readability, interruption/recovery, accessibility and performance separately. Do not pass below 9/10 on any assessed dimension or with a critical regression. Automated Chromium checks and internal task walkthroughs do not replace moderated sessions with real portfolio readers; do not mark the existing concept adoption or production cutover gates passed.

## Published typography handoff

The source reference is the public Framer homepage, verified in the December 20, 2026 UTC handoff. The intro, fixed phrase and animated word share 40px type / 48px leading through 809 CSS px and 48px / 56px from 810 CSS px at default browser text size. Use the shared `port-hero-title` role with `port-page-title`; no generated Framer selectors or forced overrides are required. At 320px, allow the intact word to wrap away from the fixed phrase instead of clipping or shrinking.

`scripts/check-hero-typography.mjs` checks inherited glyph and fallback styles, word fit and reflow at 320, 390, 809, 810, 1024, 1170, 1171 and 1440 CSS px in Chromium, Firefox and WebKit with normal motion and the no-script fallback. It also checks the hydrated reduced-motion view at 320, 809 and 810 CSS px. Each sample uses a fresh browser context. The existing hero motion check separately exercises the full cycle and pause/resume. Running either test against a local production build or a PR environment establishes draft behavior only. A Vercel preview deployment and the canonical live site are distinct targets; record the exact URL and commit when verifying a deployment. The Framer production check in the handoff does not verify any React deployment.

The typography check waits for the actual primary font with bounded, synchronous browser reads. In Firefox with page scripts disabled, awaiting an in-page font promise can stall Playwright even though the font is loaded. CI runs Firefox and WebKit independently so a stuck engine cannot hide the other result.
