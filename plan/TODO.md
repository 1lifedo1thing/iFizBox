# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **B573** Install queue (Lite): a row held on cellular until every app is signed (state asking, phase hold, F368) says 'Signed: Waiting to Install' but draws a solid part-filled bar, while a plain signed row below it with the same words draws the full striped waiting bar (user screenshot: openMX solid at ~50%, iFizBox striped). Make the hold row draw the same striped waiting bar as a signed row (screens/apprun.js draw(): the waiting test). Check: node --test web/app/screens/apprun.test.js with a case for asking+hold giving the striped bar; tools/smoke/open.mjs shot in --mode sideload if reachable. | files: web/app/screens/apprun.js, web/app/screens/apprun.test.js | model: sonnet — User (2026-12-09) widens this: every step that waits without its own percent draws the full striped waiting bar too, not the solid half bar: 'Connecting to iPhone' (installing/asking, phase connecting) and the steps between that wait (handing to iOS / preparing before the prompt, busy, any phase before installd's first percent). Copying with a real percent and Installing with installd's percent keep the solid fill. User screenshots: Facebook, openMX and iFizBox each sat at a solid ~50% bar on 'Connecting to iPhone'; 'Copied to iPhone, waiting for iOS' already stripes correctly.
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
