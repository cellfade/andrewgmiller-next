# Portfolio quality loop

**Scope:** the draft and its protected preview. Reproduce on its exact head, keep each change small enough to review, retest the acceptance path, then verify the hosted checks on the same revision. Never use a passing automated run as a human score or merge/cutover permission.

## Pass 1: work discovery to contact

Baseline: `c30124799c9b53ff71f6bb4ead9766c2e0773387`. Independent lanes: article reading, public route parity, keyboard and motion, contact acceptance. Verification includes both desktop and mobile routes.

| Evidence on the baseline | Change | Retest |
| --- | --- | --- |
| The legacy article slice ends before CareGiver360's decision to phase AI and RingCentral's audio design pivot. Other route variants show scraped link labels and unrelated card text. | Shared editorial summaries show problem, role and decision across all six URLs. Source assets and URLs are unchanged. Readers can jump to project screens or take the labeled contact route. | Open from Home or a shared URL, find the decision, activate the jump by keyboard and reach Contact. Verify original gallery counts and no inert prototype labels. |
| Five links were visible in the published Framer articles but lost on their canonical Work pages. | Restore only directly evidenced public destinations. No unverified design prototypes or permission changes. | Assert exact URLs at phone/desktop widths and activate a link with the keyboard against an intercepted response. |
| The CareGiver360 recording and five stills had empty or generic alternatives. | Describe what each figure shows and name the opt-in recording without adding patient identifiers or outcome claims. | Check one editorial record per original asset and verify the browser exposes the descriptions and expected recording destination. |
| At 320×480, keyboard Skip to content placed the Contact H1 23px underneath the sticky header. | Set native scroll clearance on the shared main landmark. Keep motion, focus order and menu styling intact. | Use Tab and Enter on Home, Contact and Resources; verify that the main landmark gets focus and the title is not obscured. |
| The configured contact action lacked tests proving the difference between accepted and delivered or that denied requests never reach the transport. | Isolate submission orchestration around testable dependencies; keep the production adapter and messages unchanged. | Exercise accepted, filtered, validation, denied, store failure and transport failure with fixtures. Never send to a real inbox. |
| Existing browser gate was Chromium-only. | Add a separate Firefox and WebKit smoke step for dark/light preference, reduced-motion menu recovery and opening/closing case screenshots. | Track each engine independently. A missing engine or failing journey is not a pass; WebKit emulation still does not count as Safari on physical hardware. |

The [9/10 rubric](../qa/portfolio-qa.md) applies per journey, viewport and design practice. Real-reader review, physical-device and assistive-technology evidence and hosted cutover rehearsals are still separate. Pause the loop rather than generate frictionless but unsubstantiated iterations when the only next evidence requires people, hardware or access.

## Pass 2: keep keyboard focus through a live motion preference change

Baseline: `26d2a5e54a37118a8bdb0bca6f3f10e50ec7cf4d`. The hero control was removed from the rendered layout immediately when the OS switched to reduced motion, even when it held keyboard focus. The static title should take over immediately, but the focused control should remain visible and announce that animation is off. It cannot change the visitor's saved pause preference. Tab continues to Explore work; the unavailable control then disappears. The existing initial reduced-motion view remains unchanged.

The compatibility check exercises live setting changes, Space while the control is unavailable, the remembered manual pause and the next Tab target. These are browser emulations, not physical-device or assistive-technology sign-off. Review captures are temporary, not release artifacts.
