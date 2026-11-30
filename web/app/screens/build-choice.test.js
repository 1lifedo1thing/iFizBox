// B514b: Install, Custom Install and Download IPA ask which build when a version has several IPAs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { installRows } from "./altstore.js";

const A = { version: "8.5.11", buildVersion: "100", downloadURL: "https://example.com/a/Infuse-arm64.ipa", size: 10 };
const B = { version: "8.5.11", buildVersion: "100", downloadURL: "https://example.com/b/Infuse-universal.ipa", size: 20 };
const TV = { version: "8.5.11", buildVersion: "100", platform: "tvos", downloadURL: "https://example.com/tv/Infuse-tv.ipa" };

const rowsOf = (builds, extra = {}) => {
  const log = { signed: [], custom: [], opened: [], asked: [] };
  const { rows } = installRows(A, "https://example.com/s.json", (u) => log.opened.push(u), () => {}, null, "Infuse",
    { site: false, jailbreak: false, custom: true, builds, sign: (o) => log.signed.push(o), customize: (o) => log.custom.push(o),
      ask: async (o) => { log.asked.push(o); return 1; }, ...extra });
  return { rows, log };
};

test("two builds: Install, Custom Install and Download IPA ask, then use the one picked", async () => {
  const { rows, log } = rowsOf([A, B, TV]);
  await rows.find((r) => r.label === "Install").onClick();
  await rows.find((r) => r.label === "Custom Install").onClick();
  await rows.find((r) => r.label === "Download IPA").onClick();
  assert.equal(log.asked.length, 3);
  assert.equal(log.signed[0].url, B.downloadURL);
  assert.equal(log.custom[0].url, B.downloadURL);
  assert.deepEqual(log.opened, [B.downloadURL]);
});

test("one build, or a tvOS twin: nothing is asked", async () => {
  const { rows, log } = rowsOf([A]);
  await rows.find((r) => r.label === "Install").onClick();
  assert.equal(log.asked.length, 0);
  assert.equal(log.signed[0].url, A.downloadURL);
});
