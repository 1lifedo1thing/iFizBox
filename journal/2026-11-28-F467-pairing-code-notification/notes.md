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
Notifications over Settings and the real pairing can't be checked in Chromium or from the source test. Only the
iPhone shows whether the code banner appears over Settings' code screen when Pair is tapped, and how long that takes.

Phone check on the iPhone 15 Pro (iOS 27.0.1, tools/ui-15.sh, build with the change):
- iFizBox's notifications were Off on the phone (log: "no notification permission"), so nothing was posted. They were
  turned on for the test and put back to Off afterwards.
- Settings > Privacy & Security > Developer Mode > Pair with iFizBox > Pair: the log shows the code notification added
  the moment Settings connected. SpringBoard presented the banner 5.3 s later, over Settings' code screen. iOS's
  notification pipeline spent 5.26 s in an IntelligenceActor prioritisation step.
- On a further tap after a cancelled try, the banner with the code showed again over the code screen (seen in a
  screenshot), although the same notification id had been delivered before.
- Typing that code paired. No pairing code notification remained in Notification Center. Check Connection said
  Successful. The phone was re-paired after Forget Pairing for the test.

The task asked for the banner "right then": it comes about 5 s after Pair, iOS's own hold (F468). The "cancelled try"
above is a failed try to the app (log: "pairing with ... failed: early eof").

## Not verified
- Time Sensitive: interruptionLevel .timeSensitive was tried to skip the 5 s hold. Its build did not finish (the file
  was changed back while it ran) and it never ran on the phone (session context limit), so it was reverted and filed
  as a follow-up. Whether it shortens the delay is not known.
- Phones without Apple Intelligence: only the iPhone 15 Pro on iOS 27.0.1 was tested.
- The first-ever notification permission prompt was not seen.
