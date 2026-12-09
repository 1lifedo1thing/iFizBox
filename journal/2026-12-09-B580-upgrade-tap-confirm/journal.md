# B580 Upgrade / Re-sign tap opens Confirm

Cause: `upgradeOrInstallTap` (browse.js) called `installHold`, which adds with `{ quiet: true }` and shows the undo bar.
Fix: `installHold` takes `quiet` (default true); the tap passes `quiet: false`, so the job is added the normal way (Confirm opens) with no undo bar. The hold is unchanged. Covers apt, app queues and Re-sign, since all go through `installHold`.
`upgradeOrInstallTap` is now exported with an optional `pages` for tests.

Reproduction: not run on main's code before the fix (I wrote the fix first). By reading, main's tap called `installHold`, whose add carries `{ quiet: true }` plus an undo bar; the new tests assert the opposite for the tap. They pass now with the installtap tests.

Modify (user's note mid-run): read every Modify sheet path. They already add loud (no `quiet`): apt `packageActions` goes through the backend's `q.add(job)`, `jbModifyQueue` (jailbreak) uses `queue.add(job)`, sideload `appPageAction` uses `queueApp`, which opens Confirm. Only swipes, the hold, the + toggle and the blue-button hold use `quiet`. No code change was needed there; `modify-confirm.test.js` now asserts each action (Upgrade, Reinstall, Install, Downgrade, Remove) ends loud, so a later quiet add fails the gate. altstore-actions.js unchanged.

**Not verified**
- Chromium smoke shot of Confirm (tools/smoke/open.mjs) not taken: not run in this session; unit tests assert the non-quiet add that opens Confirm.
