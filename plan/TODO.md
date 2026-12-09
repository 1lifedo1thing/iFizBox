# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **F505** Source app page, installed with an update: F504's option C (concept K17). The nav bar gets a blue Upgrade (.bar-button.done) that queues the upgrade in one tap, and a gear icon button left of it that opens the Modify sheet (core/appqueue.js modifyActions: Custom Install, Re-sign, Downgrade, Mark as Not Installed / Remove). No update: Modify as today. Reuse F504's gear button and CSS. Check: node --test, plus a Chromium shot (tools/smoke/open.mjs) in sideload and jailbreak modes. | files: web/app/screens/altstore.js, web/app/screens/altstore-actions.js, web/app/core/appqueue.js, web/app/screens/altstore-installed.test.js | after: F504
- [ ] **F504** Build the option a person approves on concept K17's page: Package page with an update: blue Upgrade / up arrow / Modify icon / hold Upgrade for Modify | files: web/app/screens/browse.js, web/app/style.css, web/app/ios6.css, web/app/palettes.css — approved (https://claude.ai/artifact/XAecvis1ifQbbwzNRfGM5x): All four, Re-sign too — The approved option is C: an installed package with an update gets a blue Upgrade bar button (.bar-button.done) that queues the upgrade in one tap, and Modify shrinks to a gear icon button (bar icon, white glyph with --bar-glyph-emboss like the Share button) left of it that opens the usual Modify sheet. No update: plain Modify as today; not installed: Install. All palettes and eras. 'All four, Re-sign too' means C also goes on source apps, opened IPAs and Re-sign, but those are separate tasks queued after this one: this task is the tweak package page only (screens/browse.js). Leave out the concept's A-D picker. The concept code is on branch concept/upgrade-button (browse.js conceptDecorate, style.css glyphs).
- [~] **B570** Changes tab badge missing while something is queued: with items in the queue and 2 upgrades still listed in Changes, the Changes tab shows no count badge (user, 2026-12-08). Find why: the queue only sets the Installed tab's Q'd badge (screens/queue.js updateChrome/updateAppChrome), Changes counts in screens/changes.js badge()/badgeCount/badgeAfterRun (B264 badgeAsked, B310 afterRunUntil), app.js ctx.setBadge also feeds upgradeNotices. Suspects: a count that doesn't land while the queue/Confirm is open, a queued package dropped from the count, or a stale badgeAsked/afterRun path. Reproduce in Chromium with the fake bridge (tools/smoke/open.mjs): queue one package, leave 2 upgrades, check the Changes tab badge reads 2, in both jailbreak and sideload modes. Add a node --test that fails before the fix. | files: web/app/screens/changes.js, web/app/screens/queue.js, web/app/app.js, web/app/screens/badge-after-update.test.js BLOCKED: DECIDE: B570 landed only part of its work "Changes tab badge missing while something is queued: with items in…", and nothing is filed for what it left undone. What now? [File the rest as a task (recommended) / Start it again / Tick it done] (asked 2026-12-08 23:52)
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

- [ ] **B568** (follow-up, normal) An app or package page, Search and Browse still wait for the slowest source while sources load (web/app/catalog.js ask() awaits the whole load), so tapping a row in Changes can sit on Loading while one source hangs. Answer from what is stored (catalog.partial) and redraw as sources land (catalog.onPartial). Check: node --test with a source that never resolves; an app page from another source opens. | files: web/app/catalog.js, web/app/screens/browse.js, web/app/screens/browse-partial.test.js
### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
