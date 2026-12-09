# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **B582** Lite: installing Cypwn's BeReal_0.31.0 (https://ipa.cypwn.xyz/cypwn.json) on the build with F509 (encrypted extensions left out) fails with 'A TLS error caused the secure connection to fail' (NSURLError -1200), user's phone 2026-12-09. It's not about decryption: that case gives its own message. The download host is fine (desktop curl: TLS 1.3, valid Google Trust Services cert, 206 on a range request), and the iFizBox VPN routes only its peer address. So find which request fails: IPA download, Apple developer services (free Apple ID), the signing server fallback, or something else (the person's own VPN or filter is a suspect). Reproduce on the 15 Pro with that app, put the failing host in the row's error and the run log ('Couldn't reach <host>: ...'), and fix the cause if it's ours. Check: BeReal installs on the 15 Pro, or the row names the host and says what to do. | files: native/Sources/PlainFetch.swift, web/app/core/installrun.js
- [ ] **B581** App page nav bar: the Mark as Installed toggle (and any nav icon) must always sit left of Install/Modify/Upgrade, never at the right edge. Today it can end up at the edge with Install left of it. Likely cause: browse.js decorateUpgrade does b.classList.remove('done','nav-after-icon') on the nav button, so the button loses order:2 (style.css .nav-after-icon) and falls left of the order:1 icons; also a button redrawn after addNavIcon never gets nav-after-icon. Fix so the nav's own word button always orders last (e.g. CSS: .nav-right > .bar-button:not(.nav-icon-left):not(.share-button) order last, instead of a class added once). Check: a test that after decorateUpgrade and after a redraw the label button is after every .nav-icon-left; Chromium shots (tools/smoke/open.mjs --mode sideload) of an app page not installed, installed and with an upgrade, icon left of the button in each. | files: web/app/style.css, web/app/nav/navbar.js, web/app/screens/browse.js, web/app/screens/browse-upgrade-button.test.js | after: B580 | model: sonnet
- [ ] **B580** Details page blue Upgrade (and Re-sign) button opens Confirm instead of queuing quietly. Today a tap on the nav bar's blue Upgrade on an app's page and on iFizBox's own page runs installHold (quiet add + undo bar, browse.js upgradeOrInstallTap, F504/F505/F507). Make the tap queue the same job the normal (non-quiet) way so Confirm opens, as Install's tap does; the hold stays quiet. Covers apt packages (iFizBox's own in the jailbreak build), AltStore apps (sideload and jailbreak app queues, iFizBox's own row in Lite) and the Re-sign variant. Check: browse-upgrade-button.test.js asserts the tap opens Confirm (non-quiet add) and the hold stays quiet; Chromium smoke shot of Confirm after tapping Upgrade on an app page (tools/smoke/open.mjs, --mode sideload too). | files: web/app/screens/browse.js, web/app/screens/browse-upgrade-button.test.js | model: sonnet — User: same with Modify. The Modify sheet's actions (Upgrade, Reinstall, Install, Downgrade, Remove, on apps and on iFizBox's own page, both builds: browse.js packageActions, altstore-actions.js jailbreakModify and the sideload Modify) must also open Confirm, never queue quietly. Add altstore-actions.js to the files if needed and test that each sheet action ends on Confirm.
- [ ] **V54** Release: bump the version where the project keeps it, per the project's versioning rules (e.g. its README, CHANGELOG.md or AGENTS.md), move CHANGELOG.md's Unreleased entries under the new version heading, commit to main so the release workflow tags and publishes it. Check: the release workflow passed (gh run list) and gh release view shows the new tag | after: all
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js — User 2026-12-09: keep queued for a future jailbreak; jailbreakme.dev is now only a UI throwback, no Calif exploit coming.
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
