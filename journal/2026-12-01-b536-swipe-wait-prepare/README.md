# B536 Changes swipe: no queue strip before Remove from List

Done: `web/app/nav/rowswipe.js` stays in `wait` while `prepare` has not answered (nothing painted, row still).
When the finger already passed the slop, the drag starts the moment prepare resolves (from the last finger x);
a null answer drops the gesture without painting. Fast prepares behave as before. `browse.js` unchanged.
Test: `rowswipe.test.js` "a slow prepare" (pending paints nothing; answer starts; null never paints).

**Not verified**: the Chromium check in sideload mode (Changes > All/Installed, iOS 6/7 styles). Only the
node fake-DOM test ran, because the gesture logic is in one module and fully covered there; no real render was seen.

Next: run tools/concept/check.mjs with a stubbed slow appRowState to see it in a real browser.
