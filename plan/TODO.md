# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **T91** Run the new tools/smoke route check (T90) for the waiting skipped checks: B531 tvOS pill, B532/B534/B536 Changes swipe, F478 refresh Cancel, F479 free Apple ID page slide, F481 Ready Next Step list. Settle each outcome item with its shots; file a B for anything wrong. Phone-only parts (B534 iOS 13/26 eras on a real phone, B537 real revocation) stay with the person. | after: T90 | test: smoke-route-recheck
- [ ] **T90** tools/smoke: one command that opens any route (e.g. #/settings/signing/free-id) in Chromium with the fake bridge, taps a selector or text, and saves a 3x shot; fake /apple/status (on) so free Apple ID pages are reachable. Then AGENTS.md: a task may skip the Chromium check only when this tool can't do it, and says why. Check: run it on the free Apple ID page and the Changes swipe. | files: tools/smoke, AGENTS.md
- [ ] **F483** Free Apple ID: option B of concept K15 (https://claude.ai/artifact/K5ecRjWW7bJSLoQTiMfNv4): the computer setup command puts the free ID record and its key into the app's container, so the app opens with 'Setup Finished' and the Finish Setup trip back to Safari goes away; the key gets the code's protection (short life, one use). Check the iOS 27 path on the 15 Pro. | files: tools/setup/cli, web/app/screens/free-apple-id.js, worker/src/setup.js, docs/sideload.md | after: F481
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

- [~] **F482** (follow-up, normal) Control session 9 asked the person: "In iFizBox, should the three "check skipped" items (tvOS badge B531, app-row swipe B532, swipe fixes B534) be dropped too and accepted as they are? [Drop all three / Keep them waiting]" Carry on from their answer (the session, closed while it waited: resume it with `claude --resume 2e0e7f6f-9b4d-4776-b427-0a66abe695df`). When the answer is to queue work in another project the question names, run `plan add` in that project's own checkout: the answer allows that one command there BLOCKED: DECIDE: In iFizBox, should the three "check skipped" items (tvOS badge B531, app-row swipe B532, swipe fixes B534) be dropped too and accepted as they are? [Drop all three / Keep them waiting] (asked 2026-12-01 11:39)
- [ ] **C76** (follow-up, low) The other IndexedDB stores still handle an ended transaction their own way: core/myipas.js and signing/identity.js show 'IndexedDB aborted' with no retry, and core/changes.js keeps its own copy of the retry; move all three onto idbRunner in core/cache.js (added by B497). Check: node --test web/app/core web/app/signing | files: web/app/core/cache.js, web/app/core/changes.js, web/app/core/changes.test.js, web/app/core/myipas.js, web/app/signing/identity.js | held: yes — asked to cancel after 6 min: if it was stopped, what was done is on the newest wip/C76 branch, go on from there
### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
