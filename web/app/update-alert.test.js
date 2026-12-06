// B560: Changes opened from an update push waits for the refresh the push starts, instead of drawing the old catalog.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { listAfterFetch } from "./screens/changes.js";

test("app.js runs the alert's refresh through onUpdateAlert", () => {
  const src = readFileSync(new URL("./app.js", import.meta.url), "utf8");
  const line = src.split("\n").find((l) => l.startsWith('addEventListener("ifizbox:update-alert"'));
  assert.match(line ?? "", /onUpdateAlert/, "the alert's listener must mark the refresh before the lazy load");
});

test("Changes reads only after the alert's refresh ended, even when it has not started fetching yet", async () => {
  const { onUpdateAlert, refreshing } = await import("./update-alert.js");
  const order = [];
  let finish;
  const refresh = () => new Promise((r) => { finish = r; });
  // the push: the alert fires, the router draws Changes in the same turn, before the refresh has begun
  const alert = onUpdateAlert({ refresh });
  assert.equal(refreshing(), true, "marked at once");
  const listed = listAfterFetch({ refreshing, read: () => { order.push("read"); return "list"; },
    settled: () => new Promise((r) => { const t = setInterval(() => { if (!refreshing()) { clearInterval(t); r(); } }, 5); }) });
  await new Promise((r) => setTimeout(r, 30));
  assert.deepEqual(order, [], "Changes still waits");
  order.push("refresh landed");
  finish();
  await alert;
  assert.equal(await listed, "list");
  assert.deepEqual(order, ["refresh landed", "read"]);
  assert.equal(refreshing(), false);
});

test("a refresh that throws still clears the mark", async () => {
  const { onUpdateAlert, refreshing } = await import("./update-alert.js");
  await onUpdateAlert({ refresh: () => { throw new Error("no"); } });
  assert.equal(refreshing(), false);
});
