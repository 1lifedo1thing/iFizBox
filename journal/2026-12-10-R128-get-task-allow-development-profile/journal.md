# R128: get-task-allow false with a paid-team Development profile

## Result

iOS refuses an app signed with a Development profile and get-task-allow false, with an explicit App ID as well as a
wildcard one. With get-task-allow true, both install. So the signer's rule (`Profile.entitlements`: false unless
`isTeamProfile`) breaks every Development profile that Xcode did not name "iOS Team Provisioning Profile".

## What I did

iPhone 15 Pro (iOS 27, lock held, released after). Built the probe app (`tools/resignprobe/build.sh`, ID
`com.ryha.ifizbox.probe`). On the paid team (S8NFX3A2LT) through the App Store Connect API I made a new development
certificate, an explicit App ID `com.ryha.ifizbox.probe`, and two Development profiles for the 15 Pro: one explicit,
one on the existing wildcard `com.ryha.*`. Signed with zsign, same entitlements both times (application-identifier,
team, one keychain group) apart from get-task-allow, and installed by USB with go-ios.

| Profile | get-task-allow | Install |
|---|---|---|
| Explicit `com.ryha.ifizbox.probe` | true | installed |
| Explicit `com.ryha.ifizbox.probe` | false | refused, 0xe8008015 (a valid provisioning profile for this executable was not found) |
| Wildcard `com.ryha.*` | true | installed |
| Wildcard `com.ryha.*` | false | refused, 0xe8008015 |

## What failed on the way

First tried the old test-rig Development certificate (`~/sync/default/signing/dev/dev.p12`): 0xe8008018 (identity no
longer valid) for both values; it is revoked, so that run says nothing. A new certificate fixed it.

## Follow-up

Filed a bug: the signer should keep the profile's own get-task-allow for every Development profile (an Ad Hoc or
Distribution profile has it false, so the result there stays the same).

## State left behind

Probe app uninstalled from the phone; the certificate, App ID and both profiles deleted from the team's account;
phone lock released. Nothing left.

## Not verified

- The in-app signer itself (native/sign) was not run: I signed with zsign and the entitlements by hand. The refusal
  depends only on the signed entitlements and the profile, so the signer would hit it, but the fix is untested.
- A free Apple ID's profile: not tried (needs 2FA from a person); the signer already keeps get-task-allow for those.
