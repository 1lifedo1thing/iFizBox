# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **B562** Marking YTPlus as installed makes Changes (and the update badge) offer a YTKACE update: a different app with the same bundle ID (com.google.ios.youtube) is treated as the marked app's upgrade. B476 (updates only from the record's own source) and F42/B495 (altparse.js keeps differently named entries in one source as separate apps, ids bundleid~name) should prevent it, so find which path still matches by bundle ID alone: Mark as Installed storing the bare bundle ID instead of the variant's id (altstore-marks.js / altstore-actions.js), the remembered record's key, app-updates.js lookups, or Changes' Installed scope (core/changes.js ownPicks/dayGroups, core/installed.js isInstalledRow, which matches key+id). Rule: an installed or marked app gets updates only from its own app entry (same source, same catalog id), never from another entry sharing the bundle ID, in that source or another. Check: node --test with a source listing YTPlus and YTKACE under one bundle ID (and the two in different sources): mark YTPlus installed, Changes' Installed scope, the badge and Installed's rows show no YTKACE update; a real newer YTPlus version still shows. | files: web/app/screens/altstore-marks.js, web/app/screens/altstore-actions.js, web/app/app-updates.js, web/app/core/changes.js, web/app/core/installed.js, web/app/app-updates.test.js
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
