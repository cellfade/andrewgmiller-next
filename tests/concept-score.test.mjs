import assert from "node:assert/strict";
import test from "node:test";
import { conceptErrors, lenses } from "../scripts/check-concept-score.mjs";
const commit="a".repeat(40);
const observed="The moderator recorded contribution and decision recall against the task.";
const evidence={observed,evidence:["moderation-notes"]};
function fixture() {
  const score=()=>Object.fromEntries(lenses.map(lens=>[lens,{score:8,...evidence}]));
  return {commit,version:"b",artifacts:[{id:"moderation-notes",description:"Synthetic reviewer notes for the unit test."}],scores:{desktop:score(),mobile:score()},study:{mode:"moderated-human",participants:5,consentConfirmed:true,tasksPassed:true,...evidence},blockers:[]};
}
test("concept score passes a fully evidenced fixture at eight on every lens",()=>assert.deepEqual(conceptErrors(fixture(),commit,()=>null),[]));
test("strong desktop cannot cover a poor mobile lens or untested participants",()=>{
  const review=fixture(); review.scores.mobile["anchor-and-grouping"].score=7;
  review.scores.desktop["anchor-and-grouping"].score=10; review.study.mode="agent";
  review.blockers=[{status:"open"}];
  assert.match(conceptErrors(review,commit,()=>null).join("\n"),/mobile\/anchor-and-grouping[\s\S]*open[\s\S]*participant/);
});
test("an empty draft never passes",()=>assert(conceptErrors({},commit,()=>null).length>0));
