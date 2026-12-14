# Portfolio concepts: from evidence to decision

This is a design review, not a launch. The merged site is the control. The protected review route isolates prototypes from the public homepage, SEO and editorial records. Do not treat this round as a production performance benchmark or use it to switch the live domain.

## What the benchmark changed

- [Erin Kerr’s portfolio redesign](https://erinkerr.me/portfolioRedesign) and [Giovanni Vocale’s work](https://giovanni.is/) make the work and individual contribution easier to find. Use their prioritization as a precedent, not their visual identity.
- [Rauno Freiberg’s Craft](https://rauno.me/craft) and [Paco Coursey’s Craft](https://paco.me/craft) distinguish specimens, experiments and commentary. Give the engineering prototype one understandable control rather than adding a showreel or a tool wall.
- [Emil Kowalski’s Sonner write-up](https://emilkowal.ski/ui/building-a-toast-component) pairs a working example with an explanation of the decision. Try the same evidence pattern in a future Clay field note. Use Emil’s motion review and prototyping practices: stable content, purposeful transitions, reversible interactions and reduced motion.

The references demonstrate patterns. They do not establish that a pattern converts better for Andrew.

## Compare the versions

| Version | Hypothesis | First thing the reviewer should do |
| --- | --- | --- |
| A: Baseline | Familiar breadth is useful when the reader wants to explore. | Find a project and explain what Andrew contributed. |
| B: Proof first | One evidence-led RingCentral entry reduces the time to understand the design work. | Find what Andrew owned and explain an important design decision. |
| C: Lab bench | A small user-controlled sample makes the engineering craft tangible without getting in the way of the work. | Compare the sample, reset it and tell a prototype from shipped work. |

B is the first homepage candidate I would test. Keep C as a Design Engineering direction if it distracts hiring readers. No experimental homepage replaces the baseline before moderated evidence and owner approval.

## Review sequence

1. **Check the build:** Open each direct version on phone and desktop. Test the top-right switcher, keyboard activation, reflow, back/forward navigation, theme contrast and reduced motion. C must remain testable without autoplay. Verify production returns 404 for the review route.
2. **Run moderated tasks separately:** Use 5–6 consenting portfolio readers, starting with recruiting/design leads plus design engineers. Rotate version order. Ask them, without the concept names: find compelling work, state the role and decision, identify whether a sample is independent and find a contact route. Do not send a real inquiry.
3. **Score evidence:** For five readers, look for at least four finding project evidence within 45 seconds and correctly stating role and decision. Track first click and false assumptions about shipped work. Report failures and uncertainty, not a statistical conversion claim.
4. **Gate before adoption:** Score the required journeys and their lenses independently at 9/10 or above on desktop and mobile. Make the chosen change in a separate PR only after findings and owner approval. Keep the hosted Studio, test-inbox and Framer cutover gates independent.

## Scoring before showing a winner

Use [Tommy Geoco’s learning framework](https://www.linkedin.com/posts/tommygeoco_productdesign-uxdesign-activity-6960593832891600896-vuD5) as a review checklist, not a visual prescription: Gestalt grouping, familiar patterns, progressive disclosure and clear signals. Use [NN/g’s anchoring guidance](https://www.nngroup.com/articles/anchoring-principle/) to give visitors a truthful first reference point: the author and a concrete problem. It also applies to the study itself. Randomize starting versions and avoid naming a favorite before testing. Retain labels for accessibility in the review build; in the moderated task, lead with the task rather than the version name.

Use concept rubric **2.0.0**. Score **case proof**, **contact discovery** and **version navigation** as separate journeys on desktop and mobile. For C, also score the **interactive sample** journey separately. Every journey on each platform needs its own environment, steps and observed evidence. Score these lenses separately for every journey/platform entry:
- **Anchoring and grouping:** the first viewport makes the author, the kind of work and the next action clear.
- **Familiarity and reach:** switching, Contact and return work by keyboard and touch; controls are at least 44 CSS px where practical.
- **Choice and progressive disclosure:** the primary action is distinct, supporting evidence is separated and technical details are optional.
- **Feedback and recovery:** version changes are announced, history and error states recover and interactive samples can reset.
- **Accessibility and type:** both themes, reflow, focus and reduced motion work without losing evidence.

Require **at least 9/10 on every lens for the selected concept, per journey, on phone and desktop**, plus no blocker and a documented participant result. Measured scores may use two decimal places: 8.99 fails and 9.00 meets the floor. Do not round, average away lower scores or reuse an older rubric. Simulated UAT may identify blockers but cannot sign off the participant requirement. The existing site-wide release gate still applies before adopting any concept.

### Animation decisions

Apply Emil’s pinned `review-animations`, `animate`, `animation-performance` and `interrupt-ui` practices. No entrance animation, no route crossfade and no easing between drag positions. Version selection, focus, seek/reset and disclosure reflect input immediately. On fine-pointer devices with ordinary motion enabled, action buttons ease out over 120 ms (100 ms on press), color feedback uses 100–140 ms and the press scale is .98. The slider divider translates instead of re-laying out the page. Reduced-motion skips these additions. Review ordinary pointer and keyboard/touch with both preference settings; tighten only if feedback is unclear, not to add visual spectacle.

Run the browser tasks against a preview-mode local build with `PORTFOLIO_CHROMIUM_PATH` optional:
`node scripts/check-review-journeys.mjs http://127.0.0.1:3001`.
Generate a private evidence record for the selected concept (example B). It will fail until completed with real evidence:
```sh
node scripts/check-concept-score.mjs --template b > /tmp/concept-b-audit.json
node scripts/check-concept-score.mjs /tmp/concept-b-audit.json <candidate-sha>
```
Keep the report and redacted, SHA-256-identified artifacts in an access-controlled directory outside the repository.
