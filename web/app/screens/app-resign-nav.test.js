// F507: a signed app whose signature is expired or inside the re-sign window gets a Re-sign job for its nav bar.
import test from "node:test";
import assert from "node:assert/strict";
import { resignDueJob } from "./altstore.js";

const now = new Date("2026-12-09T00:00:00Z");
const day = 86400000;
const rec = (days) => ({ bundleId: "com.x.app", name: "App", version: "1.0", expires: new Date(now.getTime() + days * day).toISOString() });

test("expired: a Re-sign job", () => {
  const job = resignDueJob(rec(-1), { now, window: 2 });
  assert.equal(job.mode, "resign");
  assert.equal(job.id, "com.x.app");
});
test("expires within the window: a job; outside it: none", () => {
  assert.ok(resignDueJob(rec(1), { now, window: 2 }));
  assert.equal(resignDueJob(rec(5), { now, window: 2 }), null);
});
test("no signature record or no expiry: none", () => {
  assert.equal(resignDueJob(null, { now, window: 2 }), null);
  assert.equal(resignDueJob({ bundleId: "a" }, { now, window: 2 }), null);
});
