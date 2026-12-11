// F503: Changes draws its upgrades as soon as they are known, without waiting for the whole recent-changes list
// (catalog.changes() over every package); the days follow, sliding in under them.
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
// As changes-partial.test.js: pull to refresh's own nodes, and a screen's height so the virtual list draws rows.
const slid = []; // the keyframes of every animation on a list row or header
const create = globalThis.document.createElement;
globalThis.document.createElement = (tag) => {
  const n = create(tag);
  n.clientHeight = 800;
  n.scrollTop = 0;
  n.offsetTop = 0;
  n.animate = (frames) => { if (String(n.className).includes("vlist-")) slid.push({ text: n.textContent, frames }); return {}; };
  Object.defineProperty(n, "innerHTML", { configurable: true, set(html) {
    if (!String(html).includes("pull-refresh")) return;
    const area = create("div");
    area.className = "pull-refresh";
    for (const c of ["pull-title", "pull-time"]) { const s = create("span"); s.className = c; area.append(s); }
    n.append(area);
  } });
  return n;
};

const { catalog } = await import("../catalog.js");

const row = (id, name, version) => ({ id, name, version, key: "src", change: "updated" });
let listDays; // resolves the slow catalog.changes()
catalog.ensure = async () => [];
catalog.loading = () => false;
catalog.partial.upgrades = async () => ({ available: [{ ...row("a.up", "Upgrade Me", "2.0"), installed: "1.0" }], ignored: [] });
catalog.partial.installed = async () => [{ id: "a.up", installed: "1.0" }, { id: "a.other", installed: "3.0" }];
catalog.partial.changes = () => new Promise((resolve) => { listDays = resolve; });
catalog.upgrades = catalog.partial.upgrades;

const settle = () => new Promise((r) => setTimeout(r, 100));
// Wait for what the test needs to see, not for a fixed time: under load the screen's async chain (and its
// animation-frame timers) takes as long as it takes. The deadline only ends a real hang.
const until = async (ok) => {
  const end = Date.now() + 30000;
  while (!ok() && Date.now() < end) await new Promise((r) => setTimeout(r, 5));
};

test("the upgrades draw before a slow catalog.changes() resolves; the days slide in under them", async () => {
  const changes = await import("./changes.js");
  const page = fakePage();
  const badges = [];
  const ctx = { setBadge: (tab, n) => badges.push(n) };
  changes.init(ctx);
  changes.render(page, { tab: "changes", path: [] }, ctx, { rightButton: () => null });
  await settle();

  assert.match(page.textContent, /Available Upgrades/);
  assert.match(page.textContent, /Upgrade Me/);
  assert.doesNotMatch(page.textContent, /No changes/);
  assert.equal(badges.at(-1), 1, "the badge counts without waiting either");
  assert.equal(slid.length, 0);

  listDays([{ day: Date.now(), rows: [row("a.other", "Something Else", "3.0")] }]);
  await settle();
  assert.match(page.textContent, /Something Else/);
  assert.match(page.textContent, /Upgrade Me/);
});

test("the rows that arrive after the upgrades slide in; the upgrades stay put", async () => {
  const changes = await import("./changes.js");
  const page = fakePage();
  const ctx = { setBadge() {} };
  listDays = null;
  catalog.partial.changes = () => new Promise((resolve) => { listDays = resolve; });
  // A fresh module state: its own copy of the screen, as a first open.
  const fresh = await import("./changes.js?fresh");
  assert.notEqual(fresh, changes);
  fresh.render(page, { tab: "changes", path: [] }, ctx, { rightButton: () => null });
  await until(() => /Upgrade Me/.test(page.textContent) && typeof listDays === "function");
  assert.match(page.textContent, /Upgrade Me/);
  slid.length = 0;
  listDays([{ day: Date.now(), rows: [row("a.other", "Something Else", "3.0")] }]);
  await until(() => /Something Else/.test(page.textContent) && slid.length >= 2);
  await settle(); // anything extra that would slide has had its say
  assert.match(page.textContent, /Something Else/);
  assert.equal(slid.length, 2, "the day's header and its row");
  assert.ok(slid.every((a) => !a.text.includes("Upgrade Me")));
  for (const a of slid) assert.deepEqual(Object.keys(a.frames[0]).sort(), ["opacity", "transform"]);
});
