# B564 Source icon redraw without byte compares

Redrawing Sources compared each source icon's bytes one by one (`blobSrc` and `sameBytes` in
`web/app/source-icon.js`), up to 4 MB per icon, on every redraw.

Now a source whose url and `at` match the record last shown gets the same blob: URL, with no byte walk. When `at`
moved but the bytes are equal (a failed refresh), the bytes are compared once and the new `at` is remembered.

Reproduced: yes. The new test in `web/app/source-icon.test.js` ("same url and at: the bytes were compared") failed
on the old code and passes after the change (6/6).

Timing with node on the desktop, median of 20 redraws, record copied fresh on each read:

- before: 1.4 MB 13.23 ms, 4 MB 54.26 ms
- after: 0.02 ms for both sizes

The timing covers our JS only, not IndexedDB's own copy of the record. The "before" numbers are higher than the
task's (about 7 ms and 19 ms); the two harnesses differ and the gap was not looked into.

A record without `at` would match another without it, but `core/iconcache.js`, the only writer, always sets `at`.

Nothing tried failed.

**Not verified**: timing on a phone. The check was node only; the change is plain JS with no native or touch part.
