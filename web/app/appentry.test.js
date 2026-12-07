// B562: a source with different apps under one bundle ID (YTPlus, YTKACE): a marked one gets its own updates only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCatalog } from "./core/catalog.js";
import { memoryAppStore, installedIds, isInstalledRow, pageInstall } from "./core/installed.js";
import { withEntries } from "./core/altstore.js";
import { dayGroups, filterGroups, ownPicks } from "./core/changes.js";
import { withAppUpgrades } from "./app-updates.js";
import { toggleMarked } from "./screens/altstore-marks.js";
import { queueUpgrades, itemsOf } from "./screens/changes.js";
import { findApp, candidates } from "./screens/installed.js";
import { offers, updatesFor, badgeFor } from "../../worker/src/push.js";

const ID = "com.google.ios.youtube";
const A = "https://a.example/apps.json", B = "https://b.example/apps.json";
const KA = `alt:${A}`, KB = `alt:${B}`;
const app = (name, ...versions) => ({ name, bundleIdentifier: ID,
  versions: versions.map((version) => ({ version, downloadURL: `https://a.example/${name}-${version}.ipa` })) });

// What a person does: open YTPlus's page in source `key`, tap Mark as Installed; then what Changes and Installed read.
async function marked(sources) {
  const cat = createCatalog();
  for (const [key, apps] of Object.entries(sources)) cat.loadAlt(key, { name: key, apps });
  const find = async (id, name, key) => cat.appPackage(id, name, key);
  const plus = cat.appPackage(ID, "YTPlus", KA);
  const store = memoryAppStore();
  await toggleMarked(plus.stanza.ipa, plus, null, { store: async () => store, signedOf: async () => null });
  const records = await store.all();
  const up = await withAppUpgrades({ available: [], ignored: [] }, [], { mode: "web", store: async () => store,
    lookup: async (id, key, name) => cat.appPackage(id, name, key), versions: {}, settle: null, installedPkgs: async () => [] });
  const installed = installedIds(null, await withEntries(records, find));
  const inScope = cat.list("*", "*").filter((r) => isInstalledRow(installed, r)).map((r) => r.name);
  return { cat, find, records, up, installed, inScope, plus };
}

const offered = (up) => up.available.map((r) => `${r.name} ${r.version}`);

for (const [order, apps] of [["YTKACE listed first", [app("YTKACE", "20.0"), app("YTPlus", "19.0")]],
  ["YTPlus listed first", [app("YTPlus", "19.0"), app("YTKACE", "20.0")]]]) {
  test(`one source, ${order}: no YTKACE update, Installed scope has YTPlus alone`, async () => {
    const { up, inScope, records, cat } = await marked({ [KA]: apps });
    assert.deepEqual(offered(up), []);
    assert.deepEqual(inScope, ["YTPlus"]);
    // Installed's rows: the newest on offer is YTPlus's own
    const rows = await candidates(records, async (id, name, key) => cat.appPackage(id, name, key));
    assert.equal(rows.get(ID).version, "19.0");
  });
}

test("a real newer YTPlus still shows, opens and queues YTPlus", async () => {
  const { cat, records, find } = await marked({ [KA]: [app("YTKACE", "20.0"), app("YTPlus", "19.0")] });
  cat.loadAlt(KA, { name: "A", apps: [app("YTKACE", "20.0"), app("YTPlus", "19.5", "19.0")] });
  const up = await withAppUpgrades({ available: [], ignored: [] }, [], { mode: "web", store: async () => memoryAppStore(records),
    lookup: async (id, key, name) => cat.appPackage(id, name, key), versions: {}, settle: null, installedPkgs: async () => [] });
  assert.deepEqual(offered(up), ["YTPlus 19.5"]);
  const [row] = up.available;
  assert.equal(row.id, ID);
  assert.equal(row.entry, `${ID}~ytplus`);
  const jobs = await queueUpgrades(up.available, { pkgOf: async (id, key) => cat.package(id, key), add: () => {} });
  assert.deepEqual(jobs.map((j) => [j.id, j.name, j.version, j.key]), [[ID, "YTPlus", "19.5", KA]]);
  // its day row sits under the upgrade; YTKACE's is its own app's and stays in All
  const day = Date.now();
  const groups = [{ day, rows: cat.list("*", "*").map((r) => ({ ...r, change: "updated", seen: day })) }];
  const items = itemsOf(groups, "en", up, { now: day, installed: installedIds(null, await withEntries(records, find)) });
  assert.deepEqual(items.filter((i) => i.id).map((i) => `${i.change} ${i.name}`), ["upgrade YTPlus", "updated YTKACE"]);
});

test("the two in different sources: YTKACE's newer copy is no update, and not in the Installed scope", async () => {
  const { up, installed, cat, find, records } = await marked({ [KA]: [app("YTPlus", "19.0")], [KB]: [app("YTKACE", "20.0")] });
  assert.deepEqual(offered(up), []);
  const rows = cat.list("*", "*");
  const own = ownPicks(rows, await withEntries(records, find)).map(([key, id]) => cat.row(id, key));
  const day = Date.now();
  const seen = [...rows, ...own].map((r) => ({ id: r.id, key: r.key, version: r.version, first: day, date: day }));
  const shown = filterGroups(dayGroups(seen, rows, { own, now: day }), { scope: "installed", installed, now: day });
  assert.deepEqual(shown.flatMap((g) => g.rows).map((r) => r.name), ["YTPlus"]);
});

test("YTKACE's page doesn't read installed, so offers no upgrade; YTPlus's does", async () => {
  const { cat, records } = await marked({ [KA]: [app("YTKACE", "20.0"), app("YTPlus", "19.0")] });
  const page = (id) => cat.package(id, KA).stanza.ipa;
  assert.equal(pageInstall(records, ID, null, KA, page(ID)).rec, null);
  assert.equal(pageInstall(records, ID, null, KA, page(`${ID}~ytplus`)).rec?.name, "YTPlus");
});

test("the source drops YTPlus, YTKACE stays: nothing is offered", async () => {
  const { cat, records } = await marked({ [KA]: [app("YTKACE", "20.0"), app("YTPlus", "19.0")] });
  // the source still lists two apps under the ID, neither of them the marked one
  cat.loadAlt(KA, { name: "A", apps: [app("YTKACE", "20.0"), app("YTLite", "21.0")] });
  assert.equal(cat.appPackage(ID, records[0].name, KA), null);
});

test("Installed's row opens YTPlus's own page, never another app on its bundle ID", async () => {
  const { cat, records } = await marked({ [KA]: [app("YTKACE", "20.0"), app("YTPlus", "19.0")] });
  const ask = async (id, key) => cat.package(id, key);
  const own = async (id, name, key) => cat.appPackage(id, name, key);
  assert.equal((await findApp(ID, KA, ask, records[0], own)).stanza.name, "YTPlus");
  cat.remove(KA);
  cat.loadAlt(KB, { name: "B", apps: [app("YTKACE", "20.0"), app("YTLite", "21.0")] });
  assert.equal(await findApp(ID, KA, ask, records[0], own), null);
  cat.remove(KB);
  cat.loadAlt(KB, { name: "B", apps: [app("YTKACE", "20.0")] }); // another source's lone app on the ID
  assert.equal(await findApp(ID, KA, ask, records[0], own), null);
});

test("the background check and push badge follow the watched app's own entry", () => {
  const source = (plus) => offers({ apps: [app("YTKACE", "20.0"), app("YTPlus", plus)] });
  const device = { apps: [{ id: ID, name: "YTPlus", version: "19.0", source: A }], known: [], notified: [] };
  assert.deepEqual(updatesFor(device, { [A]: source("19.0") }), []);
  assert.equal(badgeFor(device, { [A]: source("19.0") }), 0);
  assert.deepEqual(updatesFor(device, { [A]: source("19.5") }).map((u) => u.version), ["19.5"]);
});
