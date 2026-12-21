import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { checkEvidenceFile, PASS_SCORE, PASS_SCORE_HUNDREDTHS, scoreHundredths, VIEWPORTS } from "./portfolio-qa.mjs";

export const lenses = ["anchor-and-grouping", "familiarity-and-reach", "choice-and-disclosure", "feedback-and-recovery", "accessibility-and-type"];
export const CONCEPT_RUBRIC_VERSION = "2.0.0";
const coreJourneys = ["case-proof", "contact-discovery", "version-navigation"];
export const conceptJourneys = Object.freeze({
  b: Object.freeze([...coreJourneys]),
  c: Object.freeze([...coreJourneys, "interactive-sample"]),
});
const notPlaceholder = (v) => typeof v === "string" && v.trim().length >= 18 && !/^(todo|tbd|not tested|placeholder)/i.test(v.trim());
export function conceptErrors(review, expectedCommit, verify) {
  const errors = [];
  if (review?.rubricVersion !== CONCEPT_RUBRIC_VERSION) errors.push(`rubricVersion must be ${CONCEPT_RUBRIC_VERSION}.`);
  if (typeof expectedCommit !== "string" || !/^[a-f0-9]{40}$/.test(expectedCommit) || review?.commit !== expectedCommit) errors.push("Review does not match the exact candidate commit.");
  if (!["b", "c"].includes(review?.version)) errors.push("Select one proposed concept (b or c).");
  const journeys = ["b", "c"].includes(review?.version) ? conceptJourneys[review.version] : [];
  const evidence = new Map();
  for(const row of Array.isArray(review?.artifacts) ? review.artifacts : []) {
    if (!row || typeof row.id !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(row.id) || evidence.has(row.id) || !notPlaceholder(row.description)) {
      errors.push("Invalid or duplicate artifact."); continue;
    }
    const bad = typeof verify === "function" ? verify(row) : "artifact verifier unavailable";
    evidence.set(row.id,!bad);
    if (bad) errors.push(`Artifact ${row.id}: ${bad}`);
  }
  const hasEvidence = (result) => notPlaceholder(result?.observed) && Array.isArray(result.evidence) &&
    result.evidence.length > 0 && result.evidence.every(id=>evidence.get(id)===true);
  for (const viewport of VIEWPORTS) for (const journey of journeys) {
    const walkthrough = review?.scores?.[viewport]?.[journey];
    const label = `${viewport}/${journey}`;
    if (!notPlaceholder(walkthrough?.environment) || !notPlaceholder(walkthrough?.steps)) {
      errors.push(`${label}: specify browser, OS, viewport, route and task steps.`);
    }
    for (const lens of lenses) {
      const result = walkthrough?.lenses?.[lens];
      const value = scoreHundredths(result?.score);
      if (!hasEvidence(result) || value === null) {
        errors.push(`${label}/${lens}: needs observed evidence and a score from 0 to 10 with at most two decimal places.`);
      } else if (value < PASS_SCORE_HUNDREDTHS) {
        errors.push(`${label}/${lens}: ${(value / 100).toFixed(2)}/10 is below ${PASS_SCORE}.`);
      }
    }
  }
  for(const blocker of Array.isArray(review?.blockers)?review.blockers:[]) {
    if(blocker?.status!=="resolved" || !hasEvidence(blocker)) errors.push("At least one blocker is open or has no retest evidence.");
  }
  if (!Array.isArray(review?.blockers)) errors.push("List blockers explicitly, even if there are none.");
  const study=review?.study;
  if(!hasEvidence(study)||study?.mode!=="moderated-human"||study.consentConfirmed!==true||
    !Number.isInteger(study.participants)||study.participants<3||study.tasksPassed!==true)
    errors.push("Real moderated participant evidence is required. Simulation does not count.");
  return errors;
}

export function conceptTemplate(version) {
  if (!["b", "c"].includes(version)) throw new Error("Select b or c when generating the private audit template.");
  const emptyWalkthrough = () => ({
    environment: "",
    steps: "",
    lenses: Object.fromEntries(lenses.map((lens) => [lens, { score: null, observed: "", evidence: [] }])),
  });
  return {
    rubricVersion: CONCEPT_RUBRIC_VERSION,
    commit: "",
    version,
    artifacts: [],
    scores: Object.fromEntries(VIEWPORTS.map((viewport) => [
      viewport,
      Object.fromEntries(conceptJourneys[version].map((journey) => [journey, emptyWalkthrough()])),
    ])),
    blockers: [],
    study: { mode: "not-run", participants: 0, consentConfirmed: false, tasksPassed: false, observed: "", evidence: [] },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    if (process.argv[2] === "--template") {
      console.log(JSON.stringify(conceptTemplate(process.argv[3]), null, 2));
      process.exit(0);
    }
    const file=resolve(process.argv[2]);
    const commit=process.argv[3]??execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
    const errors=conceptErrors(JSON.parse(readFileSync(file,"utf8")),commit,(a)=>checkEvidenceFile(dirname(file),a));
    for(const error of errors) console.error(error);
    console.log(errors.length?"FAIL: not ready to adopt":"PASS: concept review evidence gate");
    process.exitCode=errors.length?1:0;
  } catch(error) { console.error(error.message); process.exitCode=2; }
}
