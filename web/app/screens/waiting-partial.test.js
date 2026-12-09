// B571: an AltStore source's own page, Wish List and Add Tweaks' sources don't wait for the slowest source: they open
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
