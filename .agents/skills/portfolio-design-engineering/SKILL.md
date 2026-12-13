---
name: portfolio-design-engineering
description: Design, build and verify Andrew Miller’s Next.js portfolio and editorial studio. Use for changes to public journeys, CMS, navigation, motion, design systems or Framer migration.
---

# Portfolio design engineering

## Choose references before design

1. Confirm the surface, visitor or editor goal, and release boundary. For Framer migration, compare the live route and record what should remain familiar before proposing a change.
2. Use `docs/framer-cutover.md` for the migration sequence. Preserve the domain, useful URLs, case-study content, and familiar language. Differentiate a verified route or content match from a visual match.
3. Start with the locally pinned `emil-design-eng` or `ask-emil`, then select only the specific skill that matches the job. Use `mobile-native` for touch, `break-ui` for edge cases, `fix-layout-shift` for unstable layouts, and `review-animations` for motion. Keep Swift/Expo guidance available, but do not apply platform-specific rules to this web UI.
4. Follow Andrew’s [Design Delivery Skills](https://github.com/cellfade/design-delivery-skills): the design-exercise workflow sets scope and ownership; interaction-prototype tests transitions and recovery; product-case-study records decisions and evidence. Use [Emil’s public workflows](https://aiforui.dev/build-something-new) as references, not as a source of unlicensed course material.

## Iterate from evidence

- Frame the user task first. Use a real on-site reference and the smallest change that makes the next step clearer.
- Prototype distinct interactions only when a decision needs comparison. For UI polish, use targeted refinements. Motion must communicate where an item came from, what changed, or that an action registered; respect reduced motion.
- Verify entry, normal path, error and recovery with real browser interactions at mobile and desktop widths. Treat unavailable routes, credentials or infrastructure as unverified, never as a pass.
- Use the versioned QA harness in `docs/qa`. Minimum is 8/10 per required journey/viewport and per design practice (typography, both themes, interaction/motion and prototype/UAT), with no hard blockers. Use a separate design critique, browser tester and defensive reviewer where independent checks add value. Feed reproducible issues into the build, retest on the same exact candidate and keep simulated UAT separate from consenting participant observations. Do not compensate for broken accessibility, publishing, contact delivery, or cutover readiness with visual points.

## Improve this workflow deliberately

When a defect slips through, record the source, current rule, failed behavior and smallest proposed change. Add a regression case, rerun the affected journey, then propose a separately reviewed edit with before/after evidence. Use `learn-taste` to name specific confirmed visual corrections and their reasons in `DESIGN.md` or the QA learning log. Do not treat AI suggestions, unreviewed experiments or one-off user requests as lasting preferences. Never auto-merge workflow changes or overwrite upstream skills locally.
