# TODO: open tasks, in order

Goal: Cydia's iOS 6 look and behaviour, rebuilt for modern iPhones. One frontend (`web/app/`) runs in three places:
the public site, the jailbreak app (a native shell around a WKWebView that installs `.deb`s through a root helper,
docs/native.md) and the sideload IPA, the same shell without the helper, for AltStore sources and signing,
installing and re-signing apps on the phone (docs/sideload.md). It has to feel native: 120 Hz, real swipe-back.
Push notifications for updates; Shortcuts recipes in docs/shortcuts.md. Rules: `AGENTS.md`.

Task lines end in keyed fields: `| files: a, dir/** | after: ID | test: what proves it` (only the fields are
parsed). Finish with `agent-runner done <ID> "msg"`.

### Web: browse and upgrade (in order)

- [ ] **F510** Install run page: a visible Retry on each failed row. Today tapping a failed, skipped or cancelled row already retries it (queuerun.js row click) but nothing shows it; only Retry All is visible. Turn the row's right-hand button (qr-stop, the Stop button while running) into an iOS 6 retry button (circular arrow, drawn like the bar buttons in ios6.css) on failed/skipped/cancelled rows, aria-label 'Retry <name>'. Check: node --test for queuerun, and a 3x shot with tools/smoke/open.mjs --mode sideload of a run with failed rows. | files: web/app/screens/queuerun.js, web/app/screens/queuerun.test.js, web/app/ios6.css | model: sonnet — Both this and B575 touch queuerun.js: start after B575 lands.
- [ ] **B575** Lite: after an install run fell back to 'Use the Signing Server' (the apps installed fine), the person's own VPN was not restored. User 2026-12-09, after the Cypwn run whose rows failed with the VPN refusing connections. Whatever path ends the run (on-phone install, Signing Server fallback, Close) must run the same restore as a normal finish. Check on the 15 Pro: set a VPN to restore, force the Signing Server fallback, confirm the VPN comes back. | files: web/app/screens/queuerun.js, web/app/core/installrun.js, web/app/signing/restoreask.js
- [ ] **B574** Lite install run: the iFizBox VPN refused every connection for AppCake+, ProCam_14.7.3 and SuperMario64_60FPS_1.2.1 from Cypwn (https://ipa.cypwn.xyz/cypwn.json), user's phone 2026-12-09, screenshot .runner/uploads/20261209-124110-IMG_2908.png: every row 'Failed: This iPhone refused every connection through iFizBox VPN, so it isn't the pairing. Try again.' Find why the tunnel refused (VPN not up yet, wrong route, another VPN holding the slot, run racing the VPN start) and fix it so a run of several apps installs through the VPN. Reproduce on the 15 Pro with those apps queued together. | files: native/sideload/vpn/App/LocalVPN.swift, native/sideload/idevice/IDevice.swift
- [ ] **F509** Sideload: install apps whose extensions are App Store encrypted by leaving those extensions out. Cypwn's BeReal_0.31.0 (https://ipa.cypwn.xyz/cypwn.json, ipas/BeReal_0.31.0.ipa) fails with 'AlexisBarreyat.BeReal.NotificationContentExtension is encrypted by the App Store (a decrypted IPA is needed)' (CodeSign.swift:117). Checked 2026-12-09: the main binary and every framework are cryptid 0; only the 5 PlugIns/*.appex are cryptid 1 (the usual half-decrypted IPA). Do as Feather/Sideloadly: when the main executable is decrypted, drop each encrypted .appex before signing, install, and say in the run's log and the row's done line which parts were left out (e.g. 'Installed without 5 extensions: widgets and rich notifications'). Main binary still encrypted keeps the current error. Check: unit test with a fixture app whose appex has cryptid 1, then install BeReal from that source on the 15 Pro. | files: native/sign/CodeSign.swift, native/sign/SignJob.swift
### Research (any time, parallel)

### Native jailbreak app (shape decided: docs/native.md)

### IPA: sideload management (same shell as the jailbreak app)

### Shortcuts

### Follow-ups

### Parked

- [ ] **F107** (later, when the jailbreakme.dev exploit is ready) Upgrading & Jailbreaking Help stays unlocked on the website's locked Home (user 2026-11-18: 'we will not have the jailbreak tutorial thing locked when jailbreakme.dev exploit is ready, thats for later'): leave that row out of websign-gate's browsingLocked set in screens/home.js and point it at the jailbreak guide. | files: web/app/screens/home.js
- [ ] **F293** (follow-up, later) Serve the known-malware IPA list (core/malicious.js MALWARE_IPAS) and the known-safe list from the Worker too, so a confirmed Report as Malicious blocks without an app release (F291 ships them in the app only); plus an admin way to read reports in D1 (malicious_reports) and confirm one | files: worker/src/**, web/app/core/malicious.js, web/app/core/safe-sources.js, web/app/screens/safety.js
- [ ] **R110** (follow-up, later) Is Open Minis back on the App Store? The website hides Install Without a Computer while it is not (OPEN_MINIS_ON_STORE false). Check https://itunes.apple.com/lookup?id=6759188481 with a throwaway cb= parameter (the plain URL serves a stale cached record) and https://apps.apple.com/app/id6759188481 . If back, set OPEN_MINIS_ON_STORE to true, update its test and docs/signing.md and docs/sideload.md, and add a release note; if not, leave everything as it is and say so. | files: web/app/screens/computer-install.js, web/app/screens/computer-install.test.js, docs/signing.md, docs/sideload.md
