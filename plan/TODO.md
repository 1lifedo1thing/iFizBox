# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **V39** (follow-up, critical) Release: bump the version where the project keeps it, per its versioning rules (agent-runner's: docs/SETUP.md#versions), move CHANGELOG.md's Unreleased entries under the new version heading, commit to main so the release workflow tags and publishes it. Check: the release workflow passed (gh run list) and gh release view shows the new tag — User asked: simplify the release notes. Merge the 10 waiting release-notes/*.md into a few short lines grouped by what users notice (the three Apple TV notes become one line, the Reviews/website fixes one or two). Also add a line for B514b (Install asks which build when a version has several IPAs), which landed without a note.
- [ ] **B522** (follow-up, high) Which Build? sheet shows when the IPAs were never read: before asking, read each candidate IPA (checkIpa from core/ipainfo.js, the same check Install already uses) and drop builds whose IPA says tvOS. Ask only if two or more iPhone builds remain; one left = install it with no sheet. User hit the sheet in 1.0.9 for an app whose builds are iPhone + Apple TV IPAs of one version: pickBuild in core/appbuilds.js only uses savedInfo (already-saved results), so on a first install nothing is known yet. Show the usual spinner while reading; an IPA that can't be read stays a candidate. Check: node --test with a version of one iOS + one tvOS IPA (both unread) installs the iOS one with no sheet; two iOS IPAs still ask. | files: web/app/core/appbuilds.js, web/app/core/appbuilds.test.js, web/app/screens/altstore-install.js, web/app/screens/altstore-actions.js, web/app/screens/build-choice.test.js
- [ ] **B523** (follow-up, high) Opening an .ipa from Files (user: Undertale, in Downloads/iCloud) in the sideload app shows 'Choose the IPA' instead of opening the file: iOS refuses the File Provider bookmark when the app's App ID differs from its bundle ID (OpenRescue.swift, B334), so the page has no access and falls back to the Files picker. Find a way to read the file iOS opened without the second pick: e.g. ask fileproviderd for the URL another way, NSFileCoordinator / startAccessingSecurityScopedResource on the action's URL, or a separate copy-on-open document type, keeping Files' On My iPhone > iFizBox (needs LSSupportsOpeningDocumentsInPlace). If no way exists, say so in the journal and keep Choose. Check on the iPhone 15 Pro (needs the device: Files hand-off), with a build signed like the user's: tap an .ipa in Files > Downloads, its My IPAs page opens with no Choose alert. | files: native/Sources/OpenRescue.swift, native/Sources/App.swift, native/Info-sideload.plist, native/share/test_share.py
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

- [ ] **C76** (follow-up, low) The other IndexedDB stores still handle an ended transaction their own way: core/myipas.js and signing/identity.js show 'IndexedDB aborted' with no retry, and core/changes.js keeps its own copy of the retry; move all three onto idbRunner in core/cache.js (added by B497). Check: node --test web/app/core web/app/signing | files: web/app/core/cache.js, web/app/core/changes.js, web/app/core/changes.test.js, web/app/core/myipas.js, web/app/signing/identity.js | held: yes — asked to cancel after 6 min: if it was stopped, what was done is on the newest wip/C76 branch, go on from there
### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
