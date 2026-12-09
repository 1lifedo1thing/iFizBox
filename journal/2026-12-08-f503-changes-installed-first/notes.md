# F503: Changes draws upgrades before the full list

## Why it was slow
- `readList()` in `web/app/screens/changes.js` ran `catalog.changes()` and the upgrades lookup in one `Promise.all`.
  `catalog.changes()` lists every package and reads the whole first-seen store, so the upgrades waited on it.

## What I did
- `web/app/screens/changes.js`: asks for the upgrades and the installed ids first, then calls `catalog.changes()`
  after. The worker answers in turn, so this is the order they arrive in.
- The upgrades draw at once, with the badge, from `state.data.pending`. When the recent-changes days arrive, the new
  rows slide in.
- `web/app/nav/vlist.js`: `slideIn` for the new rows (transform + opacity).
- Only on a first list. A list already on screen keeps its days until new ones arrive.
- No upgrades: loading rows as before.
- `web/app/core/changes.js`: no change needed. `catalog.upgrades` already works from installed packages only.

## Tests
- `web/app/screens/changes-installed-first.test.js`: fails before the change, passes after. Other Changes tests pass.
- Smoke shot of `#/changes`: `changes.png` in this folder.

## Timing
Headless Chromium, `tools/smoke/open.mjs`, sideload mode. One AltStore source with 30000 apps, 3 upgrades, catalog
already loaded, timed from tapping to Changes. One run each.

| | before first rows | days |
|---|---|---|
| before | 183 ms | 183 ms |
| after | 17 ms | 167 ms |

## Not verified
- The slide's look on a real phone. The node test checks the animation keyframes only; a still shot can't show motion.
- Timing on a real phone.
