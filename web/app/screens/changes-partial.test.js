// B567: Changes fills in as sources land. A source that never answers, or fails, holds back no other: the rows of the
// rest arrive one source at a time, and a failed source keeps the copy stored from its last load.
// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from "node:test";
import assert from "node:assert/strict";
import { fakeDocument, fakePage, fakeIndexedDB, memStorage } from "../fakes.test-helper.js";

globalThis.indexedDB = fakeIndexedDB();
globalThis.localStorage = memStorage();
globalThis.fetch = async () => { throw new Error("offline"); };
globalThis.document = fakeDocument();
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
globalThis.cancelAnimationFrame = clearTimeout;
// The fake DOM parses no HTML and has no layout: give pull to refresh the nodes it looks up in its own, and every
// node a screen's height, so the virtual list draws its rows.
const create = globalThis.document.createElement;
globalThis.document.createElement = (tag) => {
  const n = create(tag);
  n.clientHeight = 800;
  n.scrollTop = 0;
  n.offsetTop = 0;
  Object.defineProperty(n, "innerHTML", { configurable: true, set(html) {
    if (!String(html).includes("pull-refresh")) return;
    const area = create("div");
    area.className = "pull-refresh";
    for (const c of ["pull-title", "pull-time"]) { const s = create("span"); s.className = c; area.append(s); }
    n.append(area);
  } });
  return n;
};

const { getBackend } = await import("../backend.js");
const { openIndexCache } = await import("../core/cache.js");

// One AltStore source per name, each with one app of its own dated today.
const key = (n) => `alt:https://example.test/${n}.json`;
const uri = (n) => `https://example.test/${n}.json`;
const body = (n) => JSON.stringify({ name: n, identifier: `test.${n}`, apps: [{ name: `App ${n}`, bundleIdentifier: `test.app.${n}`,
  versions: [{ version: "1.0", date: new Date().toISOString(), downloadURL: `https://example.test/${n}.ipa`, size: 1 }] }] });

const waiting = new Map(); // uri -> { resolve, reject }
const answer = (n) => waiting.get(uri(n)).resolve(body(n));
const names = ["one", "two", "bad", "stuck"];
const records = names.map((n) => ({ key: key(n), kind: "altstore", uri: uri(n), name: n, updated: Date.now(), error: null }));

const backend = getBackend();
backend.sources = async () => records.map((r) => ({ ...r }));
backend.text = (u) => new Promise((resolve, reject) => waiting.set(u, { resolve, reject }));

// "bad" loaded fine once before: its copy is stored, older than its last refresh.
const stored = await openIndexCache();
await stored.put(`altstore:${uri("bad")}`, body("bad"));
records[2].updated = Date.now() + 1000;

const settle = () => new Promise((r) => setTimeout(r, 400));

test("rows arrive one source at a time; a hung and a failed source hold nothing back", async () => {
  const changes = await import("./changes.js");
  const { catalog } = await import("../catalog.js");
  const reported = [];
  catalog.onLoadFailed((bad) => reported.push(...bad.map((f) => f.title)));
  const page = fakePage();
  const results = () => page.textContent;
  const listed = () => names.filter((n) => results().includes(`App ${n}`));

  changes.init({ setBadge() {} });
  changes.render(page, { tab: "changes", path: [] }, { setBadge() {} }, { rightButton: () => null });
  await settle();
  assert.deepEqual(listed(), ["bad"], "the stored copy lists while every fetch is still out");

  waiting.get(uri("bad")).reject(new Error("HTTP 500"));
  answer("one");
  await settle();
  assert.deepEqual(listed(), ["one", "bad"], "one landed; two and stuck are still out");

  answer("two");
  await settle();
  assert.deepEqual(listed(), ["one", "two", "bad"], "two landed; stuck never answers");
  assert.deepEqual(reported, ["bad"], "the failed source is told to the reload bar, without waiting for stuck");

  // A refresh lands while "stuck" is still out: the changed source is fetched at once, not after it; one whose
  // refresh failed is not asked again and keeps its copy.
  waiting.clear();
  Object.assign(records[0], { updated: Date.now() + 2000 });
  Object.assign(records[1], { updated: Date.now() + 2000, error: "Not Responding" });
  catalog.ensure();
  await settle();
  assert.deepEqual([...waiting.keys()], [uri("one")]);
  waiting.get(uri("one")).resolve(body("one").replace("App one", "App one renamed"));
  await settle();
  assert.match(results(), /App one renamed/);
  assert.deepEqual(listed(), ["one", "two", "bad"]);
});

test("a source that never answers doesn't leave the catalog loading for ever", async () => {
  const { catalog } = await import("../catalog.js");
  const reported = [];
  catalog.onLoadFailed((bad) => reported.push(...bad.map((f) => f.title)));
  assert.equal(catalog.loading(), true);
  catalog.setLoadTimeout(100);
  records[3].updated = Date.now() + 3000; // asked again: the first, still unanswered, is no longer waited for
  await catalog.ensure();
  assert.equal(catalog.loading(), false);
  assert.deepEqual(reported, ["stuck"]);
});
