# F467: pairing code notification again on Pair

## Done
- native/sideload/idevice/IDeviceBridge.swift: `pair` calls `postCode(session.code)` on the `connected` step, which is
  Settings' Pair tap, each try anew. The start's post stays, and the notification is still removed when pairing ends.
  Header comment for `idevice.pair` updated to match.
- native/sideload/idevice/test_idevice.py: source test `CodeNotification` checks the connected-step post and that
  IDevice.swift emits that step. It passes.
- docs/sideload.md: one sentence in the This iPhone pairing paragraph (Pairing keeps listening ...) on the notification.
- release-notes/F467.md: one user sentence.

The full `native/build.sh` (both builds) succeeds with the change.

## Why a phone is needed
Notifications over Settings and the real pairing can't be checked in Chromium or from the source test. Only a
phone shows the banner over Settings when Pair is tapped.

## Not verified
- On-phone check not done: the iPhone 15 Pro was not on USB when this was written. Still to check: the banner shows
  over Settings when Pair is tapped, including when it re-appears although the same notification id was already
  delivered.
