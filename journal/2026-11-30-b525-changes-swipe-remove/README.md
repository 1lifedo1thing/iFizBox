# B525: Changes' swipe-to-remove works like Installed's

Swiping a row in Changes now removes it the way Installed's swipe does: iOS 6 leaves the row open on a red Remove
button, the newer looks drag the row away, and the rows below slide up into its place.

## Done
- `nav/vlist.js` `collapseItem`: the row fades, the rows below slide up by transform, then the item leaves the list.
  An empty day header goes with it. The `busy` getter reports a collapse in progress; `setItems` ends it at once.
- `nav/rowswipe.js`: a `reveal` option. In the iOS 6 style a swipe leaves the row open on a red Remove button (76px);
  a tap on the button commits, and a touch elsewhere puts the row away. The CSS is in `packages.css`.
- `screens/browse.js` `packageList`: a `removeSwipe` option, used by Changes only. It gives a full-row swipe in the
  iOS 7, 13 and 26 styles and the reveal in the other eras, and collapses the row on commit.
- `screens/changes.js` passes `removeSwipe`. `redrawForQueue` skips a list that is collapsing, so a redraw does not
  cut the slide short.
- The Undo bar, "Remove X queued", is unchanged.

## Verified
- Chromium with the fake bridge: `node probe.mjs ../../web/app <outdir> ios7|ios6 light changes` (in this folder).
  The probe dates the Changes records, so the first-load baseline rule does not hide the rows.
- iOS 7: the sampled y of the rows below drops from 410 to 362 over about 350 ms while the swiped row fades
  (opacity 0.9 to 0.18). The final list no longer has the row, the scroll position is kept, and Undo brings it back.
- iOS 6: the revealed state has `transform: translate3d(-76px)`, and a tap on the button collapses the row.
- Shots in this folder: `ios6-light-c3-revealed.png`, `ios6-light-c4-collapsing.png`, `ios7-light-c2-mid.png`,
  `ios7-light-c4-collapsing.png`.
- Tests: `web/app/nav/vlist-collapse.test.js` (new), and a reveal test appended to `nav/rowswipe.test.js`.

## Tried, did not work
- Dating the records through `indexedDB.open` directly: it made an empty database with no stores. Use
  `core/changes.js` `openSeenStore` and `recordRefresh` after `catalog.ensure()`.

## Not verified
- The iOS 13 and iOS 26 eras were not shot. They take the same full-swipe code path as iOS 7.
- The jailbreak app's Remove on app-queue rows (kind `ipa`) was not run.
- No real phone was used.
- Installed's gesture was not shot side by side in this run. Its code is unchanged; B332's probe covers it.
