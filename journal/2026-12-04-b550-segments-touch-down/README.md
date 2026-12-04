# B550 Scope bar segments switch on touch down

Reproduced first: two new tests in web/app/nav/segments.test.js failed on main's code (a pointerdown alone picked
nothing; packages.css still had `.scope-segment:active`).

Fix: nav/ui.js segments() picks on `pointerdown` (primary button), the click after it finds the segment selected and
does nothing, a click alone (keyboard) still picks. The preventDefault on pointerdown stays (search focus, B450).
packages.css: dropped `.scope-segment:active` (light and dark), so a segment has no pressed look; it is selected at once.
The ios7/ios13/ios26 `:active` rules stay: `.selected` is declared after them, so the touched segment already wears
the selected look.

After: tests pass. Chromium smoke (`open.mjs '#/installed'`, a synthetic pointerdown on Expert, no click): Expert
selected, shown in the shot.

Drag: touch-action is unchanged, so a drag from a segment still scrolls; like UISegmentedControl, it has switched by then.

**Not verified**: a real finger on a phone (no device used); the era styles' look mid-press.
