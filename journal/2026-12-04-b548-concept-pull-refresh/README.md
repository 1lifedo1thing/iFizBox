# B548: concept preview, pull to refresh never starts

## Report
Pull to refresh never started on the details page, Changes and Sources in the concept preview (tools/concept).

## What I found
- The first failure came from my new check, not the app. On main's code, `check.mjs` pullChecks blocked the pull
  and the area showed "Refreshing..." and never "Pull down to refresh..." (10 failures). The check measured Home's
  page body, and a stale marker on an earlier body made it look like the pull was stuck.
- After fixing the check, the app's own pull works in the preview on Changes, Sources and the details page
  `#/changes/package:apt`. It works straight down and when the drag starts 7 px sideways and 8 px down. The area
  shows "Pull down to refresh...", then "Release to refresh...", and release runs the refresh.
- `touch.js` hands the drag to the app: it dispatches touchmove before it decides to pan, and a scroller the app
  sets to overflow:hidden is not panned. So no touch.js change was needed.
- The 58 px "band" in check.mjs's rubber-band check is the app's own pull transform, not the grey band of the
  preview.
- I could not reproduce a preview that takes the drag. Headless Chromium only.

## The one thing that blocks a pull
While the reload bar is up (`html.has-reload`, e.g. "Some sources couldn't be updated" for 6 s after a refresh),
pullrefresh.js treats a pull as "a refresh running" (`refreshRunning`) and shows only the spinner "Refreshing...".
New checks wait for the bar to go. I did not find which sample source produces that failure line.

## Changed
- `tools/concept/check.mjs`: new `pullChecks` (Changes via tab, Sources via tab, and the details page when
  `--drag-route` names a package); a scroll-indicator check in `fingerChecks`; a Changes-scrolls check (> 120 px);
  `state()` tolerates a row removed by a redraw (a long pull on iphone-17-pro-max re-rendered the details page and
  crashed the old check).
- `tools/concept/sample.py`: 16 extra installed tweaks with newer versions in the sample's Chariz repo, so Changes
  scrolls (45 px -> 331 px on iPhone SE).
- Shell.js unchanged: the app's scroll indicator already shows while the preview scrolls a list (on, opacity > 0).

## Results
`node tools/concept/check.mjs` on a `--standalone` build with `--drag-route '#/changes/package:apt'` and the default
devices and themes: 217 ok, 4 failed. All 4 are "holding a row shows its menu (and opens nothing)" on Sources. That
check also fails on main, untouched. Filed as B549.

## Not verified
- A real mouse in a real desktop browser or the Artifact viewer. Only CDP mouse events in headless Chromium.
- Whether the person's report was the has-reload block.
- The sandboxed-origin page was not pulled on.
- iOS 7+ eras beyond the default themes.

## Next
- If the person still sees only a grey band, ask for the route and a screenshot.
- Check whether the failure line after a pull comes from the sample's made-up sources.
