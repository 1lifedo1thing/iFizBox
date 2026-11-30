# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **B525** (follow-up, high) Changes page swipe-to-remove (F474, in 1.0.9) gives no feedback; user: it must work exactly like Installed's. Today Changes rows use browse.js's queue swipe and the row just vanishes on the next redraw (virtualised list, no slide). Make it match Installed (screens/installed.js attachDeleteSwipe / attachRowGestures, nav/rowswipe.js): iOS 6 swipe reveals the red Remove button; full-swipe eras drag the row off with red behind it; on commit the row collapses and the rows below slide up (collapse, as Installed), scroll kept; the queued-Remove feedback (badge/undo) Installed shows. F474's journal admits it was never run in Chromium: this time verify in Chromium with the fake bridge (capture.mjs route), a shot burst mid-swipe, revealed Remove, and after commit, iOS 6 and iOS 7 styles, compared side by side with Installed's same gesture. | files: web/app/screens/changes.js, web/app/screens/changes.test.js, web/app/nav/vlist.js
- [ ] **B526** (follow-up, high) Refresh fails in 1.0.9 with 'Refresh: Attempt to delete range from database without an in-progress transaction' (user screenshot, Log after Updating Sources / Downloading Packages). That text is WebKit's IndexedDB backing store (SQLiteIDBBackingStore deleteRange) losing the transaction, delivered as an UnknownError abort: the IDB server dropped it (app backgrounded, WebKit closed the database). core/cache.js idbRunner (B497) only reopens+retries on an abort with no error or InvalidStateError, so this passes through as a hard error. Treat UnknownError aborts (and core/changes.js's own B496 runner) as 'connection ended': reopen once and retry; a second failure gives the store's plain sentence, never WebKit's text. Find which store's delete/clear the refresh runs (sources.js / cache.js / altstore.js). Check: node --test in core/idb.test.js with a fake transaction that aborts with UnknownError is retried once and then succeeds. | files: web/app/core/cache.js, web/app/core/changes.js, web/app/core/idb.test.js
- [ ] **K14** tvOS badge look: the current blue pill (web/app/ios6.css .tv-badge, F473) looks bad to the user. Show 3-4 iOS 6 options on the real web/app (list row, search result, app page header): e.g. a grey kit pill like the Cydia section counts, small 'Apple TV' text under the name, a glyph, plain grey 'tvOS' after the version. Concept skill. | files: web/app/ios6.css, web/app/screens/browse.js, web/app/screens/altstore.js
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
