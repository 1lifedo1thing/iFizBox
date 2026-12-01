# T90 tools/smoke/open.mjs

Added `tools/smoke/open.mjs` (route + taps/swipes + 3x shot, fake bridge, `/apple/status` on) beside smoke.mjs; AGENTS.md
now says a task may skip the Chromium check only when this tool can't do it. Checked: `#/settings/signing/free-id`
(sideload mode) draws the Sign In page and `--text Cancel` pops it; `--swipe` runs on a Settings row.

**Not verified**: a Changes row swipe. The fake bridge answers every call null, so Changes is empty ("No changes in the
last 7 days") and there is no row to swipe; `--answer METHOD=JSON` exists to feed rows but I did not work out the update
data shape. Next: give Changes rows via `--answer` and shoot the swipe.
