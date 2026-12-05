# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **V50** (follow-up, critical) Release: bump the version where the project keeps it, per its versioning rules (agent-runner's: docs/SETUP.md#versions), move CHANGELOG.md's Unreleased entries under the new version heading, commit to main so the release workflow tags and publishes it. Check: the release workflow passed (gh run list) and gh release view shows the new tag | after: B557
- [ ] **B557** (follow-up, high) Changes page (All and Installed segments): the list repeats. User's 15 Pro (Lite) screenshot: 'Today' header twice in a row (Facebook, then OpenTennis), then Yesterday openMX, Wednesday Dec 2 (Bannrs, Busta Scontrini, Facebook 589.0.0 again), then Today OpenTennis and Yesterday openMX again. So date groups are not merged and not sorted newest first, and the same app+version shows several times (likely one block per source, or the list appended twice on refresh/re-render). Find the cause, then: one header per day, days newest first, one row per app+version (when several sources carry it, one row; keep the newest/first source), same for Installed. Screenshot: .runner/uploads/20261205-020831-IMG_2753.png. Check: node --test core/changes.test.js screens/changes.test.js with a case of two sources carrying the same app and entries from different days interleaved, plus a refresh twice; a Chromium shot (tools/smoke/open.mjs --mode sideload) of both segments in the journal. | files: web/app/core/changes.js, web/app/core/changes.test.js, web/app/screens/changes.js, web/app/screens/changes.test.js — User (2026-12-05): test it for real, make sure it is good. The user OKs a real-device check: after the Chromium checks, install the Lite build on the iPhone 15 Pro (tools/ui-15.sh under its lock, docs/iphone15.md), with several sources that carry the same apps (the user's case: Facebook, OpenTennis, openMX in more than one source), open Changes on All and Installed, Refresh twice and pull to refresh, then reopen the app; screenshots of both segments in the journal showing one header per day, newest first, no repeated rows. Add release-notes/B557.md.
- [ ] **B556** Website signing: saveIdentity must not write when the read failed. signing/identity.js loadIdentity returns null when reading IndexedDB fails, and saveIdentity merges its patch onto that result, so a failed read followed by a working write replaces the saved certificate with only the patch (e.g. only a password), losing the .p12 and profile. Fix: saveIdentity should fail instead of writing when the read failed, keeping the stored identity. (Re-queued: B500, a C76 follow-up, was lost when C76's cancelled work was cleaned up.) Check: node --test web/app/core/idb.test.js with a test where the read fails and the save must reject and keep the stored identity. | files: web/app/signing/identity.js, web/app/core/idb.test.js
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
