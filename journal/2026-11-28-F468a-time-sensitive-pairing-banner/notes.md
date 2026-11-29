# F468a: Time Sensitive pairing banner

Result: no drop, so NOT kept. Time Sensitive stays out.

## Change
- None. `IDeviceBridge.postCode` unchanged; test stub in `native/tests/pairlimit/main.swift` untouched. No release note.

## Phone
- iPhone 15 Pro, iOS 27, one session on 2026-11-28. Both builds from the same commit; only difference is `n.interruptionLevel = .timeSensitive`.
- "Adding notification request" to "Posting banner" for ifizbox-pairing-code, seconds, 5 Pair taps each:
  - Current (active): 1.36, 1.08, 1.05, 1.08, 1.10 (median 1.08, mean 1.14)
  - Time Sensitive: 1.05, 1.11, 1.27, 1.09, 1.30 (median 1.11, mean 1.16)
- Syslog confirmed `interruption-level: time-sensitive` for the second build; Time Sensitive Notifications switch was on.
- Nearly all the delay is SpringBoard's `UserNotificationsCore.IntelligenceActor` step (about 1.0-1.3 s) in both builds. Time Sensitive does not skip it.
- Excluded: the post made when pairing starts (one seen, 2.50 s, first post after installing the Time Sensitive build).

## Method (reusable)
- No Forget Pairing needed. Start pairing from the app page over Web Inspector: `pymobiledevice3 webinspector cdp`, eval `window.webkit.messageHandlers.ifizbox.postMessage({method:'idevice.pair',params:{}})`. It joins nothing; the stored pairing stays unless the code is typed.
- Settings > Privacy & Security > Developer Mode: tap "Pair with iFizBox" (screenshot pixels 282,1322), Pair (813,1517), wait 12 s, close with X (114,243). Repeat.
- syslog filter must include "Adding notification request" as well as the identifier; that line names the request only by a hashed digest.
- Failed: filter on `ifizbox-pairing-code|idevice.pair|iFizBox install` lost the "Adding" lines. `idevice.pairCancel` eval timed out while the app was backgrounded (the reinstall ended that pairing anyway).

## Phone left
- Notifications Off for iFizBox; Check Connection (`idevice.verify`) ok with the RemotePairing record; current main build (no Time Sensitive line) installed.

## Not verified
- Phones without Apple Intelligence (none available).
- A Focus being on, where Time Sensitive could matter for whether the banner shows at all (not this task, which asked about delay).
- Only 5 samples per build, one A then B order (no second A round).
- Why F467 saw 5.3 s and F468 2.0 s; this session measured about 1.1 s.
