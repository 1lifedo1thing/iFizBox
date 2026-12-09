// B571, B572: an AltStore source's own page, Wish List and Add Tweaks' sources don't wait for the slowest source: they open
// with the rows the loaded sources have and draw again as the rest land.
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
const create = globalThis.document.createElement;
globalThis.document.createElement = (tag) => {
  const n = create(tag);
  n.clientHeight = 800;
  n.scrollTop = 0;
  n.offsetTop = 0;
  return n;
};

const { getBackend } = await import("../backend.js");

globalThis.innerWidth = 320;
const key = (n) => `alt:https://example.test/${n}.json`;
const uri = (n) => `https://example.test/${n}.json`;
const body = (n) => JSON.stringify({ name: n, identifier: `test.${n}`, apps: [{ name: `App ${n}`,
  bundleIdentifier: `test.app.${n}`, category: "utilities",
  versions: [{ version: "1.0", date: new Date().toISOString(), downloadURL: `https://example.test/${n}.ipa`, size: 1 }] }] });

const waiting = new Map();
const answer = (n) => waiting.get(uri(n)).resolve(body(n));
const records = ["one", "stuck"].map((n) => ({ key: key(n), kind: "altstore", uri: uri(n), name: n, updated: Date.now(), error: null }));

const backend = getBackend();
backend.sources = async () => records.map((r) => ({ ...r }));
backend.text = (u) => new Promise((resolve) => waiting.set(u, { resolve }));

const settle = () => new Promise((r) => setTimeout(r, 500));
const ended = (promise) => Promise.race([Promise.resolve(promise).then(() => true), settle().then(() => false)]);

const { catalog } = await import("../catalog.js");
const { renderAltSource } = await import("./altstore.js");
const browse = await import("./browse.js");
const { sourceTweakRows } = await import("./tweaks.js");

test("an AltStore source's page opens while another source never answers", async () => {
  catalog.ensure();
  await settle();
  answer("one");
  await settle();
  const page = fakePage();
  const done = renderAltSource(page, { tab: "sources", path: [key("one")] }, key("one"));
  assert.equal(await ended(done), true, "the page's draw ended");
  assert.match(page.textContent, /App one/);
  assert.equal(catalog.loading(), true);
});

test("Wish List opens with the rows it has, then draws the source that lands", async () => {
  browse.wishlist().set("test.app.one", true);
  browse.wishlist().set("test.app.stuck", true);
  const page = Object.assign(fakePage(), { clientHeight: 800, scrollTop: 0 });
  const done = browse.renderWishlist(page, { tab: "home", path: ["wishlist"] });
  assert.equal(await ended(done), true);
  await settle();
  assert.match(page.textContent, /App one/);
  assert.doesNotMatch(page.textContent, /App stuck/);
  answer("stuck");
  await settle();
  assert.match(page.textContent, /App stuck/);
});

test("Add Tweaks' source list answers from the loaded sources", async () => {
  assert.equal(await ended(sourceTweakRows()), true);
});

// B572: a row's hold menu and its swipe act with the rows the loaded sources have, while "stuck" never answers.
async function stuckRow() {
  if (!records.some((r) => r.key === key("slow"))) {
    records.push({ key: key("slow"), kind: "altstore", uri: uri("slow"), name: "slow", updated: Date.now(), error: null });
    catalog.ensure();
    await settle();
  }
  backend.queue = () => {};
  const page = Object.assign(fakePage(), { clientHeight: 800, scrollTop: 0 });
  const rows = [{ id: "pkg.one", name: "One", key: key("one"), version: "1.0", section: "x" }];
  const list = browse.packageList(page, { tab: "home", path: [] }, rows);
  await settle();
  const row = list.el.querySelector(".pkg-row");
  row._.a.setAttribute("href", "#/x");
  Object.defineProperty(row, "isConnected", { value: true });
  row.getBoundingClientRect = () => ({ left: 0, top: 300, width: 320, height: 44, bottom: 344 });
  return { list, row };
}
const touch = (row, x) => ({ target: row, clientX: x, clientY: 10, pointerId: 1, isPrimary: true, button: 0 });

test("a row's hold menu opens at once while a source never answers", async () => {
  const { list, row } = await stuckRow();
  assert.equal(catalog.loading(), true);
  list.el.fire("pointerdown", touch(row, 100));
  await new Promise((r) => setTimeout(r, 1200));
  const menu = globalThis.document.body.children.find((c) => c.className === "menu" || /menu/.test(c.className ?? ""));
  assert.ok(menu, "the hold menu is up");
  list.el.fire("pointerup", touch(row, 100));
});

test("a row's swipe queues it at once while a source never answers", async () => {
  const { installQueue } = await import("../queue.js");
  const { list, row } = await stuckRow();
  list.el.fire("pointerdown", touch(row, 300));
  await settle();
  list.el.fire("pointermove", touch(row, 285));
  list.el.fire("pointermove", touch(row, 100));
  await settle();
  list.el.fire("pointerup", touch(row, 100));
  await settle();
  assert.ok(installQueue.get("pkg.one"), "the swipe queued the row");
});
