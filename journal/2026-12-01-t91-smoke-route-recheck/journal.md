# T91 Smoke route recheck

Result: partial. Every item checked below passed and no B was filed; the items under Not verified were not run. Note: `/slowon` stays on for the rest of a run, and the slow source file must also be passed with `--serve`.

## What was done

1. Ran tools/smoke/open.mjs (T90) with a seeded Changes list. Changes was empty without native data, so the tool
   was extended with `--serve`, `--eval-file` and a `net.fetch` answer for the page's own origin. See
   tools/smoke/README.md.
2. Each outcome below has its shot in this folder.

## Outcomes

- B531: Changes, All scope, shows no tvOS pill on any row (b531-changes-all.png). The Apple TV app's own page
  still shows the tvOS pill (b531-tv-app-page.png). Installed scope has none either.
- B532 / B534, sideload, All scope:
  - iOS 6 swipe left on up-to-date installed Countdown shows red Remove from List (b532-ios6-countdown-swipe.png).
    Tapping it removes the row (b532-ios6-after-remove.png).
  - StikDebug (update) queues "Upgrade StikDebug queued" (b532-ios6-update-swipe.png).
  - UTM (not installed) queues (b532-ios6-notinstalled-swipe.png).
  - iOS 7 full swipe on Countdown removes the row at once (b532-ios7-countdown-swipe.png).
- B536: a recorder on `data-kind` of the swipe strip, for Countdown:
  - iOS 6: no strip is created at all.
  - iOS 7: the strip is created as "remove" and never "add", in All and Installed (b536-installed-ios6.png,
    b536-installed-ios7.png for the two styles).
  - UTM gets "add".
- F478: with the slow second source holding the refresh open, Changes, Sources and Home each show the blue Cancel
  in place of Refresh/Reload, with no Cancel on the bar:
  - Changes: f478-changes-refreshing.png, f478-changes-cancelled.png
  - Sources: f478-sources-refreshing.png, f478-sources-cancelled.png
  - Home: f478-home-refreshing.png, f478-home-cancelled.png

  Tapping Cancel stops the bar, and the label returns.
- F479: tapping Use a Free Apple ID pushes the Free Apple ID page with the slide.
  - Website: f479-site-mid-slide.png; Back returns (f479-site-back.png).
  - Sideload app, Settings > Signing > Certificate: f479-sideload-mid-slide.png; Back returns
    (f479-sideload-back.png).
- F481: with a saved Free Apple ID seeded in localStorage, Ready shows the ticked Signed in and Certificate and
  profile rows, one open Next Step, and the waiting steps.
  - Website: Install on a computer (f481-ready-site.png).
  - Sideload app: Turn on Developer Mode (f481-ready-sideload.png).
  - Details opens the technical rows (f481-details-sideload.png).

## Failed or fixed on the way

- The first swipe and refresh runs failed because Changes' pages stay stacked. A stale `.page.is-top` matched the
  wrong tab.
- A same-identifier slow source was merged into the first one, so it never slowed the refresh.

## Not verified

- B534 on the iOS 13 and iOS 26 styles. The tool runs the iOS 6 and iOS 7 styles here; real phone eras stay with
  the person.
- B534 jailbreak build minus swipe: not rerun here.
- B537 real revocation: needs a real Apple account.
- F478 website Reload (site mode): not run.
- F479 and F481 sign-in, 2FA code and Apple relay: fake bridge, no Apple.
- F481 Ready's Details slide animation and the 2FA row slide-in: not shot mid-motion.
- The sideload Settings > Signing page showed "This iPhone didn't answer" under the fake bridge, so only the
  Certificate page's entry row was used.

## Next

- Shoot the Sign In page 2FA code row and the Details slide mid-animation.
- Run the jailbreak build minus swipe with `open.mjs --mode jailbreak` and `--answer` rows.
