# B514: tvOS builds in AltStore sources

Some AltStore sources list an app with both an iOS IPA and a tvOS IPA. Install on an iPhone could pick the tvOS one.
This task makes `web/app/core/altparse.js` read the platform of each version and keep tvOS builds out of the iOS
compatibility check.

Split: B514 = parse the platform and install the iOS build; B514a = Versions label; B514b = choice among several
iOS builds; B514c = confirm from the IPA's DTPlatformName; B516 = website fetch of fastsign.dev 403.

## What changed
- `platformOf` in `web/app/core/altparse.js` marks a version's platform. Order: the `platform` field, then the IPA
  file name, then its folder, then the version/build text, then the app name. The first source that names a
  platform decides; a text naming both tvOS and iOS counts as iOS.
- URL before app name, on purpose: a build's own file name is better evidence than the app's name. Example: app
  "Remote for tvOS" with file `Remote-iOS.ipa` is iOS. Subtitle and description are not read (Stremio's subtitle
  lists both).
- `runsOn` is false for a tvOS version. `appStanza` drops tvOS versions when any iOS version exists, so an iOS
  candidate is never a tvOS build.
- An app with only tvOS versions stays listed with all its versions and no iOS min/max on the stanza. K13 and F470
  decide how to show it.
- Reused from the earlier attempt on `wip/B514` (session ended uncommitted, nothing committed): its detection, with
  the app name added as a mark. That attempt lacked the app name, and the real source marks tvOS mainly by name.
  Its screen and queue changes stay on `wip/B514` for B514a and B514b.
- Test: `web/app/core/tvos.test.js`, a fixture source shaped like the real one with an iOS and a tvOS version.

## Checks
- Real source `https://fastsign.dev/repo.json`, fetched 2026-11-28 with `-A 'AltStore/2.0 CFNetwork/1568.100.1
  Darwin/24.0.0'`: 5953 apps after parsing. 4 versions are marked tvOS (TwitchUnblock, Infuse Pro, modded Spotify,
  MuTube), each in a tvOS-only entry of its own. No app mixes iOS and tvOS today. Stremio lists only iOS IPAs.
- So the mixed case is tested with the fixture, not with live data.
- The task's claim that the tvOS entries merge into the iOS app page was not seen: their names differ, so the
  parser keeps them as separate variants.

## Tried and failed
- The test first called `catalog.load` for an AltStore source. The right call is `catalog.loadAlt(key, json, ios)`.

## Known effects
- In Version History, a tvOS-only app's builds are now greyed out and not installable there. The app page's Install
  is unchanged. B514a handles the wording.

## Not verified
- No check on a phone or in Chromium. This part is parsing only, checked with `node --test`. Screens belong to
  B514a and B514b.
- A tvOS IPA with no mark in its name or URL is not detected (B514c).
- An iOS app whose name says tvOS (say a remote control for Apple TV) and whose file name says neither would be
  marked tvOS. B514c can correct it.
- A tvOS-only app's page may still read the IPA's minimum OS and treat it as iOS (left to F470 and B514c).
- No source with a `platform` field was found. That branch is only fixture-tested.
