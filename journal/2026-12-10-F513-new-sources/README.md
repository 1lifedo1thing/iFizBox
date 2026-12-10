# F513 Sources: New badge and scroll

Done: `screens/newsources.js` keeps the keys in localStorage `ifizbox.newSources`. `sources.js` `noteAdded` runs on every
`onSourcesChanged` (every add path), diffs the list against the last one it saw, marks new keys and scrolls (smooth,
centred) to the first once its row is drawn and visible. `nav` into a source calls `opened` and clears the badge.
Badge: `.new-badge`, same blue gloss as `.tv-badge` (ios6.css; there is no Cydia "new" style there), before the count.
Tests: `sources.test.js` (set logic, diff). Smoke: `open.mjs --mode sideload` with a served local source, eval to add:
badge + count shown; after opening and going back, badge gone and the set empty.

Tried: site mode cannot add a local source (404 through the proxy); sideload mode can.

**Not verified**: the smooth scroll itself in a long list (the smoke list is short, nothing to scroll); an add made
before Sources ever loaded its list is not marked (no earlier list to diff); a real phone.
