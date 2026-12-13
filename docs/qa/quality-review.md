# Portfolio design and release review

The starting point for this pass was draft PR 5 at `1868aab`. Design critique, browser acceptance and defensive source review were independent. The review does not certify a release or replace a participant study.

| Observation | Principle | Response |
| --- | --- | --- |
| Home and inner routes used two headers. The mobile menu opened by keyboard but Escape did not close it or return focus. | Consistency, user control and keyboard recovery | Shared the header and route labels, added Escape/focus return, current page indication and a skip link. |
| Above the fold, two separate hero actions both took visitors to contact/email. The landing headline constantly changed. | Choice clarity, hierarchy and cognitive load | Keep the headline still. Give visitors one clear way to explore the work and a secondary contact route. Do not feature the experimental recruiter concept without participant evidence. |
| Home used tiny card labels, and inherited secondary text fell below the normal-text contrast target in light mode. | Legibility and visual consistency | Share typographic roles and theme tokens across public screens. Test computed colors and native fields in light and dark. |
| Static pill-shaped labels looked interactive but did not go anywhere. The RingCentral case buried role and decision in prose. | Signifiers, recognition rather than recall | Remove the fake controls. Add a reading structure and a short sourced case summary, without adding unverified results or metrics. |
| The below-fold looping LED image accounted for about 2.08 MB of a 2.58 MB cold mobile image transfer on baseline Chromium. | Performance and motion choice | Use a 37 KB WebP still and preserve original motion behind an explicitly labeled link. Avoid eager below-fold loads and preload decoration only when measurements justify it. |
| Public CMS queries used the same database credentials as the editor. | Least privilege | Use a dedicated public role restricted to the published view, distinct scoped runtime credentials, separately keyed contact limits and verified hosted PostgreSQL TLS. Same-process role separation is not physical isolation. |

## Retest and remaining gates

- Run `qa:test`, `qa:smoke`, `qa:reflow` and `qa:experience` against the exact built candidate. Reviews and synthetic browser journeys are not participant research or field performance measurements.
- Use the owner's private prototype and moderator guide to evaluate whether intended readers can find evidence, explain the role and decision, and locate contact. Do not publish the alternate concept or start recruitment without authorization.
- Verify the [hosted acceptance checklist](../cms/hosted-acceptance.md), real test inbox receipt, redirect history, assistive technology and rollback before cutover.
- Use rubric 2.0.0 for the actual decision: each journey, every scored lens and each design practice must independently meet 9/10 on desktop and mobile. Record unverified items as such. Do not score a hosted or participant workflow based on a fixture.
