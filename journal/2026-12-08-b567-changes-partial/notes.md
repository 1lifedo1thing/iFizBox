# B567 Changes shows what has loaded while a source is slow or fails

Cause: a wait, not a throw. `load()` in `web/app/screens/changes.js` waited for every source fetch (listAfterFetch
-> home.js untilRefreshed, up to 120 s) and blanked the list (showLoading) first. `catalog.ensure()`
(`web/app/catalog.js`) was one Promise.all over all sources, and every catalog question waited for it. A failed
refresh also changed the source record, so the source was fetched again and waited on again. On a fresh launch a
failed source listed nothing, although IndexedDB held its last copy. Errors per source were already caught, so
LOAD_FAILED_NOTE was not the path.

Reproduced: yes. The new test `web/app/screens/changes-partial.test.js` failed on the old code ("the stored copy
lists while every fetch is still out": actual [] expected ['bad']) and passes now. Headless Chromium before and
after (`tools/smoke/open.mjs`, sideload mode, one good source, one rejecting, one never answering, refresh started,
then open Changes): before, only loading rows; after, all rows listed.

Fix:
- catalog loads the stored copy first and reports each failure as it lands.
- A source whose refresh failed is not refetched when it has a copy.
- A later `ensure()` during a load picks up changed sources.
- `catalog.partial`, `onPartial`, `loading`.
- Changes reads without waiting and redraws per landing.
- AltStore JSON is stored only once it has parsed. GitHub sources now store a copy too.

Spec review found and fixed:
- A source that never answers left the catalog loading for the whole session. A load now stops waiting after 60 s and marks the source Not Responding; a later answer still counts.
- An `ensure()` while a load was closing was ignored. It now gets the next load.
- A replaced load could still write its result. It no longer does.

Screenshots in this folder: `before.png` (only loading rows) and `after.png` (all sources listed).

Reversed on purpose: the earlier rule that Changes holds the list until the fetch ends (tests `changes-b546.test.js`
removed, `update-alert.test.js` rewritten), because this task asks for the opposite. An app page opened early
redraws on a newer version.

Details: while loading, the Upgrade badge count only goes up. Asking a paid package's seller waits at most 3 s, then
paid rows are left out of Upgrade (N).

What failed on the way: the fake DOM needed offsetTop/clientHeight and the pull-to-refresh nodes before rows drew.

Not verified: real phones (jailbreak and sideload builds) with a really hung source. Only Chromium with a fake
bridge and node tests were run, per the repo rule that phones are for what Chromium can't check. Other screens (app
page behind a row, Search, Sources) still wait for the slowest source: not changed here.
