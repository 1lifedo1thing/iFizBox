# B513 Share extension shows the app icon

The share sheet's iFizBox row now has an icon: the extension carries its own small AppIcon catalog for the primary
icon.

- Did: `native/share/Info.plist` got `CFBundleIcons` / `CFBundlePrimaryIcon` (`CFBundleIconName` AppIcon plus loose
  files). `native/share/build.sh` copies `AppIcon.car` or `AppIconLite.car` as the appex's Assets.car, and the eight
  loose PNGs from the app. The new `native/share/icon.py` compiles the two catalogs on the MBA with actool. New
  `native/share/test_shareicon.py`. `native/build.sh` needed no change: it already puts the build's PNGs in the app
  before calling `share/build.sh`.
- Why a separate small catalog: the app's Assets.car is 22-23 MB (all themes); copying it into the appex would double
  that. The catalogs leave out all 1024 px pictures (light, dark, tinted 1024) and add tinted at 60pt @2x/@3x instead.
  Now they are about 0.5 MB each (AppIcon.car 542952 bytes, AppIconLite.car 510344), under the repo's 1 MB guard.
- actool warns that a 1024 store icon and a 60x60@2x icon are required. `icon.py` ignores exactly those two warnings.
  `test_shareicon.py` reads every size back from the .car (60pt @2x is there).
- First attempt, not merged: the catalogs kept the 1024 px pictures and came to about 2.4 MB (deb) and 2.1 MB (IPA).
  They failed the 1 MB size guard (`tools/test_sizeguard.py`), so the 1024 px pictures were dropped.
- Verified: `native/build.sh` built the deb and the IPA; `test_shareicon.py` (5 tests, including the built .deb and
  IPA appex) and `test_sizeguard.py` pass.
- Tried/failed: nothing else significant. One new test first counted the catalog's multisize "AppIcon" entry as a
  file; fixed.
- Why Chromium can't check it: the share sheet and its icons are drawn by iOS from the installed app bundle. No web
  code is involved, and Chromium has no share extensions.
- Limit: the share row shows the primary (Classic) icon even if the user picked another app icon.
- **Not verified**:
  - The 15 Pro check (share sheet from Safari on a link shows the icon on the iFizBox row). The phone was not on USB.
  - The jailbreak build on a device.
  - The missing icon was not reproduced on a device before the change.
