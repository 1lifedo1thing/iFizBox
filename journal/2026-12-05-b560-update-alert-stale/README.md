# B560 Update push opens stale pages

Cause: the tap sets #/changes and fires ifizbox:update-alert; the listener refreshes only after a lazy tab load, so Changes' load() ran first, saw nothing refreshing (listAfterFetch) and drew the old catalog; Details opened from it read the same old data.

Fix: web/app/update-alert.js marks the alert's refresh synchronously (static import in app.js); Changes load/listAfterFetch and Home's untilRefreshed count the mark, so Changes shows loading until the sources landed.

Reproduced: update-alert.test.js 'app.js runs the alert's refresh through onUpdateAlert' failed on main's wiring; passes now. Behaviour test: Changes waits for an alert whose refresh has not started.

**Not verified**: Chromium smoke of the push route and a real push on the 15 (no push server run here); Details redraw if a refresh lands while it is open.

Next: have Details redraw when a refresh lands under it.
