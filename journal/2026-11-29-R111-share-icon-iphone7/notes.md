# R111: share sheet icon on iPhone 7

Check that the iFizBox row of Safari's share sheet shows the icon, from the jailbreak .deb with B513's share extension icon. Research only, no product change.

Result: the icon shows. No bug filed.

## Setup

- Date: 2026-11-29. iPhone 7, iOS 15.8.8, dark mode.
- Driven only via `tools/ui-7.sh` for taps and shots; `phonectl` over ssh for the Home presses after `sbreload`.
- Safari on https://example.com/, toolbar share button (shares the page's link).

## Before

- Installed 1.0.8-6525. Its `iFizBoxShare.appex` held only Info.plist and the binary (no icon files, no Assets.car).
- The iFizBox row already showed the app icon (Classic globe). The missing icon did not reproduce on iOS 15.

## After

- Built the .deb from this branch with `native/build.sh deb` (1.0.8-6583). Installed with apt-get over 6525; dpkg status is install ok installed.
- Installed appex has Assets.car (md5 equals `native/share/AppIcon.car`) and the eight loose PNGs. Info.plist has CFBundleIcons.
- After `sbreload` (respring), the same share sheet: the iFizBox row shows the icon and looks the same as before.
- Screenshots, not committed (they contain system icons): `ref/7/screens/r111-sheet-before.png`, `ref/7/screens/r111-sheet-after.png`.
- Left on the phone: 1.0.8-6583 installed; lock released.
- Chromium cannot check this: iOS draws the share sheet and its icons from the installed bundle.

## Not verified

- Light mode.
- The share sheet from a long-press on a link inside a page (the check used the toolbar share button on the page's URL). The row's icon comes from the extension, not from what is shared.
- The More list of the share sheet.
- Selecting another app icon (the row shows the primary icon by design, per B513).
- Where the icon was originally seen missing: unknown.
