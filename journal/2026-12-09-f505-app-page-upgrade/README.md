# F505: source app page with an update

An installed app with a newer version in its source: nav bar shows a blue Upgrade (one tap queues it, quietly, with the undo bar, via browse.js installHold) and a gear icon left of it that opens the Modify sheet. No update, queued, not installed: as before. Reuses F504 decorateUpgrade; altstore.js trackingSection sets the flag (appUpgradeOn) and calls navHooks.decorate (browse.js registers it; altstore.js cannot import browse.js).

CSS: the Upgrade keeps its width beside two icons (the mark/queue toggle plus the gear); the title shrinks instead.

Checked: node --test; Chromium shots (tools/smoke/open.mjs) in sideload and jailbreak: Upgrade + gear + mark/queue toggle fit. Old tests that expected Modify for an installed app at an older version now expect Upgrade.

Taps checked in Chromium (sideload): the gear opens the Modify sheet (Upgrade, Ignore This Version, Re-sign, Mark as Not Installed); the blue Upgrade queues it with the undo bar and the bar goes back to Modify.

Review fix: the website has no one-tap queue (installHold needs the app queue's hold state), so there the app page keeps plain Modify (unit test; the smoke harness could not add a source in site mode, so no site shot).

**Not verified**: jailbreak taps (shot only: Upgrade and gear are drawn, as the sideload ones that were tapped); other eras (iOS 7/13/26) of the gear on an app page, as F504 covered them for package pages; phone.
