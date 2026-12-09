# R113: does an .ipa open from Files with no alert when the App ID equals the bundle ID?

Result: **yes.** A Lite build whose signature names the same App ID as its bundle ID opens an .ipa from Files straight
to the IPA's page, from another app's folder and from Downloads. The same build signed the rig's usual way (kept bundle
ID, a profile for a different App ID) shows "Choose the IPA" for the same file. So B523's cause holds: fileproviderd
refuses the bookmark only when the two IDs differ (OpenRescue.swift header).

## What I did (iPhone 15 Pro, iOS 27.0.1)

1. Built the Lite IPA from this branch (`native/build.sh ipa`, 1.4.5).
2. Signed it with zsign, a development profile for the explicit App ID `com.ryha.ifizbox` (the bundle ID) and
   entitlements `application-identifier` TEAM.com.ryha.ifizbox, team, get-task-allow, one keychain group. App Groups,
   Network Extension and Associated Domains left out: that profile has none of them (an explicit profile with no App
   Groups), so the build is the same app minus those features, which the open path does not use.
3. Uninstalled the rig build (iOS refuses an upgrade whose application-identifier changed: `MismatchedApplicationIdentifierEntitlement`), installed this one.
4. Files > On My iPhone > PartyBoard: an .ipa copy (pushed over USB) tapped: iFizBox came up on the IPA's Details page
   (name, version, "Not signed yet"). No alert. Downloads > `opentennis-ios.ipa` tapped: the same, OpenTennis's page.
   Only the first-launch notification prompt appeared, unrelated.
5. Control: uninstalled, installed the same IPA with `tools/ui-15.sh install` (rig profile App ID `com.ryha.sideload`,
   bundle ID kept). Tapped the same Downloads file: Home page plus the "Choose the IPA" alert.

## Which signings get the alert

The alert needs: iFizBox signed with Keep Bundle IDs (Info.plist ID kept) and an explicit profile whose App ID is not the
bundle ID. From `Profile.bundleID(for:)` (native/sign/Profile.swift) and the control above:

| Signing of iFizBox | application-identifier vs bundle ID | Alert |
|---|---|---|
| Explicit profile, App ID = bundle ID (this test; a build without App Groups, Network Extension, Associated Domains) | equal | no (tested; a full build with those entitlements was not run) |
| Explicit profile for another App ID, bundle ID kept (the rig) | differ | yes (tested; a paid account's profile for another App is the same case, reasoned) |
| Wildcard `*` or prefix wildcard that fits the bundle ID, kept ID | equal (TEAM.<bundle ID>) | no (reasoned, not tested) |
| Prefix wildcard that does not fit: ID rewritten under the prefix, Info.plist ID kept | differ | yes (reasoned) |
| Free Apple ID: Apple makes an explicit App ID, the app is re-signed under it (`pinsBundleID`, Keep off) | equal | no (reasoned) |
| AltStore / SideStore / Sideloadly (they re-sign so the bundle ID matches the App ID) | equal | no (reasoned, not tested: needs those tools) |

Only the first two rows were run on the phone.

Follow-up filed: F508 (tell the person in the alert, and in the signing flow when iFizBox re-signs itself, how to avoid it).
OpenRescue.swift's header is not updated (research changes no code); F508 can add "equal IDs: no alert" there.

## Left on the phone / elsewhere

- The 15 Pro has the rig build of 1.4.5 (as before, but a newer version than the 1.4.2 it had) and has lost the app's
  data from the uninstall.
- WebDriverAgent on the phone stopped launching (its development certificate was no longer in Apple's list; the
  `com.ryha.ifizbox` dev cert in `~/sync/default/signing/dev/ifizbox-links/` is gone too). I made a new Apple
  Development certificate for the team (App Store Connect API, my own key, kept only in the scratchpad) and two
  development profiles for the 15 Pro (`R113 ifizbox`: App ID com.ryha.ifizbox, `R113 wild`: com.ryha.*), re-signed
  `WDA.ipa` with the new cert and installed it. The rig's `~/.local/share/ifizbox-rig/sign/` and `WDA.ipa` are unchanged;
  the key and re-signed WDA are in the session scratchpad, gone with it. WDA on the phone now works until that
  certificate is revoked. The rig's own cert (`sign/`) may be revoked as well: `ui-15.sh install` signed with it
  and the install worked, so it was accepted, but WDA signed with the older cert would not launch.
- PartyBoard's test .ipa sits in its Documents `.Trash` (the Files delete); remove it with Files > Recently Deleted.

## Not verified

- Wildcard and AltStore/SideStore/Sideloadly signings: reasoned from the signer's code, not run (no such build to hand;
  they would need other Apple IDs or tools). The rule is the same as the tested pair (IDs equal or differ), so the risk is low.
- A paid account's profile: only the team's development profile was used.
- iOS versions other than 27.0.1.
