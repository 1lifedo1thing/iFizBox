# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **F480** Free Apple ID (website): remove the Save for the App button and FREE_ZIP_FOOTER from the Ready page (readyView in free-apple-id.js). The app gets the free ID by default: the computer install bundles it (web/free-id.json, adoptBundledFreeId), so nobody should have to press Save. Check node --test web/app/screens/free-apple-id.test.js; release note. | files: web/app/screens/free-apple-id.js, web/app/screens/free-apple-id.test.js | after: F479 | model: sonnet
- [ ] **B536** (follow-up, high) Changes > Installed swipe sometimes shows the old queue swipe for a moment before Installed's Remove from List (user, 1.1.0). Cause: nav/rowswipe.js starts the drag while prepare() is still pending (pointermove line ~165 only stops when t.action === null, so undefined goes ahead and show() paints the default strip); Changes' prepare (browse.js attachAppSwipe rowAction) is async (appRowState, isInstalled) and on iOS 6 then answers null for the armed Remove, on iOS 7+ answers the Remove strip after the queue look. Fix: while t.action is undefined stay in 'wait' (no show/paint, no row move), start the drag only once prepare has answered (re-check on resolve if the finger already passed the slop), so a row never paints a strip it won't keep. Check in Chromium yourself (concept check.mjs or capture route, sideload mode, Changes > All and Installed, iOS 6 and iOS 7 styles, a slow prepare stubbed if needed): no queue strip ever shows before Remove from List; queue rows and Installed page swipes unchanged; jailbreak minus swipe unchanged. Never hand the check to the person. | files: web/app/nav/rowswipe.js, web/app/screens/browse.js | model: sonnet
- [ ] **F478** Refresh/Reload nav buttons turn into Cancel while they run, instead of a header spinner. Today Home's Reload (screens/home.js withReloadSpinner, .is-reloading) shows a spinner in the nav bar; Sources' and Changes' Refresh start the reload bar without changing the button. New: tapping Refresh/Reload on Home, Sources and Changes swaps that button's label to Cancel (same bar-button style, same place) for as long as the refresh runs; tapping Cancel stops it exactly like the reload bar's Cancel (sources.js startRun's cancel / refreshInBackground returning 'cancelled'); the button goes back to Refresh/Reload when the run ends or is cancelled. Drop the header spinner (withReloadSpinner's spinner CSS). A refresh started elsewhere (launch, another tab's button) shows Cancel on the visible button too. Web site Reload (refreshWebFiles path) also shows Cancel if it can be stopped, else stays as is. Check: node --test for home/sources/changes (homereload.test.js updated), Chromium shot of each page mid-refresh showing Cancel, tap Cancel stops the bar. Add release-notes/<ID>.md. | files: web/app/screens/home.js, web/app/screens/sources.js, web/app/screens/changes.js, web/app/ios6.css, web/app/screens/homereload.test.js — User: the Cancel button is blue: use the blue (Done-style) bar button from web/app/ios6.css, not the plain grey one Refresh/Reload uses. — User decided: the reload bar loses its own Cancel button. Only the nav bar's blue Cancel stops a refresh; the bar keeps its status text and progress.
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
