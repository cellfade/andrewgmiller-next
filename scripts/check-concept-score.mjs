import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { checkEvidenceFile } from "./portfolio-qa.mjs";

export const lenses = ["anchor-and-grouping", "familiarity-and-reach", "choice-and-disclosure", "feedback-and-recovery", "accessibility-and-type"];
const axes = ["desktop", "mobile"];
const notPlaceholder = (v) => typeof v === "string" && v.trim().length >= 18 && !/^(todo|tbd|not tested|placeholder)/i.test(v.trim());
export function conceptErrors(review, expectedCommit, verify) {
  const errors = [];
  if (!/^[a-f0-9]{40}$/.test(expectedCommit) || review?.commit !== expectedCommit) errors.push("Review does not match the exact candidate commit.");
  if (!["b", "c"].includes(review?.version)) errors.push("Select one proposed concept (b or c).");
  const evidence = new Map();
  for(const row of Array.isArray(review?.artifacts) ? review.artifacts : []) {
    if (!row || typeof row.id !== "string" || evidence.has(row.id) || !notPlaceholder(row.description)) {
      errors.push("Invalid or duplicate artifact."); continue;
    }
    const bad = verify(row);
    evidence.set(row.id,!bad);
    if (bad) errors.push(`Artifact ${row.id}: ${bad}`);
  }
  const hasEvidence = (result) => notPlaceholder(result?.observed) && Array.isArray(result.evidence) &&
    result.evidence.length > 0 && result.evidence.every(id=>evidence.get(id)===true);
  for(const axis of axes) for(const lens of lenses){
    const result=review?.scores?.[axis]?.[lens];
    if(!hasEvidence(result)||!Number.isInteger(result?.score)||result.score<8||result.score>10) {
      errors.push(`${axis}/${lens}: needs observed evidence and an integer score of at least 8/10.`);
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

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const file=resolve(process.argv[2]);
    const commit=process.argv[3]??execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
    const errors=conceptErrors(JSON.parse(readFileSync(file,"utf8")),commit,(a)=>checkEvidenceFile(dirname(file),a));
    for(const error of errors) console.error(error);
    console.log(errors.length?"FAIL: not ready to adopt":"PASS: concept review evidence gate");
    process.exitCode=errors.length?1:0;
  } catch(error) { console.error(error.message); process.exitCode=2; }
}
