# B529: no tvOS pill in Search

Task changed mid-run: instead of fixing the badge rule, Search leaves the pill out (it only showed on some Apple TV apps).

- `packageList` (web/app/screens/browse.js) takes `noTv`; it hides the row's `.tv-badge` after `bindRow`.
- Search's result list (web/app/screens/search.js) passes `noTv: true`. Other lists (Browse, sources, Installed, Changes) and the app page (altstore.js:311, not a search row) are unchanged.
- Search's "Other Sources" and recommended groups draw no tvOS pill anyway.

**Not verified**: the Chromium check (search an Apple TV app: no pill; its own page: pill). It needs a source with a tvOS app served locally; not set up in this unattended run. The change is a single hide after bindRow.

Next: if the pill is still wanted on a search row later, drop `noTv` in search.js.
