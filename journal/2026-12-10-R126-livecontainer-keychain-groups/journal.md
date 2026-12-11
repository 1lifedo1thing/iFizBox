# R126: LiveContainer as host, with F515's own keychain groups

## Question

R123 only had release 1.4.8, which signs LiveContainer with one keychain group. With a build that has F515, does a
guest keep its Keychain items (certificate, pairing) when the app re-signs LiveContainer?

## What I did (iPhone 15 Pro, iOS 27.0.1, LiveContainer 3.8.0)

1. Built the Lite IPA from this branch (`native/build.sh ipa`; contains F515's "the app's own groups kept" log line).
   Installed it with `ui-15.sh install`, then imported a signing identity over Web Inspector (`signing.import`).
2. Put the original LiveContainer IPA in Lite's Documents, set `removeExtensions` for the 3 appexes, `library.sign`.
3. Installed the signed copy by USB (`--as-is`), imported a certificate with `livecontainer://certificate?`, installed
   the Lite 1.4.8 release as a guest with `livecontainer://install?url=`, ran it, and wrote a Keychain item from the
   guest (`signing.import`, serial 37810E9A...).
4. Re-signed from the app (`library.unsign`, `library.sign`; new file, different md5) and installed it over the old copy.

## Results

| Check | Result |
|---|---|
| Signed LiveContainer's keychain groups (read from the first signed copy; the re-signed one was not read again, but the guest result below shows its groups) | 128 kept: `TEAM.com.kdt.livecontainer` first, then `.shared` and `.shared.1` to `.shared.127`, all under the profile's team (the original has AAAAA11111.* placeholders). |
| After the re-sign, guest's Keychain item | Kept: `signing.status` in the guest still shows serial 37810E9A... |
| After the re-sign, LiveContainer's certificate | Kept: Settings still shows Remove Certificate. |
| Control: LiveContainer signed with one group (as 1.4.8 does), installed over | Guest identity is gone (`identity: null`). The certificate stays (where LiveContainer keeps it was not checked). |
| Control undone: F515 copy installed over again | Guest identity is back, same serial: the items stay in the Keychain, only the groups decide who sees them. |

So F515 fixes it for a guest's Keychain items (the signing identity). The pairing was not tried (see below): I expect it
to behave the same, but that is a guess.

## What broke / differs

- Stand-in profile, not a free Apple ID: the spare ID needs 2FA from a person's phone, and the relay timed out in R123. I
  used the paid team (S8NFX3A2LT) with a new development certificate and a wildcard `*` development profile named
  "iOS Team Provisioning Profile: R126". The signer treats that name as a free-account profile (`isTeamProfile`), so it
  keeps get-task-allow true like a free one. Like a free profile, it covers `TEAM.*` keychain groups.
- A wildcard Development profile not named that way fails: the signer writes get-task-allow false and iOS refuses the
  install ("0xe8008015, a valid provisioning profile for this executable was not found"). Same entitlements with
  get-task-allow true (zsign) install, with 1 or 128 groups. Filed as R128 (does an explicit-App-ID one fail too?).
- An ad hoc wildcard profile signs and installs, but LiveContainer then says it "is not signed with a development
  certificate" and won't work; its certificate import is accepted anyway.
- go-ios `install` leaves an old `err` line in `ios.log`: read `installed ...` on stdout, not the log.

## State left behind

LiveContainer and Lite are uninstalled from the 15; the guest's and Lite's identities were removed first, and
LiveContainer's certificate was removed. The test certificate and its three profiles are deleted from the team's account.
The phone lock is released. A stale Apple ID "verification code" alert on the phone was dismissed.

## Not verified

- A real free Apple ID profile (7-day, 2FA): a stand-in was used, see above. The stand-in's profile is wildcard
  `TEAM.*`; a free ID's profile is assumed to cover the groups the same way (not checked), and the 7-day expiry and an
  App ID per app were not exercised.
- The pairing record (needs LocalDevVPN and the in-guest pairing, as in R123): only a signing identity was checked.
- The in-app Re-sign install route (installd ends LiveContainer): I installed by USB, with the app's own signed file.
- Whether the groupfix dylib at run time strips the guest's groups: the guest kept its item, so not in this path.
- Follow-ups: D39 (docs/sideload.md still says the re-sign drops the groups), R128 (get-task-allow false).
