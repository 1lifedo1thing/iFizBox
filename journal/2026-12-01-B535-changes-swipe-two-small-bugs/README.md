# B535 Changes swipe, two small bugs

## Done
1. Sideload: `changes.js` draw() now closes every armed Remove from List button (`disarmRows`: `.armed`, `.del-confirm`
   and the classes `attachArmedDelete` adds) before the list is set again, so switching scope or any redraw drops it
   (rows are reused, which is how it ended up over another row).
2. Jailbreak: the minus swipe no longer collapses the row (`browse.js` attachQueueSwipe) and Changes no longer hides
   queued removes (`changes.js` removedIds/withoutRemoved/redrawForQueue removed, with their test). The row stays and
   carries the queue's own marking ("Queued for Remove", `data-queued`); Undo clears it.

## Verified (Chromium, CDP touch events, `probe.mjs`; `MODE=jailbreak` for the jailbreak build; iOS 6 and iOS 7)
- Sideload iOS 6: swipe Countdown in Installed -> red "Remove from List" button; tapping All -> no armed row, no button.
  Back to Installed: none. iOS 7: full swipe era, no armed button exists. Shots `shots/sb/`.
- Jailbreak iOS 6 and 7: swipe Echo -> row stays, "Queued for Remove", undo bar; Undo -> row normal, no `data-queued`.
  Shots `shots/jb/` (`*-j1-queued.png`, `*-j2-undone.png`).
- `node --test web/app/screens/` passes.

## Not verified
- A real phone; iOS 13 and iOS 26 eras (same code path as iOS 7). Leaving the page while armed: not probed separately
  (the next draw closes it).

Next: none.
