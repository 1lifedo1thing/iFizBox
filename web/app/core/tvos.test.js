// B514: tvOS builds in AltStore sources (core/altparse.js): marked from the source, never what an iPhone installs.
// The shapes are IPAVault's (https://fastsign.dev/repo.json): no platform field, one entry per build, tvOS written
// only in the IPA's file name or the app's name.
import test from "node:test";
import assert from "node:assert/strict";
import { parseAltSource, appStanza, runsOn } from "./altparse.js";
import { createCatalog, altVersionList } from "./catalog.js";

const entry = (name, file, version, minOSVersion, extra = {}) => ({
  name, bundleIdentifier: "com.stremio.pal", ...extra,
  versions: [{ version, minOSVersion, downloadURL: `https://cdn.example/ipas/${encodeURIComponent(file)}` }],
});
const parse = (...apps) => parseAltSource({ name: "IPAVault", apps }).apps;
const platforms = (app) => app.versions.map((v) => v.platform ?? "ios");

const MIXED = [
  entry("Stremio", "1552-Stremio 2.1.3 b28 (tvOS).ipa", "2.1.3", "17.0", { platform: "tvOS" }),
  entry("Stremio", "1551-Stremio 2.1.3 b28 (iOS).ipa", "2.1.3", "15.0"),
  entry("Stremio", "1538-Stremio 2.1.2 b27 (iOS).ipa", "2.1.2", "15.0"),
];

test("an app with iOS and tvOS IPAs installs the iOS one, even when the tvOS one is listed first", () => {
  const [app] = parse(...MIXED);
  assert.deepEqual(platforms(app), ["tvos", "ios", "ios"]);
  for (const ios of ["16.0", "18.0", null]) {
    const st = appStanza(app, null, ios);
    assert.equal(st.downloadURL, app.versions[1].downloadURL);
    assert.equal(st.minOSVersion, "15.0");
    assert.deepEqual(platforms(st.ipa), ["ios", "ios"]);
  }
});

test("a tvOS build's range is no part of the iOS check", () => {
  const [app] = parse(...MIXED);
  assert.equal(runsOn(app.versions[0], "26.0"), false);
  assert.equal(runsOn(app.versions[0], null), false);
  assert.equal(appStanza(app, null, "14.0"), null); // no iOS build runs there, and the tvOS one never counts
  const history = altVersionList(app, "18.0");
  assert.deepEqual(history.map((v) => [v.runs, v.candidate]), [[false, false], [true, true], [true, false]]);
  const catalog = createCatalog();
  catalog.loadAlt("alt:https://x.example/repo.json", { name: "IPAVault", apps: MIXED }, "16.0");
  assert.equal(catalog.package("com.stremio.pal").stanza.version, "2.1.3");
});

test("where tvOS is written: only a platform field, never a name (F473)", () => {
  const of = (name, file, extra) => platforms(parse(entry(name, file, "1.0", "17.0", extra))[0])[0];
  assert.equal(of("Kodi", "kodi.ipa", { platform: "tvOS" }), "tvos");
  assert.equal(of("Kodi", "kodi.ipa", { platform: "appletvos" }), "tvos");
  assert.equal(of("Kodi (tvOS)", "kodi.ipa", { platform: "iOS" }), "ios");
  // names, folders and file names say nothing
  assert.equal(of("Infuse", "Infuse_8.5.11_tvOS_premium.ipa"), "ios");
  assert.equal(of("tvOS ONLY!! - TwitchUnblock", "TwitchUnblockTV 0.1.57.ipa"), "ios");
  assert.equal(of("MAME4tvOS", "mame.ipa"), "ios");
  assert.equal(of("Kodi", "tvos/kodi.ipa"), "ios");
});

test("a 1.x app's one version is marked by its platform field too", () => {
  const [app] = parse({ name: "Kodi", platform: "tvOS", bundleIdentifier: "a.b", version: "1.0", downloadURL: "https://x.example/Kodi.ipa" });
  assert.deepEqual(platforms(app), ["tvos"]);
  const [named] = parse({ name: "Kodi", bundleIdentifier: "a.b", version: "1.0", downloadURL: "https://x.example/Kodi-tvOS.ipa" });
  assert.deepEqual(platforms(named), ["ios"]);
});

test("an app with tvOS builds only stays listed, with no iOS range from them", () => {
  const [app] = parse(entry("Infuse Pro", "Infuse.ipa", "8.5.11", "18.5", { platform: "tvOS" }));
  const st = appStanza(app, null, "17.0");
  assert.equal(st.version, "8.5.11");
  assert.equal(st.minOSVersion, undefined);
  assert.equal(st.ipa.versions.length, 1);
});

test("F473: the list row says tvos only when the source's field does", () => {
  const catalog = createCatalog();
  catalog.loadAlt("alt:https://x.example/repo.json", { name: "IPAVault", apps: [
    entry("Stremio", "a.ipa", "1.0", "17.0", { platform: "tvOS", bundleIdentifier: "a.tv" }),
    entry("Kodi (tvOS)", "kodi-tvOS.ipa", "1.0", "15.0", { bundleIdentifier: "a.ios" })] }, "16.0");
  assert.equal(catalog.package("a.tv").row.tvos, true);
  assert.equal(catalog.package("a.ios").row.tvos, undefined);
});

// B517: the IPA's own platform (kept on the device) decides which build Install gets.
import { withKnownPlatforms, pickBuild } from "./appbuilds.js";
import { savedInfo, checkIpa, clearIpaMemory } from "./ipainfo.js";

const ver = (v, file) => ({ version: v, downloadURL: `https://cdn.example/${file}.ipa` });
const never = () => { throw new Error("no sheet"); };

test("B517: an unmarked tvOS IPA is not the build; a wrongly marked iOS one is", async () => {
  const list = [ver("2.0", "a"), { ...ver("1.9", "b"), platform: "tvos" }];
  const info = { "https://cdn.example/a.ipa": { platform: "tvos" }, "https://cdn.example/b.ipa": { platform: "ios" } };
  const infoOf = (u) => info[u] ?? null;
  assert.deepEqual(withKnownPlatforms(list, infoOf).map((x) => x.platform ?? "ios"), ["tvos", "ios"]);
  assert.equal((await pickBuild(list, list[0], never, infoOf)).downloadURL, "https://cdn.example/b.ipa");
  assert.equal(await pickBuild(list, list[0], never, () => null), list[0]);
});

test("B517: an answer kept before the platform was asked for is asked again", async () => {
  const items = new Map();
  const store = { getItem: (k) => items.get(k) ?? null, setItem: (k, v) => items.set(k, v) };
  const url = "https://cdn.example/x.ipa";
  store.setItem("ifizbox.ipainfo." + url, JSON.stringify({ minOSVersion: "15.0", from: "ipa", at: 1 }));
  assert.equal(savedInfo(store, url, 5), null);
  clearIpaMemory();
  const info = await checkIpa(url, { get: async () => ({ minOSVersion: "15.0", platform: "tvos" }), store, queue: (f) => f() });
  assert.equal(info.platform, "tvos");
  assert.equal(savedInfo(store, url, 5).platform, "tvos");
});
