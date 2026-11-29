// node worker/test-source-agent.mjs: B516, a source that answers 403 to anyone but AltStore is asked once more as
// AltStore through /api/fetch; the private-address refusal and the size cap still hold.
import assert from "node:assert/strict";
import w, { FETCH_MAX_BYTES } from "./src/index.js";

const asked = [];
const run = async (url, answer) => {
  asked.length = 0;
  const FETCH = async (u, init = {}) => {
    const ua = new Headers(init.headers).get("User-Agent");
    asked.push(ua);
    const r = answer(ua);
    Object.defineProperty(r, "url", { value: String(u) });
    return r;
  };
  const env = { FETCH, FETCH_RATE: "0", HOST_RATE: "0", UPLOAD_RATE: "0" };
  return w.fetch(new Request(`https://ifizbox.example/api/fetch?url=${encodeURIComponent(url)}`), env);
};
const altOnly = (then) => (ua) => (ua.startsWith("AltStore/") ? then() : new Response("no", { status: 403 }));
const source = () => new Response('{"apps":[]}', { headers: { "Content-Type": "application/json" } });

let r = await run("https://fastsign.example/repo.json", altOnly(source));
assert.equal(r.status, 200);
assert.deepEqual(await r.json(), { apps: [] });
assert.equal(asked.length, 2);
assert.match(asked[0], /^Telesphoreo /);
assert.match(asked[1], /^AltStore\//);

// A host that doesn't mind is asked once.
r = await run("https://open.example/repo.json", source);
assert.equal(r.status, 200);
assert.equal(asked.length, 1);

// Still refused as AltStore: the 403 goes back, after those two.
r = await run("https://shut.example/repo.json", () => new Response("no", { status: 403 }));
assert.equal(r.status, 403);
assert.equal((await r.json()).code, "upstream");
assert.equal(asked.length, 2);

// The second answer is capped like the first.
r = await run("https://big.example/repo.json", altOnly(() => new Response("x", { headers: { "Content-Length": String(FETCH_MAX_BYTES + 1) } })));
assert.equal(r.status, 413);

// A private address is never asked, under either name.
r = await run("http://127.0.0.1/repo.json", altOnly(source));
assert.equal(r.status, 403);
assert.equal(asked.length, 0);

console.log("source agent: ok");
