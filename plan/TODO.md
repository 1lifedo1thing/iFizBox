# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **F502** Shrink source icons when they are downloaded: since B563, Sources stores each source's icon exactly as downloaded, up to 4 MB, and every redraw rereads those bytes (19 ms for 4 MB). Before an icon is stored in the icon cache, scale it down (createImageBitmap + canvas, largest side about 3x the biggest size it is drawn at, PNG, keep transparency) and store that instead; leave an icon that is already small as it is; if decoding fails, keep today's behaviour. Check: a node test in core/iconcache.test.js that a big icon is stored small (resize step stubbed); tools/smoke/open.mjs in sideload mode with a 1.4 MB fixture icon shows it sharp in Sources and in a source's page; record the stored size before and after in the journal. | files: web/app/core/iconcache.js, web/app/core/iconcache.test.js, web/app/source-icon.js
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

- [ ] **B565** (follow-up, low) More Sources rows not added yet still show a letter. In moresources.js (about line 151) decorate() passes only the preview's iconURL to sourceIcons and ignores the preview's appIconURL, which an AltStore preview has. After F501, a source with no iconURL shows its first app's icon, so use appIconURL the same way. Add a node test in moresources.test.js: a recommended row whose preview has appIconURL and no iconURL gets that icon. | files: web/app/screens/moresources.js, web/app/screens/moresources.test.js | after: F501 | model: sonnet
### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
