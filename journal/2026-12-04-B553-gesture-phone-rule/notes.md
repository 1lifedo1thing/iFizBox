# B553 gesture changes need a real phone

Added an exception to AGENTS.md under "Phone only when Chromium/local can't check": touch gesture or touch
feedback changes in `web/app/` are tested on a real phone (iPhone 7 / iPhone 15 Pro, via ui-7.sh / ui-15.sh under
their locks), with mid-gesture and after screenshots in the journal. No task IDs in the rule.

Docs-only change; there is no code behaviour to reproduce (reproduced: n/a, rule text).

**Not verified**: none (text edit; the gate runs in `done`).
