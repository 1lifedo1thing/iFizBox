# B562: a marked app was offered another app's update

Marking YTPlus as installed offered a YTKACE upgrade, because both use one bundle ID. Fixed.

## Cause

The installed record is kept by bundle ID (what the phone knows). `core/altparse.js` keeps the apps apart with ids `bundleid~name`, the first listed keeping the bare ID, but every lookup asked the catalog for the bare ID, so it got whichever app the source listed first.

The same lookup happened in the Installed scope, the app pages, Installed's rows, the sideload app's background check (`native/sign/Updates.swift`) and the push server (`worker/src/push.js`), which took the newest version of any entry with that ID.

Reproduced before changing code (script against main's code, YTKACE 20.0 listed first, YTPlus 19.0 marked):

    record: com.google.ios.youtube / YTPlus 19.0
    upgrades offered: YTKACE 20.0 (installed 19.0)
    Installed scope: YTKACE true
    Installed scope: YTPlus false

## Fix

The record's name says which entry it is. New functions in `core/altstore.js`: `sameEntry`, `entryRecord`, `withEntries`. A catalog op, `appPackage`, looks an app up by its entry. Parsed apps sharing a bundle ID are flagged `shared`.

Test: `web/app/appentry.test.js`. Swift cases in `native/sign/tests/updates/main.swift`. The old "Twice (beta)" fixture is now a separate app by the F42 naming rule, so it became "Twice (v1.2)".

## Tried

First put the functions in a new module, `core/appentry.js`. The module-graph test failed: the app.js startup closure must stay under 123 modules. So they moved into `core/altstore.js`.

## Choices

- Matching is by name, not by stored catalog id, because the id depends on the source's listing order (adding an app above would move it).
- Only where the source lists several apps under the ID. A lone entry that gets renamed still updates.
- A record whose name matches none of several entries gets no update.
- Records with no source (My IPAs, URL) behave as before.

## Verified

- `node --test web/app`: 4067 pass.
- Worker push tests.
- `native/test_updates.py` with the Swift toolchain.
- Chromium (`tools/smoke/open.mjs`, sideload mode, fake bridge, a served source):
  - Changes, Installed scope: YTPlus shown only, with no badge.
  - With 18.0 recorded: Changes showed YTPlus 19.0 as the upgrade, and the row opened YTPlus's page.
  - Installed: YTPlus shown with no upgrade, and its row opened YTPlus's page.

## Not verified

On a real phone: the background check and a real push. They need the device and a deployed server; they are covered by the Swift and worker tests only.
