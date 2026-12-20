# Portfolio design rules

Maintain the feel of Andrew’s original portfolio without depending on the Framer host. Use the existing light canvas, restrained borders, typography, image framing and pink availability/error accent as references, not as an excuse to copy unresolved problems.

## Public site

- **Familiar places, clearer routes.** Keep Work, Projects, Resources and Contact findable with their established labels. Keep existing public slugs even when display copy changes. (Jakob’s law)
- **One clear next move.** The 404 gives Home first and a short list of escape routes. Don't leave placeholder links or send every missing URL to Home. (Hick’s law and error recovery)
- **Make targets visible and reachable.** Keep navigation and icon controls usable by touch, with 44 px targets where practical, visible keyboard focus and sufficient contrast. Decorative accents do not need to carry meaning. (Fitts’s law and accessibility)
- **One responsive scale for the homepage headline.** The fixed and rotating text share the hero typography role: 40/48 below 810 CSS px and 48/56 at or above 810 CSS px (default browser text size). At narrow widths the word can move to its own line rather than clip or shrink. Keep the other page-title roles unchanged.
- **Motion should respond, not delay.** Keep visual feedback short and intentional; don't delay a task for an entrance effect. Respect reduced motion, including on small interactions.

## Editorial studio

- State is visible from the entry list and from the editor after saving. A draft edit never replaces the public snapshot until the owner publishes it.
- Title suggests an address. Show the path and let the editor adjust it before the first save; lock it after publishing so shared links stay valid.
- Actions should say what changes: Save draft, Publish to site, Unpublish from site. Keep formatting guidance before the body field and visible input borders on mobile.
- Log disappointing interactions as specific observations, not taste labels. Add a reproducible test for any behavior defect before adjusting a rule. See the project `portfolio-design-engineering` skill and the QA documentation.
