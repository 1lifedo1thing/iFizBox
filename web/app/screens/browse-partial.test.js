// B568: a package page, Search and Browse don't wait for the slowest source: they answer from what the catalog holds
// and draw again as sources land.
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
// As changes-partial.test.js: the nodes pull to refresh looks up, and a screen's height for the virtual list.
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

const key = (n) => `alt:https://example.test/${n}.json`;
const uri = (n) => `https://example.test/${n}.json`;
const body = (n, version = "1.0") => JSON.stringify({ name: n, identifier: `test.${n}`, apps: [{ name: `App ${n}`,
  bundleIdentifier: `test.app.${n}`, category: "utilities",
  versions: [{ version, date: new Date().toISOString(), downloadURL: `https://example.test/${n}.ipa`, size: 1 }] }] });

const waiting = new Map(); // uri -> { resolve }
const answer = (n) => waiting.get(uri(n)).resolve(body(n));
const records = ["one", "two", "stuck"].map((n) => ({ key: key(n), kind: "altstore", uri: uri(n), name: n,
  updated: Date.now(), error: null }));

const backend = getBackend();
backend.sources = async () => records.map((r) => ({ ...r }));
backend.text = (u) => new Promise((resolve) => waiting.set(u, { resolve }));

const settle = () => new Promise((r) => setTimeout(r, 500));
// Whether `promise` ended in good time: the code under test never ends it while a source is out.
const ended = (promise) => Promise.race([Promise.resolve(promise).then(() => true), settle().then(() => false)]);

const browse = await import("./browse.js");
const { catalog } = await import("../catalog.js");

const packageRoute = (n) => ({ tab: "changes", path: [browse.keyedToken(`test.app.${n}`, key(n))] });
const open = (route) => {
  const page = Object.assign(fakePage(), { clientHeight: 800, scrollTop: 0 }); // so the virtual list draws its rows
  return { page, done: browse.render(page, route, { rightButton: () => null }) };
};

test("an app page opens while another source never answers", async () => {
  catalog.ensure();
  await settle();
  answer("one");
  await settle();
  const { page } = open(packageRoute("one"));
  await settle();
  assert.match(page.textContent, /App one/);
  assert.equal(catalog.loading(), true);
});

test("an app page for a source still out fills in when that source lands", async () => {
  const { page } = open({ tab: "changes", path: [browse.keyedToken("test.app.two", "*")] });
  await settle();
  assert.doesNotMatch(page.textContent, /App two|not found/);
  answer("two");
  await settle();
  assert.match(page.textContent, /App two/);
});

test("a page drawn from part of the sources is drawn again when its entry or its dependency problems arrive", async () => {
  const stanza = { kind: "deb", package: "tree", version: "1" };
  const body = { isConnected: true };
  const drawn = [];
  const run = (page, { now = { stanza }, problems = [], loading = false } = {}) => browse.refreshPackagePages(new Map([["r", page]]),
    { fresh: async () => now, deps: async () => ({ problems }), loading: () => loading, history: async () => null,
      redraw: (p) => drawn.push(p.id), label: () => {} });
  await run({ id: "only", body, pkg: { stanza, installedOnly: true } });
  await run({ id: "still", body, pkg: { stanza }, depsHeld: true }, { loading: true, problems: [{}] });
  await run({ id: "solved", body, pkg: { stanza }, depsHeld: true });
  await run({ id: "broken", body, pkg: { stanza }, depsHeld: true }, { problems: [{}] });
  assert.deepEqual(drawn, ["only", "broken"]);
});

test("Search and Browse's lists answer from what is stored", async () => {
  assert.equal(await ended(catalog.partial.search("App")), true);
  assert.deepEqual((await catalog.partial.search("App")).map((r) => r.name).sort(), ["App one", "App two"]);

  const section = open({ tab: "sources", path: ["*", browse.token("section", "*")] });
  await settle();
  assert.match(section.page.textContent, /App one/);

  const list = fakePage();
  browse.renderSearchableList(list, { tab: "home", path: ["browse", "all"] }, () => catalog.partial.list(), {});
  await settle();
  assert.match(list.textContent, /App two/);
  assert.doesNotMatch(list.textContent, /App stuck/);

  answer("stuck");
  await settle();
  assert.match(list.textContent, /App stuck/, "the open list draws the source that landed");
  assert.match(section.page.textContent, /App stuck/);
});
