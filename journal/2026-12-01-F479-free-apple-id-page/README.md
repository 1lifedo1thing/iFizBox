# F479 Free Apple ID on its own page

Done: Settings > Signing keeps only the "Use a Free Apple ID" row, now a link to `signing/free-id`. That page
(`drawFreePage` in settings.js, title "Free Apple ID") draws the flow (Sign In, code, setup checklist, Ready) with
`freeRouteBlock({ page: true })`. Back, Sign In's Cancel, Ready's Done and Forget all go back (nav/go.js `back`).
All blocks on screen share the one `flow` and redraw together (`redrawBlocks`), so the row's "Set Up" follows the
page. Coming back from the Find UDID detour (web) pushes the page (`go`) and the checklist goes on there.
`flow.open` and the row's bringToTop are gone (the page needs no room).

Tests: free-apple-id.test.js (new page/row test; the B473 reload test uses `page: true`); all `node --test web/app` pass.

**Not verified**: the Chromium check (tap the row, see the push slide) was not run: tools/smoke does not reach the
Free Apple ID row (the site needs the Worker relay), and no device check was done. Also the detour return `go` is
only covered by reading, not a test.

Next: a smoke step that opens `#/settings/signing/free-id` with a fake bridge and checks the slide.
