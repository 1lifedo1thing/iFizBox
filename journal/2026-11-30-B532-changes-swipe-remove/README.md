# B532 Changes swipe on up-to-date installed rows

Cause: appRowState gives installed=null when iOS (apps.isInstalled false, always on iOS 27) says the app is not there, so rowSwipeAction returned Install and the B528 Remove path (taken only when no action) never ran.

Fix: Changes lists isInstalled(item) on its list (its own installed set); attachAppSwipe (browse.js) turns a plain Install into Remove from List for such a row in the Installed scope, unless the row is an upgrade or re-sign. Upgrade rows and not-installed rows in All keep the queue swipe.

**Not verified**: no Chromium touch-swipe check was run (unattended, no time for the rig); the three cases (up-to-date installed, update row, not-installed in All) are by code reading only.

Next: run the Chromium swipe check on the three rows.
