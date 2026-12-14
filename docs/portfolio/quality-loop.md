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

## Pass 3: keep the migration baseline independent of the candidate

Baseline: `5eca0b943a2bec0c25209032b4defb0ad6cbd5ef`. The smoke test enumerated detail routes from the candidate sitemap. If a case stopped appearing in that sitemap, the old test no longer requested it and could still pass. Lock all 32 paths from the public Framer sitemap into a dated fixture and compare them against the built candidate before checking HTTP responses. This makes the check independent of Framer network availability in CI. A source refresh or intentional redirect calls for an explicit review, not a silent baseline update. Production-build replay: the full candidate passed at 70 routes. Removing only the Conductor case from the returned sitemap yielded a false pass at 69 routes in the old script; the new check failed and printed the exact missing URL. The real candidate still serves the case.

### Compact navigation: reopen at the top

At 320×320 CSS pixels with reduced motion on, keyboard traversal to Contact scrolled the menu 86 pixels. Escape correctly returned focus, but reopening left Work entirely above the visible panel. Reset the mounted panel's scroll when a new open commits, without changing the menu animation. The browser regression proves that the panel scrolled, Escape returned focus and Work is fully visible on reopen before the next Tab.

### Human evidence: proposed follow-up, not a rubric change

An independent gate review found that both evaluators accept a checked “critical tasks passed” box even when the attached text says too few participants completed the tasks. The current files still require the reviewer to inspect the outcomes. For a separate rubric proposal, use anonymous, independently evaluated success counts per task, validated against the recorded cohort size. For five readers, require at least four independently finding the featured proof and describing Andrew's role and decision, and at least four finding a contact route. The concept protocol also requires a 45-second time box for the proof task. Make the minimum cohort and thresholds explicit for each protocol before sessions; fail missing, out-of-range or below-threshold results. Keep agent UAT out of the cohort and review the rubric change separately. This draft does not change the 9/10 floor or certify participants.

## Pass 4: keep the evidence in frame

Baseline: `32d862f1df0f3567b07174628f1e1a5a1541cd76`.

- **Conductor:** The desktop and phone capture showed an unrelated author bio above the case and a phone crop that cut off the Conductor name. The published article describes an internal RingCentral migration tool and Andrew's UX and UI role; use that to write a concise case intro, apply it to all three URLs and their metadata, and show the original 1920×1080 artwork without cropping. Existing published title and body remain unchanged. The imagery suite checks copy, metadata, original source and 16:9 containment on each route at 320 and 1440 CSS pixels.
- **Keyboard:** Reverse Tab put 404 Back to home, Home Get in touch and the RingCentral screenshot inspector entirely behind the 79px sticky navigation on compact viewports. Share the existing header height token with a focus-only scroll inset; preserve the native Skip to content offset and dialog behavior. The Chromium check exercises the actual keyboard traversal at 320×320 and 320×480 and verifies each focused target clears the header.
- **Retention:** Inspect temporary screenshots and decoded recordings; retain text observations and delete the captures. No automated result supplies a formal 9/10 or human acceptance rating.

## Pass 5: make BaziFIT's design decision findable

Baseline: `cf65164dfd581ef042533a6dcd60f663700c1580`. The first paragraph on Work, Projects and Resources was the general author bio, including in search and share metadata. A phone recording showed that readers had to scroll past the cover to find out what made the dark interface a deliberate choice. The published case attributes the V2 workout tracker's design to user research and testing and describes the gym setting as a reason for the dark UI. Surface those specifics in a shared intro. Preserve the published title, existing body and imagery; the title's dollar figure is not explained there and does not enter new copy or search descriptions.

Retest the exact three entry URLs at 320 and 1440 CSS pixels. The regression failed on the built baseline, checks the heading, visible intro, search and social metadata, canonical URLs and horizontal fit, and runs in the existing case-journey suite. Use temporary captures for visual review; retain only text findings.

## Pass 6: explain the HireAHelper homepage redesign without overstating outcomes

Baseline: `8bbedf5a2cad303f26d0212e2a38478b72b0a051`. The three detail routes used the general author bio rather than explaining what changed on HireAHelper. The original article describes a clearer value proposition and entry into the booking funnel; use that context as the introduction and the matching search and social descriptions. Keep the published headline, body, imagery and URLs intact. The [claim review](./hireahelper-claim-review.md) distinguishes funnel entry from completed bookings and documents the arithmetic conflict in the inherited wording.

The added case-journey assertion failed against the built baseline. Recheck visible copy, search/share descriptions, unchanged title, canonical and horizontal fit across Work, Projects and Resources at 320 and 1440 CSS pixels. Keep only text findings after inspecting temporary captures.

## Pass 7: give resource cards a working next step

Baseline: `597b62d63da8b399f0776f07653d7570f98916be`. Tapping Animated LED Board from Home reached its Resources detail, but the Marketplace instruction was ordinary text without a keyboard target. Glowing Badge had the same problem; Work already exposed the direct destinations. Use the same verified destination data and clear link names across the existing Work, Projects and Resources URLs for LED, Glowing Badge, RingCentral and Design Handoff Checklist. Suppress only the exact obsolete prompts, raw/affiliate links and related-card text accidentally ingested as body copy. Preserve the independent opt-in LED GIF and existing authored material.

The browser check starts at Home for the two Marketplace resources and verifies the twelve detail URLs at 390 and 1440 CSS pixels, including the exact destination, unique accessible link, touch-target height and opt-in GIF. Keyboard activation uses a local interception and does not contact a vendor or reach checkout. The baseline failed on the missing LED Marketplace link. Screenshots and decoded recordings are reviewed locally, then deleted.


## Pass 8: cover compact keyboard focus in all three browser engines

Baseline: `2b8d0e94b3ee621c6abc99b731ac0dde5c4250be`. The general compatibility matrix checked Firefox and WebKit but the three 320px reverse-Tab regressions were Chromium-only. Run the identical keyboard journey and visibility assertions on the hosted Firefox and WebKit runners, retaining the separate Chromium check. The test drives a real reverse focus traversal and requires the 404 recovery link, Home contact link and RingCentral screenshot inspector to clear the sticky header at 320×320 or 320×480.

Pinned Firefox 162 reproduced a real failure: the 404 recovery target began at 34px and ended at 78px under a 79px header, and the RingCentral inspector began at −3px. Both received focus but failed hit testing. Chromium and WebKit did not reproduce it. Retain the CSS inset and let native Tab scroll first; correct only a newly keyboard-focused public control whose top actually falls behind the sticky header. No new focus call, smooth scroll, link/hash rewrite, pointer behavior or dialog behavior is introduced. Read the regression geometry after the first paint opportunity, with the same visibility and reflow assertions.

These are simulated browser-engine checks. They do not replace reader research, Safari on a physical device, assistive technology or the hosted Studio, contact and rollback rehearsals required by the release checklist.
