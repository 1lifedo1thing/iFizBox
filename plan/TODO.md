# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **F492** Tapping a shared app link (ifizbox.com/app?id=…) on a phone with iFizBox installed should open that app's page in iFizBox, not the website. Today neither build claims ifizbox.com links (no associated-domains entitlement, no apple-app-site-association). Add applinks:ifizbox.com to both builds and serve /.well-known/apple-app-site-association from the worker for /app and /add, then hand the URL to the web app's existing app/add routes. Find out on the 15 Pro (sideload) and the iPhone 7 (jailbreak) which signing setups actually honour it (free Apple ID, paid team, ldid); where it can't work, the website's /app page shows an Open in iFizBox button using the ifizbox:// scheme. Write the findings to the journal. | files: native/Info.plist, native/Info-sideload.plist, worker/src/index.js, web/app/app.js | after: F491
- [ ] **F491** Link previews for shared app links: ifizbox.com/app?id=…&source=… should unfurl (iMessage, Discord, Slack) with the app's name, icon and its source's name instead of the generic iFizBox card. In the worker, for /app requests, rewrite index.html's og:/twitter: title, description, image and url with HTMLRewriter: look the app up in the source JSON (env.FETCH, short cache, the same caps and SSRF rules as /api/fetch), and fall back to the normal card when the source can't be read or the app isn't in it. Check: node --test with a fake source, plus curl of a real AltStore source app link showing the rewritten tags. | files: worker/src/index.js, worker/src/appmeta.js, worker/src/appmeta.test.js
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
