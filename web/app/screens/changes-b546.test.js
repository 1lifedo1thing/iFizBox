// B546: Changes lists its updates only after the sources are fetched, so an update row and the app page behind it read
// the same fresh copy. A refresh under way (globalThis.ifizboxRefreshing, screens/sources.js) holds the list back.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fakeIndexedDB } from "../fakes.test-helper.js";

globalThis.indexedDB = fakeIndexedDB();
globalThis.fetch = async () => { throw new Error("offline"); };

test("listAfterFetch: nothing is listed until the refresh ends, then the fresh copy is read", async () => {
  const m = await import("./changes.js");
  assert.equal(typeof m.listAfterFetch, "function");
  const log = [];
  let release;
  const fetched = new Promise((r) => { release = r; });
  const stale = { v: "1.0" };
  const p = m.listAfterFetch({ refreshing: () => true, settled: () => fetched, read: async () => { log.push(`read ${stale.v}`); return stale.v; } });
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual(log, [], "no rows while the sources are being fetched");
  stale.v = "2.0"; // the fetch landed the newer copy
  release();
  assert.equal(await p, "2.0");
  assert.deepEqual(log, ["read 2.0"]);
  assert.equal(await m.listAfterFetch({ refreshing: () => false, settled: () => assert.fail("no wait"), read: async () => "x" }), "x");
});
