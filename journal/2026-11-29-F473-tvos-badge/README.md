# F473 tvOS badge, no platform filter

Did: altparse platformOf reads only the platform field (version, then app); name/folder/file guessing dropped. Rows carry tvos (catalog makeRow/slim); browse.js row and altstore.js app page show a blue "tvOS" pill (ios6.css look, packages.css layout); the app page also shows it when the IPA's DTPlatformName says tvOS. Tests rewritten (tvos.test.js, versions-tvos.test.js). node --test web/app passes.

**Not verified**: the Chromium shot of a list row and app page with the badge was not taken (time); the rows list only reads the source field, not the IPA check, since that is read when a page opens.
