# R123: LiveContainer as host, what R120 left unverified

## Question

On the iPhone 15 Pro (iOS 27.0.1), check what R120 (`journal/2026-12-10-r120-livecontainer-guest-spike/notes.md`) left
unverified: `livecontainer://install?url=` for the Lite guest, the original LiveContainer IPA signed by the app's own
signer (entitlements, removeExtensions), a renewal with a fresh profile, and Home Screen Quick Actions and notifications
of a guest.

## What I did

Setup was on the iPhone 15 Pro (iOS 27.0.1) with LiveContainer 3.8.0 and iFizBox Lite 1.4.8.

1. Sign-in to the spare free Apple ID (team 4549VNVVAG) from node with `web/app/core/gsa.js`, going straight to Apple,
   not through the ifizbox.com relay. The relay's call to gsa.apple.com timed out after 20 s (HTTP 504), twice. Node
   needs `NODE_EXTRA_CA_CERTS=ca-bundle.pem` from the rig, because Apple's chain is private.
2. 2FA: the first attempt failed. After the code was verified, the library's `login()` re-ran on a fresh anisette
   machine (the first server answered 503 to the "advertised" claim), and Apple asked for 2FA again. The second run,
   with that machine saved, worked. The code alert is on the phone: tap Allow (a Home press comes first, since the
   screen can be black), then read the code from the accessibility tree. The digits are separate StaticText labels.
3. New development certificate (machine name "R123 Test") made from an openssl CSR. App IDs
   `com.kdt.livecontainer.TEAM` (already there from R120, reused) and `com.ryha.ifizbox.TEAM` (made new) were used, and a profile for each was downloaded (TEAM is 4549VNVVAG).
4. Lite 1.4.8 release IPA, PlugIns removed, signed with the rig's zsign (bundle ID `com.ryha.ifizbox.TEAM`, entitlements
   application-identifier, team-identifier, get-task-allow, and its own keychain group). Installed over USB with
   `ui-15.sh install --as-is`. Developer trusted in Settings > General > VPN & Device Management (search "VPN & Device").
   Launched.
5. Over Web Inspector (`pymobiledevice3 webinspector cdp`, node WebSocket), called `signing.import` (p12 and profile).
   Put the original LiveContainer 3.8.0 IPA into Lite's Documents with afcclient, ran `library.list`, then
   `signing.addProfile` with LiveContainer's profile, `library.options` with removeExtensions for the 3 appexes, and
   `library.sign`. Pulled the signed copy from the app container (afcclient `--container`,
   `Library/Application Support/MyIPAs/LiveContainer.ipa.signed`).
6. Installed that signed copy over USB, not through the app. The app's own install needs the pairing and the
   LocalDevVPN route, which this task did not set up. Launched it, imported the certificate with
   `livecontainer://certificate?cert=...&password=`, then opened
   `livecontainer://install?url=https://github.com/RyanAHayden/iFizBox/releases/download/v1.4.8/iFizBox.ipa`.
7. Guest tests over Web Inspector, on the guest's page.
8. Renewal: downloaded a new profile for the same App ID, `signing.addProfile`, `library.unsign` and `library.sign`,
   then installed it over the old LiveContainer copy by USB (go-ios), not from inside the app.

## Results

| Item | Result |
|---|---|
| `livecontainer://install?url=` for Lite | Works. LiveContainer shows the guest "iFizBox 1.4.8 - com.ryha.ifizbox, Data folder not created yet" in My Apps within 8 s. Run launches it; Home shows "Signing Needs Setup", because the guest has no identity of its own. |
| Original LiveContainer IPA signed by the app's signer | Signs and runs. Without a profile for LiveContainer's own App ID, `library.sign` refuses with `app_id_taken` ("No App ID of its own was made for this app, and iFizBox has the one it would be signed as, so this install would replace iFizBox"). After `signing.addProfile` it signs as `com.kdt.livecontainer.TEAM`. |
| Entitlements of the signed LiveContainer | Read from the binary's signature: application-identifier `TEAM.com.kdt.livecontainer.TEAM`, com.apple.developer.team-identifier, get-task-allow true, and keychain-access-groups `[TEAM.com.kdt.livecontainer.TEAM]` only. Every other entitlement of the original is dropped, including the shared keychain groups (release 1.4.8, before F515). |
| removeExtensions | The three appexes are gone, but an empty `PlugIns/` folder is left. |
| Injected dylib | `Frameworks` gets `ifizbox-groupfix.dylib` and `ifizbox-groupfix.plist` (groups `group.com.SideStore.SideStore` and `group.com.rileytestut.AltStore`, keychain true). |
| Signed LiveContainer over USB | Installs, launches, and takes the certificate (Settings shows Remove Certificate). |
| Renewal with a fresh profile | A re-downloaded profile for the same App ID has a new expiry, 7 days from download: created 02:12:12Z, expires 2026-12-18T02:12:12Z (the first profile, downloaded on 2026-12-11 UTC at 02:04:48Z, expired 2026-12-18T02:04:48Z). `library.sign` right after `signing.addProfile` reused the existing signed copy, which still had the old expiry (02:04:48Z). After `library.unsign` it signed again with the new profile. Installed over the old copy: the guest stayed in My Apps (iFizBox 1.4.8), LiveContainer kept its certificate (Remove Certificate still shown), and the guest launched. The install was by USB, not from inside the guest. |
| Quick Actions | The guest's `UIApplication.shortcutItems` (app.shortcuts `{upgrades: 2}`) show on LiveContainer's Home Screen icon as "Upgrade All, 2 upgrades" (long press on the LiveContainer icon). Tapping it opened LiveContainer on the guest's Changes page, so the shortcut reaches the guest. The items were set by hand with a bridge call, not by real upgrades, and what "Upgrade All" then does in the guest was not checked. |
| Notifications | The guest gets no prompt. `app.badge {count: 2}` in the guest fails with UNErrorDomain error 1 (notifications not allowed). `updates.watch`, which asks once, showed no alert. iOS Settings > Notifications lists iFizBox (the native Lite copy, which was asked and allowed) but no LiveContainer entry. So no permission prompt reaches iOS for a guest here, and the badge call is refused; whether a guest could notify once LiveContainer itself is allowed in Settings was not tried (LiveContainer has no entry there to allow). Observed: refused, not shown impossible. |

## What broke / differs from expectation

- `library.sign` reused the old signed copy after a new profile was added. A renewal needs `library.unsign` first, or
  the app's own Re-sign path, which was not run here.
- The signed LiveContainer keeps an empty `PlugIns/` folder after removeExtensions.
- The guest has no signing identity of its own, as expected: Home shows "Signing Needs Setup".
- Release 1.4.8 signs LiveContainer with one keychain group, so the shared keychain groups of the original are dropped.

## State left behind

- LiveContainer and Lite are uninstalled from the 15 (go-ios).
- The "R123 Test" certificate is revoked. The account is back to its one "iloader" certificate.
- App ID `com.ryha.ifizbox.4549VNVVAG` (new) and the R120 App IDs stay until they expire.
- The spare Apple ID's developer trust on the phone goes with the last app.
- Scratch keys are deleted. The phone lock is released. The Home Screen is as before.
- Sign-in alerts were answered on the phone (a few Apple ID "sign in requested" alerts).

## Method notes

- Scripts lived in the session scratchpad (gsa.js login, DevPortal calls, a CDP eval helper that polls `window.__r`).
  None are kept in the repo.
- Follow-ups filed: D38 (update `docs/sideload.md` with these results) and R126 (re-check keychain groups with a build
  that has F515).

## Not verified

- Install from inside the guest or from the app (pairing, the LocalDevVPN route, installd killing LiveContainer) was
  not repeated.
- The app's own Re-sign and queue path for renewal: only `library.sign` was used.
- The guest's keychain-group behaviour (certificate and pairing surviving a LiveContainer re-sign) with a build that
  has F515. Only release 1.4.8 was used, which signs LiveContainer with one keychain group.
- A guest's Home Screen quick action beyond tapping it once. Upgrade All's effect on real upgrades was not checked.
- Notifications with LiveContainer itself allowed in Settings.
- Behaviour on iOS before 27.
- The in-guest Free Apple ID setup.
- The weekly Shortcuts renewal automation.
- A source of the LiveContainer-from-website route. LiveContainer's first install still came over USB.
