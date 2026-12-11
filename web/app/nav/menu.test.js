// F522: the row hold menu pages its items like iOS 6's UIMenuController when they are wider than the screen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { pageMenu } from "./menu.js";

test("items that fit stay on one page", () => {
  assert.deepEqual(pageMenu([80, 80, 80], 378, 36), [[0, 3]]);
});

test("too wide: pages with room for the arrows, every item once", () => {
  const w = [70, 150, 60, 60, 70]; // 410 > 378
  const pages = pageMenu(w, 378, 36);
  assert.deepEqual(pages, [[0, 4], [4, 5]]);
  const sum = (a, b) => w.slice(a, b).reduce((x, y) => x + y, 0);
  assert.ok(sum(0, 4) + 36 <= 378);
  assert.ok(sum(4, 5) + 36 <= 378);
});

test("three pages, middle has both arrows", () => {
  const pages = pageMenu([120, 120, 120, 120, 120, 120], 300, 36);
  assert.deepEqual(pages.flat().length, pages.length * 2);
  assert.equal(pages.at(-1)[1], 6);
  for (const [a, b] of pages.slice(1, -1)) assert.ok((b - a) * 120 + 72 <= 300);
});

test("an item wider than the screen still gets a page", () => {
  assert.deepEqual(pageMenu([500, 50], 300, 36), [[0, 1], [1, 2]]);
});
