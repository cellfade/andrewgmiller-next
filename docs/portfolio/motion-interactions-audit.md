# Motion audit: navigation, work and contact

Follow-up to [the recorded homepage audit](motion-parity.md). The purpose of this pass is to make opening navigation, inspecting work and recovering from an action feel deliberate, not to animate every component. Reference: public Framer homepage and My UI Showcase. Target: protected Next.js review preview, not production.

| Task | Framer observation | Decision |
| --- | --- | --- |
| Find a route in the menu | Pointer opens a viewport-height overlay with search. Published code uses a spring for the three-bar trigger and a 300 ms backdrop fade. The 36 px icon is unlabeled in the sampled desktop view; Escape did not dismiss it. | Keep the larger, labeled disclosure and immediate keyboard exit. Pointer movement should explain where the panel came from, with the trigger and panel moving together. The anchored panel opens in 165 ms and closes in 120 ms for pointer input. Keyboard and reduced motion are instant. No backdrop, serial entrance or new global search. |
| Find an example of design craft | The live Home card dims as a unit to 80% opacity over pointer hover. The live case keeps its headings and footer opaque on scroll. | Keep the smaller thumbnail-only scale across Home, Projects and Work. Don't fade labels, the footer or case content. Remove hover feedback from static tech-stack tiles so they don't suggest a click. |
| Inspect case-study evidence | The sampled live case presented screenshots inline. The sizable in-article images sampled did not open a dialog; adjacent Figma and prototype links were separate. | Don't claim an inspect interaction is Framer parity. Three RingCentral screenshots with hard-to-read UI labels get a labeled optional inspector. Original pixels load on demand; keyboard, touch and direct original links stay available. No entrance or autoplay. |
| Contact without a mail client | The live Home E-Mail control exposes a “Copied!” variant. | Restore that useful feedback on Contact without adding another primary hero CTA. Keep the email link and selectable text. Announce success or denial. Only the pointer success icon cross-fades (140 ms); keyboard and reduced motion stay instant. No timer hides the outcome. |
| Interpret availability | The live status dot's glow changed without interaction; exact timing was not established. | Keep the stable label and glow. Do not add an infinite pulse next to the existing typewriter. |

The live Showcase links to a retired RingCentral case URL that returns its branded 404. The migration preview maps that specific URL directly to the canonical RingCentral case; unrelated missing URLs still return 404.

## Motion rules

Use [Emil Kowalski's motion principles](https://emilkowal.ski/ui/great-animations) and the pinned repository skills for animation review, animation performance, choreography and interruption. Make any motion answer a state question. State, focus and pointer availability must not wait for a transition. Prefer small compositor-property changes, pointer-specific motion and static keyboard/reduced-motion behavior. Do not introduce broad route transitions or scroll-triggered opacity.

## Verification

Open the menu, reverse it in flight, dismiss with Escape and confirm focus returns. Test pointer, touch, keyboard, reduced motion and both themes. Follow a real project route, inspect eligible media without navigating away and return to the exact source affordance. Confirm the opt-in LED example is unchanged. Copy the contact address, check the manual fallback on permission denial and confirm a stale response cannot replace current feedback. Keep heuristic evidence separate from moderated portfolio testing.


Score each tested journey independently for affordance, timing, interruption/recovery, accessibility/input equivalence and stability. Require at least 8/10 in each lens, with focus traps, dishonest status, lost picture pixels and hidden-but-actionable states treated as blockers regardless of score. Keep human-reader testing and physical-device coverage marked pending unless performed.
