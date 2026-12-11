import test from "node:test";
import assert from "node:assert/strict";
import { deviceError } from "./signing.js";
import { ipaError } from "./ipainstall.js";
import { deniedStatus } from "./insecureipa.js";

test("B586: a 403 download says what to do, not a bare status", () => {
  assert.equal(deniedStatus("network: the server answered 403"), 403);
  const e = deviceError(Object.assign(new Error("network: the server answered 403"), { code: "network" }), "LiveContainer");
  assert.match(e.message, /LiveContainer/);
  assert.match(e.message, /Retry/);
  assert.notEqual(e.message, "The server answered 403");
  const j = ipaError(Object.assign(new Error("network: the server answered 429"), { code: "network" }), "Delta");
  assert.match(j.message, /limiting/);
});
test("B587: the shell's refusal text with the refusing host still matches", () => {
  assert.equal(deniedStatus("network: the server answered 403 (release-assets.githubusercontent.com)"), 403);
});
test("B586: a 404 keeps its own wording", () => {
  assert.equal(deniedStatus("the server answered 404"), 0);
  assert.equal(deviceError({ code: "network", message: "the server answered 404" }, "D").message, "The server answered 404");
});
