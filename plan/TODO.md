# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **B547** Wording: a newer version of an app or tweak is an Upgrade everywhere users see it, as in Changes and Modify. Some places still say Update: installed.js's Update / Update App / Update N Apps button and its With Updates filter, tweaks.js's Update / Update N Apps, why.js's Re-sign and Update. Rename those, their tests and GLOSSARY.md's terms. Leave source refreshes as they are (Updating Sources, Update Tweak Index, Updated), and anything about iFizBox itself or the Settings Update Alerts page unless it means a new version of an app. Check: node --test, and grep the screens for leftover user-visible Update labels | files: web/app/screens/installed.js, web/app/screens/tweaks.js, web/app/screens/why.js, GLOSSARY.md | after: B546 | model: sonnet
- [ ] **F500** Modify's action sheet (app and package pages) puts Upgrade as the top option, drawn in blue (the user asked for blue; add a blue button style in nav/actionsheet.js, next to the red destructive one, sampled to match the iOS 6 blue bar button). Only when an upgrade is out. Check: node --test on the button order, and a 3x Chromium smoke shot of the sheet (tools/smoke/open.mjs --tap on Modify) | files: web/app/screens/altstore-actions.js, web/app/screens/browse.js, web/app/nav/actionsheet.js, web/app/ios6.css | model: sonnet
- [ ] **B546** An app's details page opened from an update shows the old version: the update row (Changes / Installed badge) and the app page read different source copies, so the person sees an update, taps the app, and the page shows the outdated version. Fix (user's choice): Changes shows its loading state until the sources are fetched, and only then lists the updates; update rows and app pages then read the same fresh copy, so the page always shows the version the update offers. No loading state on the app page itself. Find where the two copies split and make both read the one fetched copy. Check: node --test with a stale source copy plus a newer update (rows appear only after the fetch, and the app page shows the new version), and a Chromium smoke shot of Changes loading and then listed | files: web/app/screens/browse.js, web/app/screens/altstore.js, web/app/screens/changes.js, web/app/screens/installed.js | after: F499
- [ ] **F499** App details pages get pull to refresh: pulling down refetches that app's source (as Changes' pull does, nav/pullrefresh.js) and redraws the page with the newest version, size and notes. Both the AltStore app page and the package page. Check: node --test, and a Chromium smoke shot (tools/smoke/open.mjs --swipe) of the pull spinner and the page after it | files: web/app/screens/browse.js, web/app/screens/altstore.js, web/app/nav/pullrefresh.js
- [ ] **V49** Release: bump the version where the project keeps it, per its versioning rules (agent-runner's: docs/SETUP.md#versions), move CHANGELOG.md's Unreleased entries under the new version heading, commit to main so the release workflow tags and publishes it. Check: the release workflow passed (gh run list) and gh release view shows the new tag | after: all
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
