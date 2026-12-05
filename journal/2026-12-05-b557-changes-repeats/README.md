# B557 Changes list repeats

Reproduced as a unit test (screens/changes.test.js "B557"): groups that carry the same day twice, a day out of order
and the same app+version on several days/sources. On main's code it fails: Wednesday first, Facebook twice, Today
after it. With the fix it passes.

Fix: core/changes.js `mergeDays` (one group per day, days newest first, one row per id+version, newest kept), used by
dayGroups' result (an installed app's `own` row counts apart there) and by filterGroups (after the scope picked its
rows), so itemsOf, hence both segments, gets one row per app whatever it is handed.

## Real-device check (iPhone 15 Pro, Lite build, two sources carrying Facebook, OpenTennis, openMX, Bannrs)
First phone run found a bug in my first version: dedupe in dayGroups let an installed app's own-source row hide the
All Sources row, so OpenTennis vanished from All. Fixed (ownApart) + test, rebuilt, reinstalled. Then: Refresh twice,
pull to refresh, All and Installed, home and reopen: `phone-b557-r-installed.png` (Installed), `phone-b557-r-all.png`
(All), `phone-b557-reopen.png` (after reopening): one header per day, newest first, each app once.
Chromium (fake bridge, sideload mode): `chromium-all.png`, `chromium-installed.png`.

## Not verified
- The user's exact double "Today" header: not reproduced from real data (the list builder could not make it with the
  old code from one catalog; only handed-in groups did). With the fix a repeat cannot show from data.
- Installed segment of the phone run shows the All Sources copy of an app carried by two sources, not its own
  source's copy, when both are dated: own-copy preference (B482) is untouched by unit tests, which pass.
