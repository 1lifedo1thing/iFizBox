// F513: a newly added source is marked New until opened (the set logic, and Sources' diff of the list).
import { test } from "node:test";
import assert from "node:assert/strict";
import { addedKeys, markNew, clearNew, loadNew, NEW_KEY } from "./newsources.js";
import { noteAdded, opened } from "./sources.js";

const memory = (init) => {
  const m = new Map(init ? [[NEW_KEY, init]] : []);
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
};

test("addedKeys: the keys after that were not before, in order", () => {
  assert.deepEqual(addedKeys(["a", "b"], ["a", "c", "b", "d"]), ["c", "d"]);
  assert.deepEqual(addedKeys(["a"], ["a"]), []);
});

test("markNew keeps the set, drops sources that are gone; clearNew removes one", () => {
  const s = memory();
  markNew(["x", "y"], { storage: s });
  assert.deepEqual([...loadNew(s)], ["x", "y"]);
  markNew(["z"], { existing: ["y", "z"], storage: s });
  assert.deepEqual([...loadNew(s)], ["y", "z"]);
  assert.equal(clearNew("y", s), true);
  assert.equal(clearNew("y", s), false);
  assert.deepEqual([...loadNew(s)], ["z"]);
});

test("a broken or missing store is an empty set and never throws", () => {
  assert.equal(loadNew(memory("{not json")).size, 0);
  assert.equal(loadNew(memory('{"a":1}')).size, 0);
  assert.equal(loadNew(null).size, 0);
  assert.doesNotThrow(() => markNew(["a"], { storage: { getItem() { throw new Error("no"); }, setItem() { throw new Error("no"); } } }));
});

test("Sources: the first list teaches, a later add is New, opening it clears the mark", async () => {
  const backend = (keys) => ({ sources: async () => keys.map((key) => ({ key })) });
  const store = memory();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: store });
  assert.deepEqual(await noteAdded(backend(["a", "b"])), []);
  assert.deepEqual(await noteAdded(backend(["a", "b", "c"])), ["c"]);
  assert.ok(loadNew(store).has("c"));
  opened("c");
  assert.equal(loadNew(store).has("c"), false);
});
