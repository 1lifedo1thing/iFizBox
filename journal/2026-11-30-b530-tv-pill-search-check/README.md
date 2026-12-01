# B530: Chromium check of B529 (no tvOS pill in Search)

`probe.mjs` (adapted from B528's probe: headless Chromium, fake sideload shell, local AltStore source with one tvOS
app "Apple TV Test") searches "Apple TV", reads the result row, taps it and reads the app page.

    node probe.mjs <web/app> <outdir> ios26 light

Result: **passed**, no change to browse.js needed.
- `ios26-light-search.png`: the result row shows no tvOS pill (its `.tv-badge` is hidden).
- `ios26-light-app-page.png`: the app page shows the tvOS pill and "Works On tvOS".

(The shots show the iOS 6 look; the `ios26` argument is not what the probe applied. It does not matter for the check.)

**Not verified**: none.
