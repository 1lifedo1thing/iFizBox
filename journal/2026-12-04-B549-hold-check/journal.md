# B549 hold check on Sources

Reproduced on main: `node tools/concept/check.mjs` failed "holding a row shows its menu" on all 4 device/theme runs.
Cause: the check was wrong. A plain source row opens the share popup on hold (F451), not `.menu`; the preview long press works.
Fix: the check accepts `.menu`, `.share-sheet` (iOS 6) or `.action-sheet` (later eras). Re-run: all clean.

**Not verified**: none (only jailbreak mode, SE and 17 Pro Max, light:classic and dark:gunmetal run).
