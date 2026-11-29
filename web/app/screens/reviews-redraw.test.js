// B518a: the Reviews tab after a change. Drawing it again after a post or delete keeps what is on screen until the
// answer is in (a skeleton there made the page jump to the top) and keeps Report as Malicious; More Reviews stays when
// the next page can't be fetched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fakeDocument as fakeDom } from "../fakes.test-helper.js";

globalThis.document = fakeDom();
const { reviewsTab } = await import("./reviews.js");

const all = (n, out = []) => { for (const c of n.children ?? []) { out.push(c); all(c, out); } return out; };
const byText = (n, text) => all(n).find((x) => x.tagName === "BUTTON" && x.textContent === text);

const mine = { id: "me00000000000000", stars: 4, title: "Mine", name: "N", text: "My words", version: "1.0", date: 1, updated: 1 };
const page = (extra = {}) => ({ enabled: true, average: 4, count: 1, histogram: [0, 1, 0, 0, 0], reviews: [mine], more: false, mine, ...extra });

test("B518a: after a delete the tab keeps its content until the new list is in, and keeps Report as Malicious", async () => {
  let answer = null;
  let asked = 0;
  const api = {
    list: () => (asked++ ? new Promise((res) => { answer = res; }) : Promise.resolve(page())),
    remove: async () => ({ ok: true }),
  };
  const pane = document.createElement("div");
  let reported = 0;
  await reviewsTab(pane, { id: "com.example.app", build: true, api, confirmDelete: async () => true, malicious: () => reported++ });
  const clicked = byText(pane, "Delete Review").click();
  while (!answer) await new Promise((r) => setImmediate(r));
  assert.ok(!all(pane).some((x) => x.dataset?.pending), "no skeleton while it is asked again");
  assert.ok(byText(pane, "Report as Malicious"), "the old content stays");
  assert.equal(pane.inert, true, "and takes no taps meanwhile");
  answer(page({ average: null, count: 0, histogram: [0, 0, 0, 0, 0], reviews: [], mine: null }));
  await clicked;
  assert.equal(pane.inert, false);
  assert.equal(byText(pane, "Delete Review"), undefined);
  await byText(pane, "Report as Malicious").click();
  assert.equal(reported, 1);
});

test("B518a: More Reviews stays when the next page can't be fetched, and works on the next tap", async () => {
  const older = { ...mine, id: "bb00000000000000", title: "Older" };
  const pages = [page({ more: true, mine: null }), { enabled: false, error: "network", reviews: [], more: false }, page({ reviews: [older], mine: null })];
  const asked = [];
  const api = { list: async (id, n = 0) => { asked.push(n); return pages.shift(); } };
  const pane = document.createElement("div");
  await reviewsTab(pane, { id: "com.example.app", api });
  await byText(pane, "More Reviews…").click();
  assert.ok(byText(pane, "More Reviews…"));
  assert.equal(byText(pane, "More Reviews…").disabled, false);
  await byText(pane, "More Reviews…").click();
  assert.deepEqual(asked, [0, 1, 1], "the same page again");
  assert.ok(all(pane).some((x) => x.textContent === "2. Older"));
});
