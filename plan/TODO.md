# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **B584** Concept tool: in Lite mode every concept shows 'Some sources couldn't be updated' because the sample YTMusicUltimate source (a GitHub releases source, api.github.com/repos/<user>/<repo>/releases) gets netAnswer's made-up AltStore JSON object, and the app says 'GitHub's answer ... wasn't a list'. Fix in tools/concept/shell.js netAnswer: answer api.github.com .../releases with [] (or a small fixture release list from sample.py, so the row shows its name, not 'api.github.com'). Check: node tools/concept/check.mjs on a --mode sideload build, #/sources shows no error banner. | files: tools/concept/shell.js, tools/concept/sample.py | model: sonnet
- [~] **F512** Build the option a person approves on concept K18's page: AltStore app page: App Store version in the Version group, plus a footer when the source's copy is a whole major version behind the App Store (BeReal 0.31 vs 3.x). Build as F511 describes: mergeDetails returns the App Store version whatever 'need' is; pure major-version helper with tests; footer 'This copy is older than the App Store's. Old copies of online apps may not sign in or connect.' replaces 'Updated <date>' only then; Chromium shots; release note. | files: web/app/core/applookup.js, web/app/core/applookup.test.js, web/app/screens/details.js, web/app/screens/altstore.js BLOCKED: waiting for your OK on https://claude.ai/artifact/F4gzuVfja4SgLgteK5yQzS (asked 2026-12-09 17:54) — Concept v3 (user 2026-12-10): the warning shows in Search and source lists too. List row: version in the red of .pkg-name.incompatible (dark: --dk-bad), 'Older than the App Store's X' in place of the subtitle (an incompatible row's reason wins). App page: the Version row's value in the same red, the App Store row under it, the footer. List rows need App Store versions: use the existing batch lookup (core/applookup.js batchLookupUrl/parseBatch, 50 IDs a request, cached a week) for AltStore rows only, drawn when the answer comes; no lookup per row. Shared pure helper isBehind(sourceVersion, storeVersion) on the major number, with tests. Files likely also web/app/screens/browse.js and web/app/packages.css.
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js — User 2026-12-09: keep queued for a future jailbreak; jailbreakme.dev is now only a UI throwback, no Calif exploit coming.
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
