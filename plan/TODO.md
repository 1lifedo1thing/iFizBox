# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **F496** (follow-up, high) Make shared ifizbox.com/app links open the app on the iPhone 15 Pro, end to end. Today the AASA is empty ({"applinks":{"details":[]}}: Worker var AASA_APP_IDS unset) and the app is signed with the com.ryha.* wildcard profile, which can't carry Associated Domains. Using the App Store Connect API (team S8NFX3A2LT, ~/.claude/ACCESS.md): make the explicit App ID com.ryha.ifizbox with the Associated Domains capability and a dev profile for the 15 Pro, sign the Lite build with it, set AASA_APP_IDS=S8NFX3A2LT.com.ryha.ifizbox on the ifizbox.com Worker and deploy it. Check on the 15 Pro (tools/ui-15.sh): tap https://ifizbox.com/app?id=com.google.ios.youtube&source=https%3A%2F%2Ffastsign.dev%2Frepo.json from Notes or Messages and it opens iFizBox on YouTube's details page (Apple's CDN may cache the old AASA: install with ?mode=developer / swcutil to skip it). Write in docs/signing.md which profile release builds need. | files: worker/wrangler.ifizbox.toml, docs/signing.md, native/entitlements-sideload.plist
- [ ] **R112** (follow-up, high) Do sideloaded mods open their site's universal links? On the iPhone 15 Pro (tools/ui-15.sh): sign a modded or plain YouTube (com.google.ios.youtube) or Instagram IPA with our usual sideload signing (com.ryha.* profile, and if possible an explicit-ID profile), install it, tap a youtube.com / instagram.com link in Notes, and record whether the app opens or Safari does. Read the installed copy's entitlements (associated-domains present?) and what swcd says (log). Then the same for iFizBox with an ifizbox.com/app link. Answer in journal: which signing route, if any, lets a re-signed app take its domain's links, and what that means for ifizbox.com links.
- [ ] **F497** (follow-up, high) The website's /app?id=…&source=… page (a shared app link opened in Safari) tries ifizbox://app?id=…&source=… once on load, so iFizBox opens on that app's details page whatever certificate signed it (universal links can't work for users' own signers: we don't know their team IDs). If the app isn't there, the website page stays as it is, with no error alert (iOS shows 'Safari cannot open the page' for a missing scheme: try it through a hidden iframe or a user-visible Open in iFizBox banner if a direct location change shows that alert). Only on iPhone Safari, not inside the app's own web view or on desktop. Check: unit test of when it fires; on the 15 Pro tap https://ifizbox.com/app?id=com.google.ios.youtube&source=https%3A%2F%2Ffastsign.dev%2Frepo.json in Notes and iFizBox opens on YouTube's details page with no add-source alert first. | files: web/app/app.js, web/app/websign-gate.js, web/app/websign-gate.test.js
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
