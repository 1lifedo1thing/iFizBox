# R116: free Apple ID wildcard profile and the 3-app limit

## Question
- LocalDev Sign (DevCasp, in a user video) says a free Apple ID can get a wildcard profile for many bundle IDs, and that
  installs through the pairing + LocalDevVPN don't stop at 3 apps.

## What I did
- 2026-12-10. Signed in the spare free Apple ID (team 4549VNVVAG, Personal Team "Individual") from node with the app's
  own `web/app/core/gsa.js` (AppleIdSession + DevPortal, direct fetch). `NODE_EXTRA_CA_CERTS` = the rig's `ca-bundle.pem`,
  because gsa.apple.com chains to Apple Root CA. Anisette from mac-ani.jkcoxson.com.
- The 2FA code came from the trusted-device alert on the iPhone 15 Pro, read through WDA (`/alert/text`). The code is
  shown one digit per line. The "Sign In Requested" alert has the buttons Don't Allow / Allow.
- Scripts were in the session scratchpad only. Nothing in the repo changed except these docs.
- Wildcard: portal `addAppId` for `com.r116probe.*`, `*`, `com.r116wild.*`, and `com.r116probe.*` with
  `isWildCard:true`.
- 3-app limit: made 4 explicit App IDs (`com.r116probe.a` to `.d`). Apple gave a development profile for each. The team's
  `listDevices` was empty at first, so `addDevice` registered the 15 Pro. Made a development certificate (a new RSA key
  + CSR via `core/freecert.js`). The team already had 2 issued certificates ("iloader" and "iFizBox Website"), so the
  "iFizBox Website" one was revoked to make room, as in earlier runs.
- Built four tiny UIKit apps with clang, signed them with the rig's zsign (key, certificate, each profile), and
  installed with go-ios `ios install` (streaming_zip_conduit over the USB pairing).

## What Apple and iOS answered
- Wildcard: all four `addAppId` wildcard calls answered resultCode 1200 "You are not allowed to perform this operation.
  Please check with one of your Team Admins…". An explicit App ID `com.r116probe.a` on the same account at the same
  moment was made fine (isWildCard false). The refused calls did not use up the 10-a-week quota (availableQuantity
  10 -> 6 after the 4 explicit ones). So a Personal Team cannot make a wildcard App ID, hence no wildcard profile.
- 3-app limit: a, b and c installed. d was refused by installd: ApplicationVerificationFailed "This device has reached
  the maximum number of installed apps using a free developer profile: {4549VNVVAG.com.r116probe.c, .b, .a}".
  Updating a (re-install over itself) at the limit worked. After uninstalling a, d installed; then a again was refused.
  So the count is installed apps, 3 at a time. Apple's server gave out the 4th profile without complaint: the limit
  is installd's, on the phone.
- Conclusion: no wildcard App ID for a free account (observed). The 3-app limit is installd's check on the phone and
  holds over the USB pairing (observed); over LocalDevVPN it is expected to hold, since the check is installd's, but
  that transport was not run (see Not verified). The wildcard profile step itself was inferred, not called.
- Side effects: the "iFizBox Website" certificate was revoked (see State left behind), 4 of the week's 10 App IDs used.

## What failed or surprised
- First runs of sign-in hit anisette 502s and "fetch failed" without the Apple CA in place.
- Two concurrent runs both asked Apple for codes, and the push stopped arriving for about three minutes until a single
  clean run.

## State left behind
- All four test apps are uninstalled from the 15 Pro.
- My test certificate is revoked, so the account holds only the "iloader" certificate. The "iFizBox Website" certificate
  from the website's earlier run stays revoked. The T87a copy signed with it, if still installed, needs signing again.
- App IDs `com.r116probe.a` to `.d` remain on the Apple ID until they expire on 2026-12-17 (4 of the 10 a week used;
  the quota resets then).
- The 15 Pro stays registered as device "R116 iPhone".
- Private keys, session token and anisette state were deleted from the scratchpad.
- The iPhone 15 lock was released.

## Not verified
- The in-app "idevice" route over LocalDevVPN. The iFizBox app is not installed on the 15 Pro, so I used go-ios's USB
  install. installd's message comes from the same verification, but the LocalDevVPN transport itself was not run.
- The claim's exact tool (LocalDev Sign) was not run.
- A wildcard App ID made by some other means (a paid team) was not tried, since it is out of scope.
- Whether the limit counts apps of other free teams was not tried.
