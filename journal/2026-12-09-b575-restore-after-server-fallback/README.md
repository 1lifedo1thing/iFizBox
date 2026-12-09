# B575 Restore My VPN after a Signing Server fallback

**Not reproduced.** No code changed.

## What I read
- The restore is all native (`RestoreBack.swift`, `RestoreDue.swift`, `LocalVPN.swift`). The web side only asks the question (`signing/restoreask.js`); `queuerun.js` and `core/installrun.js` are the jailbreak apt queue and never touch it, so the task's file list does not hold the cause.
- A look runs whenever our tunnel goes off (`LocalVPN.stopNow`) and whenever the last signing job ends (`SignJob.onIdle`). The on-phone attempts that fail end with `installEnded` (their tunnel goes off after the linger), and the Signing Server fallback (`SignAhead.open`, `signing.open` with the server route) never starts our tunnel; its job ends in `serveAndOpen`/`opened`, which fires `onIdle`. By reading, both paths reach `RestoreBack.look()` with the same rules (`RestoreDue.step`).
- The one reading that could explain it: when the app was left (the iOS install prompts and Settings fixes take it away), the step is `ask`, and the question comes only when the page is clear (`pageClear`); a run page left open with its Log does not block it, but a native alert or a keyboard does. Not shown to be the case.

## Tried
- Took the iPhone 15 Pro to reproduce (set a VPN to restore, force the fallback). The WebDriverAgent did not come up (`tools/ui-15.sh up`: "WebDriverAgent didn't answer", its log ends with "os signal 15 received"), twice, so no on-phone run was possible. Released the phone.

## Next idea
Run it on the 15 Pro with a fresh WebDriverAgent, reading the device log's `Restore My VPN Shortcut:` lines (RestoreBack.log) after the fallback: they say whether it waited ("waits; path"), dropped ("nothing to bring back"), asked, or ran.

**Not verified**
- Everything on the phone: WDA would not start (see above).
