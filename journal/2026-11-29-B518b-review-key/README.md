# B518b: reviews keyed by source + app id

AltStore app pages now key reviews/report/rating/malicious by `sourceReviewKey(source URL, row id)` (core/reviews.js); the App Store tab stays by bundle ID. Old bundle-ID reviews are not carried over. Worker takes the key unchanged (fits its package-id pattern); only its comment changed. Test in altstore-reviews.test.js.

F470 dropped: superseded by F473 (never guess tvOS from names; badge already done).

**Not verified**: list Rating sort for AltStore rows (uses row ids, unchanged, not re-keyed); no Chromium shot.
