// F492: ifizbox://app?id=…&source=… (a shared app link tapped in the app, native/Sources/App.swift openWebpage).
// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from "node:test";
import assert from "node:assert/strict";
import { handleIncoming } from "./incoming.js";
import { format } from "./router.js";
import { freeEntitlements } from "./core/freeroute.js";

test("without a source it opens the app's page", async () => {
  const opened = [];
  assert.equal(await handleIncoming("ifizbox://app?id=com.x.y", { open: (r) => opened.push(r) }), "app");
  assert.deepEqual(opened, [format({ tab: "search", path: ["package:com.x.y"] })]);
});

test("with a source it hands the link to app.js's opener", async () => {
  const got = [];
  const link = "ifizbox://app?id=com.x.y&source=" + encodeURIComponent("https://a.example/apps.json");
  assert.equal(await handleIncoming(link, { appLink: async (l) => got.push(l), open: () => assert.fail("no route") }), "app");
  assert.deepEqual(got, [{ id: "com.x.y", source: "https://a.example/apps.json" }]);
});

test("a link without a usable id does nothing", async () => {
  assert.equal(await handleIncoming("ifizbox://app?id=", { open: () => assert.fail("no route"), appLink: () => assert.fail("none") }), "app");
});

test("a free profile's signing leaves out Associated Domains", () => {
  const out = freeEntitlements({ "com.apple.developer.associated-domains": ["applinks:ifizbox.com"], "application-identifier": "T.x" }, { Entitlements: {} });
  assert.equal("com.apple.developer.associated-domains" in out, false);
});
