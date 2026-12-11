# F514: older-than-App-Store rows in Search and source lists

Done: `bundle` on app rows (core/catalog.js), the batch lookup keeps the App Store's version (applookup.js parseBatch,
worker/src/applookup.js, cache key v3, loader key 3.), `screens/storeage.js` + `packageList({ olderCopy })`, red version
(packages.css `.pkg-version.older`). Search, source section lists and Browse lists opt in.

Shots (Chromium, `--mode sideload`): `search.png`, `source-list.png`. The App Store answer is stubbed in-page
(`setup.js`: net.fetch for itunes.apple.com answers version 3.2.1, name "BeReal. Your friends for real."); the source is
`source.json` (BeReal 0.31 and Fresh App 3.2). Run: `node tools/smoke/open.mjs '#/search' --mode sideload --serve source.json
--eval-file setup.js --eval-file type.js --out search.png`.

**Not verified**: the real iTunes answer through the Worker (worker test covers the new `version` field); a phone.
