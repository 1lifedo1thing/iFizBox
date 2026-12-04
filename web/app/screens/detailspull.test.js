// F499: an app's details page refetches its source on a pull and draws again (screens/detailspull.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { refreshPage } from "./detailspull.js";

function fakeBody({ connected = true } = {}) {
  const body = { isConnected: connected, children: [{ className: "pull-clip" }, { className: "group" }], cleared: null,
    replaceChildren(...k) { body.cleared = k; body.children = k; } };
  return body;
}

test("F499: the source is refetched, then the page drawn from the newest row; the pull area stays", async () => {
  const body = fakeBody();
  const calls = [];
  const ok = await refreshPage(body, "*", "app1", async (f) => calls.push(["draw", f]),
    { retry: async (k) => { calls.push(["retry", k]); return true; }, fresh: async () => ({ v: 2, key: "alt:x" }) });
  assert.equal(ok, true);
  assert.deepEqual(calls, [["retry", "alt:x"], ["draw", { v: 2, key: "alt:x" }]]); // the package's source, not the route's "*"
  assert.deepEqual(body.cleared, [{ className: "pull-clip" }]);
});

test("F499: a refresh that did not run, or a page that went away, leaves the page as it is", async () => {
  const body = fakeBody();
  assert.equal(await refreshPage(body, "k", "i", async () => assert.fail("drawn"), { retry: async () => false, fresh: async () => ({}) }), false);
  const gone = fakeBody({ connected: false });
  assert.equal(await refreshPage(gone, "k", "i", async () => assert.fail("drawn"), { retry: async () => true, fresh: async () => ({}) }), false);
  assert.equal(body.cleared, null);
});
