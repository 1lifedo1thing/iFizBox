# B557 Changes list repeats

Reproduced as a unit test (screens/changes.test.js "B557"): groups that carry the same day twice, a day out of order
and the same app+version on several days/sources. On main's code it fails: Wednesday first, Facebook twice, Today
after it. With the fix it passes. The exact cause in the user's build was not seen (could not reproduce the double
"Today" header from the real catalog here); the list code had nothing that kept groups unique or rows unique, and an
installed app's `own` row (Installed scope) sits beside its All Sources row.

Fix: core/changes.js `mergeDays` (one group per day, days newest first, one row per id+version, first/newest kept),
used by dayGroups' result and by filterGroups (so itemsOf, hence both segments, gets it whatever it is handed).

## Not verified
- Chromium shot of both segments (tools/smoke/open.mjs --mode sideload): not taken.
- The user's real data: the double Today header is unexplained; if it persists, the cause is in rendering, not data.

Next: if it still repeats on the 15, shoot the list DOM (browse.packageList setItems) for stale rows.
