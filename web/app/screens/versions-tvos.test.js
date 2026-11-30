// B514a: the Versions list's line for a tvOS build (screens/browse.js versionSub, altstore.js osRange): its range is
// tvOS's, with no "Needs", and its row is greyed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { versionSub, versionCell } from "./browse.js";
import { osRange } from "./altstore.js";
import { parseAltSource } from "../core/altparse.js";
import { altVersionList } from "../core/catalog.js";
import { withDocument } from "../fakes.test-helper.js";

const build = (file, minOSVersion, platform) => ({
  name: "Stremio", bundleIdentifier: "com.stremio.pal", platform,
  versions: [{ version: "2.1.3", minOSVersion, downloadURL: `https://cdn.example/${file}` }],
});
const history = (...apps) => altVersionList(parseAltSource({ name: "IPAVault", apps }).apps[0], "18.0");

test("an iOS and a tvOS version: each line names its own system, the tvOS one without Needs", () => {
  const [tv, ios] = history(build("Stremio-tv.ipa", "17.0", "tvOS"), build("Stremio-iOS.ipa", "15.0"));
  assert.equal(versionSub(tv), "tvOS 17.0 or later");
  assert.equal(versionSub(ios), "iOS 15.0+");
  assert.deepEqual([tv.runs, ios.runs], [false, true]);
  withDocument(() => {
    const li = versionCell({ label: "Version 2.1.3", sub: versionSub(tv), unavailable: !(tv.runs && tv.installable) });
    assert.ok(li.classList.contains("unavailable"));
    assert.equal(li.querySelector(".version-go"), null);
  });
});

test("a tvOS build with no range says just tvOS", () => {
  const [tv] = history(build("Stremio-tv.ipa", undefined, "tvOS"));
  assert.equal(versionSub(tv), "tvOS");
});

test("a tvOS range with both ends, or only the top one; an iOS build that can't run still says Needs", () => {
  assert.equal(osRange({ platform: "tvos", minOSVersion: "15.0", maxOSVersion: "17" }), "tvOS 15.0 – 17");
  assert.equal(osRange({ platform: "tvos", maxOSVersion: "17" }), "tvOS 17 or earlier");
  assert.equal(versionSub({ runs: false, minOSVersion: "26.0" }), "Needs iOS 26.0+");
  assert.equal(versionSub({ runs: false }), "Needs another iOS version");
});
