// B569: an IPA opened from Files, and a source's app page, call an app installed only when this exact IPA and version
// is what's installed: another build or version of the same bundle ID reads Install.
import { test } from "node:test";
import assert from "node:assert/strict";
import { thisIpaInstalled, queuedIdOf, queuedSheet } from "./myipas.js";
import { trackingSection } from "./altstore.js";
import { createAppQueue, appNavLabel } from "../core/appqueue.js";
import { memoryAppStore, pageInstall } from "../core/installed.js";
import { saveInstalledIpa } from "../core/myipas.js";
import { copySource } from "../core/exactipa.js";
import { pageHandle } from "../nav/go.js";
import { withDocument } from "../fakes.test-helper.js";

const ID = "com.x.demo";
const ENTRY = { file: "My Demo.ipa", name: "Demo", bundleId: ID, version: "2.0" };
const signedAs = (url, version = "2.0") => ({ bundleId: ID, originalBundleId: ID, name: "Demo", version, url });
// the phone can't say (iOS 27: apps.isInstalled answers nothing), so the shell's signed record does
const native = (apps) => ({ call: async (m) => (m === "signing.installed" ? { apps } : { installed: {} }) });
const ask = (apps, { records = [], mode = "sideload", from = null } = {}) =>
  thisIpaInstalled(ENTRY, { mode, native: native(apps), records: async () => records, from });

test("opened IPA: a signed app of the same bundle ID at another version, or from another IPA, is not this one", async () => {
  assert.equal(await ask([signedAs("library:My%20Demo.ipa", "1.0")]), false, "this file name, an older version");
  assert.equal(await ask([signedAs("library:Other.ipa")]), false, "another file at the same version");
  assert.equal(await ask([signedAs("https://s/demo.ipa")]), false, "a download at the same version");
  assert.equal(await ask([], { records: [{ id: ID, version: "2.0", key: "library:Other.ipa" }] }), false);
  assert.equal(await ask([], { records: [{ id: ID, version: "2.0", key: "alt:https://s" }] }), false);
});

test("opened IPA: this file at this version is installed", async () => {
  assert.equal(await ask([signedAs("library:My%20Demo.ipa")]), true);
  assert.equal(await ask([], { records: [{ id: ID, version: "2.0", key: "library:My Demo.ipa" }] }), true);
  const phone = { call: async () => ({ installed: { [ID]: true } }) };
  const records = async () => [{ id: ID, version: "2.0", key: "library:My Demo.ipa" }];
  assert.equal(await thisIpaInstalled(ENTRY, { mode: "jailbreak", native: phone, records }), true);
  assert.equal(await thisIpaInstalled(ENTRY, { mode: "jailbreak", native: phone, records: async () => [] }), false,
    "on the phone some other way");
});

test("opened IPA: queued, its button's sheet clears it or installs again", async () => {
  const q = createAppQueue();
  assert.equal(queuedIdOf(ENTRY.file, q), null);
  q.add({ id: ID, mode: "install", version: "2.0", library: ENTRY.file });
  assert.equal(queuedIdOf(ENTRY.file, q), ID);
  assert.equal(queuedIdOf("Other.ipa", q), null);
  await queuedSheet(ENTRY.file, { queue: q, sheet: async () => 0 });
  assert.equal(queuedIdOf(ENTRY.file, q), null);
});

test("opened IPA: the copy an install saved in My IPAs is the installed one", async () => {
  const kept = new Map();
  const before = globalThis.localStorage;
  globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) };
  try {
    const call = async (m) => (m === "library.list" ? { ipas: [] } : { file: ENTRY.file, ipas: [ENTRY] });
    await saveInstalledIpa({ url: "https://s/demo.ipa", bundleId: ID, version: "2.0" }, { call });
    assert.equal(copySource(ENTRY.file), "https://s/demo.ipa");
    const from = copySource(ENTRY.file);
    assert.equal(await ask([signedAs("https://s/demo.ipa")], { from }), true);
    assert.equal(await ask([signedAs("https://s/other.ipa")], { from }), false);
  } finally {
    globalThis.localStorage = before;
  }
});

const APP = { bundleIdentifier: ID, name: "Demo", sourceUrl: "https://s/apps.json",
  versions: [{ version: "2.0", downloadURL: "https://s/demo2.ipa" }, { version: "1.0", downloadURL: "https://s/demo1.ipa" }] };
const PKG = { key: "alt:https://s/apps.json", row: { id: ID }, stanza: { kind: "ipa", ipa: APP } };

async function barLabelFor(signed) {
  return withDocument(async (doc) => {
    const item = doc.createElement("div"), body = doc.createElement("div"), right = doc.createElement("div");
    const button = doc.createElement("button");
    right.className = "nav-right";
    button.className = "bar-button";
    button.textContent = "Install";
    right.append(button);
    item.append(right);
    pageHandle(item, body);
    const section = trackingSection(APP, PKG, null, body, { store: async () => memoryAppStore([]), signedOf: async () => signed });
    body.append(section);
    await section.drawn;
    return button.textContent;
  });
}

test("source app page: a signature from another IPA or another version reads Install", async () => {
  assert.equal(await barLabelFor(signedAs("library:Demo.ipa", "1.0")), "Install");
  assert.equal(await barLabelFor(signedAs("library:Demo.ipa")), "Install", "another IPA at the same version");
  assert.equal(await barLabelFor(signedAs("https://elsewhere/demo.ipa")), "Install");
  assert.equal(await barLabelFor(signedAs("https://s/demo2.ipa", "1.9")), "Install", "the link now serves another version");
});

test("source app page: this app's IPA and version reads Modify, an older one Upgrade, and a queued app Modify", async () => {
  assert.equal(await barLabelFor(signedAs("https://s/demo2.ipa")), "Modify");
  assert.equal(await barLabelFor(signedAs("https://s/demo1.ipa", "1.0")), "Upgrade", "one of its own older IPAs: F505's blue Upgrade, Modify on the gear");
  const q = createAppQueue();
  q.add({ id: ID, mode: "install", version: "2.0", url: "https://s/demo2.ipa" });
  assert.equal(appNavLabel({ queued: Boolean(q.get(ID)) }), "Modify");
});

test("pageInstall: a signature credited to this source still counts at any version", () => {
  const signed = { ...signedAs("library:x.ipa", "0.9"), credit: { name: "Demo", source: APP.sourceUrl, key: PKG.key } };
  assert.equal(pageInstall([], ID, signed, PKG.key, APP).signed, signed);
});
