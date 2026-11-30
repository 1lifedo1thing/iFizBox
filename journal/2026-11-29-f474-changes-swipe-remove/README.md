# F474 Changes: swipe-remove takes the row out

Changes rows already swipe left through browse.js's queue swipe (Remove shows on an installed row, the same
nav/rowswipe.js code as Installed's Delete swipe). What was missing: the row stayed after Remove was queued.

Done: changes.js hides every row whose id has a queued Remove (apt queue and app queue, `removedIds`,
`withoutRemoved`), redraws on queue changes (so the swipe's Undo brings it back) and restores the scroll position
(B521's approach). Unit test in changes.test.js.

Tried: nothing failed.

**Not verified**
- Chromium with the fake bridge (swipe, Remove, scroll) was not run: no browser session in this unattended run.
- The slide-out animation: Changes' list is virtualised (nav/vlist.js, not slid by nav/slide.js), so the row leaves
  at the redraw without a slide; installed.js was not touched.
