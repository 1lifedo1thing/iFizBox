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
  entry("Stremio", "1552-Stremio 2.1.3 b28 (tvOS).ipa", "2.1.3", "17.0"),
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

test("where tvOS is written: the IPA's file name or folder, the app's name, a platform field", () => {
  const of = (name, file, extra) => platforms(parse(entry(name, file, "1.0", "17.0", extra))[0])[0];
  assert.equal(of("Infuse", "Infuse_8.5.11_tvOS_premium.ipa"), "tvos");
  assert.equal(of("tvOS ONLY!! - TwitchUnblock (v0.1.57) - IPAVault", "TwitchUnblockTV 0.1.57.ipa"), "tvos");
  assert.equal(of("Modded Spotify tvOS ONLY!!", "Spotify.ipa"), "tvos");
  assert.equal(of("MAME4tvOS", "mame.ipa"), "tvos");
  assert.equal(of("Kodi", "tvos/kodi.ipa"), "tvos");
  assert.equal(of("Kodi", "kodi.ipa", { platform: "tvOS" }), "tvos");
  assert.equal(of("Kodi (tvOS)", "kodi.ipa", { platform: "iOS" }), "ios");
  // both written, or the build's own file says iOS: iOS
  assert.equal(of("Stremio", "Stremio iOS tvOS.ipa"), "ios");
  assert.equal(of("Stremio (iOS & tvOS)", "stremio.ipa"), "ios");
  assert.equal(of("Remote for tvOS", "Remote-iOS.ipa"), "ios");
  assert.equal(of("Stremio", "stremio.ipa", { subtitle: "Builds: Stremio (iOS) Stremio (tvOS)" }), "ios");
  assert.equal(of("Photos", "PhotOSX.ipa"), "ios");
});

test("a 1.x app's one version is marked too", () => {
  const [app] = parse({ name: "Kodi", bundleIdentifier: "a.b", version: "1.0", downloadURL: "https://x.example/Kodi-tvOS.ipa" });
  assert.deepEqual(platforms(app), ["tvos"]);
});

test("an app with tvOS builds only stays listed, with no iOS range from them", () => {
  const [app] = parse(entry("tvOS ONLY!! - Infuse Pro", "Infuse_tvOS.ipa", "8.5.11", "18.5"));
  const st = appStanza(app, null, "17.0");
  assert.equal(st.version, "8.5.11");
  assert.equal(st.minOSVersion, undefined);
  assert.equal(st.ipa.versions.length, 1);
});
