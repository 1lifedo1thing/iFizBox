# B581 nav word button order

Reproduced: new test (browse-upgrade-button.test.js) failed on main (no CSS rule ordering the word button). Fix: style.css rule `.nav-right > .bar-button:not(.nav-icon-left):not(.share-button) {order:2}`, so decorateUpgrade dropping nav-after-icon or a redraw cannot move it left of icons. Test passes.

**Not verified**: Chromium shots of not-installed/installed/upgrade pages (tools/smoke/open.mjs) not run; CSS-order change checked by a source test only.
