# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [~] **F504** Build the option a person approves on concept K17's page: Package page with an update: blue Upgrade / up arrow / Modify icon / hold Upgrade for Modify | files: web/app/screens/browse.js, web/app/style.css, web/app/ios6.css, web/app/palettes.css BLOCKED: waiting for your OK on https://claude.ai/artifact/XAecvis1ifQbbwzNRfGM5x (asked 2026-12-08 23:24)
- [ ] **B570** Changes tab badge missing while something is queued: with items in the queue and 2 upgrades still listed in Changes, the Changes tab shows no count badge (user, 2026-12-08). Find why: the queue only sets the Installed tab's Q'd badge (screens/queue.js updateChrome/updateAppChrome), Changes counts in screens/changes.js badge()/badgeCount/badgeAfterRun (B264 badgeAsked, B310 afterRunUntil), app.js ctx.setBadge also feeds upgradeNotices. Suspects: a count that doesn't land while the queue/Confirm is open, a queued package dropped from the count, or a stale badgeAsked/afterRun path. Reproduce in Chromium with the fake bridge (tools/smoke/open.mjs): queue one package, leave 2 upgrades, check the Changes tab badge reads 2, in both jailbreak and sideload modes. Add a node --test that fails before the fix. | files: web/app/screens/changes.js, web/app/screens/queue.js, web/app/app.js, web/app/screens/badge-after-update.test.js
- [ ] **B569** An IPA opened from Files shows Modify instead of Install: its app page (screens/altstore.js, label from core/appqueue.js appNavLabel) counts it installed when any app with the same bundle ID is signed/recorded (the B358 'signed' fallback). Rule (user 2026-12-08): the nav button reads Modify only when this exact IPA and version is what's installed (or it is queued); a different build or version of the same bundle ID reads Install. Trace how the Files route (incoming.js / ipa-install.js / myipas.js) feeds the page first. Check: node --test with a signed app of the same bundle ID at another version, and one from another IPA at the same version → Install; the same IPA+version → Modify; smoke shot of the opened-IPA page (--mode sideload). | files: web/app/screens/altstore.js, web/app/core/appqueue.js, web/app/screens/ipa-modify-label.test.js | ui: yes
- [ ] **F503** Changes loads installed items first: draw the Updates part of Changes (installed packages and apps with a newer version) before the full recent-changes list, so it shows fast; the rest of the list follows when ready, sliding in, not teleporting. Work out the upgrades from the installed ids only (core/changes.js / catalog.upgrades) without waiting on catalog.changes() for every package. Check: node --test that the upgrades draw before a slow catalog.changes() resolves; time the first rows on a large fake catalog before and after (in the journal); smoke shot of /changes. | files: web/app/screens/changes.js, web/app/core/changes.js, web/app/screens/changes-installed-first.test.js | after: B567 | ui: yes
- [ ] **B567** Changes shows nothing while a source fails or hangs: load() (web/app/screens/changes.js) waits in listAfterFetch for every source fetch to end (home.js untilRefreshed), and one bad source holds or blanks the whole list. Make it fill in as sources land: redraw Changes as each source finishes (from what is already stored), a failed source keeps its last stored copy and shows only in the reload bar, never blocks the rest. Find the cause first (hung fetch vs a throw reaching the catch that shows LOAD_FAILED_NOTE). Check: node --test with a fake backend where one source never resolves and one rejects; the others' updates still list, and the rows arrive one source at a time; smoke shot of /changes with a failing source. | files: web/app/screens/changes.js, web/app/screens/home.js, web/app/screens/changes-partial.test.js | ui: yes
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
