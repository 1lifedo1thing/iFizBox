# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **B537** Free Apple ID computer install fails with 0xe8008018 'The identity used to sign the executable is no longer valid': the saved certificate was revoked on Apple's side (another sign-in or Apple's 3-cert limit), but the Ready page only checks the profile's date locally (computerSections expired). Before making the computer code/IPA, check the certificate is still on the team's list (core/freeroute.js) and, if it's gone, redo setup automatically (new cert + profile, saved) so the install just works; when there's no session, ask to sign in again instead of handing out a dead IPA. Also have the install script say 'certificate revoked, open the website to refresh' on 0xe8008018 instead of the raw error. Check: unit test with a revoked cert in the list stub. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, web/app/screens/free-apple-id.js, web/app/core/freeroute.js | after: F480
- [ ] **K15** Make the free Apple ID walkthrough easier (website and app): walk the whole route as a new user (sign in, 2FA code, setup checklist, computer install, Developer Mode + Trust steps), count taps and pages, and propose 2-3 simpler flows (fewer steps, one clear next button per page, steps merged or done automatically). Builds on F479 (own page) and F480 (no Save for the App). | after: F480
- [ ] **F480** Free Apple ID (website): remove the Save for the App button and FREE_ZIP_FOOTER from the Ready page (readyView in free-apple-id.js). The app gets the free ID by default: the computer install bundles it (web/free-id.json, adoptBundledFreeId), so nobody should have to press Save. Check node --test web/app/screens/free-apple-id.test.js; release note. | files: web/app/screens/free-apple-id.js, web/app/screens/free-apple-id.test.js | after: F479 | model: sonnet
- [ ] **F479** Free Apple ID: Use a Free Apple ID opens its own page with the push slide (Sign In, code, setup checklist, Ready), instead of expanding inline in the Settings group (render() flow.open in free-apple-id.js). Back returns to Settings. Check: Chromium, tap the row, page slides in; node --test web/app/screens/free-apple-id.test.js | files: web/app/screens/free-apple-id.js, web/app/screens/free-apple-id.test.js, web/app/screens/settings.js
- [ ] **B536** (follow-up, high) Changes > Installed swipe sometimes shows the old queue swipe for a moment before Installed's Remove from List (user, 1.1.0). Cause: nav/rowswipe.js starts the drag while prepare() is still pending (pointermove line ~165 only stops when t.action === null, so undefined goes ahead and show() paints the default strip); Changes' prepare (browse.js attachAppSwipe rowAction) is async (appRowState, isInstalled) and on iOS 6 then answers null for the armed Remove, on iOS 7+ answers the Remove strip after the queue look. Fix: while t.action is undefined stay in 'wait' (no show/paint, no row move), start the drag only once prepare has answered (re-check on resolve if the finger already passed the slop), so a row never paints a strip it won't keep. Check in Chromium yourself (concept check.mjs or capture route, sideload mode, Changes > All and Installed, iOS 6 and iOS 7 styles, a slow prepare stubbed if needed): no queue strip ever shows before Remove from List; queue rows and Installed page swipes unchanged; jailbreak minus swipe unchanged. Never hand the check to the person. | files: web/app/nav/rowswipe.js, web/app/screens/browse.js | model: sonnet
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
