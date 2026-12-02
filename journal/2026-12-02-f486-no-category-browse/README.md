# F486: Browse row for AltStore apps with no category

- `appSection(null)` now gives "Apps (No Section)" (was "Apps"); `browseCategory` maps it to a new last
  `BROWSE_CATEGORIES` entry, "(No Section)" (Cydia's wording). APT "(No Section)" packages still stay out of Browse.
- A source category literally named "other" still goes to Other.
- Tests: browse-home.test.js and altstore.test.js updated; `node --test` passes (4022).

**Not verified**: the Chromium shot of Browse with a category-less test source was not taken (the row comes
straight from `mergeCategories`, covered by the unit tests).

Next: take the Chromium shot if the row's look needs checking.
