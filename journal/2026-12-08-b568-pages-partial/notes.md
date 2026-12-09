# B568 Details, Search and Browse show what has loaded instead of waiting for the slowest source

Cause: a wait, not a throw. Every catalog question awaited the whole load, so the Details page (package page), its
subpages, Search and Browse all waited for the slowest source before drawing. One source that never answered left
them on loading rows or empty.

Reproduced: yes. The new test `web/app/screens/browse-partial.test.js` failed on the old code (app page empty while
one source never answers; `catalog.partial.search` did not exist). Headless Chromium before and after
(`tools/smoke/open.mjs --dir`, sideload mode, one good source and one that never answers): before, the app page,
Browse and Search stuck on loading rows or empty; after, all three filled in. The "Some sources couldn't be updated"
bar and the HTTP 404 line come from default sources the fake bridge cannot fetch.

Fix:
- `catalog.partial` also has package, history, deps, list, search and Browse's lists.
- `catalog.live` draws a screen from what has loaded, and again as each source lands.
- `catalog.soon` takes the first answer.
- Details, its subpages (Version, Relations, Information, Related), section lists, Sections, the author page, Browse
  home and lists, Search and the Filter panel use them.
- Dependency problems are held back while sources are still out.
- Browse's featured banners are waited for at most 3 s on Browse home.

Tests: existing tests that stubbed `catalog.x` now stub `catalog.partial.x`. All 4082 node tests passed.

What failed on the way: `open.mjs` serves `web/app` relative to the current directory, so the first "before" shots
showed the new code. Pass `--dir` for another copy.

Screenshots in this folder: `before.png` (main's code: loading rows or empty) and `after.png` (all three filled in).

Not verified: real phones (jailbreak and sideload builds) with a really hung source. No touch gesture changed. Only
Chromium with a fake bridge and node tests were run, per the repo rule that phones are for what Chromium can't
check. Still waiting for the slowest source, and not changed here: an AltStore source's own page, Wish List, Add
Tweaks, and a row's hold menu or swipe (tracked as a follow-up).
