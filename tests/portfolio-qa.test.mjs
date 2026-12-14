import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { auditTemplate, checkEvidenceFile, evaluateAudit, JOURNEYS } from "../scripts/portfolio-qa.mjs";

const commit = "a".repeat(40);
const observed = "Verified the expected result against the attached test trace.";
const evidenced = { observed, evidence: ["test-evidence"] };

function fixture() {
  const audit = Object.assign(auditTemplate(), {
    commit,
    candidate: "https://portfolio-candidate.example",
    reviewer: "QA fixture",
    observedAt: "2026-12-13T12:00:00Z",
    artifacts: [{ id: "test-evidence", description: "Synthetic trace fixture, not portfolio evidence" }],
  });
  for (const journey of audit.journeys) {
    for (const viewport of ["desktop", "mobile"]) {
      const result = journey[viewport];
      result.environment = viewport === "desktop" ? "Chrome / Linux 1440×900" : "Safari / iOS 390×844";
      result.steps = "/example → exercise expected action and verify the recovery state";
      for (const criterion of Object.keys(result.criteria)) result.criteria[criterion] = { score: 9, ...evidenced };
      for (const check of Object.keys(result.checks)) result.checks[check] = { status: "pass", ...evidenced };
    }
  }
  for (const practice of Object.values(audit.designPractices)) for (const viewport of Object.keys(practice)) practice[viewport] = { score: 9, ...evidenced };
  audit.participantStudy = { mode: "moderated-human", participantCount: 3, consentConfirmed: true, criticalTasksPassed: true, ...evidenced };
  for (const check of Object.keys(audit.releaseChecks)) audit.releaseChecks[check] = { status: "pass", ...evidenced };
  return audit;
}

const run = (audit) => evaluateAudit(audit, { expectedCommit: commit, verifyArtifact: () => null });

test("all fully evidenced journeys pass at exactly 9/10", () => {
  const result = run(fixture());
  assert.equal(result.passed, true);
  assert.equal(result.scores.length, Object.keys(JOURNEYS).length * 2);
  assert.ok(result.scores.every(({ score }) => score === 9));
});

test("a weighted mobile score of 8.99 cannot pass despite another journey at 10", () => {
  const audit = fixture();
  audit.journeys[0].mobile.criteria.choices.score = 8.90;
  for (const criterion of Object.values(audit.journeys[1].mobile.criteria)) criterion.score = 10;
  const result = run(audit);
  assert.equal(result.passed, false);
  assert.equal(result.scores.find(({ journey, viewport }) => journey === "home-navigation" && viewport === "mobile").score, 8.99);
  assert.match(result.errors.join("\n"), /home-navigation\/mobile: 8\.9900\/10 is below 9/);
});

test("an 8.99 lens and an 8.99 design practice each fail despite stronger scores elsewhere", () => {
  const audit = fixture();
  for (const lens of Object.values(audit.journeys[0].mobile.criteria)) lens.score = 10;
  audit.journeys[0].mobile.criteria.choices.score = 8.99;
  audit.designPractices["dark-theme"].mobile.score = 8.99;
  audit.designPractices["dark-theme"].desktop.score = 10;
  const result = run(audit);
  assert(result.scores.find(({ journey, viewport }) => journey === "home-navigation" && viewport === "mobile").score > 9);
  assert.match(result.errors.join("\n"), /mobile\/choices: 8\.99\/10 is below 9/);
  assert.match(result.errors.join("\n"), /dark-theme\/mobile: 8\.99\/10 is below 9/);
  assert.equal(result.passed, false);
});

test("blocking findings and unverified hard checks fail otherwise high scores", () => {
  const audit = fixture();
  audit.journeys.find(({ id }) => id === "contact").desktop.checks["contact-delivery-in-test"].status = "not-run";
  audit.releaseChecks["metadata-and-indexing"].status = "fail";
  audit.findings.push({ summary: "Unauthenticated publish path", severity: "blocker", status: "open", ...evidenced });
  const result = run(audit);
  assert.equal(result.passed, false);
  assert.match(result.errors.join("\n"), /contact\/desktop\/contact-delivery-in-test: hard check must pass/);
  assert.match(result.errors.join("\n"), /release\/metadata-and-indexing: hard check must pass/);
  assert.match(result.errors.join("\n"), /open hard blocker/);
});

test("missing viewports, missing evidence, bad score, and another build fail closed", () => {
  const audit = fixture();
  delete audit.journeys[0].mobile;
  audit.journeys[1].desktop.criteria.hierarchy.evidence = [];
  audit.journeys[2].desktop.criteria.targeting.score = 8.999;
  audit.commit = "b".repeat(40);
  audit.journeys.pop();
  const errors = run(audit).errors.join("\n");
  for (const expected of [/candidate commit/, /home-navigation\/mobile: missing/, /hierarchy: reference verified evidence files/, /targeting: score must be a measured number/, /missing critical journey: content-management/]) {
    assert.match(errors, expected);
  }
});

test("low design skill scores, missing theme checks, and simulated UAT cannot pass", () => {
  const audit = fixture();
  audit.designPractices["dark-theme"].desktop.score = 7;
  audit.journeys[0].mobile.checks["reduced-motion"].status = "not-run";
  audit.participantStudy.mode = "agent-simulation";
  audit.candidate = "https://portfolio-candidate.example/?secret=value";
  const errors = run(audit).errors.join("\n");
  for (const expected of [/design\/dark-theme\/desktop: 7\.00\/10 is below 9/, /mobile\/reduced-motion/, /agent walkthroughs are UAT only/, /without credentials, query or fragment/]) assert.match(errors, expected);
});

test("former rubric cannot be reused for the new gate", () => {
  const audit = fixture();
  audit.rubricVersion = "1.1.0";
  assert.match(run(audit).errors.join("\n"), /rubricVersion must be 2\.0\.0/);
});

test("empty generated audit is not evidence", () => {
  assert.equal(run(auditTemplate()).passed, false);
});

test("CLI checks real evidence bytes and refuses missing, changed and out-of-directory artifacts", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "portfolio-qa-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const artifact = join(dir, "trace.txt");
  const auditFile = join(dir, "audit.json");
  const contents = "Only a test fixture.";
  const audit = fixture();
  audit.artifacts[0] = { ...audit.artifacts[0], path: "trace.txt", sha256: createHash("sha256").update(contents).digest("hex") };
  writeFileSync(artifact, contents);
  writeFileSync(auditFile, JSON.stringify(audit));
  const script = fileURLToPath(new URL("../scripts/portfolio-qa.mjs", import.meta.url));
  const execArgs = [script, auditFile, "--commit", commit];
  const options = { encoding: "utf8", stdio: "pipe" };
  assert.match(execFileSync(process.execPath, execArgs, options), /PASS: portfolio QA evidence gate/);
  writeFileSync(artifact, "Modified trace");
  assert.throws(() => execFileSync(process.execPath, execArgs, options), (error) => error.status === 1 && /digest does not match/.test(error.stderr));
  rmSync(artifact);
  assert.throws(() => execFileSync(process.execPath, execArgs, options), (error) => error.status === 1 && /could not be read/.test(error.stderr));
  assert.match(checkEvidenceFile(dir, { ...audit.artifacts[0], path: "../../etc/passwd" }), /inside the audit directory/);
});
