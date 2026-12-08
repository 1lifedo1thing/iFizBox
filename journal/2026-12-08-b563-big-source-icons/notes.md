# B563: big source icons

Outcome: sources with icons over 256 KB (SideStore Team Picks, StikDebug) now show their icon in Sources instead of a letter. The cap is now 4 MB on both the native and web side.

## What was wrong

- The 256 KB cap in `native/Sources/Icons.swift` and `web/app/core/iconcache.js` refused the SideStore Team Picks icon (264,104 B PNG) and the StikDebug icon (1,420,180 B PNG). A `{none}` record was stored, so the letter showed.

## What changed

- Cap raised to 4 MB on both sides. A test checks that the two match.
- `{none}` records now carry the cap they were found under. One without it (from older builds) is asked again at once.
- The skip of the byte-by-byte compare in `web/app/source-icon.js` (same stored record) was taken out again after the spec review, as it was not asked for. It is filed as B564. Measured on this desktop in node, per redraw: 6.7 ms for 1.4 MB, 19 ms for 4 MB.
- Updated a fixture in `web/app/source-icon.test.js` to the new `{none}` shape.
- Chose raising the cap over downscaling before storing: simpler, no canvas step.

## Checks

- Reproduced: 3 new tests in `iconcache.test.js` failed on main's code.
- `before.png` (letters) and `after.png` (icons): `tools/smoke/open.mjs` in sideload mode with the repo's two source fixtures (`web/app/core/fixtures/sources/sidestore-community.json` for SideStore Team Picks and `web/app/core/fixtures/sources/stikstore.json` for StikDebug) and a fake net.icon. It served the real downloaded icons and enforced the cap read from `Icons.swift`.
- Real Swift check on the Mac (`ssh mba`): compiled `Icons.swift` and `share/HTTPStream.swift` with small stand-ins for the bridge.
  - Old file: both real URLs and a local plain-http 1.4 MB (Content-Length and chunked) all `too_large`.
  - New file: all `ok`; 4,194,304 B `ok`; over that `too_large`, for both Content-Length and chunked.
  - A temp folder `/tmp/b563.0M787A` stays on the Mac.

## Not verified

- Not run inside the app on a phone: the bridge handing a ~2 MB base64 answer to the web view on iOS. `net.fetch` already returns base64 bodies of this size through the same `Apt.reply` path, so the risk is judged low.
- On a slow connection (under ~3 Mbit/s) a near-4 MB icon can pass the shell's 10 s limit. It is retried next session.
