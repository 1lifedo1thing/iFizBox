# F494: share sheet, own link first

Done: `screens/handoff.js` shareItems now lists the iFizBox link tile first (label from NAME), then "Copy Source Link"
(was "Copy Link"), Add on Another Device, then the apps. The link tile carries `image`: the site's own glossy icon file
(`ownIconFile`: WEB sash on the website, LITE in the sideload app, plain in the jailbreak app, as nav/banner.js).
`nav/sharesheet.js` iconOf now also draws an `icons/<name>.png` path (and builds the img with document.createElement, so
the fake document in tests can draw it). Tests: handoff.test.js order, labels, icon file.

Package and row-menu sheets (browse.js packageShareItems) keep "Copy Link": the task named the source/app page sheet only.

**Not verified**
- Smoke screenshot of the app page's share sheet: not taken (no browser run in this unattended slot); only node tests ran.
- The shell's native UIMenu (nav/sharesheet.js nativeIconOf) still falls back to the letter for the link tile: it takes data: URLs only.

Next: give the native menu the own icon (data: URL from the icon file) if the letter shows there.
