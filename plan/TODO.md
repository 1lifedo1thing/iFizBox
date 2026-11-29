# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **F469** An app page's 'Share iFizBox link' gives /app?id=<id> only (core/handoff.js appLink, screens/handoff.js:144), which shows nothing on a device without that app's source. Put the source in the link (/app?id=<id>&source=<source url>); on open (app.js:518, parseAppLink), if that source isn't added, show the app's page from that source (or offer Add Source, then open the page), so the link works on any device. Old links without source keep working. Check: node --test for appLink/parseAppLink; Chromium with a fresh profile opening a shared link reaches the app's page. | files: web/app/core/handoff.js, web/app/core/handoff.test.js, web/app/screens/handoff.js, web/app/app.js
- [ ] **B514** AltStore sources: apps with both iOS and tvOS IPAs. 1) Installing gives no way to pick which IPA; it should install the iOS one on an iPhone (tvOS ones are useless there) and only offer a choice if more than one iOS build exists. 2) The Versions list labels a tvOS build's range as iOS (screens/altstore.js:93 always says 'iOS ...'): label it tvOS. Find how sources mark the platform (a version/app field such as platform, the download URL or name, else the IPA's DTPlatformName/UIDeviceFamily via ipainfo) using a real source with both; parse it in core/altparse.js; keep tvOS builds out of the iOS compatibility check (altparse.js:45). Check: node --test with a fixture source holding an iOS and a tvOS version; Chromium shot of the Versions list and Install. | files: web/app/core/altparse.js, web/app/core/altstore.test.js, web/app/screens/altstore.js — User's example: Stremio (com.stremio.pal) in the IPAVault source (https://ifizbox.com/app?id=com.stremio.pal); has both iOS and tvOS IPAs. Find IPAVault's source URL and use its Stremio entry as the real-world fixture. — Source: https://fastsign.dev/repo.json (Cloudflare 403s a plain fetch and /api/fetch; works with an AltStore UA, e.g. -A 'AltStore/2.0 CFNetwork/1568.100.1 Darwin/24.0.0'). No platform field anywhere: version keys are only date/downloadURL/localizedDescription/minOSVersion/size/version. tvOS builds are marked only by the app name ('tvOS ONLY!! - Infuse Pro ...', 'Modded Spotify tvOS ONLY!!') or the URL (Infuse_8.5.11_tvOS_premium.ipa, Spotify_tvOS_9.1.98...). They share bundle IDs with the iOS apps (com.firecore.infuse, com.spotify.client), so they merge into one app page and their minOSVersion (tvOS) shows as iOS. Stremio (com.stremio.pal) itself lists only its iOS IPA here; tvOS appears only in its subtitle. Detect tvOS from name/URL (word tvOS), confirm with the IPA's DTPlatformName where it's read; worker /api/fetch 403 on this source may need its own task.
- [ ] **B513** Share sheet: the iFizBox share extension shows no app icon. Give the share extension (native/share) the iFizBox icon, in both builds (jailbreak and sideload), the way iOS expects for an app extension (its own icon entries / asset catalog, or whatever makes the share sheet draw the container app's icon). Check: tools/check.sh passes; on the 15 Pro (Lite) open the share sheet from Safari on a link and confirm the iFizBox row shows the icon; say in the journal why Chromium can't check it. | files: native/share/build.sh, native/share/Info.plist, native/build.sh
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
