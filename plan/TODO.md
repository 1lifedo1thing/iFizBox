# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **B552** (follow-up, high) Test pull to refresh on real phones, with screenshots as proof. On the iPhone 7 (jailbreak .deb built from main): pull down on Changes and on an app's details page opened from Changes (an upgrade). On the iPhone 15 Pro (Lite IPA from main): pull down on an AltStore app's details page. For each: a screenshot mid-pull showing 'Pull down to refresh...' / 'Release to refresh...' and one after release showing the refresh ran. If the pull area does not show, find and fix the cause in web/app (nav/pullrefresh.js, screens/detailspull.js, screens/changes.js) and test again. Put the screenshots in the journal. Read docs/iphone7.md and docs/iphone15.md first. | files: web/app/nav/pullrefresh.js, web/app/screens/detailspull.js, web/app/screens/changes.js
- [ ] **B554** (follow-up, high) iPhone 15 Pro (Lite): while sources are refreshing, scrolling an app's details page up freezes for a moment (user, 2026-12-04). Find what blocks the main thread mid-refresh on the details page: a redraw of the page as a source lands (detailspull.js refreshPage / browse.js renderPackage), catalog parsing on the main thread instead of the Web Worker, the pull's touch handlers, or layout reads per frame. Reproduce on the 15 Pro (tools/ui-15.sh under its lock: start a refresh, open a details page, drag up), record it at 60 fps (WDA video) or a Web Inspector timeline, fix the cause in web/app so the page scrolls smoothly (120 Hz rule: no long tasks during a scroll), then test again on the phone with the recording or screenshots in the journal. Release note. | files: web/app/screens/detailspull.js, web/app/screens/browse.js, web/app/nav/pullrefresh.js, web/app/screens/sources.js | after: B552
- [ ] **V49** Release: bump the version where the project keeps it, per its versioning rules (agent-runner's: docs/SETUP.md#versions), move CHANGELOG.md's Unreleased entries under the new version heading, commit to main so the release workflow tags and publishes it. Check: the release workflow passed (gh run list) and gh release view shows the new tag | after: all | held: yes
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
