// F46: Home's Browse routes and its page's groups.
import { test } from "node:test";
import assert from "node:assert/strict";
import { browsePage, browseGroups, nav, dayHeaders, BROWSE_SUBTITLE } from "./home.js";

test("Browse routes: the list, Popular, a category, and browse.js pages below them", () => {
  assert.deepEqual(browsePage(["browse"]), { page: "root" });
  assert.deepEqual(browsePage(["browse", "popular"]), { page: "list", value: "popular" });
  for (const id of ["new", "updated", "featured", "free-apps", "free-tweaks", "free-themes"]) assert.deepEqual(browsePage(["browse", id]), { page: "list", value: id });
  assert.deepEqual(browsePage(["browse", "nonsense"]), { page: "browse" }, "not a list: browse.js says Not Found");
  assert.deepEqual(browsePage(["browse", "category:Photo & Video"]), { page: "category", value: "Photo & Video" });
  assert.deepEqual(browsePage(["browse", "category:Games", "package:com.x"]), { page: "browse" });
  assert.equal(nav({ tab: "home", path: ["browse"] }).title, "Browse");
  assert.equal(nav({ tab: "home", path: ["browse", "popular"] }).title, "Popular");
  assert.equal(nav({ tab: "home", path: ["browse", "new"] }).title, "New");
  assert.equal(nav({ tab: "home", path: ["browse", "updated"] }).title, "Recently Updated");
  assert.equal(nav({ tab: "home", path: ["browse", "free-apps"] }).style, "plain");
  assert.equal(nav({ tab: "home", path: ["browse", "category:Games"] }).title, "Games");
  assert.equal(nav({ tab: "home", path: ["browse", "popular", "package:com.x"] }).right.label, "Install", "a package page, as in Search");
});

test("Browse page (F124): the lists in Cydia's order, then each category with its count, linking below browse/", () => {
  const [lists, cats] = browseGroups([{ name: "Games", count: 3 }, { name: "Photo & Video", count: 1 }]);
  assert.deepEqual(lists.rows.map((r) => r.label), ["New", "Recently Updated", "Popular", "Featured", "Free Apps", "Free Tweaks", "Free Themes", "All Packages"]);
  assert.deepEqual(lists.rows.slice(0, 7).map((r) => r.href), ["new", "updated", "popular", "featured", "free-apps", "free-tweaks", "free-themes"].map((id) => `#/home/browse/${id}`));
  assert.equal(cats.header, "Categories");
  assert.deepEqual(cats.rows.map((r) => [r.label, r.detail]), [["Games", "3"], ["Photo & Video", "1"]]);
  assert.equal(cats.rows[1].href, "#/home/browse/category%3APhoto%20%26%20Video");
  assert.equal(browseGroups([]).length, 2, "no sources: the lists and a hint");
  assert.match(browseGroups([])[1].footer, /Add a source/);
  // Not Jailbroken: no Free Tweaks or Free Themes
  assert.deepEqual(browseGroups([], { jailbroken: false })[0].rows.map((r) => r.label), ["New", "Recently Updated", "Popular", "Featured", "Free Apps", "All Packages"]);
  assert.match(BROWSE_SUBTITLE, /New/);
});

test("dayHeaders: New and Recently Updated get a header per day, newest first as given", () => {
  const now = new Date(2026, 10, 18, 15).getTime();
  const at = (d, h) => new Date(2026, 10, d, h).getTime();
  const items = dayHeaders([{ id: "a", seen: at(18, 9) }, { id: "b", seen: at(18, 1) }, { id: "c", seen: at(17, 20) }, { id: "d", seen: at(12, 8) }], now);
  assert.deepEqual(items.map((i) => i.header ?? i.id).slice(0, 5), ["Today", "a", "b", "Yesterday", "c"]);
  assert.equal(items.length, 7);
  assert.ok(items[5].header && !/Today|Yesterday/.test(items[5].header));
  assert.deepEqual(dayHeaders([]), []);
});

// Browse > All Categories > Popular, back twice, kept landing on All Categories: Popular's route was a sibling of
// All Categories (browse/popular), so the stack dropped the middle page while the browser history kept it.
// The rows sit on Browse now: each opens as a child of it, so one back is Browse and the next leaves it.
import { createStacks } from "../nav/stack.js";
import { parse } from "../router.js";

test("Browse rows push one page above Browse, so Back returns to Browse", () => {
  const [lists, cats] = browseGroups([{ name: "Games", count: 3 }]);
  const rows = [...lists.rows, ...cats.rows].filter((r) => r.label !== "All Packages");
  assert.equal(rows.length, 8);
  for (const r of rows) {
    const stacks = createStacks({ tabs: ["home", "sources"], create: (tab, path) => ({ path }) });
    stacks.sync({ tab: "home", path: ["browse"] });
    const to = parse(r.href);
    const res = stacks.sync(to, { linked: true });
    assert.equal(res.kind, "push", r.label);
    assert.deepEqual(stacks.below().path, ["browse"], `${r.label}: Back goes to Browse`);
    assert.equal(stacks.sync({ tab: "home", path: ["browse"] }).kind, "pop");
  }
  assert.ok(lists.rows.every((r) => r.icon?.src && r.cls === "browse-icon-row") && cats.rows.every((r) => r.icon?.src), "section icons like Collections");
  const all = lists.rows.find((r) => r.label === "All Packages");
  assert.equal(all.href, "#/sources/*/section%3A*", "Featured's All Packages route");
});
