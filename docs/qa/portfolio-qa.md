# Portfolio migration QA gate

**Rubric 2.0.0.** Every critical journey must score **at least 9/10 independently on desktop and mobile**, with passing hard checks and reviewable evidence from the exact candidate commit. Every scored lens and each design practice must also score at least 9/10 on each platform. A high score cannot offset a weaker journey, platform or lens. Recreate audits from the current template; older reports remain intact but cannot authorize a new decision. Missing, inconclusive or unrun checks fail. This gate records a human review; passing does not authorize a Framer cutover, a domain change or the publication of evidence.

## Run it

From the repo root, keep candidate evidence somewhere access-controlled. Do not commit real submissions, passwords, cookies, tokens, private projects or contact details. For an audit outside the checkout:

```sh
mkdir -p /tmp/portfolio-candidate-evidence
node scripts/portfolio-qa.mjs --template > /tmp/portfolio-candidate-evidence/audit.json
# Complete the generated audit after testing. Add redacted evidence files next to it.
node scripts/portfolio-qa.mjs /tmp/portfolio-candidate-evidence/audit.json
node --test tests/portfolio-qa.test.mjs
```

The CLI compares the audit to current Git HEAD. If the staged candidate is at a different reviewed commit, supply its full SHA explicitly via `--commit <candidate-sha>`. Exit codes: **0** passed; **1** quality/evidence failed; **2** input/usage error. The generated template is intentionally failing until measured. Fixtures exercise the evaluator only and are never candidate evidence.

For each viewport, specify browser, OS, viewport, the path and task, expected outcome, measured observations and artifact IDs. Describe what changed, not merely “looked good.” Include evidence for both status and scores. Use redacted text observations, accessible-name and focus/contrast measurements or HTTP/redirect/link test logs. For visual checks, inspect temporary screenshots and recordings, document what they showed, then delete the captures and derived frames. Record a stable candidate URL without credentials. Attach each artifact with a unique lowercase `id`, its `path` relative to the audit, file `sha256` (e.g. via `shasum -a 256 file`), and a `description`. Keep the redacted evidence files for reproducibility; do not retain QA images or recordings. Include all open findings, and retain evidence when closing findings.

Test normal desktop, actual touch/mobile (or explicitly label emulation), keyboard-only, 200% zoom/reflow and reduced motion. Test down to 320 CSS pixels and on a representative modern phone. Do not rely on automated accessibility scans alone; inspect reading order, focus, names and controls with a screen reader for critical navigation and error states. Use WCAG 2.2 AA as a test reference; this rubric is not a declaration of conformance.

## Scoring

Record measured scores from 0 to 10 with at most two decimal places per lens. **8.99 fails; 9.00 meets the score floor.** Values with more precision are invalid, not rounded. Weighted journey results summarize the lens results without replacing their individual floors. **0–3**: task is blocked, misleading or unusable. **4–6**: substantial friction or failure for some users. **7**: usable but one recurring or material issue remains. **8**: works end to end with only minor friction. **9**: consistently clear with substantiated polish. **10**: exceptional, proven under realistic edge cases. No score for an unseen state.

| Lens | Weight | What to test |
| --- | ---: | --- |
| Jakob’s law: conventions | 15% | Familiar navigation, clearly labeled internal and external links, predictable Back behavior |
| Fitts’s law: targeting | 15% | Primary action is in reach; touch targets preferably about 44 × 44 CSS px; focus/click areas are generous and separated |
| Hick’s law: choices | 10% | One dominant next action when possible; alternatives named and placed according to intent |
| Hierarchy / visual grouping | 20% | Clear reading order, proximity and grouping; faithful brand, predictable spacing, legibility across widths |
| Accessibility | 25% | Keyboard order, visible focus, contrast, labels, status announcements, zoom/reflow and reduced motion |
| Feedback and recovery | 15% | Fast meaningful feedback, preserved input, plain-language errors and a tested path forward |

A broken critical flow, unauthorized access/write, lost submitted or published content, keyboard trap, unreadable content, inaccessible core action, known privacy leak or unmitigated SEO/redirect regression is a blocker regardless of numbers. The evaluator checks structured attestations and actual artifact files, not the imagery or truth of a human observation; a reviewer must inspect the evidence.

## Design-practice and research gates

| Practice | Evidence required |
| --- | --- |
| Visual system and typography | Side-by-side reading hierarchy across Home, case study, Resources and Studio. Compare semantic heading order, consistent role-based sizes, 200% reflow and long labels. |
| Light theme | Capture system default and explicit Light, including forms, focus, status colors, external media and contrast measurements. |
| Dark theme | Capture system Dark and explicit Dark, persistent preference, no light flash on navigation, native field legibility and contrast against the actual surface. |
| Interaction and motion | Show ordinary and reduced-motion behavior. Grade affordance, responsiveness and reset/recovery. Check keyboard, touch and focus return rather than treating animation as a requirement. |
| Prototype and acceptance | Show the hypothesis and test tasks separately from agent UAT and participant evidence. Report what changed because of a finding. |

Add both theme checks, reduced-motion and typography/reflow evidence to every viewport entry. Record evidence and scores per platform under each design practice. Do not average an 8.99 in dark mode or on mobile with a stronger score in light mode or desktop. Grade the observed experience, not whether a design skill was loaded. Use the [Nielsen heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) for consistency, status, control and recovery. Use [WCAG 2.2](https://www.w3.org/TR/WCAG22/) for the applicable accessibility checks. This is not a conformance claim.

The participant-study section requires at least three consenting people, ideally five portfolio readers representative of intended hiring/client audiences, plus the recorded acceptance criteria and aggregated outcomes. For a five-person pass, predeclare at least four finding the featured evidence and correctly describing role/decision without prompting, and four finding a contact route. Keep the private baseline comparison and evidence outside the repo. No mock submissions to a real inbox and no personal identifiers in the research record. Simulated personas, automated browser QA and independent agent walkthroughs never count as participants.

## Journeys and release checks

- **Home/navigation:** Start at a fresh URL. Find Projects, Resources and Contact. Try mobile menu, keyboard focus and Back.
- **Case study:** Start at Projects. Pick a featured case, open media, open only approved links and return. Test direct shared URLs too.
- **Resources:** Discover a resource, open its detail and verify its intended destination, downloads or demo.
- **Contact:** Exercise invalid input, clear feedback, successful submission and verified receipt using synthetic data and a controlled destination. A mail-only flow needs confirmation of the intended mail client path and a synthetic delivery, not just a clickable link.
- **404:** Request a genuinely unknown URL and an unknown catalog slug; verify the custom page, HTTP 404 and noindex. Use Home, Projects or Resources to recover and verify the destination. Known paths that moved should preserve the proper redirect, not land here.
- **CMS:** Verify role boundaries with a test identity. Demonstrate create/edit, draft preview, publish, unpublish and export or restore on seeded content. Confirm changes appear on the intended public route without exposing drafts.

Release checks cover the legacy URL inventory and redirect chains, titles/canonicals/robots/sitemap/OG data, media and copy parity, analytics and privacy behavior, actual hosted security and receipt, performance under a repeatable profile and a staged rollback rehearsal. Check desktop and mobile on the same commit and verify the cutover plan separately. If a feature does not exist yet, leave its checks unrun. Do not turn “not applicable” into a pass.

## Improve the workflow

1. **Capture baseline first.** Export the legacy path list and compare representative Framer and candidate screens at the same widths. Record timestamp, candidate SHA and exact route/task. Include what is intentionally different, with a reason.
2. **Use existing workflows.** Apply the repo’s approved design skills; use unfamiliarity, failure to recover and accessibility findings to choose the next changes. Keep motion intentional, short and disabled when reduced motion is requested. Check the result where a visitor would use it.
3. **Log one row per finding.** Record date, candidate SHA, journey / viewport, observed symptom and evidence IDs, expected result, severity, candidate change and why, owner and disposition. If the issue repeats across two independent reviews, propose a concrete workflow improvement rather than padding the rubric.
4. **Version proposals, never self-edit.** In a separate PR, propose the change to the relevant design workflow or rubric: use the baseline and retest evidence, identify the exact workflow version/check affected, name the outcome it should improve and state how to roll it back. Require maintainer review. Bump the rubric version when score definitions, weights, criteria or required checks change. Do not rewrite skills, change thresholds, delete regressions or generate passing scores automatically.
5. **Retest and retain.** Keep prior signed-off reports unchanged, create a fresh audit for the updated commit and check whether the previous failure is fixed without regressions. A lower score or any blocker remains visible. Keep DNS and live Framer untouched until a separate explicit cutover approval.

## Automated PR checks and inventory comparison

The GitHub `Portfolio automated QA` workflow runs lint, unit checks, a production build and HTTP smoke tests with indexing and analytics disabled. The smoke test compares the candidate to the [pinned public Framer sitemap](../../tests/fixtures/framer-public-sitemap.xml), so removing a case study from both the route and the candidate sitemap cannot silently shrink coverage. Update the pinned inventory only after comparing it with a fresh source capture and reviewing every change. It does not populate this audit or satisfy the manual release gate. It is not branch protection by itself.

Compare a fresh Framer sitemap snapshot with the running candidate, with the capture date recorded separately:

```sh
curl --fail --silent --show-error https://andrewgmiller.com/sitemap.xml -o /tmp/portfolio-framer-sitemap.xml
node scripts/check-framer-inventory.mjs /tmp/portfolio-framer-sitemap.xml http://127.0.0.1:3000
```

Optional third argument: a reviewed JSON object of exact old-path-to-new-path mappings. An explicit redirect passes only as a single permanent hop to a known non-home candidate path that returns 200. The sitemap comparison does not cover unpublished legacy links; add only independently verified routes from historic links or analytics. Use the [Studio restore rehearsal](../cms/backup-restore.md) for the backup part of the manual gate.

`npm run qa:reflow -- http://127.0.0.1:3000` checks eight representative routes at 320, 390, 768 and 1440 CSS pixels in Chromium. Run `npx playwright install chromium` once, or set `PORTFOLIO_CHROMIUM_PATH` to a compatible installed Chromium for local testing. This caught a resource article forcing a horizontal scrollbar at phone and tablet widths. A no-overflow check does not replace reading-order, contrast or keyboard review.

`npm run qa:experience -- http://127.0.0.1:3000` is repeatable **simulated UAT**. It checks desktop/mobile OS theme and explicit choices, themes across routes, preference persistence, reduced-motion behavior, dropdown Escape/focus return, 404 recovery, the RingCentral case summary and the LED resource’s opt-in original. It samples transfer before scrolling on a cold Chromium context, with a 1 MiB ceiling for initial homepage images. It is not a field Core Web Vitals measurement.

Imagery and art direction is a separately scored desktop and mobile practice. Compare the published framing, source identity, full native evidence ratio, dark/light edge treatment, no-load-before-intent behavior and reserved layout. Inspect representative screenshots, record the findings before deleting those captures and retain the source inventory; parity alone does not prove that task-relevant pixels are legible.

### Hosted failures: gallery assets and reduced-motion menu

[The hosted Chromium run](https://github.com/cellfade/andrewgmiller-next/actions/runs/49149227285) found a broken recording reference and a transient transform on mobile with reduced motion. The LED Board keeps one static cover and one opt-in animated demo; the existing GIF is not loaded until requested. Check the gallery manifest and resolve both derivatives for every listed recording.

The menu's reduced-motion contract is no transition and no transform in either state. The global reduced-motion fallback shortens transitions but does not eliminate the initial frame, so the menu explicitly opts out. Keep the normal pointer transition and assert immediate visibility, focus access and dismissal in the protected build.

The hosted suite reports independent checks even when one fails; any failure still fails automation. Hosted Chromium evidence does not replace the separate physical-device and human acceptance records.
