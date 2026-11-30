// B525: UITableView's delete in the virtualised list: the row fades, the rows under it slide up (transform only), then
// the item is gone for good (and a header left with nothing under it), with no redraw of the rest.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createVList } from "./vlist.js";

function node() {
  return { offsetTop: 0, children: [], style: {}, dataset: {}, hidden: false, textContent: "", className: "",
    classList: { set: new Set(), add(c) { this.set.add(c); }, remove(c) { this.set.delete(c); }, contains(c) { return this.set.has(c); } },
    append(...n) { this.children.push(...n); }, setAttribute() {}, remove() {}, addEventListener() {}, removeEventListener() {},
    getBoundingClientRect: () => ({ top: 0, height: 0 }) };
}

function setup(t, items) {
  const saved = ["document", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame"].map((k) => [k, globalThis[k]]);
  t.after(() => { for (const [k, v] of saved) globalThis[k] = v; });
  globalThis.document = { createElement: node };
  globalThis.getComputedStyle = () => ({ paddingTop: "0px" });
  globalThis.requestAnimationFrame = (f) => { f(); return 0; };
  globalThis.cancelAnimationFrame = () => {};
  const scroller = Object.assign(node(), { scrollTop: 0, clientHeight: 600 });
  const bound = [];
  const list = createVList(scroller, { items, rowHeight: 50, headerHeight: 20, createRow: node, bindRow: (n, item) => { n.id = item.id; bound.push(item.id); } });
  const rows = () => list.el.children.filter((n) => n.classList.contains("vlist-row") && !n.hidden);
  return { list, rows, bound };
}

test("collapseItem: the row fades, the rows under it move up by its height, then it is gone", async (t) => {
  const items = [{ header: "Today" }, { id: "a" }, { id: "b" }, { id: "c" }];
  const s = setup(t, items);
  assert.equal(s.list.collapseItem({ id: "nope" }), null, "an item that is not in the list: nothing");
  const rb = s.rows().find((n) => n.id === "b"), rc = s.rows().find((n) => n.id === "c"), ra = s.rows().find((n) => n.id === "a");
  const before = rc.style.transform;
  const p = s.list.collapseItem(items[2]);
  assert.ok(p && s.list.busy === p, "busy while it runs");
  assert.equal(rb.style.opacity, "0");
  assert.match(rb.style.transition, /opacity/);
  assert.match(rc.style.transition, /transform/);
  assert.notEqual(rc.style.transform, before);
  assert.equal(rc.style.transform, "translateY(70px)", "c: 20 + 50 + 50, minus b's 50");
  assert.equal(ra.style.transform, "translateY(20px)", "the row above does not move");
  await p;
  assert.equal(s.list.busy, null);
  assert.deepEqual(s.rows().map((n) => n.id).sort(), ["a", "c"]);
  assert.equal(s.list.size, 3);
});

test("collapseItem: the last row of a day takes its header with it; setItems ends a collapse at once", async (t) => {
  const items = [{ header: "Today" }, { id: "a" }, { header: "Yesterday" }, { id: "b" }];
  const s = setup(t, items);
  const p = s.list.collapseItem(items[1]);
  await p;
  assert.equal(s.list.size, 2, "Today's header went with its only row");
  const q = s.list.collapseItem(items[3]);
  assert.ok(q);
  s.list.setItems([{ id: "z" }]);
  assert.equal(s.list.busy, null, "a new list ends it");
  await q;
  assert.equal(s.list.size, 1);
});
