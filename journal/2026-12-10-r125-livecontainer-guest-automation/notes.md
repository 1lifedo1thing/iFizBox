# R125: weekly LiveContainer renewal, guest half (Time of Day automation launching the guest)

## Question

With LiveContainer installed on the iPhone 15 Pro as in R120, does a Time of Day automation (Run Immediately) that opens
`livecontainer://livecontainer-launch?bundle-name=com.ryha.ifizbox.app` launch the guest, and what does the guest do
with no pairing and no loopback route? Follow-up of [R124](../2026-12-10-r124-weekly-renewal-shortcut/notes.md)
(the Shortcuts half) and [R120](../2026-12-10-r120-livecontainer-guest-spike/notes.md) (the LiveContainer spike).

Verdict: the automation launches the guest, cold, from a locked phone with no passcode, with no prompt. The guest
(Lite 1.4.8) then sits on its Home screen: it does nothing on its own, and it has no pairing and no route
(`idevice.status` paired null, no VPN). Whether the guest receives a URL passed with `open-url=` was not settled. On a
passcode phone R124 already showed the run waits for the unlock, and nothing here changes that.

## What I did

Device: iPhone 15 Pro, iOS 27.0.1, `tools/ui-15.sh` and WebDriverAgent. No passcode on the phone.

1. Reinstalled LiveContainer as R120 did: sign in on the spare free Apple ID through `web/app/core/gsa.js` from node
   (2FA code read from the phone's alert through WDA), new certificate "R125 Test", App ID
   `com.kdt.livecontainer.4549VNVVAG` and its profile, LiveContainer 3.8.0 signed with zsign (extensions removed, 128
   Keychain groups) and installed with go-ios. Trusted the Apple ID in Settings > General > VPN & Device Management.
   Imported the certificate with `livecontainer://certificate?...` (Settings showed Remove Certificate).
2. Put the Lite 1.4.8 IPA into LiveContainer's Documents (afcclient) and installed it as a guest with Apps > + >
   Install IPA File. The guest showed "Signing Needs Setup".
3. Direct check from Home: `ui-15.sh open livecontainer://livecontainer-launch?bundle-name=com.ryha.ifizbox.app`.
4. Built the automation by hand in Shortcuts (Automation category > Time of Day, Open URLs with that URL). Trigger
   settings: Repeat Every Day, Automation on (Run Immediately), Notify off. Set to 9:35 PM.
5. Killed LiveContainer and Shortcuts (`ios kill`), pressed Home, locked the screen at 9:32, and checked at 9:35:16.
6. Read the guest's state over Web Inspector (`pymobiledevice3 webinspector cdp`).
7. Tried `open-url=ifizbox%3A%2F%2Fsources` on the launch URL with the guest already running.
8. Cleaned up (see State left behind).

## Results

| Question | Answer | How observed |
|---|---|---|
| Does the launch URL start the guest from outside LiveContainer? | Yes. The guest opened on its Home screen | Step 3, screenshot r125-q |
| Does the Time of Day automation fire and launch the guest, with LiveContainer killed and the screen locked? | Yes. At 9:35:16 the frontmost app was LiveContainer (bundle `com.kdt.livecontainer.4549VNVVAG`) showing the guest's Home. No prompt, no banner | WDA `activeAppInfo` and screenshot r125-ag; nothing was touched between 9:32:40 and 9:35 |
| Does the Open URLs action reach LiveContainer's scheme? | Yes, the same route as R124's stand-in URL | Same run |
| What does the guest do on launch with no pairing or route? | Nothing. It stays on Home with "Signing Needs Setup". Lite 1.4.8 has no renew action | Screenshot r125-ag |
| What does the guest report? | `idevice.status`: paired null, pairOnPhone true, no tunnels, VPN not on and not available. `signing.installed`: no apps. `signing.status`: identity null | Web Inspector call from the guest's page |
| Does `ifizbox://renew` exist in the guest? | No. `renewlink.js` (F517) is on main, not in the 1.4.8 build, so it cannot be tried with this guest | `import("ifizbox://app/renewlink.js")` failed in the guest |
| Does `open-url=` pass a URL to a running guest? | Not settled. With the guest already running, `open-url=ifizbox://sources` left it on Home. The 1.4.8 guest may not handle that URL in LiveContainer, or LiveContainer may not deliver it to a resumed guest | Screenshot r125-ah; queued as R127 |
| Passcode phone | Not repeated. R124 showed the run waits at the passcode screen until unlocked; this launch has the same trigger and action | R124 |
| Repeat every N days | Not waited for. The trigger here was Every Day; R124 saw the Every N days picker | |

Note for the design: when the guest is launched this way on a phone that has no route, `renewHost` would answer
"no-pairing" or "no-route", so the guest should say so on screen. On a locked passcode phone the automation does not
get through until an unlock, so the guest should also offer renewing when it is next opened.

## What broke or surprised me

- Node on Linux needs `NODE_EXTRA_CA_CERTS=~/.local/share/ifizbox-rig/ca-bundle.pem` (the root cert alone is not
  enough) for the Apple sign-in; without it every anisette server shows "unusable: fetch failed".
- The sign-in script's 2FA wait is about 80 seconds and the phone was asleep, so the first attempt timed out; a stale
  "Apple Account Verification Code" alert was on the phone afterwards. A second run (new code) worked once the
  screen was awake. Apple answered one HTTP 503 on the app token; a retry worked.
- Deleting the automation's shortcut from All Shortcuts (Select > trash) also removes the automation. This is simpler
  than R124's way (remove the trigger first).
- `ios kill` takes the bundle ID as an argument (`ios kill <bundle id>`), not `--bundleid=`.

## State left behind

- LiveContainer (and its guest) uninstalled from the 15; the automation and its shortcut deleted (Automation list says
  No Automations; All Shortcuts is back to its 7).
- The "R125 Test" certificate revoked: the Apple ID is back to its one "iloader" certificate. App ID
  `com.kdt.livecontainer.4549VNVVAG` stays until it expires; the 15 stays registered as "R125 iPhone" (and "R120
  iPhone") on that Apple ID.
- Scratch keys and IPAs are in the session scratchpad only; screenshots `ref/15/screens/r125-*.png` are not committed.
- No passcode was turned on.

## Not verified

- A passcode phone with a cold guest launch: R124 covers the unlock wait; not repeated (no new information expected).
- Whether the guest gets a URL passed with `open-url=`, and what `ifizbox://renew` does in a guest: needs a guest built
  from current main. Queued as R127.
- A real multi-day repeat firing, and the maximum unlock wait (also open in R124).
- The LiveContainer re-sign and reinstall itself being started by the guest after such a launch: Lite 1.4.8 has no
  renew action, and with no pairing the route does not exist.
- Behaviour on iOS before 27.

Reason: the guest build in the test is 1.4.8 (the release), and a build from main needs the R120 sign-and-push flow
again; that is the R127 task. No person was needed.
