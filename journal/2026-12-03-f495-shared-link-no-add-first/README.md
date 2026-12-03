# F495: shared app link opens the page before any add

- openSharedApp reads an unlisted source (shared-app-preview.js, a scratch catalog), opens package:<id>@alt:<url> with no alert.
- browse.js: renderPackage falls back to previewOf; installTap/installHold call settlePreview, which runs Add Source (warnings) first.
- Falls back to the old offer when the app can't be read from the source.
- Tests: incoming-app-link.test.js (no add before Install, add on Install, Cancel).

**Not verified**: the Chromium smoke open of /app?id=com.google.ios.youtube&source=… (page and no alert) and a real Install after the add: not run in this session.

Next: smoke it in Chromium and on the 15 Pro.
