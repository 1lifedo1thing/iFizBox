# F499: app details pull to refresh

Done: pulling an app's details page (AltStore app page and package page, both `browse.js renderPackage`) down past
its top refetches that app's source (`sources.js retrySource`, one source only) and draws the page again from the
newest row. New module `screens/detailspull.js` (`pagePull`, `refreshPage`), attached in `browse.js render` for the
`package` route; tests in `screens/detailspull.test.js`.

Tried and fixed: my first test file overwrote the existing `pagerefresh.test.js` (N11); restored it, mine is
`detailspull.test.js`.

Redraw: the pull area stays in the body, the rest is replaced, then `renderPackage` runs with `found` (the fresh row).

**Not verified**
- The pull spinner shot: `tools/smoke/open.mjs --swipe` only drags sideways, so no vertical pull could be made. The
  smoke run only showed that the Countdown app page opens with no page errors (sideload mode, served source).
- A real refetch changing version/size/notes on a page: covered by unit test with fakes only.

Next: add `--pull` (vertical drag) to tools/smoke/open.mjs, then shoot the spinner.
