// F451: /app?id=… links (Share iFizBox link on an app's page) and the source's /add link.
import { test } from "node:test";
import assert from "node:assert/strict";
import { appLink, parseAppLink, shareSourceOf, isAppPath, addLink, parseAddLink, isAddPath } from "./handoff.js";

test("an app link round-trips its id", () => {
  const l = appLink("com.x.y z".replace(" ", "+"), "https://ifizbox.com/");
  assert.equal(l, "https://ifizbox.com/app?id=com.x.y%2Bz");
  assert.deepEqual(parseAppLink(new URL(l).search), { id: "com.x.y+z" });
});
test("F469: an app link carries its app source and round-trips it", () => {
  const source = { key: "alt:https://a.example/apps.json?x=1&y=2" };
  const l = appLink("com.x.y", "https://ifizbox.com", source);
  assert.equal(l, "https://ifizbox.com/app?id=com.x.y&source=https%3A%2F%2Fa.example%2Fapps.json%3Fx%3D1%26y%3D2");
  assert.deepEqual(parseAppLink(new URL(l).search), { id: "com.x.y", source: "https://a.example/apps.json?x=1&y=2" });
});
test("F469: a GitHub source is named by its repo's page", () => {
  const source = { key: "alt:https://api.github.com/repos/o/r/releases", uri: "https://api.github.com/repos/o/r/releases", format: "github" };
  assert.equal(shareSourceOf(source), "https://github.com/o/r");
});
test("F469: no source in the link for an APT source or one not on the web", () => {
  assert.equal(appLink("a.b", "https://s", { key: "deb:https://r.example/:./", uri: "https://r.example/", dist: "./" }), "https://s/app?id=a.b");
  assert.equal(appLink("a.b", "https://s", { key: "alt:file:///apps.json" }), "https://s/app?id=a.b");
  assert.equal(shareSourceOf(null), null);
});
test("F469: a source that isn't an http(s) URL is dropped, the id kept", () => {
  for (const bad of ["javascript%3Aalert(1)", "file%3A%2F%2F%2Fx", "https%3A%2F%2Fa%20b", ""]) {
    assert.deepEqual(parseAppLink(`?id=a.b&source=${bad}`), { id: "a.b" });
  }
});
test("app links refuse empty, spaced or slashed ids", () => {
  assert.equal(appLink("", "https://a"), null);
  assert.equal(appLink("a/b", "https://a"), null);
  assert.equal(parseAppLink("?id=a%20b"), null);
  assert.equal(parseAppLink(""), null);
});
test("paths", () => {
  assert.ok(isAppPath("/app") && isAppPath("/x/app/") && !isAppPath("/add") && !isAppPath("/apps"));
  assert.ok(isAddPath("/add"));
});
test("a source's share link is its add link and parses back", () => {
  const l = addLink({ key: "deb:https://r.example/:./", uri: "https://r.example/", dist: "./" }, "https://ifizbox.com");
  assert.deepEqual(parseAddLink(new URL(l).search), { url: "https://r.example/" });
});
