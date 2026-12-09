// F506: Upgrade / Replace for a My IPAs file whose bundle ID is on the phone as another version or build.
import test from "node:test";
import assert from "node:assert/strict";
import { replaceKind } from "./exactipa.js";

test("F506: newer is Upgrade, the same version Replace, older or unknown plain Install", () => {
  assert.equal(replaceKind({ version: "2.0" }, "1.9"), "upgrade");
  assert.equal(replaceKind({ version: "1.0" }, "1.0"), "replace");
  assert.equal(replaceKind({ version: "1.0" }, "2.0"), null);
  assert.equal(replaceKind({ version: "1.0" }, null), null);
  assert.equal(replaceKind({ version: "" }, "1.0"), null);
  assert.equal(replaceKind({ version: "2.0", error: "bad" }, "1.0"), null);
});
