# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **F470** Build the option a person approves on concept K13's page: Apple TV only apps: tvOS builds (name or IPA link says tvOS) marked 'Apple TV only' in lists and on the app page (header line, Works On tvOS, Compatibility footer, Download group instead of Install), still listed with Works on My Phone on; or hide them like iPad-only | files: web/app/core/compat.js, web/app/core/catalog.js, web/app/screens/altstore.js, web/app/screens/browse.js — approved (https://claude.ai/artifact/H4Hqrp8Xxs8ZJ95VS77ox1): Mark them 'Apple TV only' (lists, header line, Works On tvOS, Compatibility footer), still listed with Works on My Phone on; top bar Install becomes Download and the Install group a Download group. Detect tvOS from the name or IPA link (no platform field in sources).
- [ ] **F469** An app page's 'Share iFizBox link' gives /app?id=<id> only (core/handoff.js appLink, screens/handoff.js:144), which shows nothing on a device without that app's source. Put the source in the link (/app?id=<id>&source=<source url>); on open (app.js:518, parseAppLink), if that source isn't added, show the app's page from that source (or offer Add Source, then open the page), so the link works on any device. Old links without source keep working. Check: node --test for appLink/parseAppLink; Chromium with a fresh profile opening a shared link reaches the app's page. | files: web/app/core/handoff.js, web/app/core/handoff.test.js, web/app/screens/handoff.js, web/app/app.js
- [ ] **B514b** Install offers a choice only when a version has more than one iOS build. Today the first IPA listed for a version is installed with no way to pick another (real source https://fastsign.dev/repo.json, fetched with an AltStore user agent, lists e.g. 4 IPAs of Infuse 8.5.11). tvOS builds are never offered. Same version and build number, different download URL = a choice (a new build number is a newer build, not a choice). Cover Install, Custom Install, Download IPA, Downgrade (version listed once, then asked) and Change Installed Version. An earlier attempt on wip/B514 has this (pickBuild, buildLabels, sameBuilds, appJob url). Check: node --test; Chromium shot of Install. | files: web/app/screens/altstore.js, web/app/core/appbuilds.js, web/app/core/appbuilds.test.js, web/app/core/appqueue.js | after: B514a
- [ ] **B514c** Confirm a build's platform from the IPA where it is already read: DTPlatformName (appletvos = tvOS, iphoneos = iOS) in the IPA's Info.plist, so a tvOS IPA with no tvOS mark in its app name or download URL is known as tvOS, and an iOS IPA wrongly marked is not. B514 detects tvOS only from a platform field, name or URL. Check: node --test with Info.plist fixtures. | files: web/app/core/ipainfo.js, web/app/core/ipainfo.test.js, worker/src/ipainfo.js, worker/test.mjs
- [ ] **B513** Share sheet: the iFizBox share extension shows no app icon. Give the share extension (native/share) the iFizBox icon, in both builds (jailbreak and sideload), the way iOS expects for an app extension (its own icon entries / asset catalog, or whatever makes the share sheet draw the container app's icon). Check: tools/check.sh passes; on the 15 Pro (Lite) open the share sheet from Safari on a link and confirm the iFizBox row shows the icon; say in the journal why Chromium can't check it. | files: native/share/build.sh, native/share/Info.plist, native/build.sh
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

- [ ] **B516** (follow-up, normal) The website can't add the IPAVault source https://fastsign.dev/repo.json: it answers 403 to a plain fetch and to /api/fetch, and works with an AltStore User-Agent (e.g. 'AltStore/2.0 CFNetwork/1568.100.1 Darwin/24.0.0'). Decide in /api/fetch how to fetch source JSON that wants one (keep the SSRF checks and caps). Check: worker test with a fake FETCH; then add the source on a preview. | files: worker/src/index.js
- [ ] **C76** (follow-up, low) The other IndexedDB stores still handle an ended transaction their own way: core/myipas.js and signing/identity.js show 'IndexedDB aborted' with no retry, and core/changes.js keeps its own copy of the retry; move all three onto idbRunner in core/cache.js (added by B497). Check: node --test web/app/core web/app/signing | files: web/app/core/cache.js, web/app/core/changes.js, web/app/core/changes.test.js, web/app/core/myipas.js, web/app/signing/identity.js | held: yes — asked to cancel after 6 min: if it was stopped, what was done is on the newest wip/C76 branch, go on from there
### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
