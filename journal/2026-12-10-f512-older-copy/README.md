# F512 older copy on the AltStore app page

Done: mergeDetails returns the App Store version whatever need is; majorOf/majorsBehind + OLDER_COPY_FOOTER in applookup.js (tests); the App Store row moved from Information to the Version group ("App Store"); the source version turns red and the footer replaces "Updated <date>" only when a whole major behind. details.test.js updated for the moved row.

Not done: red version in Search and source lists and the "Older than the App Store's X" line under names in lists (needs a store lookup per list row; other files).

**Not verified**: Chromium shots of the page (not taken; unit tests only); no spec review (small diff).
