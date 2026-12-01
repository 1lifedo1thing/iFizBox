# B528: Changes' swipe-to-remove in the sideload build

## Why it did nothing
B525 wired the Remove swipe only for the jailbreak build's package queue (`attachQueueSwipe`). The sideload build
(`queueKind() === "apps"`) uses `attachAppSwipe`, which knew only Install / Upgrade / Cancel, so an installed, up to
date app row in Changes had no swipe at all. B525's probe ran the jailbreak fake, so it never met this path.

## Done
- `screens/browse.js` `attachAppSwipe` takes Changes' list (`removeList`): an installed app with nothing to queue gets a
  `remove` swipe (full swipe in iOS 7 and later, red Remove button in iOS 6). Its commit (`forgetAppRow`) is Installed's
  Delete: `deleteAction` / `forgetApp` from `screens/installed.js` (imported on use, it imports browse.js). The row
  collapses first and the record goes after the slide; an app iOS still has gets Installed's "Still Installed" alert
  and the row springs back.
- `screens/changes.js` sets `list.canRemove`: the swipe is offered in the Installed scope only (in All the row would
  stay listed after the record went).

## Verified
- `probe.mjs` here: web/app as the sideload build in headless Chromium, fake shell, an AltStore source of three apps
  recorded as installed, real CDP touch swipes on Changes' Installed rows. iOS 7: the row fades, the rows below slide up
  (y 271 to 213 over about 200 ms), the record is gone. iOS 6: red Remove button (`sideload-ios6-revealed.png`), a tap
  collapses the row, the record is gone.
- The jailbreak path still passes B525's probe (unchanged).

## Not verified
- Installed's own swipe next to it was not shot (code unchanged).
- iOS 13 and 26 eras share the iOS 7 full-swipe path; not shot.
- A real phone was not used. "Still Installed" (`signing.isInstalled` true on a real phone) was not run: the fake
  shell has no `signing.isInstalled`, so rows came back as removable.
- The jailbreak build's app (kind `ipa`) Remove was not run.
- Review notes: an installed app with an upgrade waiting still swipes to Upgrade (F213), not Remove. Rows whose catalog package is gone (no state) get no Remove swipe. A failed forget redraws the list so the row comes back. Assumed the user's 1.0.10 is the sideload build (the jailbreak path worked in B525's probe); unconfirmed.
