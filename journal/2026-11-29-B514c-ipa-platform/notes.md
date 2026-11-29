# B514c: confirm the platform from the IPA

Task: confirm a build's platform from the IPA's Info.plist `DTPlatformName`: `appletvos` is tvOS, `iphoneos` is iOS;
anything else, or missing, says nothing.

## What changed
- `worker/src/ipainfo.js` (`plistInfo` / `readIpaInfo`, so `/api/ipainfo`) returns `platform`: `"tvos"`, `"ios"` or
  `null`. Binary and XML plists both.
- `web/app/core/ipainfo.js`:
  - `ipaOverrides(target, info)` gives the app page the IPA's platform for a build that has a source range.
  - `readIpaFile` returns `platform` when known. Nothing consumes it yet.
  - `checkIpa` keeps it in the saved info. For a tvOS IPA the info has no `minOSVersion` or `deviceFamily`, and no
    App Store or text fallback is asked. A tvOS answer is lasting.
  - `withIpaInfo` gives a tvOS build `platform: "tvos"` and drops `minOSVersion`, `maxOSVersion` and `deviceFamily`,
    the source's too, since they are not iOS's. `deviceFamily` goes because tvOS family 3 would read as "iPad only".
    It removes a `"tvos"` mark when the IPA says iOS.

## Tried and failed
- The first catalog test loaded the source with iOS 16.5 and a 17.0 minimum, so the app was not listed at all:
  parsing drops builds that can't run. The test now loads with no iOS version.

## Checks
- `node --test` on `web/app/core/ipainfo.test.js`, `web/app/core/tvos.test.js`, `web/app/screens/myipas-file.test.js`.
- `node worker/test.mjs`.
- `web/app/screens/altstore.js` (three lines, outside the task's listed files) now uses `ipaOverrides`.
- Binary plist fixture made with python `plistlib`.
- The full gate (`tools/check.sh`) runs at `done`.

## Not verified
- No real tvOS IPA was read; fixtures only.
- Nothing checked in Chromium or on a phone; no screen code changed.
- Answers already saved on a device without a platform are kept as they are (an answer read from an IPA has no
  expiry), so a tvOS IPA read before this change stays unconfirmed there. The Worker's edge cache of old answers
  (30 days) too.
- The app page change in `screens/altstore.js` was not checked in Chromium; only the `ipaOverrides` helper is tested
  with `node --test`.
- Which build Install picks is still decided at parse time from name or URL (`core/altparse.js`), so a wrongly marked
  iOS IPA next to other iOS builds is still skipped there. Filed as B517, together with answers saved before this
  change never being re-read.
- A tvOS build's list mark reads "unknown". Left as is: a name-marked tvOS build is judged the same way by
  `core/compat.js`, and the labelling is F470 (marking Apple TV only builds on screen).
