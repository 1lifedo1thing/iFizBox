# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **B543** (follow-up, high) Shared app link https://ifizbox.com/app?id=com.google.ios.youtube&source=https%3A%2F%2Ffastsign.dev%2Frepo.json gets the generic card and the website's Add Source alert, because the Worker can't read that source: /api/fetch answers {"error":"upstream answered HTTP 403"} (fastsign.dev is behind Cloudflare and refuses the Worker's request; from a desktop it answers 200 to UA 'iFizBox link preview' with Accept: application/json and 403 to curl's UA; no CORS, so the browser can't read it itself), and repo.json is 28.5 MB, over appmeta.js's 8 MB / 5 s cap. Fix both the card (worker/src/appmeta.js: find the one app in a big source without the 8 MB cap, e.g. scan the stream for its bundleIdentifier) and /api/fetch's request headers so such sources answer. Check against the live site after the release with THIS exact link: curl -A facebookexternalhit shows YouTube's title/icon, and the page in Chromium opens YouTube's details with no alert. Don't call it done on apps.altstore.io alone. | files: worker/src/appmeta.js, worker/src/appmeta.test.js, worker/src/index.js
- [ ] **F496** (follow-up, high) Make shared ifizbox.com/app links open the app on the iPhone 15 Pro, end to end. Today the AASA is empty ({"applinks":{"details":[]}}: Worker var AASA_APP_IDS unset) and the app is signed with the com.ryha.* wildcard profile, which can't carry Associated Domains. Using the App Store Connect API (team S8NFX3A2LT, ~/.claude/ACCESS.md): make the explicit App ID com.ryha.ifizbox with the Associated Domains capability and a dev profile for the 15 Pro, sign the Lite build with it, set AASA_APP_IDS=S8NFX3A2LT.com.ryha.ifizbox on the ifizbox.com Worker and deploy it. Check on the 15 Pro (tools/ui-15.sh): tap https://ifizbox.com/app?id=com.google.ios.youtube&source=https%3A%2F%2Ffastsign.dev%2Frepo.json from Notes or Messages and it opens iFizBox on YouTube's details page (Apple's CDN may cache the old AASA: install with ?mode=developer / swcutil to skip it). Write in docs/signing.md which profile release builds need. | files: worker/wrangler.ifizbox.toml, docs/signing.md, native/entitlements-sideload.plist
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
