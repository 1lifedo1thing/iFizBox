# B580 Upgrade / Re-sign tap opens Confirm

Cause: `upgradeOrInstallTap` (browse.js) called `installHold`, which adds with `{ quiet: true }` and shows the undo bar.
Fix: `installHold` takes `quiet` (default true); the tap passes `quiet: false`, so the job is added the normal way (Confirm opens) with no undo bar. The hold is unchanged. Covers apt, app queues and Re-sign, since all go through `installHold`.
`upgradeOrInstallTap` is now exported with an optional `pages` for tests.

Reproduction: not run on main's code before the fix (I wrote the fix first). By reading, main's tap called `installHold`, whose add carries `{ quiet: true }` plus an undo bar; the new tests assert the opposite for the tap. They pass now with the installtap tests.

**Not verified**
- Chromium smoke shot of Confirm (tools/smoke/open.mjs) not taken: not run in this session; unit tests assert the non-quiet add that opens Confirm.
