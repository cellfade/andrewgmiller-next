import assert from "node:assert/strict";
import test from "node:test";
import { conceptErrors, conceptJourneys, conceptTemplate, CONCEPT_RUBRIC_VERSION, lenses } from "../scripts/check-concept-score.mjs";

const commit = "a".repeat(40);
const observed = "The moderator recorded contribution and decision recall against the task.";
const evidence = { observed, evidence: ["moderation-notes"] };
function fixture(version = "b") {
  const score = () => Object.fromEntries(conceptJourneys[version].map((journey) => [journey, {
    environment: "Chromium Linux browser at mobile or desktop CSS size",
    steps: "Open the review, find the proof and recover using Back.",
    lenses: Object.fromEntries(lenses.map((lens) => [lens, { score: 9, ...evidence }])),
  }]));
  return {
    rubricVersion: CONCEPT_RUBRIC_VERSION,
    commit,
    version,
    artifacts: [{ id: "moderation-notes", description: "Synthetic reviewer notes for the unit test." }],
    scores: { desktop: score(), mobile: score() },
    study: { mode: "moderated-human", participants: 5, consentConfirmed: true, tasksPassed: true, ...evidence },
    blockers: [],
  };
}

const run = (review) => conceptErrors(review, commit, () => null);

test("each fully evidenced concept passes at exactly 9 on every journey, platform and lens", () => {
  assert.deepEqual(run(fixture("b")), []);
  assert.deepEqual(run(fixture("c")), []);
});

test("8.99 on one mobile journey lens fails despite stronger desktop and other mobile journeys", () => {
  const review = fixture();
  review.scores.mobile["case-proof"].lenses["anchor-and-grouping"].score = 8.99;
  review.scores.desktop["case-proof"].lenses["anchor-and-grouping"].score = 10;
  review.scores.mobile["contact-discovery"].lenses["anchor-and-grouping"].score = 10;
  assert.deepEqual(run(review), ["mobile/case-proof/anchor-and-grouping: 8.99/10 is below 9."]);
});

test("invalid precision cannot round up; omitted C sample and old schema both fail", () => {
  const review = fixture("c");
  review.rubricVersion = "1.0.0";
  review.scores.desktop["case-proof"].lenses["anchor-and-grouping"].score = 8.999;
  delete review.scores.mobile["interactive-sample"];
  const errors = run(review).join("\n");
  for (const expected of [/rubricVersion must be 2\.0\.0/, /desktop\/case-proof\/anchor-and-grouping:.*decimal/, /mobile\/interactive-sample:/]) assert.match(errors, expected);
});

test("tampered evidence, a wrong build, open blockers and simulated participants fail", () => {
  const review = fixture();
  review.commit = "b".repeat(40);
  review.study.mode = "agent";
  review.blockers = [{ status: "open" }];
  const errors = conceptErrors(review, commit, () => "artifact digest does not match").join("\n");
  for (const expected of [/exact candidate commit/, /digest does not match/, /blocker is open/, /Real moderated participant/]) assert.match(errors, expected);
});

test("generated drafts identify exact required journeys and cannot count as acceptance evidence", () => {
  assert(run({}).length > 0);
  const b = conceptTemplate("b");
  const c = conceptTemplate("c");
  assert.deepEqual(Object.keys(b.scores.mobile), conceptJourneys.b);
  assert.deepEqual(Object.keys(c.scores.desktop), conceptJourneys.c);
  assert(run(b).length > 0);
  assert(run(c).length > 0);
  assert.throws(() => conceptTemplate("a"), /Select b or c/);
});
