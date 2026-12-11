// F520: ifizbox://renew-host and its result on the next launch
import { test } from "node:test";
import assert from "node:assert/strict";
import { handleIncoming } from "./incoming.js";
import { checkRenewResult, PENDING_KEY } from "./renewlink.js";

const mem = (v) => { const m = new Map(v ? [[PENDING_KEY, v]] : []); return { getItem: (k) => m.get(k) ?? null, setItem: (k, x) => m.set(k, x), removeItem: (k) => m.delete(k), m }; };
const native = (expires) => ({ call: async () => ({ apps: [{ bundleId: "com.kdt.livecontainer.ABCDE12345", expires }] }) });
const hud = () => { const log = []; const f = (t) => { log.push(t); return { hide() {} }; }; f.log = log; return f; };

test("renew-host reaches renewHost, with no alert", async () => {
  let ran = 0;
  assert.equal(await handleIncoming("ifizbox://renew-host", { renew: async () => { ran++; }, alert: () => { throw new Error("no alert"); } }), "renew");
  assert.equal(ran, 1);
});

test("next launch: a newer expiry shows the result once and clears the marker", async () => {
  const st = mem(JSON.stringify({ before: "2026-12-01T00:00:00Z", at: 0 }));
  const h = hud();
  const r = await checkRenewResult({ native: native("2026-12-08T00:00:00Z"), hud: h, storage: st, now: 5, later: (f) => f() });
  assert.equal(r.state, "renewed");
  assert.match(h.log[0], /expires 2026-12-08/);
  assert.equal(st.m.size, 0);
  assert.equal(await checkRenewResult({ native: native("2026-12-08T00:00:00Z"), hud: h, storage: st }), null);
});

test("next launch: a young marker with no change says nothing and stays", async () => {
  const st = mem(JSON.stringify({ before: "2026-12-01T00:00:00Z", at: 0 }));
  const h = hud();
  const r = await checkRenewResult({ native: native("2026-12-01T00:00:00Z"), hud: h, storage: st, now: 5 });
  assert.equal(r.state, "pending");
  assert.equal(h.log.length, 0);
  assert.equal(st.m.size, 1);
});
