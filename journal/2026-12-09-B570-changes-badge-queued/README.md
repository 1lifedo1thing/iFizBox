# B570: Changes tab badge missing while something is queued

**Result: not reproduced. No code changed.**

## What I did
- Read changes.js (badge, badgeCount, badgeAfterRun, badgeAsked, afterRunUntil), queue.js (updateChrome, updateAppChrome),
  app.js ctx.setBadge / badgeAfterRun, settings.js upgradeNotices.badge, nav/tabbar.js setBadge, nav/glass.js tab snapshot.
  Only changes.js calls setBadge("changes", ...); the queue only touches the "installed" tab. No path found that
  clears or skips the Changes count because the queue is non-empty.
- Chromium + fake bridge (tools/smoke/open.mjs), changes-source.json seeded with 2 upgrades (Countdown 1.5, PPSSPP 1.12) plus
  StikDebug: Changes badge read 3. Queued an app with screens/queue.js queueApp (a) with Confirm open and
  (b) with Confirm suppressed, then hopped Installed and back to Changes: Changes badge stayed 3, Installed read Q'd.
  Same in sideload and jailbreak modes.

## Not verified
- The jailbreak apt queue (installQueue, Cydia packages): the fake bridge answers every native call null, so apt upgrades and
  the apt queue cannot be driven here. The user's report most likely came from this path.
- The real phone's icon badge / iOS 26 glass tab bar (shell UITabBar fed from nav/glass.js tabbarSnapshot).
- A queue run ending (badgeAfterRun / 2-minute afterRunUntil window) under real dpkg.

## Next idea
Try on the iPhone 7 with a real apt queue: queue one package with 2 upgrades listed, read the Changes tab badge (DOM via
Web Inspector) before and after closing Confirm.
