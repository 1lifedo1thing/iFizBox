# F504: blue Upgrade + Modify icon on the package page

Built concept K17's option C in screens/browse.js (`decorateUpgrade`, `upgradeShown`): an installed apt package with
a newer version gets a blue Upgrade bar button (tap queues the upgrade as a hold does) and a gear Modify icon button
left of it that opens the Modify sheet. Hold on Upgrade still behaves as the hold did. Concept's A-D picker left out.
Queued packages show plain Modify. Glyph CSS in style.css, white with --bar-glyph-emboss. Unit test:
web/app/screens/browse-upgrade-button.test.js.

## Not verified
- Looks in every palette and era, and on a phone: no screenshot taken (the concept's CSS was reused unchanged).
