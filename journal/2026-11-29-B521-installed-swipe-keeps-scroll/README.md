# B521: Installed swipe-to-remove scrolls the list to the top

## Cause
Swiping a row to remove it fires `onAppsChange`, which runs `loadApps` and then `drawApps`
(web/app/screens/installed.js). `drawApps` called `body.replaceChildren()` and rebuilt the pinned
`.search-results` scroller from scratch, so the scroll position was lost and the list jumped to the top.

## Fix (web/app/screens/installed.js)
- `drawApps` reads `scrollerOf(body).scrollTop` before the rebuild and restores it after `drawAppList`.
- The collapse (FLIP slide) of the removed row is unchanged.

## Tests
- A source-guard test in installed.test.js. `node --test` passes, 46/46.

## Not verified
- The Chromium fake-bridge check was not run: scroll down, swipe-remove, confirm the scroll stays and the
  row animates out. The redraw that follows the removal may cut the slide short. This is unchecked.
