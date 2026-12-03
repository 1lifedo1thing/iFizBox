// B542: the share menu's native icons: the link item's own icon file becomes a data: URL.
import { test } from "node:test";
import assert from "node:assert/strict";
import { nativeIconOf, nativeIconsOf } from "./sharesheet.js";
import { ownIconFile } from "../screens/handoff.js";

const DATA = "data:image/png;base64,AAAA";

test("nativeIconOf keeps a data: URL image and falls back to the letter for a file path", () => {
  assert.deepEqual(nativeIconOf({ image: DATA }), { image: DATA });
  assert.equal(nativeIconOf({ image: "icons/icon-glossy-152.png", letter: "i", color: "#2a6be0" }).letter, "i");
});

test("the link item's native icon is a data: URL of the app icon", async () => {
  const file = ownIconFile(null);
  const asked = [];
  const read = async (path) => { asked.push(path); return DATA; };
  const [link, copy] = await nativeIconsOf([
    { label: "Share iFizBox link", letter: "i", color: "#2a6be0", image: file },
    { label: "Copy Source Link", glyph: "copy" },
  ], read);
  assert.deepEqual(asked, [file]);
  assert.deepEqual(link, { image: DATA });
  assert.deepEqual(copy, { symbol: "doc.on.doc" });
});

test("an icon file that cannot be read keeps the letter tile", async () => {
  const [link] = await nativeIconsOf([{ label: "X", letter: "i", color: "#fff", image: "icons/icon-lite-glossy-152.png" }],
    async () => { throw new Error("no"); });
  assert.deepEqual(link, { letter: "i", color: "#fff" });
});
