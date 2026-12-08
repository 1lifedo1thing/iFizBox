# F502 Shrink source icons when they are downloaded

A downloaded source icon whose largest side is over 180 px is stored in the icon cache as a PNG of 180 px (3x the
biggest drawn size, the 57 pt source page header), transparency kept.

- `shrinkIcon` in web/app/source-icon.js does the resize (createImageBitmap + canvas, halved in steps so fine lines
  survive). It is injected as `shrink` into web/app/core/iconcache.js.
- Small icons, a failed decode, a result that is not a PNG, or a PNG with more bytes than the download (possible
  from a small JPEG) keep the download as is. Where the web view has no createImageBitmap, that is every icon.
- Also fixed: a Sources redraw while an icon was still being fetched got nothing (the row stayed a letter) instead
  of waiting for that fetch. This was pre-existing, but the resize step widened the window; found in the Chromium
  check.

Stored size, 1.4 MB fixture (generated 1024x1024 RGBA PNG, 1,364,139 bytes), Chromium, `tools/smoke/open.mjs --mode
sideload` with net.icon patched to answer the fixture:

- before (main's code): 1,364,139 bytes, 1024x1024
- after: 51,301 bytes, 180x180

Shots in this folder: after-sources.png (Sources, sharp); after-page.png (a tweak source's page, 180 px image drawn
at 57 pt, sharp, rounded transparent corners).

- Records already stored big (from before this change) stay until their daily refresh downloads again and shrinks
  them. If that refresh fails, they stay big until one succeeds.
- An AltStore source's own page loads its header icon straight from the URL, not from the icon cache, so this
  change does not touch it.

## Not verified

- WebKit / a real iPhone: the resize ran only in headless Chromium. Nothing here is a gesture or native change, so
  no phone test was done.
- The time saved per redraw was not re-measured.
