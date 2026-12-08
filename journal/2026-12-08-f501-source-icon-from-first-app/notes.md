# F501: AltStore sources with no icon show their first app's icon

Problem: AltStore sources with no iconURL (sidestore.io/apps-v2.json, alt.getutm.app) showed a letter in Sources and a bare header on their page.

## Change
- The stored source record now keeps `appIconURL`, the icon of the first app that has one. `firstAppIcon` in core/altstore.js is used by `altRecord` there and by `ipaRecord` in core/sources/add.js. Those two files were not on the task's file line, but the record is built there.
- core/sources.js `sourceIcons`: with no iconURL, the GitHub avatar, then `appIconURL`.
- The source page header in screens/altstore.js uses `sourceIcons` and tries each place in turn (checked in Chromium with a github.io source whose avatar 404s: the header ends on the app icon).
- Test in core/sourcelist.test.js.
- Sources added before this change get the icon at their next refresh (the record is rewritten then).

## Checked
- `node --test`.
- Chromium (tools/smoke/open.mjs, sideload mode) with the real SideStore and UTM JSON served locally: both app icons in Sources, UTM's icon on its page header.

## Tried, did not work
- The smoke tool's fake bridge answers net.icon with null, so every app icon stayed a letter. Fix used: wrapped window.ifizboxNative.call in the eval script to fetch the real icon.
- A source added by script only shows after navigating from Home to Sources.

## Not verified
- None.
