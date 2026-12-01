# B533 Changes swipe label in the sideload build

Goal: the Changes swipe on an installed row in the sideload build must use Installed's own mechanism. On iOS 6 the Installed page uses an armed red delete-confirm button (no full-row swipe), so Changes needs the same one.

Fix: screens/installed.js exports attachArmedDelete(ul, {rowSelector, resolve}), the same iOS 6 armed red button with the same swipe, tap and confirmDelete. screens/browse.js attachAppSwipe (sideload Changes, removeList) uses it for iOS 6. Under iOS 6 the rowswipe strip no longer reveals for forget rows, since prepare returns null there. The label is 'Remove from List'; the REMOVE_FROM_LIST constant mirrors REMOVE in installed.js, because installed.js imports browse.js and so browse.js cannot import it back. iOS 7 and later keep the full-row swipe with the same label. The jailbreak path is untouched.

Checked with probe.mjs: headless Chromium, a fake sideload shell, real CDP touch, and a seeded source with Countdown (com.neo.countdown), PPSSPP, StikDebug source at 1.1 with the record at 1.0, and UTM not installed.

- iOS 6, Changes > Installed, Countdown: the 'Remove from List' button shows at the same place and size as on the Installed page (x 231, w 150, h 32). Shots: shots/ios6-light-d3-countdown-armed.png and shots/ios6-light-e2-installedpage-armed.png. A tap removes the row and its record.
- StikDebug swipe queues 'Upgrade StikDebug queued'. UTM in All queues 'Install UTM queued'.
- iOS 7: the same results (shots/ios7-light-*).
- Jailbreak: B525's probe (jb/ dir, iOS 6) still queues 'Upgrade Charlie queued'.
- Unit tests for browse, installed and changes pass.

**Not verified**: a real phone; the iOS 13 and iOS 26 eras; jailbreak Changes install and uninstall of non-upgrade rows beyond the B525 probe. The Installed page on iOS 7 shows no button (full-row swipe only), so the side-by-side comparison is iOS 6 only.

Next: none.
