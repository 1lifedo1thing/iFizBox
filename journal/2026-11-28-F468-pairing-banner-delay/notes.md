# F468: pairing code banner delay

## Task
Try `interruptionLevel = .timeSensitive` in `IDeviceBridge.postCode` (`native/sideload/idevice/IDeviceBridge.swift`) to shorten the pairing code banner delay on the iPhone 15 Pro (iOS 27.0.1). Keep it only if the delay drops.

## Done this session
- Baseline only, on the build already installed on the phone (version stamp cb24552; it posts on the connected step).
- 'Adding notification request' to 'Posting banner' for `ifizbox-pairing-code`: 2.10 s and 2.03 s (two Pair taps). F467 measured 5.3 s, so the delay varies between sessions; a same-session A/B with several samples is needed.
- In the first sample, SpringBoard's `UserNotificationsCore.IntelligenceActor` step took 1.97 s. interruption-level: active.
- Notification settings showed prioritizationSetting: Enabled (Prioritize Notifications On) and timeSensitiveSetting: Enabled.
- The rig's profile has `com.apple.developer.usernotifications.time-sensitive`, and the installed iFizBox shows the Time Sensitive Notifications switch, so the rig can test it. An install signed with a profile lacking that entitlement would not get time-sensitive delivery (inference, not tested).
- The `.timeSensitive` line was added and `native/build.sh ipa` succeeded with it (needs SWIFT_TOOLCHAIN and IOS_SDK). It was never installed or timed, and it was reverted. No code change in this task.
- Tried and failed: a script tapping 'Pair with iFizBox' then Cancel four times for more samples logged no posts. Cause not looked into. Tapping 'Pair with iFizBox', then the dialog's Pair button, did post.
- The screen being off made `ui-15.sh wake` fail with 'device is locked'. A lock-button press followed at once by a swipe up from the bottom unlocked it.
- Phone left as found: Forget Pairing was used for the test, then the phone was re-paired (Check Connection: Successful). iFizBox notifications were turned on for the test and set back to Off.
- Stopped because the session's context limit was reached (the runner asked to wrap up).

## Not verified
- Whether `.timeSensitive` changes the delay (never run on the phone).
- More than two baseline samples.
- Phones without Apple Intelligence.
