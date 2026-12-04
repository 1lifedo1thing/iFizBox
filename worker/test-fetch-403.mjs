// B543: a host that refuses the APT user agent with 403 (fastsign.dev, behind Cloudflare's bot rules) is asked once
// more as a named JSON client; a 403 that stays is passed on; a Range request is not retried.
// SPDX-License-Identifier: GPL-3.0-or-later
import assert from "node:assert/strict";
import { upstream } from "./src/index.js";

const calls = [];
const picky = async (url, init) => {
  calls.push(init.headers);
  return init.headers.Accept === "application/json" ? new Response("{}", { status: 200 }) : new Response("no", { status: 403 });
};
const r = await upstream("https://fastsign.example/repo.json", { fetcher: picky });
assert.equal(r.status, 200);
assert.equal(calls.length, 2);
assert.match(calls[1]["User-Agent"], /link preview/);

calls.length = 0;
const never = async (url, init) => { calls.push(init.headers); return new Response("no", { status: 403 }); };
assert.equal((await upstream("https://x.example/a.json", { fetcher: never })).status, 403);
assert.equal(calls.length, 2);

calls.length = 0;
assert.equal((await upstream("https://x.example/a.ipa", { fetcher: never, range: "bytes=5-" })).status, 403);
assert.equal(calls.length, 1);
console.log("ok");
