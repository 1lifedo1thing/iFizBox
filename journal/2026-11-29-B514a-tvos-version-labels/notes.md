# B514a: tvOS version labels

## Done

- `web/app/screens/altstore.js` `osRange(v)`: a version with platform `tvos` says "tvOS ..." instead of "iOS ...",
  e.g. "tvOS 17.0 or later". With no range at all it says just "tvOS".
- `web/app/screens/browse.js` new `versionSub(v)`: writes the Version page row's line (date, size, range). A tvOS
  build never says "Needs", since no iOS version runs it. The row stays greyed.
- Test: `web/app/screens/versions-tvos.test.js`.
- Checked in headless Chromium (`journal/2026-11-23-f382-source-filters/capture.mjs --mode sideload`) with a local
  sample AltStore source holding iOS and tvOS builds. Rows read "tvOS 17.0 or later", "iOS 15.0+", "tvOS"; the tvOS
  rows are greyed. The group footer is unchanged ("Greyed ones don't run on this iPhone or have no download."),
  which names no iOS version.
- No `wip/B514` branch exists any more, so the earlier `osRange` attempt was rewritten from scratch.

## Not verified

- The real fastsign.dev source was not fetched. A local sample with the same shapes was used.
- Not checked on a phone. This is a web-only change, which Chromium covers.
