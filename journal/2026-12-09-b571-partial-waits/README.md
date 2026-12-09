# B571: pages that waited for the slowest source

Changed: AltStore source page (catalog.live + partial.altSource/list), Wish List (live), Add Tweaks page (live over appTweakRows), sourceTweakRows and the Add Tweaks queue job (catalog.soon + partial), row hold menu and swipe (catalog.partial.history/package, no wait). Test: web/app/screens/waiting-partial.test.js (a source that never resolves).

Design notes: a page with no rows from the loaded sources still waits for the load to end (live `has`), as Details does. Seller lookups inside tweaks.js (per-tweak actions) still use catalog.package; not page opens.

**Not verified**: hold menu / swipe not covered by a test (they now read catalog.partial with no wait); Add Tweaks page redraw only by the sourceTweakRows stub test. Not checked on a phone.
