# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **F474** Changes page: swipe left on an app row to remove it, the same swipe and slide-out as Installed apps (reuse its swipe code). Check in Chromium with the fake bridge: swipe a Changes row, Remove shows, tapping it queues the removal and the row slides out without jumping the scroll. | files: web/app/screens/changes.js, web/app/screens/changes.test.js, web/app/screens/installed.js | after: B521
- [ ] **B518** AltStore app reviews: broken, and shared across apps with the same bundle ID (split into B518a, B518b) | files: web/app/screens/altstore.js, web/app/screens/reviews.js, web/app/core/reviews.js, worker/src/reviews.js, web/app/screens/altstore-reviews.test.js
- [ ] **B518b** Our reviews are keyed by bundle ID (web/app/screens/altstore.js:976, appBundleId), so a review on one source's app shows on every app with that ID (other sources, mods keeping the original ID). Key list/write/report/rating/malicious by source URL + app id instead; old bundle-ID-only reviews are not carried over; the App Store tab stays by bundle ID. Check: a test that two sources with the same bundle ID see separate reviews. | files: web/app/screens/altstore.js, worker/src/reviews.js, web/app/screens/altstore-reviews.test.js | after: B518a
- [ ] **B514b** Install offers a choice only when a version has more than one iOS build. Today the first IPA listed for a version is installed with no way to pick another (real source https://fastsign.dev/repo.json, fetched with an AltStore user agent, lists e.g. 4 IPAs of Infuse 8.5.11). tvOS builds are never offered. Same version and build number, different download URL = a choice (a new build number is a newer build, not a choice). Cover Install, Custom Install, Download IPA, Downgrade (version listed once, then asked) and Change Installed Version. An earlier attempt on wip/B514 has this (pickBuild, buildLabels, sameBuilds, appJob url). Check: node --test; Chromium shot of Install. | files: web/app/screens/altstore-actions.js, web/app/screens/altstore.js, web/app/core/appbuilds.js, web/app/core/appbuilds.test.js, web/app/core/appqueue.js | after: B514a
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

- [ ] **B517** (follow-up, normal) AltStore sources: once an IPA's own platform is known (core/ipainfo.js info.platform, B514c), use it when choosing the build Install gets. core/altparse.js still decides tvOS from the name or URL at parse time, so an unmarked tvOS IPA stays the candidate over an iOS build, and a wrongly marked iOS IPA stays skipped. Also, answers saved on a device before B514c have no platform and are never read again (and the Worker's edge cache holds old ones 30 days): ask those IPAs once more. Check: node --test. | files: web/app/core/altparse.js, web/app/core/ipainfo.js, web/app/core/tvos.test.js, worker/src/index.js | after: B514b
- [ ] **C76** (follow-up, low) The other IndexedDB stores still handle an ended transaction their own way: core/myipas.js and signing/identity.js show 'IndexedDB aborted' with no retry, and core/changes.js keeps its own copy of the retry; move all three onto idbRunner in core/cache.js (added by B497). Check: node --test web/app/core web/app/signing | files: web/app/core/cache.js, web/app/core/changes.js, web/app/core/changes.test.js, web/app/core/myipas.js, web/app/signing/identity.js | held: yes — asked to cancel after 6 min: if it was stopped, what was done is on the newest wip/C76 branch, go on from there
### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
