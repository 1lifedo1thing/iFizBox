# B559 Changes list drawn twice

Cause: the screenshot shows two lists stacked (old one: Today/Wednesday then Available Upgrades; new one under it, with the
upgrades first). Changes' `showLoading` (a refresh starts) calls `list.destroy()`, and `createVList.destroy` only removed
listeners, not the element. The next `draw` appended a new list beside the stale one.

Reproduced: `web/app/nav/vlist-destroy.test.js` failed on main's code (`list.el.removed` false). Fix: `destroy()` calls
`el.remove()`. Test passes; nav, changes and browse tests pass.

The order itself (upgrades first, once) was already right in `itemsOf`; the "middle" upgrades was the old list's tail.

**Not verified**: no fresh 4S Cydia screenshot (itemsOf already puts upgrades first, as Cydia does), no phone or Chromium smoke
shot of a refresh with a late upgrade (the unit test covers the cause).
