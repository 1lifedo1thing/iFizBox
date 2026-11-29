import { test } from "node:test";
import assert from "node:assert/strict";
import { createHttpBackend, BackendError, SITE_REFUSED } from "./backend-http.js";
import { detectSource } from "./core/sources/add.js";

function fakeFetch(handler) {
  const calls = [];
  const fn = async (url) => {
    calls.push(url);
    return handler(new URL(url, "http://site.test"));
  };
  return { fn, calls };
}

test("packages() asks the proxy with kind=packages and reads the headers", async () => {
  const { fn, calls } = fakeFetch(() => new Response("Package: a\n", {
    headers: { "X-Source-URL": "https://r.test/Packages.xz", "X-Cache": "HIT" },
  }));
  const b = createHttpBackend({ fetchFn: fn });
  const r = await b.packages("https://r.test/");
  assert.deepEqual(r, { text: "Package: a\n", source: "https://r.test/Packages.xz", cached: true });
  const u = new URL(calls[0], "http://site.test");
  assert.equal(u.pathname, "/api/fetch");
  assert.equal(u.searchParams.get("url"), "https://r.test/");
  assert.equal(u.searchParams.get("kind"), "packages");
});

test("errors carry the proxy's code and upstream status", async () => {
  // B519: as the Worker answers it: the repo's status on the response, { error, code } and no `status` field.
  for (const status of [404, 429, 503]) {
    const { fn } = fakeFetch(() => Response.json({ error: `upstream answered HTTP ${status}`, code: "upstream" }, { status }));
    const b = createHttpBackend({ fetchFn: fn });
    await assert.rejects(b.text("https://r.test/x"), (e) => e instanceof BackendError && e.code === "upstream" &&
      e.status === status);
  }
});

test("only an upstream failure has a status", async () => {
  const { fn } = fakeFetch(() => Response.json({ error: "cannot connect", code: "network" }, { status: 502 }));
  const b = createHttpBackend({ fetchFn: fn });
  await assert.rejects(b.text("https://r.test/"), (e) => e.code === "network" && e.status === undefined);
});

test("non-JSON 429 and network failures map to codes", async () => {
  let b = createHttpBackend({ fetchFn: async () => new Response("slow down", { status: 429 }) });
  await assert.rejects(b.text("https://r.test/"), { code: "rate_limited" });
  b = createHttpBackend({ fetchFn: async () => { throw new TypeError("offline"); } });
  await assert.rejects(b.text("https://r.test/"), { code: "network" });
});

// F471: what the Worker sends when the source itself answers 403: its status, { error, code } and no `status`.
const refusing = () => Response.json({ error: "upstream answered HTTP 403", code: "upstream" }, { status: 403 });

test("a source that answers the proxy 403 is said to refuse the website", async () => {
  const { fn } = fakeFetch(refusing);
  const b = createHttpBackend({ fetchFn: fn });
  await assert.rejects(b.text("https://r.test/repo.json"), { code: "upstream", status: 403, message: SITE_REFUSED });
  assert.match(SITE_REFUSED, /doesn't allow the website.*app/);
});

test("Add Source keeps that message when nothing at the address can be read", async () => {
  const { fn } = fakeFetch(refusing);
  const b = createHttpBackend({ fetchFn: fn });
  await assert.rejects(detectSource(b, "https://r.test/repo.json"), { kind: "verification", message: SITE_REFUSED });
});

test("the proxy's own refusal keeps its message", async () => {
  const { fn } = fakeFetch(() => Response.json({ error: "a private address", code: "refused" }, { status: 403 }));
  const b = createHttpBackend({ fetchFn: fn });
  await assert.rejects(b.text("https://r.test/"), { code: "refused", message: "a private address" });
});
