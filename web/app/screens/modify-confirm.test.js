// B580: every action of the Modify sheet (Upgrade, Reinstall, Install, Downgrade, Remove) queues the loud way, so
// Confirm opens. Only a row's swipe and a hold queue quietly.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createAppQueue } from "../core/appqueue.js";
import { jbModifyQueue } from "./browse.js";
import { jailbreakModify, appPageAction } from "./altstore-actions.js";
import { queueApp } from "./queue.js";

const pkg = { key: "alt:https://s/", row: { id: "com.x.a", name: "A" }, stanza: { kind: "ipa", ipa: { bundleIdentifier: "com.x.a", name: "A",
  sourceUrl: "https://s/", versions: [{ version: "3.0", downloadURL: "https://s/a3.ipa" }, { version: "2.0", downloadURL: "https://s/a2.ipa" },
    { version: "1.0", downloadURL: "https://s/a1.ipa" }] } } };
const store = (version) => async () => ({ all: async () => (version ? [{ id: "com.x.a", version, name: "A" }] : []) });
const noHolds = { has: () => false, set: async () => {} };
const noIv = { get: () => null, set: () => {} };

// Runs the sheet picking `label` (and `then` for the version list); -> the add events the queue saw.
async function jbPick(label, installed, then = null) {
  const q = createAppQueue(), events = [];
  q.subscribe((e) => events.push(e));
  const m = jbModifyQueue(pkg, null, { queue: q, store: store(installed) });
  const ask = async (o) => (o.title === "Downgrade to" ? o.buttons.indexOf(then) : o.buttons.indexOf(label));
  await jailbreakModify(pkg, { ...m, ask, store: store(installed), holds: noHolds, iv: noIv, remove: async (a) => m.remove(a), history: () => {} });
  return events.filter((e) => e.type === "add");
}

for (const [label, installed, then] of [["Upgrade", "2.0"], ["Reinstall", "3.0"], ["Downgrade", "2.0", "1.0"], ["Remove", "2.0"]]) {
  test(`jailbreak Modify: ${label} queues loud (Confirm opens)`, async () => {
    const adds = await jbPick(label, installed, then);
    assert.equal(adds.length, 1);
    assert.equal(Boolean(adds[0].quiet), false);
  });
}

test("jailbreak Install (not installed) queues loud", async () => {
  const q = createAppQueue(), events = [];
  q.subscribe((e) => events.push(e));
  await jbModifyQueue(pkg, null, { queue: q, store: store(null) }).install({ version: "3.0" });
  assert.deepEqual(events.map((e) => [e.type, Boolean(e.quiet)]), [["add", false]]);
});

// The sideload build: the sheet's adds go through queueApp, which opens Confirm.
async function sidePick(label, installed, then = null) {
  const q = createAppQueue(), opened = [], events = [];
  q.subscribe((e) => events.push(e));
  const add = (j, o) => queueApp(j, { ...o, open: (qq) => opened.push(qq) });
  const ask = async (o) => (o.title === "Downgrade to" ? o.buttons.indexOf(then) : o.buttons.indexOf(label));
  await appPageAction(pkg, null, { queue: q, add, ask, mode: "sideload", ready: async () => true, store: store(installed),
    signedOf: async () => null, iv: noIv });
  return { opened, adds: events.filter((e) => e.type === "add") };
}
for (const [label, installed, then] of [["Upgrade", "2.0"], ["Reinstall", "3.0"], ["Downgrade", "2.0", "1.0"]]) {
  test(`sideload Modify: ${label} queues loud and opens Confirm`, async () => {
    const { opened, adds } = await sidePick(label, installed, then);
    assert.equal(adds.length, 1);
    assert.equal(Boolean(adds[0].quiet), false);
    assert.equal(opened.length, 1);
  });
}

test("apt Modify sheet: Upgrade, Reinstall, Install, Remove, Downgrade go through the backend's loud queue", () => {
  const src = readFileSync(new URL("./browse.js", import.meta.url), "utf8");
  const sheet = src.slice(src.indexOf("async function packageActions("));
  const body = sheet.slice(0, sheet.indexOf("return sheet(title, actions);"));
  assert.doesNotMatch(body, /quiet/);
  for (const op of ["Upgrade", "Reinstall", "Remove", "Install"]) assert.match(body, new RegExp(`label: "${op}", run: \\(\\) => queue\\(`));
  assert.match(body, /label: "Downgrade", run: \(\) => sheet\(.*queue\(/);
  const native = readFileSync(new URL("../backend-native.js", import.meta.url), "utf8");
  assert.match(native, /queue: \(job\) => q\.add\(job\),/);
});
