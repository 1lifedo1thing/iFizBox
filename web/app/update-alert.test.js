// B560: an update alert's refresh counts from the tap, so what waits for it (Changes' loading rows where nothing is
// stored, screens/changes.js) knows before the first source is fetched.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("app.js runs the alert's refresh through onUpdateAlert", () => {
  const src = readFileSync(new URL("./app.js", import.meta.url), "utf8");
  const line = src.split("\n").find((l) => l.startsWith('addEventListener("ifizbox:update-alert"'));
  assert.match(line ?? "", /onUpdateAlert/, "the alert's listener must mark the refresh before the lazy load");
});

test("marked as refreshing at once, until the alert's refresh ended", async () => {
  const { onUpdateAlert, refreshing } = await import("./update-alert.js");
  let finish;
  const refresh = () => new Promise((r) => { finish = r; });
  const alert = onUpdateAlert({ refresh });
  assert.equal(refreshing(), true, "marked at once, before the refresh has begun");
  await Promise.resolve();
  await Promise.resolve();
  finish();
  await alert;
  assert.equal(refreshing(), false);
});

test("a refresh that throws still clears the mark", async () => {
  const { onUpdateAlert, refreshing } = await import("./update-alert.js");
  await onUpdateAlert({ refresh: () => { throw new Error("no"); } });
  assert.equal(refreshing(), false);
});
