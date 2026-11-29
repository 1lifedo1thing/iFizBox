# B518a: Reviews are broken on an AltStore app page

## Task
"Reviews are broken" (user report, no detail) on an AltStore app page. Reproduce in Chromium, then fix the list,
write, rating bars and report.

## How I reproduced it
- Scratch script, not committed. It served `web/app` through the real Worker (`worker/src/index.js`), with reviews
  in an in-memory d1 from `worker/src/d1-sqlite.js`, a fake upstream source and a fake App Store.
- Drove headless Chromium over CDP with real mouse events (the capture route: fake bridge, local source), on the
  page of an app from that AltStore source.
- Covered: the site; sideload builds (iOS 6 and iOS 26 looks, with and without the This Build | App Store
  toggle); the jailbreak build with a fake bridge.

## What worked
- List, Tap to Rate, Write a Review, the rating bar filter, Report, and Delete Review all answered correctly.
- No page errors.

## Causes found and fixed (`web/app/screens/reviews.js`)
1. The redraw after a post or delete did not pass `malicious` on, so Report as Malicious vanished from the page.
2. The redraw first swapped in the loading skeleton. That cut the page short and threw the scroll to the top while
   the answer was pending (measured scrollTop 94 -> 1 during a slow answer). Now the old content stays (scrollTop
   stays 94) until the new list is in. The old content takes no taps (`inert`) meanwhile.
3. A More Reviews page that failed to load removed the More Reviews button. `list()` answers
   `{enabled: false, more: false}` on failure rather than throwing, so the code read it as "no more pages".
   Now the button stays for another go.

## Test
- `web/app/screens/reviews-redraw.test.js` (new). Failed before the fix, passes after.

## Tried and failed
- On the iOS 26 look, Report and Delete Review seemed dead. Only because the fake bridge answers `null` to the
  shell's native alert (`ui.alert`). Not a bug.
- Live checks, read only:
  - `GET https://ifizbox.com/reviews/<id>` answers correct JSON.
  - The OPTIONS preflight answers 204 with CORS headers.
  - `GET https://ifizbox.com/reviews` (all ratings, used by the Rating sort) answers 200 `text/html`. Both wrangler
    tomls list `/reviews/*` in `run_worker_first` but not `/reviews`. Filed as a follow-up, not fixed here.

## Seen and left alone
- The rating bars count star-only ratings. A bar saying 1 can filter to "No reviews with this rating." because the
  list holds only written reviews. Left because it is by design (the bars count every rating, as the card's count
  does; stars alone have no text to list); changing the wording is a separate choice.
- `worker/src/reviews.js` and `web/app/core/reviews.js` needed no change.

## Not verified
- The user's actual symptom. The report gave no detail, so these three causes may not be what they saw.
- Writing, reporting and deleting against the live ifizbox.com server. Not done: it would put test data on the
  public site.
- A real iPhone and WebKit. Only Chromium and a fake bridge were used, so the native iOS 26 alert and action sheet
  are unchecked.
- The full-gate result is run by `agent-runner done`.
