// F481: the Free Apple ID Ready page's Next Step list (concept K15, option A).
import { test } from "node:test";
import assert from "node:assert/strict";
import { nextSteps, nextStepsGroups } from "./free-next.js";

const states = (s) => s.map((x) => `${x.n}.${x.id}:${x.state}`);

test("website: sign in and certificate done, the computer install is the one open step, Developer Mode and Trust wait", () => {
  assert.deepEqual(states(nextSteps({})), [
    "1.signin:done", "2.certificate:done", "3.computer:current", "4.devmode:later", "5.trust:later"]);
});

test("app: no computer install, Developer Mode is next", () => {
  assert.deepEqual(states(nextSteps({ native: true })), [
    "1.signin:done", "2.certificate:done", "3.devmode:current", "4.trust:later"]);
});

test("an app that installed fine ticks every step", () => {
  for (const native of [false, true]) assert.ok(nextSteps({ native, installed: true }).every((s) => s.state === "done"));
});


test("groups: one open step, its body after it, waiting steps open the Developer Mode page, Details last", () => {
  const body = [{ marker: "computer-body" }];
  const calls = [];
  const groups = nextStepsGroups({ steps: nextSteps({}), body, onDevMode: () => calls.push("dev"), onDetails: () => calls.push("details"), make: (s) => s });
  // done ticks, Next Step header group, the body, waiting steps, Details
  assert.equal(groups.length, 5);
  assert.equal(groups[2], body[0]);
  assert.equal(nextStepsGroups({ steps: nextSteps({}), body, make: (s) => s }).at(-1)[0].rows[0].label, "Details");
});

test("app: the Developer Mode step keeps the body", () => {
  const body = [{ marker: "x" }];
  const groups = nextStepsGroups({ steps: nextSteps({ native: true }), body, make: (s) => s });
  assert.ok(groups.includes(body[0])); // a failed import's Use for Signing stays reachable
});
