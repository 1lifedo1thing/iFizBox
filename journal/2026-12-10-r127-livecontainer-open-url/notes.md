# R127: weekly LiveContainer renewal, open-url half (does the guest receive ifizbox://renew?)

## Question

Follow-up of [R125](../2026-12-10-r125-livecontainer-guest-automation/notes.md). With the current main Lite build as a
guest in LiveContainer on the iPhone 15 Pro, does `livecontainer://livecontainer-launch?bundle-name=com.ryha.ifizbox.app&open-url=...`
hand the guest `ifizbox://renew`, cold and warm, and what does `renewHost` answer with no pairing and no VPN?

Verdict: **the URL form in `docs/shortcuts.md` does not work; a base64 `open-url` does, but the shell then drops
`ifizbox://renew`.** Two things to fix (B589, D40). Calling `renewHost()` directly in the guest's page (the link never got that far)
answers `no-pairing` and shows "Renew skipped: pair this iPhone in Settings first."

## What I did

Device: iPhone 15 Pro, iOS 27.0.1, no passcode, `tools/ui-15.sh` and WebDriverAgent.

1. Built the Lite IPA from this branch (main at 6aececbdc: 1.4.8, build 7247, with `renewlink.js`) with `native/build.sh ipa`.
2. Redid R120's setup: spare free Apple ID sign-in from node (`web/app/core/gsa.js`, 2FA code read off the phone),
   new certificate "R127 Test", App ID `com.kdt.livecontainer.4549VNVVAG`, LiveContainer 3.8.0 signed with zsign
   (extensions removed, 128 Keychain groups) and installed with go-ios. Trusted the Apple ID in Settings > General >
   VPN & Device Management. Imported the certificate with `livecontainer://certificate?...`.
3. Put the Lite IPA in LiveContainer's Documents (afcclient) and installed it as a guest (Apps > + > Install IPA File).
   The guest shows 1.4.8, bundle `com.ryha.ifizbox`; the launch URL's `bundle-name` is the guest's folder name `com.ryha.ifizbox.app` (R120), not the bundle ID. The warm base64 renew run has no shot of its own (screen unchanged); the build is shown to be main's by the `no-pairing` HUD, which 1.4.8 release has no code for.
4. Cold: `ios kill` LiveContainer, Home, `ui-15.sh open <launch URL>`. Warm: LiveContainer and the guest already
   running, Home, the same open. Five launch-URL runs in all (table below).
5. Read what the guest got from its own Console Logs store (`runLogs`, the B166 hand-off trail), over Web Inspector
   (`pymobiledevice3 webinspector cdp`), plus screenshots.
6. Called `renewHost()` in the guest's page and shot the screen while its notice was up.
7. Cleaned up (State left behind).

## Results

| Run | open-url value | Guest's trail | Screen |
|---|---|---|---|
| Cold | `ifizbox%3A%2F%2Frenew` (as in docs/shortcuts.md) | `launched: 0 URL(s)`. Nothing handed over | Guest Home ([cold1](shots/cold1.png)) |
| Cold | `aWZpemJveDovL3JlbmV3` (base64) | `launched: 1 URL(s) ... from com.kdt.livecontainer...`, `willConnectTo: ifizbox://renew`, `Incoming: ifizbox://renew`, **`Incoming: error: not a link iFizBox takes; dropped`** | Guest Home, no notice ([cold2](shots/cold2-3.png)) |
| Warm | base64 `ifizbox://renew` | `openURLContexts: ifizbox://renew`, then the same `dropped` | Unchanged |
| Warm | `ifizbox%3A%2F%2Fchanges` | Nothing | Guest stays on Home ([warm-enc](shots/warm-enc.png)) |
| Warm | base64 `ifizbox://changes` | `openURLContexts`, `Incoming: the page took ifizbox://changes` | Changes tab opens ([warm-b64](shots/warm-b64.png)) |
| `renewHost()` called in the page | | | "Renew skipped: pair this iPhone in Settings first." ([hud](shots/hud.png)); returns `no-pairing` (`idevice.status` paired null, no VPN) |

What this says:

- LiveContainer 3.8.0 reads `open-url` as base64. A percent-encoded URL is ignored. That also explains R125's
  inconclusive warm test (`open-url=ifizbox://sources`). Base64 padding or `+` `/` characters must be percent-encoded
  in the query; `ifizbox://renew` has none (`aWZpemJveDovL3JlbmV3`).
- Delivery works cold (scene connect options) and warm (`openURLContexts`), both with the sender LiveContainer.
- `native/sign/Handoff.swift` `IncomingLink.hosts` has no `renew`, so the shell drops the link before the page sees it. The
  page half (`incoming.js` to `renewHost`) is fine: calling `renewHost()` directly gave the expected answer. Queued as
  B589; D40 changes the recipe URL in docs/shortcuts.md to base64.
- The notice HUD for `no-pairing` shows with a spinner beside text. Cosmetic; not filed.

## What broke or surprised me

- Node needs `NODE_EXTRA_CA_CERTS=~/.local/share/ifizbox-rig/ca-bundle.pem` for the Apple sign-in (as R125).
- The phone screen was asleep while the sign-in script waited for the 2FA alert, so the first run's code alert only
  appeared after I woke it. The certificate had still been made; the second run reused it.
- I imported the certificate with the wrong password first (LiveContainer still showed Remove Certificate). Removed
  and re-imported with the right one: LiveContainer takes the file without checking the password at import.
- WDA screenshots of a sleeping screen are all black; `wake` then `home` fixed it.

## State left behind

- LiveContainer and its guest uninstalled from the 15; the 15 is on its Home screen, UI lock released.
- "R127 Test" certificate revoked; the Apple ID is back to its one "iloader" certificate. App ID
  `com.kdt.livecontainer.4549VNVVAG` stays until it expires; the 15 stays registered on that Apple ID.
- Scratch keys, IPAs and scripts only in the session scratchpad; full screenshots `ref/15/screens/r127-*.png` not committed.

## Not verified

- A Time of Day automation launching a cold LiveContainer with the base64 URL, from a locked phone: not built. R125
  proved the automation reaches `livecontainer://` and launches a cold guest from a locked no-passcode phone, and the
  Open URLs action passes the string through unchanged, so the same run was not repeated; a person would need to
  rebuild the automation by hand in Shortcuts (no way to script it from here).
- The renew itself (re-sign and reinstall of LiveContainer after the link): needs a pairing and a route (LocalDevVPN
  is off the App Store); out of scope, and blocked behind B589.
- That the link then reaches `renewHost` through the real shell path: B589 has to land first; I only called `renewHost()`
  in the page.
- A passcode phone, and iOS before 27: as in R125.
