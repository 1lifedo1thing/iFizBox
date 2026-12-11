# B588: B581's nav order, checked in Chromium

Source `journal/2026-12-10-f514-older-copy-lists/source.json` (BeReal 0.31), served with `--serve`; `setup-*.js` adds it
and (for installed / upgrade) records BeReal 0.31 / 0.2 as installed; `open.js` searches, opens the app page and prints each
nav-bar button's left edge and CSS `order`.

    node tools/smoke/open.mjs '#/search' --mode sideload --serve source.json --eval-file setup-upgrade.js --eval-file open.js --out upgrade.png

Result (390 px, `--mode sideload`), the Mark as Installed icon is left of the word button in all three:

- `not-installed.png`: icon @292 (order 1), Install @331 (order 2)
- `installed.png`: icon @287, Modify @326
- `upgrade.png`: icon @232, Modify gear @271, Upgrade @319

Could not reproduce a wrong order: B581's fix holds, so no code changed.

**Not verified**: a real phone (the task asked for Chromium only).
