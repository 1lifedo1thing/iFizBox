// B594: the black run page's Apps | Log switcher (nav/progress.js page.segmented) is nav/ui.js segments(): it
// switches on touch down (B550), with no click, and a tap leaves the focus alone (B450).
import { test } from "node:test";
import assert from "node:assert/strict";
import { fakeDocument } from "./fakedom.test-helper.js";

globalThis.document = fakeDocument();
const { openProgress } = await import("./progress.js");

function find(n, pred, out = []) {
  if (pred(n)) out.push(n);
  for (const c of n.children ?? []) find(c, pred, out);
  return out;
}

test("B594: pointerdown on the Log segment switches the run page's view, no click", () => {
  const page = openProgress({ onCancel() {} });
  const picked = [];
  const sg = page.segmented(["Apps", "Log"], (i) => picked.push(i));
  const tabs = find(document.body, (n) => n.getAttribute?.("role") === "tab");
  assert.equal(tabs.length, 2);
  assert.equal(tabs[0].getAttribute("aria-selected"), "true");
  let prevented = 0;
  tabs[1].fire("pointerdown", { button: 0, preventDefault: () => prevented++ });
  assert.deepEqual(picked, [1]);
  assert.equal(tabs[1].getAttribute("aria-selected"), "true");
  assert.equal(prevented, 1);
  tabs[1].click(); // the click that follows finds it selected
  assert.deepEqual(picked, [1]);
  sg.select(0);
  assert.equal(tabs[0].getAttribute("aria-selected"), "true");
  page.close();
});
