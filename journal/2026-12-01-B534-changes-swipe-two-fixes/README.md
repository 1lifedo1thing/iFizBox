# B534 Changes swipe, two fixes

## Done
1. Jailbreak build: `screens/browse.js` attachQueueSwipe no longer gives Changes' installed packages B525's red Remove
   button or full swipe (`full`/`reveal` options removed there). The minus-icon queue swipe queues the uninstall as you
   swipe, as before B525, iOS 6 included. The row still collapses after the queue takes it.
2. Changes > All: `changes.js` no longer sets `canRemove` (the Installed-scope-only limit). An installed app with
   nothing to queue now swipes to Installed's Remove from List in All as in Installed (iOS 6: the armed red button,
   iOS 7+: the full swipe). Rows with an update, or apps not installed, still queue Upgrade / Install.
3. After a Remove from List the row goes from every scope: `changes.js` keeps a session set `forgotten` (fed by
   `list.onForgot`, called from browse.js forgetAppRow and, for iOS 6's armed button, `attachArmedDelete`'s new
   `onRemoved` option in `installed.js`). Without it All listed the app again as a "New" row. An id leaves the set when
   it is installed again.

## Verified (Chromium, real CDP touch events, `probe.mjs`; `MODE=jailbreak` for the jailbreak build)
`node probe.mjs ../../web/app shots/sb ios6|ios7 light` and `MODE=jailbreak node probe.mjs ../../web/app shots/jb ios6|ios7 light`
- Sideload, seeded as the concept (Countdown, PPSSPP at source version, StikDebug at 1.0 vs 1.1, UTM not installed):
  - All, PPSSPP: iOS 6 red "Remove from List" button (x231, w150, h32), tap removes it; iOS 7 full swipe removes it;
    PPSSPP is gone from All and its record is gone.
  - All, StikDebug: "Upgrade StikDebug queued"; All, UTM: "Install UTM queued".
  - Installed, Countdown: removed (record gone); Countdown also gone from All afterwards.
- Jailbreak (Charlie 1.0 -> 1.1, Echo/Aapp/Bravo installed, Delta not installed), All and Installed, iOS 6 and 7:
  Charlie "Upgrade Charlie queued", Delta "Install Delta queued", Echo and Aapp "Remove ... queued" on the swipe alone
  (no tap), no red button anywhere (`.row-swipe-remove` hidden, no `.del-confirm`).
- Shots: `shots/sb/` and `shots/jb/` (e.g. `ios6-light-a1-all-ppsspp-after-swipe.png`, `ios7-light-a3-all-echo-mid.png`).

## Not verified
- A real phone; the iOS 13 and iOS 26 eras (same code path as iOS 7).
- The error path of a Remove from List (record cannot be forgotten): the row stays hidden in `forgotten` until reload.

Next: none.
