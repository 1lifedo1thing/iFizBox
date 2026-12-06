# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **B560** Update notification opens stale pages. User (Lite) got a push that openMX had an update, tapped it: Changes didn't show the update, and openMX's Details still showed the old version (0.24.0, not 0.25.0). We knew about the update (the push said so) and still showed an outdated page. Fix: opening from an update push (and Changes/Details in general) must use the data the update check already has: refresh that source first or wait for it, never draw a version older than the one we know is out. Details of a package with a known newer version shows the new one with its Upgrade button. Find why the push path skips it (app-updates.js / core/appupdates.js vs the Changes and Details data). Check: node --test with a test where a known upgrade exists but the source cache is old; Chromium smoke of the push's route. | files: web/app/app-updates.js, web/app/core/appupdates.js, web/app/screens/details.js, web/app/screens/changes.js | after: B559
- [ ] **B559** Changes: Available Upgrades shows in the middle of the list, and the list is drawn twice. User's screenshot (Lite, iPhone, .runner/uploads/20261205-233932-IMG_2784.png): Today, Wednesday Dec 2, then 'Available Upgrades' (openMX 0.25.0), then Today/Wednesday again. Upgrades must be their own category at the very top, once, as Cydia does: take a fresh screenshot of the 4S's Cydia Changes page with an upgrade waiting (tools/ui-4s.sh under its lock) and match its order and header. Likely the list re-renders after the upgrade check lands and appends instead of replacing (virtualised list?). Check: node --test web/app/screens/changes*.test.js with a test where upgrades arrive after the first render; smoke shot of /changes in Chromium after a late upgrade. | files: web/app/screens/changes.js, web/app/app-updates.js, web/app/screens/changes.test.js
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
