# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **R116** Free Apple ID wildcard profile and the 3-app limit: LocalDev Sign (by DevCasp, shown in a user video 2026-12-10) says a free Apple ID can get a wildcard profile covering many bundle IDs, and that apps installed through the on-phone install (pairing + LocalDevVPN, installd) don't stop at 3. Check with the spare Apple ID: can a Personal Team make a wildcard App ID and a development profile for it, and does installd refuse a 4th free-signed app installed over the pairing on the iPhone 15 Pro? Journal what Apple and iOS answer. | files: docs/signing.md — your answer (DECIDE Free Apple ID: no wildcard App ID, installd refuses a 4th free app over the pairing. This is finished, but held because R116 was research, which changes no product. "Ship them" merges it with the findings. "Queue them as their own task" keeps only the findings now and queues the rest. Ship these changes? [Ship them (recommended) / Queue them as their own task]): Ship them
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

- [ ] **R115** (follow-up, low) Phone Setup in a-Shell (App Store id 1473805438): on the iPhone 15 Pro with LocalDevVPN, run BariStore's pairing (github.com/barismd/BariStore, docs/pairing.md) to confirm the unicast-mDNS Pair with row, PiP keep-alive and a test install work on our phone, then write what a Python port of tools/setup's phone path needs. iSH failed in R114. Needs a-Shell installed from the App Store first. Check: a journal entry records row seen or not, pairing done or not. | files: journal/** — you said, on BLOCKED Install a-Shell from the App Store on the iPhone 15 Pro; only a person can sign in there. Command failed: ios apps --all lists no a-Shell: do this instead: a-Shell is now installed on the iPhone 15 Pro (person, 2026-12-10). First run BariStore's install line in a-Shell with LocalDevVPN and record whether the Pair with row shows, pairing completes, PiP keeps it alive and a test app installs. Then try a new method of our own: a small Python script in a-Shell for our phone path (unicast mDNS advert to the phone's own Wi-Fi IP every ~1 s, RPPairing pair-setup, install of a test app through 10.7.0.1), reusing no BariStore code unless its MIT license is credited. Journal what works, and what porting tools/setup's phone path to Python would cost.
- [ ] **R117** (follow-up, low) Find why the 'Pair with' row stops showing after a first successful pairing on the iPhone 15 Pro in a-Shell (R115 found: BariStore's row showed once; its own second run, and my own Python advert with byte-identical packets, showed no row, before and after a reboot). Bisect: fresh a-Shell reinstall or Local Network toggle, a name never used, wait for the old pairing to expire, enter the Developer Mode page after the advert starts. Check: a journal entry says which change brings the row back, or that none does. | files: journal/**
- [ ] **R118** (follow-up, low) Test an install through LocalDevVPN (10.7.0.1) from a-Shell on the iPhone 15 Pro using BariStore with an enterprise certificate or a person-supplied Apple ID; the earlier a-Shell research stopped before this because BariStore signs on the phone and needs an Apple ID. Record whether a test IPA installs and what the install path needs that a Python port of the Phone Setup install would have to copy. Check: a journal entry records installed or not, and the steps used. | files: journal/** | after: R117
### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js — User 2026-12-09: keep queued for a future jailbreak; jailbreakme.dev is now only a UI throwback, no Calif exploit coming.
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
