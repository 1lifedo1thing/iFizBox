// F509: what the row says about extensions left out for being App Store encrypted.
import test from "node:test";
import assert from "node:assert/strict";
import { leftOutKinds, leftOutLine } from "./signing.js";

const five = [
  "PlugIns/W.appex|com.apple.widgetkit-extension",
  "PlugIns/C.appex|com.apple.usernotifications.content-extension",
  "PlugIns/S.appex|com.apple.usernotifications.service-extension",
  "PlugIns/X.appex|com.apple.widgetkit-extension",
  "PlugIns/Y.appex|com.apple.widgetkit-extension",
];

test("the done line counts the extensions and names what they did", () => {
  assert.equal(leftOutLine("Installed", five), "Installed without 5 extensions: widgets and rich notifications");
  assert.equal(leftOutLine("Installed", ["PlugIns/A.appex|com.apple.share-services"]), "Installed without 1 extension: sharing");
});

test("nothing left out, no line; an unknown point says other extensions", () => {
  assert.equal(leftOutLine("Installed", []), null);
  assert.equal(leftOutLine("Installed", undefined), null);
  assert.equal(leftOutKinds(["PlugIns/A.appex|"]), "other extensions");
});
