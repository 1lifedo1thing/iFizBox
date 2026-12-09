# B572: rows wait for the slowest source in their hold menu and swipe

Result: **not reproduced** on the main branch's code.

- Wrote two node tests in `web/app/screens/waiting-partial.test.js`: a list row (`browse.packageList`) is held, and swiped
  left and released, while a source ("slow") never answers and `catalog.loading()` is true. The hold menu opens and the swipe
  queues the row, both at once, with no code change.
- Reading the code agrees: `attachRowMenu` and `attachQueueSwipe` already read through `catalog.partial.*` (history, package),
  which never waits for a load. B571 already moved them there (and made the caches skip unanswered reads). Nothing in either path
  awaits `catalog.ensure` or the waiting `catalog.package` / `catalog.history`.
- So no change to browse.js. The tests stay as a guard.

**Not verified**
- The AltStore app rows' paths (`appRowState`, `jbAppRowState`, sideload / jailbreak builds) were read, not run: they use
  `catalog.partial.package` too, but the tests only cover the apt row path.
- iPhone 7 screenshots mid-swipe and after: not taken, as there was no change to see and the headless test shows the swipe commits.
