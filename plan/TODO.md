# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **B585** (follow-up, high) Signing on the phone fails the whole app when it holds a 32-bit-only Mach-O: LiveExec32 (nightly) fails with 'com.apple.SystemConfiguration: only 64-bit Mach-O files can be signed' (user screenshot 2026-12-10). LiveExec32 runs 32-bit apps, so it carries armv7 frameworks as data that dyld never loads. Fix: in native/sign, a nested Mach-O with no 64-bit slice (thin 32-bit, or fat without arm64/arm64e) is left as it is (not signed, not an error), as zsign/Feather do; only the main executable must have 64-bit code. Check: a test in native/sign/tests/sideload with a nested thin armv7 framework signs, a 32-bit-only main executable still fails with bad_macho; then sign LiveExec32 nightly (from its AltStore source) on the iPhone 15 Pro and launch it. | files: native/sign/CodeSign.swift, native/sign/IPASigner.swift, native/sign/tests/sideload/main.swift
- [ ] **B586** (follow-up, high) Lite install of LiveContainer fails with 'The server answered 403' (user screenshot 2026-12-10, iPhone, Install queue). The source (github.com/LiveContainer/LiveContainer/releases/download/1.0/apps.json) points at github.com/.../releases/download/3.8.0/LiveContainer.ipa, which answers 200 from the desktop, so the 403 comes from how the phone fetches it: suspects are a stale signed release-assets.githubusercontent.com redirect URL kept and reused (sign-ahead, Retry, resume; they expire after ~1 h), a missing/odd User-Agent, or GitHub rate-limiting. Find the cause on the iPhone 15 Pro (install LiveContainer, read the queue's Log and the URL actually requested), fix it so downloads always start from the source's URL, and make a 403 say something a user can act on instead of a bare status code. Check: LiveContainer installs on the 15 Pro, also after waiting over an hour and tapping Retry. | files: native/Sources/SignBridge.swift, web/app/core/signing.js
- [ ] **F513** Sources: a newly added source is scrolled to and marked New until opened. After any add (Add alert, paste, link, More Sources), Sources scrolls the new row into view (smooth) and the row shows a blue iOS 6 'New' badge (Cydia's new-package style from ios6.css if there is one) beside its count; opening the source clears it. Keep the new keys in a small persisted set (localStorage ifizbox.newSources, try/catch). Check: node --test for the set logic, and node tools/smoke/open.mjs shots of Sources right after adding a local source (scrolled, badge) and after opening it (badge gone). Release note. | files: web/app/screens/sources.js, web/app/screens/manage.js, web/app/screens/sources.test.js, release-notes/
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

- [ ] **R118** (follow-up, low) Test an install through LocalDevVPN (10.7.0.1) from a-Shell on the iPhone 15 Pro using BariStore with an enterprise certificate or a person-supplied Apple ID; the earlier a-Shell research stopped before this because BariStore signs on the phone and needs an Apple ID. Record whether a test IPA installs and what the install path needs that a Python port of the Phone Setup install would have to copy. Check: a journal entry records installed or not, and the steps used. | files: journal/** | after: R117
- [ ] **R119** (follow-up, low) iPhone 15 Pro: after a BariStore pairing no Pair-with row shows (R117 found the pairing is the trigger). Find a way to bring it back: wait over an hour, then try removing the pairing or a network-settings reset (ask first), and test other advert TXT values. Check: a journal entry names the change that brings the row back, or says none does. | files: journal/** | after: R117
### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js — User 2026-12-09: keep queued for a future jailbreak; jailbreakme.dev is now only a UI throwback, no Calif exploit coming.
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
