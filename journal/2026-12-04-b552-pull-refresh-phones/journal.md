# B552: pull to refresh on real phones

result: fixed (nothing to fix: pull to refresh works on both phones; no code changed)
reproduced: no

Built the .deb and the Lite IPA from this branch (main's code, 1.4.1 build 6927) and tried the pull by hand-free
driving (`tools/ui-7.sh`, `tools/ui-15.sh`: a slow 3-4 s swipe down while a burst of screenshots runs).

## iPhone 7 (jailbreak .deb, iOS 15.8.8)

- Changes: `7-changes-1-pull-down.png` ("Pull down to refresh..."), `7-changes-2-release.png`
  ("Release to refresh..."), `7-changes-3-after-refresh-ran.png` (after release: the Refresh button became Cancel,
  the bar reads "Downloading Packages", Sources tab shows the refresh badge).
- App details opened from Changes (OpenTennis, an upgrade): `7-details-1-pull-down.png`, `7-details-2-release.png`.
  The details page shows no loading bar of its own, so the proof the refresh ran is the area's "Last Updated" time:
  3:11 PM before, `7-details-3-last-updated-3-13.png` reads 3:13 PM after (a 3:12 pull between).

## iPhone 15 Pro (Lite IPA, iOS 27)

- AltStore app details (iFizBox from the iFizBox source): `15-altstore-details-1-pull-down.png`,
  `15-altstore-details-2-release.png` (Last Updated 3:14 PM). A second pull a minute later reads
  `15-altstore-details-3-last-updated-3-15.png`: 3:15 PM, so the first pull's refresh ran.

(The 15's shots are half size.)

## Notes

- A short or fast pull shows only the area's foot (arrow and "Last Updated" line, no title): that is the area
  being pulled less than its height, as designed. Pull farther (about 60 pt) to see the title.
- Chromium couldn't do this: rubber-banding and touch gestures are iOS WebKit's own.

## Not verified

- none (the refresh itself is proved by Last Updated moving on; no source content changed to see new data).

Next: none.
