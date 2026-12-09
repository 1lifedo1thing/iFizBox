// F504: which package pages show the blue Upgrade (and the Modify icon beside it).
import test from "node:test";
import assert from "node:assert/strict";
import { upgradeShown } from "./browse.js";

const page = (versions, stanza = { kind: "apt", package: "x" }) => ({ pkg: { stanza }, history: { versions }, id: "x" });

test("an installed package with a newer version shows Upgrade", () => {
  assert.equal(upgradeShown(page([{ keys: ["a"] }, { installed: true, keys: [] }])), true);
});
test("installed and up to date: plain Modify", () => {
  assert.equal(upgradeShown(page([{ installed: true, keys: ["a"] }, { keys: ["b"] }])), false);
});
test("not installed: Install", () => {
  assert.equal(upgradeShown(page([{ keys: ["a"] }])), false);
});
test("an app (ipa) never does here", () => {
  assert.equal(upgradeShown(page([{ keys: ["a"] }, { installed: true, keys: [] }], { kind: "ipa" })), false);
});
test("no page, no Upgrade", () => {
  assert.equal(upgradeShown(undefined), false);
});
