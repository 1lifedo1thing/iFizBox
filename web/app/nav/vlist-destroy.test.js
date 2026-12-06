// B559: a destroyed list leaves the page. Changes destroys its list when a refresh starts (showLoading) and draws a new one
// when the fetch lands: the old list's element stayed in the page, so the page showed the old list, then the new one under it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createVList } from "./vlist.js";

function node() {
  return { offsetTop: 0, children: [], style: {}, dataset: {}, hidden: false, textContent: "", className: "", removed: false,
    classList: { set: new Set(), add(c) { this.set.add(c); }, remove(c) { this.set.delete(c); }, contains(c) { return this.set.has(c); } },
    append(...n) { this.children.push(...n); }, setAttribute() {}, remove() { this.removed = true; }, addEventListener() {}, removeEventListener() {},
    getBoundingClientRect: () => ({ top: 0, height: 0 }) };
}

test("destroy takes the list's element out of the page", (t) => {
  const saved = ["document", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame"].map((k) => [k, globalThis[k]]);
  t.after(() => { for (const [k, v] of saved) globalThis[k] = v; });
  globalThis.document = { createElement: node };
  globalThis.getComputedStyle = () => ({ paddingTop: "0px" });
  globalThis.requestAnimationFrame = (f) => { f(); return 0; };
  globalThis.cancelAnimationFrame = () => {};
  const scroller = Object.assign(node(), { scrollTop: 0, clientHeight: 600 });
  const list = createVList(scroller, { items: [{ header: "Today" }, { id: "a" }], rowHeight: 50, headerHeight: 20, createRow: node, bindRow() {} });
  list.destroy();
  assert.equal(list.el.removed, true);
});
