# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **F488** Browse page: remove the 'All Categories' row and its page (home.js renderCategories, the 'categories' route). Put what it held straight on Browse's main page, each row with its section icon like the Collections rows (browse-icon-row): the Lists (Popular etc., browseGroups) and every category, plus an 'All Packages' row (route sources/*/section:*, as Featured's) so apps with no category can be found. Every one opens as a subpage with the push slide and swipe-back returns to Browse. Bug to fix on the way: Browse > All Categories > Popular, then swipe back twice, stutters and keeps landing on All Categories; find the cause in the nav stack (pagestate/router) and make sure it can't happen with the new rows (add a test). Check: node --test; Chromium shots of Browse; smoke --edge-back from Popular and from a category lands on Browse, and a second back leaves Browse. | files: web/app/screens/browse.js, web/app/screens/home.js, web/app/screens/home-browse.test.js | model: default
- [ ] **F487** App Roulette (apps builds): add an 'Other' slice to the type wheel (ROULETTE_TYPES.apps) for apps in Browse's Other and in F486's new no-category row (e.g. all fastsign.dev apps), which no slice spins today once F486 lands. Take 'Other' out of the Fun slice so Fun is Entertainment + Lifestyle. Pick a fitting section icon. Check: node --test (browse-f154.test.js updated); Chromium shot of the roulette wheel. | files: web/app/core/catalog.js, web/app/core/browse-f154.test.js | after: F486 | model: sonnet
- [ ] **F486** Browse: AltStore apps whose source gives no category (e.g. all 18,796 from fastsign.dev/repo.json) are mixed into Other with real 'other' packages. Give them their own Browse row, the way Cydia lists section-less packages under '(No Section)': appSection(null) gives a distinct section, browseCategory maps it to a new last BROWSE_CATEGORIES entry (wording in Cydia's style). No network lookups. Check: node --test (catalog/browse tests updated); Chromium shot of Browse with a category-less test source. | files: web/app/core/altparse.js, web/app/core/catalog.js, web/app/core/browse-home.test.js | model: sonnet
- [ ] **B540** Queue doesn't update while an install runs: user added an item to the queue while an app was installing; it didn't show in the Queue (list/badge) until they tapped 'Return to iFizBox' on the install log page. Find why queue changes made during a running install (apprun/queuerun progress page) don't re-render the Queue, and make the Queue update at once. Check: Chromium smoke (fake bridge) — start an install, add to queue from another tab/page, Queue shows it before Return; add a node --test. | files: web/app/app-queue.js, web/app/screens/apprun.js, web/app/screens/queuerun.js, web/app/nav/progress.js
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
