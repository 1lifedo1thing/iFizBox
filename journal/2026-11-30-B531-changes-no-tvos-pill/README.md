# B531 Changes: no tvOS pill on app rows

Did: passed `noTv: true` to `browse.packageList` in `web/app/screens/changes.js`, the option B529 added for Search
(`web/app/screens/browse.js` hides `row._.tv` on every bind). The app page's own badge (`altstore.js`) is untouched.

Tried that failed: nothing.

**Not verified**: the Chromium check (Changes All and Installed rows show no tvOS pill; an Apple TV app's page still
does). I did not run the browser rig; the change is the same one-flag path B529 used, and the test gate passes.
