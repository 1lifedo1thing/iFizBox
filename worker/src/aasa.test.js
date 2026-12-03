// F492: node --test worker/src/aasa.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { aasa, aasaBody, isAasaPath } from "./aasa.js";

test("claims /app and /add for the listed app IDs", async () => {
  const body = aasaBody({ AASA_APP_IDS: "ABCDE12345.com.ryha.ifizbox, FGHIJ67890.com.ryha.ifizbox" });
  assert.deepEqual(body.applinks.details[0].appIDs, ["ABCDE12345.com.ryha.ifizbox", "FGHIJ67890.com.ryha.ifizbox"]);
  assert.deepEqual(body.applinks.details[0].components, [{ "/": "/app" }, { "/": "/add" }]);
});

test("claims nothing without a usable app ID", () => {
  for (const v of [undefined, "", "nope", "ABCDE12345.com.other.app"]) assert.deepEqual(aasaBody({ AASA_APP_IDS: v }), { applinks: { details: [] } });
});

test("answers GET and HEAD as JSON, refuses the rest", async () => {
  const r = await aasa(new Request("https://ifizbox.com/.well-known/apple-app-site-association"), {});
  assert.equal(r.headers.get("content-type"), "application/json");
  assert.deepEqual(await r.json(), { applinks: { details: [] } });
  assert.equal((await aasa(new Request("https://ifizbox.com/x", { method: "HEAD" }), {})).status, 200);
  assert.equal((await aasa(new Request("https://ifizbox.com/x", { method: "POST" }), {})).status, 405);
  assert.ok(isAasaPath("/.well-known/apple-app-site-association") && !isAasaPath("/app"));
});
