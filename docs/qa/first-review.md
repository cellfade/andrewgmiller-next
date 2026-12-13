# First draft design review

Candidate: `17916cd27f40da912fd346445a72faeb850c49d7`. This is a targeted exploratory review, **not** the completed release audit. Scores below are equal-weight judgments over hierarchy, familiarity/choice clarity, target fit, feedback/recovery and accessibility. The versioned release gate uses a stricter weighted rubric and requires evidence for all journeys on the final candidate.

| Surface | Draft score | Verified |
| --- | ---: | --- |
| Desktop 404 | 8.6/10 | True 404, visible Home action, no horizontal overflow at 1440 px |
| Mobile 404 | 8.5/10 | No overflow at 320/390 px, Projects recovery click at 390 px |
| Mobile Studio | 8.1/10 | Wrong-key recovery, slug suggestion, draft isolation and publish/unpublish at 390 px |

Chromium was run with reduced motion. Screenshots were inspected privately. The Studio tests used synthetic entries; none was published to a live environment.

## Findings and responses

| Finding | Effect | Response in this PR |
| --- | --- | --- |
| Small footer text and icon links blended into the background; the icon hit areas were narrow. | Lower contrast and less forgiving on a phone. | Reuse one footer with stronger contrast, visible keyboard focus and 44 px icon targets. |
| Studio input borders were too subtle. | Form fields were harder to distinguish on a bright display. | Darken field borders and retain visible focus. |
| Studio offered the URL before the title and formatting help after the body. | Editors had to reason about an address before entering content and scroll to learn formatting. | Put Title first, show the suggested path and move formatting guidance ahead of the field. Clarify publish and unpublish button labels. |
| Framer Contact is a real submission; the Next recreation used a form that did not deliver messages. | Cutover could lose inquiries. | Require replacement contact flow and an actual hosted receipt before migration. |
| Several recovery cards on the Framer 404 linked to a literal template slug that returned 404. | Visitors could land back on the same error. | The 404 links directly to stable pages. This is not evidence that the template slug caused the historical analytics counts. |

## Still needed for launch

Use the real release audit on the final hosted candidate. Verify the contact mailbox receives a synthetic message end to end, production-grade CMS storage and restore, analogues for any critical legacy redirects, analytics/privacy behavior, keyboard and screen-reader behavior, both viewports across all six journeys and the DNS rollback. Do not publish a passing score or change DNS until the verified release gate and the owner’s cutover approval are both in place.
