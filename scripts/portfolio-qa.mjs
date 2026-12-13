#!/usr/bin/env node
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const RUBRIC_VERSION = "2.0.0";
export const PASS_SCORE = 9;
export const PASS_SCORE_HUNDREDTHS = PASS_SCORE * 100;

// Validate before converting: 8.99 never rounds up to 9, and 8.999 is invalid.
export function scoreHundredths(score) {
  if (typeof score !== "number" || !Number.isFinite(score) || score < 0 || score > 10) return null;
  const hundredths = Math.round(score * 100);
  return hundredths / 100 === score ? hundredths : null;
}

export const CRITERIA = Object.freeze({
  conventions: 15, // Jakob: familiar vocabulary, patterns and wayfinding
  targeting: 15, // Fitts: reachable, suitably sized and spaced targets
  choices: 10, // Hick: few, clear and contextual choices
  hierarchy: 20, // Gestalt: grouping, hierarchy, legibility and consistency
  accessibility: 25, // keyboard, focus, contrast, resize and reduced motion
  feedback: 15, // status, timing, prevention, errors and recovery
});

export const JOURNEYS = Object.freeze({
  "home-navigation": ["primary-nav", "keyboard-focus", "no-horizontal-scroll"],
  "case-study": ["project-discovery-and-detail", "return-to-projects", "keyboard-focus", "no-horizontal-scroll"],
  "resources": ["resource-discovery-and-detail", "resource-destinations", "keyboard-focus", "no-horizontal-scroll"],
  "contact": ["contact-delivery-in-test", "validation-and-confirmation", "keyboard-focus", "no-horizontal-scroll"],
  "not-found": ["404-status-and-noindex", "legacy-and-deep-link-recovery", "keyboard-focus", "no-horizontal-scroll"],
  "content-management": ["unauthorized-write-rejected", "create-edit-publish-unpublish", "preview-and-export-or-restore", "keyboard-focus", "no-horizontal-scroll"],
});

export const DESIGN_PRACTICES = Object.freeze([
  "visual-system-and-typography",
  "light-theme",
  "dark-theme",
  "interaction-and-motion",
  "imagery-and-art-direction",
  "prototype-and-acceptance",
]);
export const SHARED_JOURNEY_CHECKS = Object.freeze(["light-theme", "dark-theme", "reduced-motion", "typography-and-reflow"]);

export const RELEASE_CHECKS = [
  "url-inventory-and-redirects",
  "metadata-and-indexing",
  "asset-and-content-parity",
  "analytics-and-privacy",
  "rollback-rehearsal",
  "hosted-security-and-delivery",
  "performance-review",
];

export const VIEWPORTS = Object.freeze(["desktop", "mobile"]);
const own = (object, key) => Object.hasOwn(object, key);
const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const list = (value) => Array.isArray(value) ? value : [];
const plausibleText = (text, length = 15) =>
  typeof text === "string" && text.trim().length >= length &&
  !/^(?:todo|tbd|unknown|not tested|not run|placeholder|n\/a)\b/i.test(text.trim());
const validCommit = (value) => typeof value === "string" && /^[\da-f]{40}$/i.test(value);

export function checkEvidenceFile(auditDirectory, artifact) {
  if (typeof artifact.path !== "string" || !artifact.path || isAbsolute(artifact.path)) {
    return "artifact must name a relative evidence file";
  }
  if (typeof artifact.sha256 !== "string" || !/^[\da-f]{64}$/i.test(artifact.sha256)) {
    return "artifact must include a SHA-256 digest";
  }

  try {
    const base = realpathSync(auditDirectory);
    const file = realpathSync(resolve(base, artifact.path));
    const fromBase = relative(base, file);
    if (!fromBase || isAbsolute(fromBase) || fromBase === ".." || fromBase.startsWith("../") || fromBase.startsWith("..\\")) {
      return "artifact must stay inside the audit directory";
    }
    const stats = statSync(file);
    if (!stats.isFile() || stats.size === 0 || stats.size > 50 * 1024 * 1024) {
      return "artifact must be a nonempty file of no more than 50 MiB";
    }
    const hash = createHash("sha256").update(readFileSync(file)).digest("hex");
    return hash === artifact.sha256.toLowerCase() ? null : "artifact digest does not match";
  } catch {
    return "artifact file could not be read";
  }
}

export function evaluateAudit(audit, { expectedCommit, verifyArtifact } = {}) {
  const errors = [];
  const scores = [];
  const error = (message) => errors.push(message);
  if (!isRecord(audit)) return { passed: false, errors: ["audit must be a JSON object"], scores };

  if (audit.rubricVersion !== RUBRIC_VERSION) error(`rubricVersion must be ${RUBRIC_VERSION}`);
  if (!validCommit(expectedCommit)) error("expected candidate commit must be a full SHA");
  if (!validCommit(audit.commit) || audit.commit !== expectedCommit) error("audit.commit must match the candidate commit");
  if (!Number.isFinite(Date.parse(audit.observedAt))) error("audit.observedAt must contain a valid date and time");
  if (!plausibleText(audit.reviewer, 2)) error("audit.reviewer must identify who ran the checks");
  try {
    const candidate = new URL(audit.candidate);
    if (!["http:", "https:"].includes(candidate.protocol) || candidate.username || candidate.password || candidate.search || candidate.hash) throw new Error();
  } catch {
    error("audit.candidate must identify a stable HTTP(S) URL without credentials, query or fragment");
  }

  const artifacts = new Map();
  for (const artifact of list(audit.artifacts)) {
    if (!isRecord(artifact) || typeof artifact.id !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(artifact.id)) {
      error("each artifact needs a lowercase unique id");
      continue;
    }
    if (artifacts.has(artifact.id)) {
      error(`duplicate artifact id: ${artifact.id}`);
      continue;
    }
    const problem = verifyArtifact?.(artifact) ?? (typeof verifyArtifact === "function" ? null : "artifact verifier unavailable");
    const valid = !problem && plausibleText(artifact.description);
    if (problem) error(`artifact ${artifact.id}: ${problem}`);
    if (!plausibleText(artifact.description)) error(`artifact ${artifact.id}: describe what the evidence shows`);
    artifacts.set(artifact.id, valid);
  }
  if (!artifacts.size) error("audit.artifacts: no evidence files identified");

  function verifyObservation(observation, label) {
    if (!isRecord(observation) || !plausibleText(observation.observed)) {
      error(`${label}: missing concrete observation`);
    }
    const evidence = list(observation?.evidence);
    if (!evidence.length || evidence.some((id) => artifacts.get(id) !== true)) {
      error(`${label}: reference verified evidence files`);
    }
  }

  const audits = new Map();
  for (const journey of list(audit.journeys)) {
    if (!isRecord(journey) || !own(JOURNEYS, journey.id)) {
      error("unexpected or missing journey id");
      continue;
    }
    if (audits.has(journey.id)) error(`duplicate journey: ${journey.id}`);
    audits.set(journey.id, journey);
  }
  for (const [id, mandatoryChecks] of Object.entries(JOURNEYS)) {
    const journey = audits.get(id);
    if (!journey) {
      error(`missing critical journey: ${id}`);
      continue;
    }
    for (const viewport of VIEWPORTS) {
      const result = journey[viewport];
      const label = `${id}/${viewport}`;
      if (!isRecord(result)) {
        error(`${label}: missing viewport audit`);
        continue;
      }
      if (!plausibleText(result.environment, 10)) error(`${label}: specify browser, OS and viewport dimensions`);
      if (!plausibleText(result.steps, 25)) error(`${label}: include route, steps and expected outcome`);

      const criteria = isRecord(result.criteria) ? result.criteria : {};
      let weighted = 0;
      let complete = true;
      for (const [criterion, weight] of Object.entries(CRITERIA)) {
        const observation = own(criteria, criterion) ? criteria[criterion] : undefined;
        verifyObservation(observation, `${label}/${criterion}`);
        const value = scoreHundredths(observation?.score);
        if (value === null) {
          error(`${label}/${criterion}: score must be a measured number from 0 to 10 with at most two decimal places`);
          complete = false;
        } else {
          if (value < PASS_SCORE_HUNDREDTHS) error(`${label}/${criterion}: ${(value / 100).toFixed(2)}/10 is below ${PASS_SCORE}`);
          weighted += value * weight;
        }
      }

      const checks = isRecord(result.checks) ? result.checks : {};
      for (const check of [...mandatoryChecks, ...SHARED_JOURNEY_CHECKS]) {
        const observation = own(checks, check) ? checks[check] : undefined;
        verifyObservation(observation, `${label}/${check}`);
        if (observation?.status !== "pass") error(`${label}/${check}: hard check must pass`);
      }
      if (complete) {
        if (weighted < PASS_SCORE_HUNDREDTHS * 100) error(`${label}: ${(weighted / 10000).toFixed(4)}/10 is below ${PASS_SCORE}`);
        scores.push({ journey: id, viewport, score: weighted / 10000 });
      }
    }
  }

  const designPractices = isRecord(audit.designPractices) ? audit.designPractices : {};
  const designScores = [];
  for (const practice of DESIGN_PRACTICES) {
    const platformObservations = own(designPractices, practice) && isRecord(designPractices[practice]) ? designPractices[practice] : {};
    for (const viewport of VIEWPORTS) {
      const observation = own(platformObservations, viewport) ? platformObservations[viewport] : undefined;
      const label = `design/${practice}/${viewport}`;
      verifyObservation(observation, label);
      const value = scoreHundredths(observation?.score);
      if (value === null) {
        error(`${label}: score must be a measured number from 0 to 10 with at most two decimal places`);
      } else {
        if (value < PASS_SCORE_HUNDREDTHS) error(`${label}: ${(value / 100).toFixed(2)}/10 is below ${PASS_SCORE}`);
        designScores.push({ practice, viewport, score: value / 100 });
      }
    }
  }

  const study = audit.participantStudy;
  verifyObservation(study, "participant-study");
  if (study?.mode !== "moderated-human" || !Number.isInteger(study?.participantCount) || study.participantCount < 3) {
    error("participant-study: provide moderated results from at least three people; agent walkthroughs are UAT only");
  }
  if (study?.consentConfirmed !== true) error("participant-study: participation and evidence handling must be consented");
  if (study?.criticalTasksPassed !== true) error("participant-study: critical tasks must pass the predeclared study acceptance criteria");

  const releaseChecks = isRecord(audit.releaseChecks) ? audit.releaseChecks : {};
  for (const check of RELEASE_CHECKS) {
    const observation = own(releaseChecks, check) ? releaseChecks[check] : undefined;
    verifyObservation(observation, `release/${check}`);
    if (observation?.status !== "pass") error(`release/${check}: hard check must pass`);
  }

  if (!Array.isArray(audit.findings)) error("audit.findings must list any defects (or be [] after review)");
  for (const finding of list(audit.findings)) {
    if (!isRecord(finding) || !plausibleText(finding.summary) ||
        !["blocker", "major", "minor"].includes(finding.severity) ||
        !["open", "resolved"].includes(finding.status)) {
      error("finding must have a summary, severity and status");
      continue;
    }
    verifyObservation(finding, `finding: ${finding.summary}`);
    if (finding.severity === "blocker" && finding.status !== "resolved") {
      error(`open hard blocker: ${finding.summary}`);
    }
  }

  return { passed: errors.length === 0, errors, scores, designScores };
}

export function auditTemplate() {
  return {
    rubricVersion: RUBRIC_VERSION,
    commit: "",
    candidate: "",
    reviewer: "",
    observedAt: "",
    artifacts: [],
    journeys: Object.entries(JOURNEYS).map(([id, checks]) => {
      const emptyViewport = () => ({
        environment: "",
        steps: "",
        criteria: Object.fromEntries(Object.keys(CRITERIA).map((key) => [key, { score: null, observed: "", evidence: [] }])),
        checks: Object.fromEntries([...checks, ...SHARED_JOURNEY_CHECKS].map((key) => [key, { status: "not-run", observed: "", evidence: [] }])),
      });
      return { id, desktop: emptyViewport(), mobile: emptyViewport() };
    }),
    designPractices: Object.fromEntries(DESIGN_PRACTICES.map((key) => [key, Object.fromEntries(VIEWPORTS.map((viewport) => [viewport, { score: null, observed: "", evidence: [] }]))])),
    participantStudy: { mode: "not-run", participantCount: 0, consentConfirmed: false, criticalTasksPassed: false, observed: "", evidence: [] },
    releaseChecks: Object.fromEntries(RELEASE_CHECKS.map((key) => [key, { status: "not-run", observed: "", evidence: [] }])),
    findings: [],
  };
}

function main(args) {
  if (args.length === 1 && args[0] === "--template") {
    console.log(JSON.stringify(auditTemplate(), null, 2));
    return 0;
  }
  if (args.length !== 1 && (args.length !== 3 || args[1] !== "--commit")) {
    console.error("Usage: node scripts/portfolio-qa.mjs <audit.json> [--commit <candidate-sha>]\n       node scripts/portfolio-qa.mjs --template");
    return 2;
  }
  try {
    const [auditPath, , override] = args;
    const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
    const expectedCommit = override ?? execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    const audit = JSON.parse(readFileSync(auditPath, "utf8"));
    const result = evaluateAudit(audit, {
      expectedCommit,
      verifyArtifact: (artifact) => checkEvidenceFile(dirname(resolve(auditPath)), artifact),
    });
    for (const { journey, viewport, score } of result.scores) console.log(`${journey}/${viewport}: ${score.toFixed(4)}/10`);
    for (const { practice, viewport, score } of result.designScores ?? []) console.log(`design/${practice}/${viewport}: ${score.toFixed(2)}/10`);
    for (const error of result.errors) console.error(`FAIL ${error}`);
    console.log(result.passed ? "PASS: portfolio QA evidence gate" : "FAIL: portfolio QA evidence gate");
    return result.passed ? 0 : 1;
  } catch (error) {
    console.error(`Could not evaluate audit: ${error.message}`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
