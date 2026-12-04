# F500: Upgrade is the blue button on Modify sheets

- `showActionSheet` takes `primary` (index or list): that button gets class `primary`, drawn in ios6.css with the
  Gloss Blue bar-button paint (sources.css `--done-btn`); red wins. `upgradeIndex(buttons)` finds Upgrade.
- Wired in altstore-actions.js (sideload, site, jailbreak app Modify) and browse.js (package sheet, Clear shift).
- Upgrade was already the first option (Clear, when queued, stays above it as Cydia's); no reorder was needed.
- Check: node --test (actionsheet.test.js), shot .runner/asks/F500/sheet.png (3x Chromium, ios6 era).
- Only the iOS 6 era draws blue; other eras keep their flat styles. Native iOS 26 menus ignore `primary`.

**Not verified**: the real Modify page (needs an installed app with an upgrade out); the shot opens the sheet directly.
Next: a blue Upgrade in the iOS 7/13/26 eras if wanted.
